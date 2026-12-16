import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
export const listThreads = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ businessId: z.uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const result = await context.supabase
      .from("chat_threads")
      .select("*")
      .eq("business_id", data.businessId)
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (result.error) throw new Error("Could not load conversations.");
    return result.data;
  });
export const createThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ businessId: z.uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const result = await context.supabase
      .from("chat_threads")
      .insert({ business_id: data.businessId, user_id: context.userId })
      .select()
      .single();
    if (result.error) throw new Error("Could not create conversation.");
    return result.data;
  });
export const getThreadMessages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ threadId: z.uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const t = await context.supabase
      .from("chat_threads")
      .select("id")
      .eq("id", data.threadId)
      .eq("user_id", context.userId)
      .single();
    if (t.error) throw new Error("Conversation not found.");
    const result = await context.supabase
      .from("chat_messages")
      .select("*")
      .eq("thread_id", data.threadId)
      .order("created_at")
      .order("id")
      .limit(500);
    if (result.error) throw new Error("Could not load messages.");
    return result.data;
  });
