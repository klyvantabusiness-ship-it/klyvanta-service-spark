import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requestPaymentsEnv } from "./payments-env.server";
import { PLAN_PRICE_IDS, hasAccess, trialDaysFor } from "./plans";
import type Stripe from "stripe";
import { createStripeClient, getStripeErrorMessage } from "./stripe.server";

type CheckoutResult = { clientSecret: string } | { error: string };

// Finds the customer's payment record by account id, then email, or creates one.
// The account id on the customer is what later lookups rely on.
async function resolveOrCreateCustomer(
  stripe: ReturnType<typeof createStripeClient>,
  options: { email?: string; userId: string },
): Promise<string> {
  if (!/^[a-zA-Z0-9_-]+$/.test(options.userId)) throw new Error("Invalid userId");
  const found = await stripe.customers.search({
    query: `metadata['userId']:'${options.userId}'`,
    limit: 1,
  });
  const match = found.data[0];
  if (match) return match.id;
  if (options.email) {
    const existing = await stripe.customers.list({ email: options.email, limit: 1 });
    const customer = existing.data[0];
    if (customer) {
      if (customer.metadata["userId"] !== options.userId) {
        await stripe.customers.update(customer.id, {
          metadata: { ...customer.metadata, userId: options.userId },
        });
      }
      return customer.id;
    }
  }
  const created = await stripe.customers.create({
    ...(options.email && { email: options.email }),
    metadata: { userId: options.userId },
  });
  return created.id;
}

export const createCheckoutSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        priceId: z.enum(PLAN_PRICE_IDS),
        returnUrl: z.url().max(500),
      })
      .parse(d),
  )
  .handler(async ({ data, context }): Promise<CheckoutResult> => {
    // The subscriber is always the signed-in caller, never an id sent by the browser.
    const { userId, supabase, claims } = context;
    const environment = requestPaymentsEnv();
    const current = await supabase
      .from("subscriptions")
      .select("status, price_id, current_period_end")
      .eq("user_id", userId)
      .eq("environment", environment)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (current.error)
      return { error: "Your current plan could not be checked. Please try again." };
    if (hasAccess(current.data)) return { error: "You already have an active plan." };
    const trialDays = trialDaysFor(current.data !== null, data.priceId);

    try {
      const stripe = createStripeClient(environment);
      const prices = await stripe.prices.list({ lookup_keys: [data.priceId] });
      const price = prices.data[0];
      if (!price) return { error: "This plan is not available yet." };
      const email = typeof claims["email"] === "string" ? claims["email"] : undefined;
      const customer = await resolveOrCreateCustomer(stripe, {
        userId,
        ...(email && { email }),
      });
      const session = await stripe.checkout.sessions.create({
        line_items: [{ price: price.id, quantity: 1 }],
        mode: "subscription",
        ui_mode: "embedded_page",
        return_url: data.returnUrl,
        customer,
        // Full tax and compliance handling (US-registered seller, software subscription).
        // Newer than the SDK's types, hence the assertion.
        managed_payments: { enabled: true },
        metadata: { userId, managed_payments: "true" },
        subscription_data: {
          metadata: { userId },
          // The free trial is for a customer's first subscription only, not for re-subscribing.
          ...(trialDays > 0 && { trial_period_days: trialDays }),
        },
      } as Stripe.Checkout.SessionCreateParams);
      if (!session.client_secret) return { error: "Checkout could not be started." };
      return { clientSecret: session.client_secret };
    } catch (error) {
      console.error("Checkout error:", getStripeErrorMessage(error));
      return { error: "Checkout could not be started. Please try again." };
    }
  });

type CancelResult = { ok: true } | { error: string };

