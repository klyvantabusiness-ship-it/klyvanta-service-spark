import type { z } from "zod";
import type { inquirySchema } from "./chatbuddy";

export async function saveExternalInquiry(data: z.infer<typeof inquirySchema>) {
  const apiKey = process.env["LOVABLE_API_KEY"];
  const connectionKey = process.env["UDC_CHATBUDDY_EXTERNAL_SUPABASE_INQUIRIES_API_KEY"];
  if (!apiKey || !connectionKey) return { ok: false };
  const response = await fetch(
    "https://connector-gateway.lovable.dev/udc_chatbuddy_external_supabase_inquiries/rest/v1/Klyvanta",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "X-Connection-Api-Key": connectionKey,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        customer_name: data.name,
        customer_email: data.email,
        customer_phone: data.phone,
        customer_message: data.appointmentDate
          ? `${data.message}\n\nPreferred appointment date: ${data.appointmentDate}`
          : data.message,
        created_at: new Date().toISOString(),
      }),
    },
  );
  if (!response.ok) {
    const body = await response.text();
    console.error(`Inquiry provider request failed [${response.status}]: ${body}`);
    return { ok: false };
  }
  return { ok: true };
}

/** Saves every inquiry where the owner reads it in the app; the external copy is best effort. */
export async function saveInquiry(
  id: string,
  data: z.infer<typeof inquirySchema>,
  // The external Klyvanta table has no business column, so only Klyvanta's own inquiries are copied there.
  copyToKlyvantaTable = true,
) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("customer_inquiries").insert({
    id,
    business_id: data.businessId,
    name: data.name,
    email: data.email,
    phone: data.phone,
    message: data.message,
    appointment_date: data.appointmentDate ?? null,
  });
  if (error) {
    console.error(`Inquiry could not be saved: ${error.message}`);
    return { ok: false };
  }
  if (!copyToKlyvantaTable) return { ok: true };
  try {
    await saveExternalInquiry(data);
  } catch (e) {
    console.error("External inquiry copy failed:", e);
  }
  return { ok: true };
}
