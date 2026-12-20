import { getRequest } from "@tanstack/react-start/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { activeTier, combinedTier, whopGrantsAccess } from "./plans";
import type { StripeEnv } from "./stripe.server";

const PREVIEW_LABEL = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const LIVE_PREVIEW_LABEL = /^live--[0-9a-f-]{36}(?:-thr[_-][a-z0-9]+)?$/;
const SUFFIXES = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];

/** Preview and local hosts use test payments; every other host is the public site. */
export function isPreviewHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (host === "localhost" || host === "127.0.0.1") return true;
  if (host.endsWith(".lovableproject.com") || host.endsWith(".lovableproject-dev.com")) return true;
  const suffix = SUFFIXES.find((s) => host.endsWith(s));
  if (!suffix) return false;
  const labels = host.slice(0, -suffix.length).split(".");
  const first = labels[0] ?? "";
  if (labels.length === 1) return PREVIEW_LABEL.test(first) || /^project--.+-dev$/.test(first);
  return labels.length === 2 && LIVE_PREVIEW_LABEL.test(first);
}

/**
 * The payment mode is decided by the server from the host, never by the browser:
 * otherwise a visitor to the public site could ask for test mode and pay with a test card.
 */
export function requestPaymentsEnv(): StripeEnv {
  return isPreviewHost(new URL(getRequest().url).hostname) ? "sandbox" : "live";
}

/** False on the public site until live payments are set up; plan locks stay off until customers can buy. */
export function paymentsOpen(env: StripeEnv): boolean {
  return !!process.env[env === "sandbox" ? "STRIPE_SANDBOX_API_KEY" : "STRIPE_LIVE_API_KEY"];
}

/** The caller's plan level (0-3) from their subscription or Whop membership, read under RLS so it is always their own. */
export async function callerTier(
  supabase: SupabaseClient<Database>,
  userId: string,
  env: StripeEnv,
): Promise<number> {
  const { data, error } = await supabase
    .from("subscriptions")
    .select("status, price_id, current_period_end")
    .eq("user_id", userId)
    .eq("environment", env)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error("Your plan could not be checked.");
  // A Whop membership linked to this account counts as well (read under RLS: own rows only).
  const whop = await supabase
    .from("whop_memberships")
    .select("status, current_period_end")
    .eq("user_id", userId)
    .limit(20);
  if (whop.error) throw new Error("Your plan could not be checked.");
  return combinedTier(
    activeTier(data),
    whop.data.some((m) => whopGrantsAccess(m)),
  );
}
