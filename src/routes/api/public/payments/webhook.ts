import { createFileRoute } from "@tanstack/react-router";
import { type StripeEnv, verifyWebhook } from "@/lib/stripe.server";
import { handleStripeEvent } from "@/lib/subscriptions.server";

// Public by design: the payment provider cannot sign in, so every request is
// authenticated by its signature instead.
export const Route = createFileRoute("/api/public/payments/webhook")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawEnv = new URL(request.url).searchParams.get("env");
        if (rawEnv !== "sandbox" && rawEnv !== "live") {
          return Response.json({ received: true, ignored: "invalid env" });
        }
        const env: StripeEnv = rawEnv;
        try {
          const event = await verifyWebhook(request, env);
          await handleStripeEvent(event, env);
          return Response.json({ received: true });
        } catch (e) {
          console.error("Payments webhook error:", e instanceof Error ? e.message : e);
          return new Response("Webhook error", { status: 400 });
        }
      },
    },
  },
});
