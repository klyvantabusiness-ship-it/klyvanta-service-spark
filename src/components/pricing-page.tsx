import { LOGO_URL } from "@/lib/logo";
import { BusinessHours } from "@/components/business-hours";
import { Link, useHydrated } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowUpRight, Check, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PaymentTestModeBanner } from "@/components/payment-test-mode-banner";
import { SignIn } from "@/components/sign-in";
import { StripeEmbeddedCheckout } from "@/components/stripe-embedded-checkout";
import { useSubscription } from "@/hooks/use-subscription";
import { cancelSubscription } from "@/lib/payments.functions";
import { OFFER } from "@/lib/plan-copy";
import { useSession } from "@/lib/session-context";

const formatDate = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
    : "the end of the paid month";

type Action = "preview" | "signin" | "checkout" | "cancel";

export function Pricing() {
  const hydrated = useHydrated();
  const { user, ready } = useSession();
  const sub = useSubscription();
  const [action, setAction] = useState<Action | null>(null);
  const [failure, setFailure] = useState("");
  const close = () => {
    setAction(null);
    setFailure("");
  };
  const cancelFn = useServerFn(cancelSubscription);
  const cancel = useMutation({
    mutationFn: () => cancelFn(),
    onSuccess: (result) => {
      if ("error" in result) {
        setFailure(result.error);
        return;
      }
      void sub.refetch();
      close();
    },
  });
  const current = sub.plan;
  const trialing = sub.active && sub.subscription?.status === "trialing";
  const ending =
    sub.active &&
    (sub.subscription?.cancel_at_period_end || sub.subscription?.status === "canceled");
  const periodEnd = formatDate(sub.subscription?.current_period_end);
  // The free trial is for a first subscription; someone who subscribed before starts paying at once.
  const trial = !sub.subscription;
  const whopOnly = !current && !!sub.whop;
  const label = current
    ? "Current plan"
    : whopOnly
      ? "Included with your Whop membership"
      : trial
        ? "Start free trial"
        : "Subscribe";
  function choose() {
    setFailure("");
    if (!sub.paymentsOpen) setAction("preview");
    else if (!user) setAction("signin");
    else setAction("checkout");
  }
  return (
    <div className="min-h-screen bg-background">
      <PaymentTestModeBanner />
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Link to="/" className="flex items-center gap-3" aria-label="Klyvanta home">
            <img src={LOGO_URL} alt="" className="size-10 shrink-0" />
            <div className="text-lg font-semibold tracking-tight">
              Klyvanta<span className="text-primary">.</span>
              <span className="block text-[10px] tracking-[0.2em] text-muted-foreground">
                CHATBUDDY
              </span>
            </div>
          </Link>
          <nav
            aria-label="Website navigation"
            className="flex items-center gap-5 text-sm font-medium"
          >
            <Link to="/" className="text-muted-foreground hover:text-foreground">
              Home
            </Link>
            <Link to="/pricing" aria-current="page" className="text-primary">
              Pricing
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 pt-12 pb-16 sm:px-8 sm:pt-16">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-secondary px-4 py-2 text-xs font-medium text-primary">
            <MessageCircle size={15} aria-hidden="true" />
            One simple offer
          </span>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl">
            One plan. <span className="text-primary">Everything included.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-base leading-7 text-muted-foreground">
            {OFFER.priceLine}
          </p>
        </div>
        {!sub.paymentsOpen ? (
          <div
            role="note"
            className="mt-8 rounded-xl border border-border bg-card px-5 py-4 text-center text-sm leading-6 text-muted-foreground"
          >
            <strong className="font-medium text-foreground">Subscriptions are not open yet.</strong>{" "}
            No subscription starts and no payment is collected.
          </div>
        ) : current ? (
          <div
            role="status"
            className="mt-8 rounded-xl border border-border bg-card px-5 py-4 text-center text-sm leading-6 text-muted-foreground"
          >
            <strong className="font-medium text-foreground">
              {trialing ? "Your free trial is active." : "Your plan is active."}
            </strong>{" "}
            {ending
              ? `It was cancelled and stays active until ${periodEnd}.`
              : trialing
                ? `Your first $${OFFER.price} payment is on ${periodEnd} unless you cancel before then.`
                : `It renews on ${periodEnd}.`}
          </div>
        ) : whopOnly ? (
          <div
            role="status"
            className="mt-8 rounded-xl border border-border bg-card px-5 py-4 text-center text-sm leading-6 text-muted-foreground"
          >
            <strong className="font-medium text-foreground">Your Whop membership is active.</strong>{" "}
            It includes everything in this plan, so you don't need to subscribe here. It is managed
            on Whop.
          </div>
        ) : null}
        <article
          aria-labelledby="plan-name"
          className="mt-10 rounded-2xl border border-primary bg-card p-7 ring-2 ring-primary/15 sm:p-9"
        >
          <h2 id="plan-name" className="text-xl font-semibold">
            Klyvanta {OFFER.name}
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{OFFER.description}</p>
          <p className="mt-6 flex items-baseline gap-1">
            <span className="text-5xl font-semibold tracking-tight">${OFFER.price}</span>
            <span className="text-sm text-muted-foreground">/month</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {OFFER.trialDays}-day free trial. Cancel anytime.
          </p>
          <Button
            className="mt-7 w-full"
            disabled={!hydrated || !ready || (!!user && sub.loading) || !!current || whopOnly}
            onClick={choose}
          >
            {label}
            {!current && !whopOnly && <ArrowUpRight size={16} />}
          </Button>
          {current && !ending && (
            <button
              type="button"
              className="mt-3 text-xs text-muted-foreground underline hover:text-foreground"
              onClick={() => setAction("cancel")}
            >
              Cancel plan
            </button>
          )}
          <div className="mt-7 border-t border-border pt-6">
            <p className="mb-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Included
            </p>
            <ul className="space-y-4">
              {OFFER.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm leading-6">
                  <Check className="mt-1 shrink-0 text-primary" size={16} aria-hidden="true" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>
        <footer role="contentinfo" className="mt-10 flex flex-wrap items-start justify-between gap-4 text-xs text-muted-foreground">
          <div className="space-y-4">
            <span>Klyvanta ChatBuddy · Helpful conversations. Happy customers.</span>
            <BusinessHours />
          </div>
          <div className="flex flex-wrap gap-4">
            <Link to="/privacy-policy" className="text-sm hover:text-primary hover:underline">Privacy Policy</Link>
            <Link to="/terms-of-service" className="text-sm hover:text-primary hover:underline">Terms of Service</Link>
            <Link to="/" className="inline-flex items-center gap-2 hover:text-foreground">
              <ArrowLeft size={14} />
              Back to home
            </Link>
          </div>
        </footer>
      </main>
      <Dialog
        open={action !== null}
        onOpenChange={(open) => {
          if (!open) close();
        }}
      >
        {action && (
          <DialogContent
            className={action === "checkout" ? "max-h-[92vh] max-w-xl overflow-y-auto p-4 sm:p-6" : ""}
          >
            {action === "preview" && (
              <>
                <DialogHeader>
                  <DialogTitle>Plan preview</DialogTitle>
                  <DialogDescription>
                    Subscriptions are not available yet. This button does not activate a plan,
                    collect payment, or save a signup.
                  </DialogDescription>
                </DialogHeader>
                <Button onClick={close}>Got it</Button>
              </>
            )}
            {action === "signin" && (
              <>
                <DialogHeader>
                  <DialogTitle>Sign in to start</DialogTitle>
                  <DialogDescription>
                    Your plan is linked to your account. After signing in, return to Pricing and
                    start your plan.
                  </DialogDescription>
                </DialogHeader>
                <SignIn />
              </>
            )}
            {action === "checkout" && (
              <>
                <DialogHeader>
                  <DialogTitle>{trial ? "Start your free trial" : "Subscribe"}</DialogTitle>
                  <DialogDescription>
                    {trial
                      ? `${OFFER.trialDays}-day free trial, then $${OFFER.price} per month. You are not charged until the trial ends, and you can cancel anytime.`
                      : `$${OFFER.price} per month, billed monthly. Cancel anytime; your plan stays active until the paid month ends.`}
                  </DialogDescription>
                </DialogHeader>
                <StripeEmbeddedCheckout priceId={OFFER.priceId} />
              </>
            )}
            {action === "cancel" && (
              <>
                <DialogHeader>
                  <DialogTitle>Cancel your plan?</DialogTitle>
                  <DialogDescription>
                    {trialing
                      ? `Your free trial stays active until ${periodEnd}. After that it ends and you are not charged.`
                      : `You keep your plan until ${periodEnd}. After that it ends and you are not charged again.`}
                  </DialogDescription>
                </DialogHeader>
                {failure && (
                  <p role="alert" className="text-sm text-destructive">
                    {failure}
                  </p>
                )}
                <Button
                  variant="destructive"
                  disabled={cancel.isPending}
                  onClick={() => cancel.mutate()}
                >
                  {cancel.isPending ? "Cancelling…" : "Cancel plan"}
                </Button>
              </>
            )}
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
