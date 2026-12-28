export const PLANS = [
  { name: "Starter", priceId: "starter_monthly", price: 49, tier: 1 },
  { name: "Growth", priceId: "growth_monthly", price: 99, tier: 2 },
  { name: "Professional", priceId: "professional_monthly", price: 199, tier: 3 },
] as const;
export const TRIAL_DAYS = 14;
/** Keep the requested first-subscription trial on Growth only. */
export function trialDaysFor(subscribedBefore: boolean, priceId: string = "growth_monthly"): number {
  return !subscribedBefore && priceId === "growth_monthly" ? TRIAL_DAYS : 0;
}
export type PlanPriceId = (typeof PLANS)[number]["priceId"];
export const PLAN_PRICE_IDS = PLANS.map((p) => p.priceId) as [PlanPriceId, ...PlanPriceId[]];

export function planForPrice(priceId: string | null | undefined) {
  return PLANS.find((p) => p.priceId === priceId) ?? null;
}

export type SubscriptionState = {
  status: string;
  price_id: string;
  current_period_end: string | null;
};

/** A subscription gives access while paid, trialing, retrying a failed payment, or canceled but still inside the paid period. */
export function hasAccess(sub: SubscriptionState | null | undefined, now = new Date()): boolean {
  if (!sub) return false;
  const end = sub.current_period_end ? new Date(sub.current_period_end) : null;
  const inPeriod = end === null || end > now;
  if (["active", "trialing", "past_due"].includes(sub.status)) return inPeriod;
  if (sub.status === "canceled") return end !== null && end > now;
  return false;
}

/** 0 = no plan, 1 = Starter, 2 = Growth, 3 = Professional. */
export function activeTier(sub: SubscriptionState | null | undefined, now = new Date()): number {
  return hasAccess(sub, now) ? (planForPrice(sub?.price_id)?.tier ?? 0) : 0;
}

/** Lowest plan level for each locked feature, taken from the pricing cards. */
export const REQUIRED_TIER = {
  addBusinessInfo: 1, // Starter: "AI answers from your business information"
  websiteWidget: 2, // Growth: "Chat widget for your website"
  editBusinessInfo: 2, // Growth: "Editable business knowledge" (owner decision: Growth and Whop customers can update answers)
} as const;
export type LockedFeature = keyof typeof REQUIRED_TIER;

export function canUse(feature: LockedFeature, tier: number): boolean {
  return tier >= REQUIRED_TIER[feature];
}

export function planForTier(tier: number) {
  return PLANS.find((p) => p.tier === tier) ?? null;
}

/** Owner's rule: an active Whop membership ($99/month "Klyvanta ChatBuddy") unlocks the Growth plan's features. */
export const WHOP_TIER = 2;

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
 * business needs an owner whose plan includes the website widget (the admin is exempt), once
 * checkout is available.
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
