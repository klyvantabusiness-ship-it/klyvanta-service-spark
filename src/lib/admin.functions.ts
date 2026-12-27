import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { ADMIN_PAGE_SIZE, businessSchema, inquiryStatusSchema } from "./chatbuddy";

// Checked with the caller's own client on every admin call: the /admin page gate is client-side only.
async function isAdmin(supabase: SupabaseClient<Database>, userId: string) {
  const role = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (role.error) throw new Error("Could not check admin access.");
  return role.data === true;
}

/** Free demo requests and prospect demos, for the admin only. */
export const getAdminProspects = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    if (!(await isAdmin(context.supabase, context.userId))) return { admin: false as const };
    const [requests, demos] = await Promise.all([
      context.supabase
        .from("demo_requests")
        .select("id, name, company, website, email, alert_status, created_at")
        .order("created_at", { ascending: false })
        .order("id")
        .limit(50),
      context.supabase
        .from("businesses")
        .select("id, name, created_at")
        .eq("owner_id", context.userId)
        .eq("is_prospect_demo", true)
        .order("created_at", { ascending: false })
        .order("id")
        .limit(100),
    ]);
    if (requests.error || demos.error) throw new Error("Could not load prospects.");
    return { admin: true as const, requests: requests.data, demos: demos.data };
  });

/** Creates a private demo chatbot for a prospect. Only the admin may; the database enforces it too. */
export const createProspectDemo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => businessSchema.omit({ id: true }).parse(d))
  .handler(async ({ data, context }) => {
    if (!(await isAdmin(context.supabase, context.userId)))
      throw new Error("Only the admin can create prospect demos.");
    const result = await context.supabase
      .from("businesses")
      .insert({
        name: data.name,
        information: data.information,
        owner_id: context.userId,
        is_prospect_demo: true,
      })
      .select("id, name, created_at")
      .single();
    if (result.error) throw new Error("The demo could not be created. Please try again.");
    return result.data;
  });

export const getAdminInquiries = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({ status: inquiryStatusSchema.optional(), page: z.number().int().min(1).max(10000) })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error) throw new Error("Could not check admin access.");
    if (!role.data) return { admin: false as const };
    const count = (status?: "new" | "contacted" | "completed") => {
      const q = context.supabase
        .from("customer_inquiries")
        .select("id", { count: "exact", head: true });
      return status ? q.eq("status", status) : q;
    };
    const from = (data.page - 1) * ADMIN_PAGE_SIZE;
    let list = context.supabase
      .from("customer_inquiries")
      .select("id, name, email, phone, message, appointment_date, status, created_at")
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, from + ADMIN_PAGE_SIZE - 1);
    if (data.status) list = list.eq("status", data.status);
    const [rows, all, fresh, contacted, completed] = await Promise.all([
      list,
      count(),
      count("new"),
      count("contacted"),
      count("completed"),
    ]);
    if (rows.error || all.error || fresh.error || contacted.error || completed.error)
      throw new Error("Could not load inquiries.");
    return {
      admin: true as const,
      inquiries: rows.data,
      counts: {
        all: all.count ?? 0,
        new: fresh.count ?? 0,
        contacted: contacted.count ?? 0,
        completed: completed.count ?? 0,
      },
    };
  });

export const setInquiryStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.uuid(), status: inquiryStatusSchema }).parse(d))
  .handler(async ({ data, context }) => {
    // RLS decides: the admin may update any inquiry, a business owner only their own business's.
    const result = await context.supabase
      .from("customer_inquiries")
      .update({ status: data.status })
      .eq("id", data.id)
      .select("id, status")
      .maybeSingle();
    if (result.error || !result.data) throw new Error("The status could not be updated.");
    return result.data;
  });
