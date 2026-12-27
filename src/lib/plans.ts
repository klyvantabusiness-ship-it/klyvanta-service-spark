/**
 * Owner's rule (December 27, 2026): one offer, $99/month with a 14-day free trial, cancel anytime.
 * The price keeps its original id ("growth_monthly") because that id is what checkout and saved
 * subscriptions are matched by in both test and live payments.
 */
export const PLAN = { name: "ChatBuddy", priceId: "growth_monthly", price: 99, tier: 1 } as const;
export const TRIAL_DAYS = 14;
/** The free trial is offered once: a customer who subscribed before starts paying straight away. */
export function trialDaysFor(subscribedBefore: boolean): number {
  return subscribedBefore ? 0 : TRIAL_DAYS;
}
export const PLANS = [PLAN] as const;
export type PlanPriceId = (typeof PLANS)[number]["priceId"];
export const PLAN_PRICE_IDS = PLANS.map((p) => p.priceId) as [PlanPriceId, ...PlanPriceId[]];

// Plans sold before the single offer; anyone still paying for one gets everything too.
const RETIRED_PRICE_IDS = ["starter_monthly", "professional_monthly"];

export function planForPrice(priceId: string | null | undefined) {
  if (!priceId) return null;
  return priceId === PLAN.priceId || RETIRED_PRICE_IDS.includes(priceId) ? PLAN : null;
}

export type SubscriptionState = {
  status: string;
  price_id: string;
  current_period_end: string | null;
};

/** A subscription gives access while paid, in its free trial, retrying a failed payment, or canceled but still inside the paid or trial period. */
export function hasAccess(sub: SubscriptionState | null | undefined, now = new Date()): boolean {
  if (!sub) return false;
  const end = sub.current_period_end ? new Date(sub.current_period_end) : null;
  const inPeriod = end === null || end > now;
  if (["active", "trialing", "past_due"].includes(sub.status)) return inPeriod;
  if (sub.status === "canceled") return end !== null && end > now;
  return false;
}

/** 0 = no plan, 1 = the ChatBuddy plan. */
export function activeTier(sub: SubscriptionState | null | undefined, now = new Date()): number {
  return hasAccess(sub, now) ? (planForPrice(sub?.price_id)?.tier ?? 0) : 0;
}

/** Everything is included in the one plan, so every locked feature needs it. */
export const REQUIRED_TIER = {
  addBusinessInfo: 1,
  websiteWidget: 1,
  editBusinessInfo: 1,
} as const;
export type LockedFeature = keyof typeof REQUIRED_TIER;

export function canUse(feature: LockedFeature, tier: number): boolean {
  return tier >= REQUIRED_TIER[feature];
}

export function planForTier(tier: number) {
  return PLANS.find((p) => p.tier === tier) ?? null;
}

/** Owner's rule: an active Whop membership ($99/month "Klyvanta ChatBuddy") unlocks the same plan. */
export const WHOP_TIER = 1;

export type WhopMembershipState = { status: string; current_period_end: string | null };

// Whop keeps retrying a failed renewal for about 3 days; after that a period that was never renewed has lapsed.
const WHOP_RENEWAL_GRACE_MS = 3 * 24 * 60 * 60 * 1000;

/** Whop access ends as soon as the membership is canceled or expired, or its paid period runs out unrenewed. */
export function whopGrantsAccess(
  m: WhopMembershipState | null | undefined,
  now = new Date(),
): boolean {
  if (!m || !["active", "trialing", "past_due", "completed"].includes(m.status)) return false;
  if (!m.current_period_end) return true;
  return new Date(m.current_period_end).getTime() + WHOP_RENEWAL_GRACE_MS > now.getTime();
}

/** The customer's plan level from either way of paying: the website subscription or Whop. */
export function combinedTier(subscriptionTier: number, whopActive: boolean): number {
  return Math.max(subscriptionTier, whopActive ? WHOP_TIER : 0);
}

/**
 * Whether a business's chatbot answers customers. Klyvanta's own sample always does; every other
 * business needs an owner on the plan (the admin is exempt), once checkout is available.
 */
export function chatbotActive(input: {
  isDemo: boolean;
  paymentsOpen: boolean;
  ownerIsAdmin: boolean;
  tier: number;
}): boolean {
  if (input.isDemo || !input.paymentsOpen || input.ownerIsAdmin) return true;
  return canUse("websiteWidget", input.tier);
}
