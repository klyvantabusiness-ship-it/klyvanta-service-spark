import { createFileRoute } from "@tanstack/react-router";
import { Pricing } from "@/components/pricing-page";

export const Route = createFileRoute("/pricing")({
  staticData: { sitemap: true },
  head: () => ({
    links: [{ rel: "canonical", href: "https://avxro.com/pricing" }],
    meta: [
      { title: "Pricing | Avxro One" },
      {
        name: "description",
        content:
          "Avxro One's monthly Starter, Growth, and Professional plans for small-business customer service.",
      },
      { property: "og:title", content: "Simple monthly pricing | Avxro One" },
      {
        property: "og:description",
        content:
          "Starter $49/month, Growth $99/month, and Professional $199/month. Find the right fit for your business.",
      },
      { property: "og:url", content: "https://avxro.com/pricing" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Pricing,
});
