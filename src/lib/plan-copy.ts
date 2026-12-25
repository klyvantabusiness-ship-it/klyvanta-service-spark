import { PLANS } from "@/lib/plans";

/** Descriptions and feature lists for each plan, shared by Home and Pricing so they never disagree. */
const PLAN_COPY = [
  {
    name: "Starter",
    description: "A friendly first step for your business.",
    features: [
      "AI answers from your business information",
      "Services, pricing, and business hours",
      "Customer name, email, and phone capture",
      "Mobile-friendly customer chat",
    ],
  },
  {
    name: "Growth",
    description: "More ways to connect. More room to grow.",
    features: [
      "Everything proposed in Starter",
      "Separate saved customer conversations",
      "Customer inquiry capture",
      "Appointment request capture",
      "Chat widget for your website",
      "Editable business knowledge",
    ],
  },
  {
    name: "Professional",
    description: "A complete view of your customer connections.",
    features: [
      "Everything proposed in Growth",
      "Private admin inquiry dashboard",
      "New, contacted, and completed statuses",
      "Inquiry status filters",
    ],
  },
];

export const PLANS_WITH_COPY = PLANS.map((plan) => ({
  ...plan,
  ...PLAN_COPY.find((copy) => copy.name === plan.name)!,
}));
