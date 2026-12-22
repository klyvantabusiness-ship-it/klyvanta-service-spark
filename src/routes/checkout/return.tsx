import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PaymentTestModeBanner } from "@/components/payment-test-mode-banner";
import { useSubscription } from "@/hooks/use-subscription";

export const Route = createFileRoute("/checkout/return")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>): { session_id?: string } => {
    const id = search["session_id"];
    return typeof id === "string" ? { session_id: id } : {};
  },
  head: () => ({
    meta: [
      { title: "Subscription | Klyvanta ChatBuddy" },
      { name: "description", content: "Your Klyvanta ChatBuddy subscription status." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Subscription | Klyvanta ChatBuddy" },
      { property: "og:description", content: "Your Klyvanta ChatBuddy subscription status." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CheckoutReturn,
});

function CheckoutReturn() {
  const { session_id: sessionId } = Route.useSearch();
  const { plan, active, refetch } = useSubscription();
  // The plan is saved by a payment notification that can arrive a few seconds after checkout.
  useEffect(() => {
    if (!sessionId || active) return;
    const timer = setInterval(() => void refetch(), 2000);
    const stop = setTimeout(() => clearInterval(timer), 30000);
    return () => {
      clearInterval(timer);
      clearTimeout(stop);
    };
  }, [sessionId, active, refetch]);
  return (
    <div className="min-h-screen bg-background">
      <PaymentTestModeBanner />
      <main className="mx-auto flex max-w-lg flex-col items-center px-5 py-20 text-center">
        {sessionId ? (
          <>
            <CheckCircle2 className="text-primary" size={44} aria-hidden="true" />
            <h1 className="mt-5 text-3xl font-semibold tracking-tight">Thank you!</h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground" role="status">
              {active && plan
                ? `Your ${plan.name} plan is active.`
                : "Checkout is complete. We're confirming your plan — this usually takes a few seconds."}
            </p>
          </>
        ) : (
          <>
            <h1 className="text-3xl font-semibold tracking-tight">No checkout found</h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Choose a plan to get started.
            </p>
          </>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link to="/">Go to workspace</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/pricing">View plans</Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
