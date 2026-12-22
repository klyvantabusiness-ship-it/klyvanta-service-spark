import { createFileRoute } from "@tanstack/react-router";

// Public by design: Whop cannot sign in, so every request is authenticated by its signature.
export const Route = createFileRoute("/api/public/whop/webhook")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { verifyWhopWebhook, handleWhopEvent } = await import("@/lib/whop.server");
        const body = await request.text();
        let event;
        try {
          event = await verifyWhopWebhook(
            request.headers,
            body,
            process.env["WHOP_WEBHOOK_SECRET"] ?? "",
          );
        } catch (e) {
          console.error("Whop webhook refused:", e instanceof Error ? e.message : e);
          return new Response("Invalid signature", { status: 401 });
        }
        try {
          await handleWhopEvent(event);
          return Response.json({ received: true });
        } catch (e) {
          // A failure here makes Whop retry, so a missed update is delivered again.
          console.error("Whop webhook error:", e instanceof Error ? e.message : e);
          return new Response("Webhook error", { status: 500 });
        }
      },
    },
  },
});
