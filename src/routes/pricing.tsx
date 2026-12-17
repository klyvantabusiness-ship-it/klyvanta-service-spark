import { createFileRoute } from "@tanstack/react-router";
import { Pricing } from "@/components/pricing-page";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing | Klyvanta ChatBuddy" },
      {
        name: "description",
        content:
          "Explore Klyvanta's monthly Starter, Growth, and Professional plans. Subscription checkout is not yet available.",
      },
      { property: "og:title", content: "Simple monthly pricing | Klyvanta ChatBuddy" },
      {
        property: "og:description",
        content:
          "Starter $49/month, Growth $99/month, and Professional $199/month. Find the right fit for your business.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Pricing,
});
