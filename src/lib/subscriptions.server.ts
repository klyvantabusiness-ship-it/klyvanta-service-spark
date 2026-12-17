import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { StripeEnv, StripeEvent } from "./stripe.server";

// Stripe sends snake_case JSON; only the fields used here are typed.
type StripeSubscription = {
  id?: string;
  customer?: string;
  status?: string;
  cancel_at_period_end?: boolean;
  current_period_start?: number;
  current_period_end?: number;
  metadata?: { userId?: string };
  items?: {
    data?: {
      current_period_start?: number;
      current_period_end?: number;
      price?: {
        id?: string;
        lookup_key?: string | null;
        product?: string;
        metadata?: { lovable_external_id?: string };
      };
    }[];
  };
};

const iso = (seconds: number | undefined) =>
  seconds ? new Date(seconds * 1000).toISOString() : null;

function fields(sub: StripeSubscription) {
  const item = sub.items?.data?.[0];
  // lookup_key is the stable plan id in both test and live.
  const priceId =
    item?.price?.lookup_key || item?.price?.metadata?.lovable_external_id || item?.price?.id;
  return {
    price_id: priceId ?? "",
    product_id: item?.price?.product ?? "",
    // Newer payloads carry the period on the item, older ones on the subscription.
    current_period_start: iso(item?.current_period_start ?? sub.current_period_start),
    current_period_end: iso(item?.current_period_end ?? sub.current_period_end),
    cancel_at_period_end: sub.cancel_at_period_end ?? false,
    updated_at: new Date().toISOString(),
  };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Created and updated both upsert, so events arriving out of order still leave a row. */
async function saveSubscription(sub: StripeSubscription, env: StripeEnv) {
  const userId = sub.metadata?.userId;
  if (!sub.id || !sub.customer || !userId || !UUID.test(userId)) {
    console.error("Subscription event without a usable id, customer or userId");
    return;
  }
  const values = fields(sub);
  // A pending plan change is finished once the subscription is on the new plan.
  await supabaseAdmin
    .from("subscriptions")
    .update({ scheduled_price_id: null })
    .eq("stripe_subscription_id", sub.id)
    .eq("scheduled_price_id", values.price_id);
  const { error } = await supabaseAdmin.from("subscriptions").upsert(
    {
      user_id: userId,
      stripe_subscription_id: sub.id,
      stripe_customer_id: sub.customer,
      status: sub.status ?? "incomplete",
      environment: env,
      ...values,
    },
    { onConflict: "stripe_subscription_id" },
  );
  if (error) throw new Error(`Could not save subscription: ${error.message}`);
}

async function cancelSubscription(sub: StripeSubscription, env: StripeEnv) {
  if (!sub.id) return;
  const { error } = await supabaseAdmin
    .from("subscriptions")
    .update({ status: "canceled", updated_at: new Date().toISOString() })
    .eq("stripe_subscription_id", sub.id)
    .eq("environment", env);
  if (error) throw new Error(`Could not cancel subscription: ${error.message}`);
}

export async function handleStripeEvent(event: StripeEvent, env: StripeEnv) {
  const object = event.data.object as StripeSubscription;
  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated":
      await saveSubscription(object, env);
      break;
    case "customer.subscription.deleted":
      await cancelSubscription(object, env);
      break;
    default:
      // Subscription state comes from the events above; the rest are acknowledged.
      break;
  }
}
