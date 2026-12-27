import { PLAN, TRIAL_DAYS } from "@/lib/plans";

/** The one offer's wording, shared by Home, Pricing and checkout so they never disagree. */
export const OFFER = {
  ...PLAN,
  trialDays: TRIAL_DAYS,
  priceLine: `$${PLAN.price}/month after a ${TRIAL_DAYS}-day free trial. Cancel anytime.`,
  description: "Everything ChatBuddy does, in one plan.",
  features: [
    "Chat widget for your website",
    "Answers from your business knowledge",
    "Saved conversations",
    "Lead email alerts",
    "Appointment requests",
    "Inquiry dashboard with new, contacted and completed statuses",
    "Setup done for you",
  ],
};
