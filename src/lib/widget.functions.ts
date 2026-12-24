import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { widgetColorSchema } from "./widget-colors";

export const saveWidgetColor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ businessId: z.uuid(), color: widgetColorSchema }).parse(d))
  .handler(async ({ data, context }) => {
    const result = await context.supabase.from("businesses")
      .update({ widget_accent_color: data.color })
      .eq("id", data.businessId).eq("owner_id", context.userId)
      .select("id,widget_accent_color").single();
    if (result.error) throw new Error("Could not save the chatbot color. Please try again.");
    return result.data;
  });

/** A business and whether its chatbot is switched on, for the public chat window. */
export const getWidgetBusiness = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ id: z.uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { readBusiness } = await import("./business.server");
    const business = await readBusiness(data.id);
    if (!business) return null;
    const { businessChatAllowed } = await import("./widget.server");
    return { business, active: await businessChatAllowed(business.id) };
  });

/** Website chat conversations for one business; RLS returns them only to that business's owner. */
export const listWidgetConversations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ businessId: z.uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const result = await context.supabase
      .from("widget_conversations")
      .select("id, preview, created_at, last_message_at")
      .eq("business_id", data.businessId)
      .order("last_message_at", { ascending: false })
      .order("id")
      .limit(50);
    if (result.error) throw new Error("Could not load conversations.");
    return result.data;
  });

export const getWidgetMessages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ conversationId: z.uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const result = await context.supabase
      .from("widget_messages")
      .select("id, role, content, created_at")
      .eq("conversation_id", data.conversationId)
      .order("created_at")
      .order("id")
      .limit(200);
    if (result.error) throw new Error("Could not load messages.");
    return result.data;
  });
