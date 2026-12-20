import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/session-context";
import { useServerFn } from "@tanstack/react-start";
import { activeTier, combinedTier, hasAccess, planForPrice } from "@/lib/plans";
import { getWhopAccess } from "@/lib/whop.functions";
import { paymentsEnvironment } from "@/lib/stripe";

/** The signed-in customer's latest subscription for this build's payment mode (test or live). */
export function useSubscription() {
  const { user, ready } = useSession();
  const env = paymentsEnvironment();
  const query = useQuery({
    queryKey: ["subscription", user?.id, env],
    enabled: ready && !!user && !!env,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("subscriptions")
        .select("status, price_id, current_period_end, cancel_at_period_end, scheduled_price_id")
        .eq("user_id", user!.id)
        .eq("environment", env!)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  // The server links and re-checks the Whop membership; the browser only learns the outcome.
  const checkWhop = useServerFn(getWhopAccess);
  const whopQuery = useQuery({
    queryKey: ["whop-access", user?.id],
    enabled: ready && !!user,
    staleTime: 5 * 60 * 1000,
    queryFn: () => checkWhop(),
  });
  const whop = whopQuery.data ?? null;
  const sub = query.data ?? null;
  const active = hasAccess(sub);
  return {
    subscription: sub,
    active,
    /** Plan level from the website subscription or the Whop membership, whichever is higher. */
    tier: combinedTier(activeTier(sub), whop !== null),
    /** The customer's active Whop membership, or null. */
    whop,
    plan: active ? planForPrice(sub?.price_id) : null,
    /** False when this version of the site has no checkout yet; plan locks are off then. */
    paymentsOpen: env !== null,
    loading: query.isLoading || whopQuery.isLoading,
    refetch: query.refetch,
  };
}
