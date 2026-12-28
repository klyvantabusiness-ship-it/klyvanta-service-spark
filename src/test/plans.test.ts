import { describe, expect, it } from "vitest";
import { PLANS, trialDaysFor, planForPrice, activeTier, canUse, combinedTier, hasAccess, whopGrantsAccess } from "@/lib/plans";
import { isPreviewHost } from "@/lib/payments-env.server";

const now = new Date("2026-12-17T12:00:00Z");
const future = "2027-01-10T00:00:00Z";
const past = "2026-12-01T00:00:00Z";
const sub = (status: string, price_id: string, current_period_end: string | null) => ({
  status,
  price_id,
  current_period_end,
});

describe("Subscription plans", () => {
  it("charges $49, $99 and $199 a month", () => {
    expect(PLANS.map((p) => [p.name, p.price])).toEqual([
      ["Starter", 49],
      ["Growth", 99],
      ["Professional", 199],
    ]);
  });

  it("maps each checkout price to the correct monthly plan", () => {
    expect(["starter_monthly", "growth_monthly", "professional_monthly"].map(id => planForPrice(id)?.price)).toEqual([49, 99, 199]);
    expect(planForPrice("unknown")).toBeNull();
  });
  it("keeps the 14-day first-subscription trial on Growth only", () => {
    expect(trialDaysFor(false, "growth_monthly")).toBe(14);
    expect(trialDaysFor(true, "growth_monthly")).toBe(0);
    expect(trialDaysFor(false, "starter_monthly")).toBe(0);
    expect(trialDaysFor(false, "professional_monthly")).toBe(0);
  });

  it("keeps a cancelled plan until the paid month ends, then removes it", () => {
    expect(hasAccess(sub("canceled", "growth_monthly", future), now)).toBe(true);
    expect(hasAccess(sub("canceled", "growth_monthly", past), now)).toBe(false);
    expect(hasAccess(sub("active", "growth_monthly", future), now)).toBe(true);
    expect(hasAccess(sub("unpaid", "growth_monthly", future), now)).toBe(false);
    expect(hasAccess(null, now)).toBe(false);
  });

  it("unlocks each feature only on its plan or a higher one", () => {
    const tier = (price: string) => activeTier(sub("active", price, future), now);
    expect(canUse("addBusinessInfo", 0)).toBe(false);
    expect(canUse("addBusinessInfo", tier("starter_monthly"))).toBe(true);
    expect(canUse("websiteWidget", tier("starter_monthly"))).toBe(false);
    expect(canUse("websiteWidget", tier("growth_monthly"))).toBe(true);
    expect(canUse("editBusinessInfo", tier("starter_monthly"))).toBe(false);
    expect(canUse("editBusinessInfo", tier("growth_monthly"))).toBe(true);
    expect(canUse("editBusinessInfo", tier("professional_monthly"))).toBe(true);
    expect(canUse("websiteWidget", tier("professional_monthly"))).toBe(true);
    expect(activeTier(sub("canceled", "professional_monthly", past), now)).toBe(0);
  });

  it("allows test payments only on preview hosts, never on the public site", () => {
    for (const h of [
      "localhost",
      "id-preview--00330557-3fb8-434b-b8e3-d00fb1e9a819.lovable.app",
      "project--00330557-3fb8-434b-b8e3-d00fb1e9a819-dev.lovable.app",
    ])
      expect(isPreviewHost(h)).toBe(true);
    for (const h of [
      "klyvanta-service-spark.lovable.app",
      "project--00330557-3fb8-434b-b8e3-d00fb1e9a819.lovable.app",
      "www.klyvanta.com",
    ])
      expect(isPreviewHost(h)).toBe(false);
  });

  it("gives an active Whop membership Growth features and removes them when it ends", () => {
    const whop = (status: string, end: string | null) =>
      whopGrantsAccess({ status, current_period_end: end }, now);
    expect(whop("active", future)).toBe(true);
    expect(whop("trialing", future)).toBe(true);
    expect(whop("canceled", future)).toBe(false);
    expect(whop("expired", future)).toBe(false);
    expect(whop("active", past)).toBe(false);
    expect(whopGrantsAccess(null, now)).toBe(false);
    const tier = combinedTier(0, true);
    expect(canUse("addBusinessInfo", tier)).toBe(true);
    expect(canUse("websiteWidget", tier)).toBe(true);
    expect(canUse("editBusinessInfo", tier)).toBe(true);
    expect(canUse("websiteWidget", combinedTier(0, false))).toBe(false);
    expect(combinedTier(3, true)).toBe(3);
  });
});

import { WHOP_TIER, chatbotActive } from "@/lib/plans";
describe("Website chatbot subscription check", () => {
  const paying = { isDemo: false, paymentsOpen: true, ownerIsAdmin: false };
  it("answers only for businesses on Growth ($99) or higher, including the Whop membership level", () => {
    expect(chatbotActive({ ...paying, tier: 0 })).toBe(false);
    expect(chatbotActive({ ...paying, tier: 1 })).toBe(false);
    expect(chatbotActive({ ...paying, tier: WHOP_TIER })).toBe(true);
    expect(chatbotActive({ ...paying, tier: 3 })).toBe(true);
  });
  it("keeps Klyvanta's own sample and the admin's business on without a plan", () => {
    expect(chatbotActive({ ...paying, isDemo: true, tier: 0 })).toBe(true);
    expect(chatbotActive({ ...paying, ownerIsAdmin: true, tier: 0 })).toBe(true);
  });
});
