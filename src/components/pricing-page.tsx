import { LOGO_URL } from "@/lib/logo";
import { BusinessHours } from "@/components/business-hours";
import { Link, useHydrated } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowUpRight, Check, MessageCircle, Sparkles } from "lucide-react";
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
import { cancelSubscription, changePlanAtRenewal } from "@/lib/payments.functions";
import { PLANS, planForPrice } from "@/lib/plans";
import { useSession } from "@/lib/session-context";

const formatDate = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
    : "the end of the paid month";

const planCopy = [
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
const plans = PLANS.map((plan) => ({
  ...plan,
  ...planCopy.find((copy) => copy.name === plan.name)!,
}));
type Plan = (typeof plans)[number];
type Action = { kind: "preview" | "signin" | "checkout" | "switch" | "cancel"; plan: Plan };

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
  const changeFn = useServerFn(changePlanAtRenewal);
  const settle = (result: { ok: true } | { error: string }) => {
    if ("error" in result) {
      setFailure(result.error);
      return;
    }
    void sub.refetch();
    close();
  };
  const cancel = useMutation({ mutationFn: () => cancelFn(), onSuccess: settle });
  const change = useMutation({
    mutationFn: (priceId: Plan["priceId"]) => changeFn({ data: { priceId } }),
    onSuccess: settle,
  });
  const current = sub.plan;
  const ending =
    sub.active &&
    (sub.subscription?.cancel_at_period_end || sub.subscription?.status === "canceled");
  const next = planForPrice(sub.subscription?.scheduled_price_id);
  const periodEnd = formatDate(sub.subscription?.current_period_end);
  function choose(plan: Plan) {
    setFailure("");
    if (!sub.paymentsOpen) setAction({ kind: "preview", plan });
    else if (!user) setAction({ kind: "signin", plan });
    else if (!current) setAction({ kind: "checkout", plan });
    else setAction({ kind: "switch", plan });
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
              Workspace
            </Link>
            <Link to="/pricing" aria-current="page" className="text-primary">
              Pricing
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pt-12 pb-16 sm:px-8 sm:pt-16">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-secondary px-4 py-2 text-xs font-medium text-primary">
            <MessageCircle size={15} aria-hidden="true" />
            Small chat. Big possibilities.
          </span>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl">
            A little more help.
            <br />
            <span className="text-primary">A lot more possibility.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-base leading-7 text-muted-foreground">
            Choose the right fit for your business and give every customer a friendly place to
            start.
          </p>
          <span className="mt-7 inline-flex rounded-full border border-border bg-card px-5 py-2 text-sm font-medium">
            Monthly billing
          </span>
        </div>
        {!sub.paymentsOpen ? (
          <div
            role="note"
            className="mx-auto mt-8 max-w-2xl rounded-xl border border-border bg-card px-5 py-4 text-center text-sm leading-6 text-muted-foreground"
          >
            <strong className="font-medium text-foreground">Subscriptions are not open yet.</strong>{" "}
            No subscription starts and no payment is collected.
          </div>
        ) : current ? (
          <div
            role="status"
            className="mx-auto mt-8 max-w-2xl rounded-xl border border-border bg-card px-5 py-4 text-center text-sm leading-6 text-muted-foreground"
          >
            <strong className="font-medium text-foreground">
              You're on the {current.name} plan.
            </strong>{" "}
            {ending
              ? `It was cancelled and stays active until ${periodEnd}.`
              : next
                ? `It switches to ${next.name} on ${periodEnd}.`
                : `It renews on ${periodEnd}.`}
          </div>
        ) : sub.whop ? (
          <div
            role="status"
            className="mx-auto mt-8 max-w-2xl rounded-xl border border-border bg-card px-5 py-4 text-center text-sm leading-6 text-muted-foreground"
          >
            <strong className="font-medium text-foreground">Your Whop membership is active.</strong>{" "}
            It includes everything in Growth, so you don't need a plan here. It is managed on Whop.
          </div>
        ) : null}
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {plans.map((plan) => {
            const recommended = plan.name === "Growth";
            const isCurrent = current?.priceId === plan.priceId;
            const isNext = next?.priceId === plan.priceId;
            const label = !current
              ? "Get Started"
              : isCurrent
                ? next
                  ? "Keep this plan"
                  : "Current plan"
                : isNext
                  ? `Starts ${periodEnd}`
                  : "Switch at renewal";
            const blocked = !!current && (ending || isNext || (isCurrent && !next));
            return (
              <article
                key={plan.name}
                aria-labelledby={`plan-${plan.name}`}
                className={`relative flex flex-col rounded-2xl border bg-card p-7 sm:p-8 ${recommended ? "border-primary ring-2 ring-primary/15 shadow-lg shadow-primary/10" : "border-border"}`}
              >
                {recommended && (
                  <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground">
                    <Sparkles size={13} aria-hidden="true" />
                    Recommended
                  </span>
                )}
                <h2 id={`plan-${plan.name}`} className="mt-2 text-xl font-semibold">
                  {plan.name}
                </h2>
                <p className="mt-2 min-h-12 text-sm leading-6 text-muted-foreground">
                  {plan.description}
                </p>
                <p className="mt-6 flex items-baseline gap-1">
                  <span className="text-5xl font-semibold tracking-tight">${plan.price}</span>
                  <span className="text-sm text-muted-foreground">/month</span>
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {sub.paymentsOpen ? "Billed monthly" : "Billed monthly when subscriptions launch"}
                </p>
                <Button
                  className="mt-7 w-full"
                  variant="default"
                  aria-label={`${label} — ${plan.name}`}
                  disabled={!hydrated || !ready || (!!user && sub.loading) || blocked}
                  onClick={() => choose(plan)}
                >
                  {label}
                  {!blocked && <ArrowUpRight size={16} />}
                </Button>
                {isCurrent && !ending && (
                  <button
                    type="button"
                    className="mt-3 text-xs text-muted-foreground underline hover:text-foreground"
                    onClick={() => setAction({ kind: "cancel", plan })}
                  >
                    Cancel plan
                  </button>
                )}
                <div className="mt-7 border-t border-border pt-6">
                  <p className="mb-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    {sub.paymentsOpen ? "Included" : "Proposed features"}
                  </p>
                  <ul className="space-y-4">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3 text-sm leading-6">
                        <Check
                          className="mt-1 shrink-0 text-primary"
                          size={16}
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
        <section className="mt-12 rounded-2xl border border-border bg-secondary/50 px-6 py-8 text-center">
          <h2 className="text-xl font-semibold tracking-tight">
            Meet your next customer-service sidekick.
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            See ChatBuddy in action before you choose a plan.
          </p>
          <Button asChild variant="outline" className="mt-5">
            <Link to="/">
              Explore ChatBuddy
              <ArrowUpRight size={16} />
            </Link>
          </Button>
        </section>
        <footer role="contentinfo" className="mt-10 flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="space-y-4">
            <span>Klyvanta ChatBuddy · Helpful conversations. Happy customers.</span>
            <BusinessHours />
          </div>
          <div className="flex flex-wrap gap-4">
            <Link to="/privacy-policy" className="text-sm hover:text-primary hover:underline">Privacy Policy</Link>
            <Link to="/terms-of-service" className="text-sm hover:text-primary hover:underline">Terms of Service</Link>
            <Link to="/" className="inline-flex items-center gap-2 hover:text-foreground">
              <ArrowLeft size={14} />
              Back to workspace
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
            className={
              action.kind === "checkout" ? "max-h-[92vh] max-w-xl overflow-y-auto p-4 sm:p-6" : ""
            }
          >
            {action.kind === "preview" && (
              <>
                <DialogHeader>
                  <DialogTitle>{action.plan.name} plan preview</DialogTitle>
                  <DialogDescription>
                    Subscriptions are not available yet. This button does not activate a plan,
                    collect payment, or save a signup.
                  </DialogDescription>
                </DialogHeader>
                <Button onClick={close}>Got it</Button>
              </>
            )}
            {action.kind === "signin" && (
              <>
                <DialogHeader>
                  <DialogTitle>Sign in to subscribe</DialogTitle>
                  <DialogDescription>
                    Your {action.plan.name} plan is linked to your account. After signing in, return
                    to Pricing and choose your plan.
                  </DialogDescription>
                </DialogHeader>
                <SignIn />
              </>
            )}
            {action.kind === "checkout" && (
              <>
                <DialogHeader>
                  <DialogTitle>Subscribe to {action.plan.name}</DialogTitle>
                  <DialogDescription>
                    ${action.plan.price} per month, billed monthly. Cancel any time; your plan stays
                    active until the paid month ends.
                  </DialogDescription>
                </DialogHeader>
                <StripeEmbeddedCheckout priceId={action.plan.priceId} />
              </>
            )}
            {action.kind === "switch" && (
              <>
                <DialogHeader>
                  <DialogTitle>
                    {action.plan.priceId === current?.priceId
                      ? `Keep ${action.plan.name}`
                      : `Switch to ${action.plan.name}`}
                  </DialogTitle>
                  <DialogDescription>
                    {action.plan.priceId === current?.priceId
                      ? `Your planned change is withdrawn and ${action.plan.name} keeps renewing.`
                      : `You stay on ${current?.name} until ${periodEnd}. From then on you're on ${action.plan.name} at $${action.plan.price} per month.`}
                  </DialogDescription>
                </DialogHeader>
                {failure && (
                  <p role="alert" className="text-sm text-destructive">
                    {failure}
                  </p>
                )}
                <Button
                  disabled={change.isPending}
                  onClick={() => change.mutate(action.plan.priceId)}
                >
                  {change.isPending ? "Saving…" : "Confirm"}
                </Button>
              </>
            )}
            {action.kind === "cancel" && (
              <>
                <DialogHeader>
                  <DialogTitle>Cancel {action.plan.name}?</DialogTitle>
                  <DialogDescription>
                    You keep {action.plan.name} until {periodEnd}. After that it ends and you are
                    not charged again.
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