/** Owner's rule: a cancelled customer keeps the plan until the paid month ends, so this never cancels immediately. */
export const cancelSubscription = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<CancelResult> => {
    const { userId, supabase } = context;
    const environment = requestPaymentsEnv();
    // RLS limits this read to the caller's own subscription.
    const current = await supabase
      .from("subscriptions")
      .select("stripe_subscription_id, status, price_id, current_period_end")
      .eq("user_id", userId)
      .eq("environment", environment)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (
      current.error ||
      !current.data ||
      !hasAccess(current.data) ||
      current.data.status === "canceled"
    )
      return { error: "No active plan was found to cancel." };
    try {
      const stripe = createStripeClient(environment);
      // A pending plan change holds the subscription in a schedule, which must be
      // released before the subscription itself can be set to end.
      const live = await stripe.subscriptions.retrieve(current.data.stripe_subscription_id);
      const scheduleId =
        typeof live.schedule === "string" ? live.schedule : (live.schedule?.id ?? null);
      if (scheduleId) await stripe.subscriptionSchedules.release(scheduleId);
      const updated = await stripe.subscriptions.update(current.data.stripe_subscription_id, {
        cancel_at_period_end: true,
      });
      // Show the change at once; the payment notification confirms it afterwards.
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin
        .from("subscriptions")
        .update({
          scheduled_price_id: null,
          cancel_at_period_end: updated.cancel_at_period_end,
          updated_at: new Date().toISOString(),
        })
        .eq("stripe_subscription_id", current.data.stripe_subscription_id)
        .eq("environment", environment);
      return { ok: true };
    } catch (error) {
      console.error("Cancel error:", getStripeErrorMessage(error));
      return { error: "The plan could not be cancelled. Please try again." };
    }
  });

type ChangeResult = { ok: true } | { error: string };
export const changePlanAtRenewal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ priceId: z.enum(PLAN_PRICE_IDS) }).parse(d))
  .handler(async ({ data, context }): Promise<ChangeResult> => {
    const { userId, supabase } = context;
    const environment = requestPaymentsEnv();
    const current = await supabase
      .from("subscriptions")
      .select("stripe_subscription_id, status, price_id, current_period_end, cancel_at_period_end")
      .eq("user_id", userId)
      .eq("environment", environment)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    const sub = current.data;
    if (current.error || !sub || !hasAccess(sub) || sub.status === "canceled")
      return { error: "No active plan was found to change." };
    if (sub.cancel_at_period_end)
      return {
        error: "This plan is set to end. Subscribe again after it ends to choose a new plan.",
      };
    try {
      const stripe = createStripeClient(environment);
      const prices = await stripe.prices.list({ lookup_keys: [data.priceId] });
      const target = prices.data[0];
      if (!target) return { error: "This plan is not available yet." };
      const live = await stripe.subscriptions.retrieve(sub.stripe_subscription_id);
      const item = live.items.data[0];
      if (!item) return { error: "The plan could not be changed. Please try again." };
      const scheduleId =
        typeof live.schedule === "string" ? live.schedule : (live.schedule?.id ?? null);
      const keepCurrent = item.price.id === target.id;
      if (keepCurrent) {
        // Choosing the current plan again withdraws a pending change.
        if (scheduleId) await stripe.subscriptionSchedules.release(scheduleId);
      } else {
        const schedule = scheduleId
          ? await stripe.subscriptionSchedules.retrieve(scheduleId)
          : await stripe.subscriptionSchedules.create({ from_subscription: live.id });
        const phase = schedule.phases[0];
        if (!phase) return { error: "The plan could not be changed. Please try again." };
        await stripe.subscriptionSchedules.update(schedule.id, {
          end_behavior: "release",
          phases: [
            {
              items: [{ price: item.price.id, quantity: 1 }],
              start_date: phase.start_date,
              end_date: item.current_period_end,
            },
            { items: [{ price: target.id, quantity: 1 }] },
          ],
        });
      }
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin
        .from("subscriptions")
        .update({
          scheduled_price_id: keepCurrent ? null : data.priceId,
          updated_at: new Date().toISOString(),
        })
        .eq("stripe_subscription_id", sub.stripe_subscription_id)
        .eq("environment", environment);
      return { ok: true };
    } catch (error) {
      console.error("Plan change error:", getStripeErrorMessage(error));
      return { error: "The plan could not be changed. Please try again." };
    }
  });
