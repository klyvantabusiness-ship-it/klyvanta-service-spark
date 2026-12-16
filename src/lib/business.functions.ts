import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { businessSchema, inquirySchema } from "./chatbuddy";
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
  .inputValidator((d) => z.object({ businessId: z.uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const result = await context.supabase
      .from("customer_inquiries")
      .select("*")
      .eq("business_id", data.businessId)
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
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const id = crypto.randomUUID();
    const { error } = await supabaseAdmin.from("customer_inquiries").insert({
      id,
      business_id: data.businessId,
      name: data.name,
      email: data.email,
      phone: data.phone,
      message: data.message,
      appointment_date: data.appointmentDate ?? null,
    });
    if (error) return { ok: false };
    if (!data.trap) {
      const { notifyOwner } = await import("@lovable.dev/email-js");
      await notifyOwner(
        {
          subject: "New ChatBuddy customer inquiry",
          text: `Business: ${business.name}\nName: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone}\nRequested date: ${data.appointmentDate ?? "Not specified"}\n\n${data.message}`,
          replyTo: data.email,
        },
        { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `inquiry-${id}` },
      );
    }
    return { ok: true };
  });
