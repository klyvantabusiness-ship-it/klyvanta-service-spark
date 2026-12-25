import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { businessSchema, inquirySchema } from "./chatbuddy";
import { REQUIRED_TIER, canUse, planForTier } from "./plans";
export const getBusiness = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ id: z.uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { readBusiness } = await import("./business.server");
    return readBusiness(data.id);
  });
export const saveBusiness = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => businessSchema.parse(d))
  .handler(async ({ data, context }) => {
    // Plan locks: adding business information needs Starter, editing it needs Growth.
    // The admin keeps full access, and locks stay off until customers can actually subscribe.
    const { requestPaymentsEnv, paymentsOpen, callerTier } = await import("./payments-env.server");
    const env = requestPaymentsEnv();
    if (paymentsOpen(env)) {
      const role = await context.supabase.rpc("has_role", {
        _user_id: context.userId,
        _role: "admin",
      });
      if (role.data !== true) {
        const feature = data.id ? "editBusinessInfo" : "addBusinessInfo";
        const tier = await callerTier(context.supabase, context.userId, env);
        if (!canUse(feature, tier))
          throw new Error(`The ${planForTier(REQUIRED_TIER[feature])?.name} plan is required.`);
      }
    }
    const result = data.id
      ? await context.supabase
          .from("businesses")
          .update({ name: data.name, information: data.information })
          .eq("id", data.id)
          .eq("owner_id", context.userId)
          .select()
          .single()
      : await context.supabase
          .from("businesses")
          .insert({ name: data.name, information: data.information, owner_id: context.userId })
          .select()
          .single();
    if (result.error) throw new Error("Business information could not be saved. Please try again.");
    return result.data;
  });
export const getMyBusinesses = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("businesses")
      .select("*")
      .eq("owner_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(20);
    if (error) throw new Error("Could not load your businesses.");
    return data;
  });
export const getInquiries = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    // RLS limits this to inquiries for every business the caller owns.
    const result = await context.supabase
      .from("customer_inquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id")
      .limit(50);
    if (result.error) throw new Error("Could not load inquiries.");
    return result.data;
  });
export const captureInquiry = createServerFn({ method: "POST" })
  .inputValidator((d) => inquirySchema.parse(d))
  .handler(async ({ data }) => {
    const { readBusiness } = await import("./business.server");
    const business = await readBusiness(data.businessId);
    if (!business) return { ok: false };
    const { saveInquiry } = await import("./inquiries.server");
    const id = crypto.randomUUID();
    // Another business's chatbot only takes inquiries while its plan is active, and its customers'
    // details stay with that business: no copy or alert goes to Klyvanta.
    if (!business.is_demo) {
      const { businessChatAllowed } = await import("./widget.server");
      if (!(await businessChatAllowed(business.id))) return { ok: false };
    }
    const saved = await saveInquiry(id, data, business.is_demo);
    if (!saved.ok) return { ok: false };
    if (!data.trap && business.is_demo) {
      const alert = {
        business: business.name,
        name: data.name,
        email: data.email,
        phone: data.phone,
        message: data.message,
        appointmentDate: data.appointmentDate,
      };
      // Alerts go to the owner's business inbox; the Lovable owner notification is the backup.
      const { sendInquiryAlert } = await import("./inquiry-alert.server");
      const sent = await sendInquiryAlert(alert).catch((e) => {
        console.error("Inquiry alert failed:", e);
        return { ok: false };
      });
      if (!sent.ok) {
        const { notifyOwner } = await import("@lovable.dev/email-js");
        await notifyOwner(
          {
            subject: "New ChatBuddy customer inquiry",
            text: `Business: ${alert.business}\nName: ${alert.name}\nEmail: ${alert.email}\nPhone: ${alert.phone}\nRequested date: ${alert.appointmentDate ?? "Not specified"}\n\n${alert.message}`,
            replyTo: data.email,
          },
          { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `inquiry-${id}` },
        ).catch((e: unknown) => console.error("Backup inquiry alert failed:", e));
      }
    }
    return { ok: true };
  });
