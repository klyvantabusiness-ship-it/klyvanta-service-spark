import type { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { demoRequestSchema, inquirySchema } from "./chatbuddy";
import {
  alertRecipient,
  inquiryAlertText,
  sendInquiryAlert,
  sendKlyvantaNotice,
} from "./inquiry-alert.server";
import { SITE_ORIGIN } from "./site";

type AlertStatus = "sent" | "failed" | "skipped";

/** Lovable's notification to the project owner: the backup for Klyvanta's own alerts only. */
async function backupOwnerNotice(subject: string, text: string, replyTo: string, key: string) {
  const { notifyOwner } = await import("@lovable.dev/email-js");
  const result = await notifyOwner(
    { subject, text, replyTo },
    { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: key },
  );
  return result.sent;
}

/**
 * Emails a saved inquiry to the business it belongs to and records the outcome on the inquiry.
 * The inquiry is already saved when this runs, so a failed email never loses the lead.
 */
export async function alertBusinessOfInquiry(
  inquiryId: string,
  data: z.infer<typeof inquirySchema>,
): Promise<AlertStatus> {
  const status = await sendFor(inquiryId, data).catch((e: unknown) => {
    console.error(`Lead alert failed for inquiry ${inquiryId}:`, e);
    return "failed" as const;
  });
  if (status === "failed")
    console.error(`Lead alert not delivered for inquiry ${inquiryId} (business ${data.businessId}).`);
  const saved = await supabaseAdmin
    .from("customer_inquiries")
    .update({ alert_status: status })
    .eq("id", inquiryId);
  if (saved.error) console.error(`Lead alert status not recorded: ${saved.error.message}`);
  return status;
}

async function sendFor(
  inquiryId: string,
  data: z.infer<typeof inquirySchema>,
): Promise<AlertStatus> {
  // The hidden field is only filled by bots: the inquiry is kept, nobody is emailed.
  if (data.trap) return "skipped";
  const business = await supabaseAdmin
    .from("businesses")
    .select("name, owner_id, notification_email, is_demo, is_prospect_demo")
    .eq("id", data.businessId)
    .maybeSingle();
  if (business.error || !business.data) return "failed";
  const b = business.data;
  const klyvantaOwned = b.is_demo || b.is_prospect_demo;
  let ownerEmail: string | null = null;
  if (!klyvantaOwned && !b.notification_email && b.owner_id) {
    const owner = await supabaseAdmin.auth.admin.getUserById(b.owner_id);
    ownerEmail = owner.data.user?.email ?? null;
  }
  const to = alertRecipient({
    isDemo: b.is_demo,
    isProspectDemo: b.is_prospect_demo,
    notificationEmail: b.notification_email,
    ownerEmail,
  });
  if (!to) return "failed";
  const alert = {
    business: b.is_prospect_demo ? `${b.name} (prospect demo)` : b.name,
    name: data.name,
    email: data.email,
    phone: data.phone,
    message: data.message,
    appointmentDate: data.appointmentDate,
    link: `${SITE_ORIGIN}/?section=inquiries&inquiry=${inquiryId}`,
  };
  const sent = await sendInquiryAlert(alert, to).catch((e: unknown) => {
    console.error("Lead alert request failed:", e);
    return { ok: false };
  });
  if (sent.ok) return "sent";
  if (!klyvantaOwned) return "failed";
  const backup = await backupOwnerNotice(
    "New ChatBuddy customer inquiry",
    inquiryAlertText(alert),
    data.email,
    `inquiry-${inquiryId}`,
  ).catch(() => false);
  return backup ? "sent" : "failed";
}

/** Emails a "Get my free demo" request to Klyvanta and records the outcome on the saved request. */
export async function alertKlyvantaOfDemoRequest(
  id: string,
  data: z.infer<typeof demoRequestSchema>,
): Promise<AlertStatus> {
  const text = `Name: ${data.name}\nCompany: ${data.company}\nWebsite: ${data.website}\nEmail: ${data.email}\n\nSee all demo requests: ${SITE_ORIGIN}/admin`;
  let status: AlertStatus = "skipped";
  if (!data.trap) {
    const sent = await sendKlyvantaNotice("New free demo request", text, data.email).catch(
      (e: unknown) => {
        console.error("Demo request alert failed:", e);
        return { ok: false };
      },
    );
    status =
      sent.ok ||
      (await backupOwnerNotice("New free demo request", text, data.email, `demo-${id}`).catch(
        () => false,
      ))
        ? "sent"
        : "failed";
    if (status === "failed") console.error(`Demo request alert not delivered for request ${id}.`);
  }
  const saved = await supabaseAdmin
    .from("demo_requests")
    .update({ alert_status: status })
    .eq("id", id);
  if (saved.error) console.error(`Demo request alert status not recorded: ${saved.error.message}`);
  return status;
}
