import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { paymentsOpen, requestPaymentsEnv } from "./payments-env.server";
import { activeTier, chatbotActive, combinedTier, whopGrantsAccess } from "./plans";

/**
 * Decides on the server whether a business's chatbot may answer: the business is looked up by id
 * and its owner's subscription or Whop membership is checked. Nothing here comes from the browser
 * except the id, and any lookup failure keeps the chatbot off.
 */
export async function businessChatAllowed(businessId: string): Promise<boolean> {
  const business = await supabaseAdmin
    .from("businesses")
    .select("owner_id, is_demo")
    .eq("id", businessId)
    .maybeSingle();
  if (business.error || !business.data) return false;
  const env = requestPaymentsEnv();
  const open = paymentsOpen(env);
  const owner = business.data.owner_id;
  if (business.data.is_demo || !open)
    return chatbotActive({ isDemo: business.data.is_demo, paymentsOpen: open, ownerIsAdmin: false, tier: 0 });
  if (!owner) return false;
  const [role, sub, whop] = await Promise.all([
    supabaseAdmin.from("user_roles").select("id").eq("user_id", owner).eq("role", "admin").limit(1),
    supabaseAdmin
      .from("subscriptions")
      .select("status, price_id, current_period_end")
      .eq("user_id", owner)
      .eq("environment", env)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabaseAdmin
      .from("whop_memberships")
      .select("status, current_period_end")
      .eq("user_id", owner)
      .limit(20),
  ]);
  if (role.error || sub.error || whop.error) return false;
  return chatbotActive({
    isDemo: false,
    paymentsOpen: open,
    ownerIsAdmin: role.data.length > 0,
    tier: combinedTier(
      activeTier(sub.data),
      whop.data.some((m) => whopGrantsAccess(m)),
    ),
  });
}
