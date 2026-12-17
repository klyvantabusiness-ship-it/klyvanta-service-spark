import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/session-context";
import { activeTier, hasAccess, planForPrice } from "@/lib/plans";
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
  const sub = query.data ?? null;
  const active = hasAccess(sub);
  return {
    subscription: sub,
    active,
    tier: activeTier(sub),
    plan: active ? planForPrice(sub?.price_id) : null,
    /** False when this version of the site has no checkout yet; plan locks are off then. */
    paymentsOpen: env !== null,
    loading: query.isLoading,
    refetch: query.refetch,
  };
}
