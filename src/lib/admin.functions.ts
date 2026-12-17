import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { ADMIN_PAGE_SIZE, inquiryStatusSchema } from "./chatbuddy";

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
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error || !role.data) throw new Error("Admin access is required.");
    const result = await context.supabase
      .from("customer_inquiries")
      .update({ status: data.status })
      .eq("id", data.id)
      .select("id, status")
      .maybeSingle();
    if (result.error || !result.data) throw new Error("The status could not be updated.");
    return result.data;
  });
