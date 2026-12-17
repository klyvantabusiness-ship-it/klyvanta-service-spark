export const PLANS = [
  { name: "Starter", priceId: "starter_monthly", price: 49, tier: 1 },
  { name: "Growth", priceId: "growth_monthly", price: 99, tier: 2 },
  { name: "Professional", priceId: "professional_monthly", price: 199, tier: 3 },
] as const;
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
  editBusinessInfo: 3, // Professional: "Editable business knowledge"
} as const;
export type LockedFeature = keyof typeof REQUIRED_TIER;

export function canUse(feature: LockedFeature, tier: number): boolean {
  return tier >= REQUIRED_TIER[feature];
}

export function planForTier(tier: number) {
  return PLANS.find((p) => p.tier === tier) ?? null;
}
