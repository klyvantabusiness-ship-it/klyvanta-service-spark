import { Link, useHydrated } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ArrowUpRight, Check, MessageCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const plans = [
  {
    name: "Starter",
    price: 49,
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
    price: 99,
    description: "More ways to connect. More room to grow.",
    features: [
      "Everything proposed in Starter",
      "Separate saved customer conversations",
      "Customer inquiry capture",
      "Appointment request capture",
      "Chat widget for your website",
    ],
  },
  {
    name: "Professional",
    price: 199,
    description: "A complete view of your customer connections.",
    features: [
      "Everything proposed in Growth",
      "Private admin inquiry dashboard",
      "New, contacted, and completed statuses",
      "Inquiry status filters",
      "Editable business knowledge",
    ],
  },
];

export function Pricing() {
  const hydrated = useHydrated();
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Link to="/" className="flex items-center gap-3" aria-label="Klyvanta home">
            <img src="/favicon.svg" alt="" className="size-10 shrink-0" />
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
        <div
          role="note"
          className="mx-auto mt-8 max-w-2xl rounded-xl border border-border bg-card px-5 py-4 text-center text-sm leading-6 text-muted-foreground"
        >
          <strong className="font-medium text-foreground">
            Plan preview — payments are not active.
          </strong>{" "}
          Features below are proposed and awaiting confirmation. No subscription starts and no
          payment is collected.
        </div>
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {plans.map((plan) => {
            const recommended = plan.name === "Growth";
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
                  Billed monthly when subscriptions launch
                </p>
                <Button
                  className="mt-7 w-full"
                  variant={recommended ? "default" : "outline"}
                  aria-label={`Get Started with ${plan.name}`}
                  disabled={!hydrated}
                  onClick={() => setSelected(plan.name)}
                >
                  Get Started
                  <ArrowUpRight size={16} />
                </Button>
                <div className="mt-7 border-t border-border pt-6">
                  <p className="mb-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Proposed features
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
            See ChatBuddy in action while subscription checkout is being prepared.
          </p>
          <Button asChild variant="outline" className="mt-5">
            <Link to="/">
              Explore ChatBuddy
              <ArrowUpRight size={16} />
            </Link>
          </Button>
        </section>
        <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
          <span>Klyvanta ChatBuddy · Helpful conversations. Happy customers.</span>
          <Link to="/" className="inline-flex items-center gap-2 hover:text-foreground">
            <ArrowLeft size={14} />
            Back to workspace
          </Link>
        </footer>
      </main>
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected} plan preview</DialogTitle>
            <DialogDescription>
              Subscriptions are not available yet. This button does not activate a plan, collect
              payment, or save a signup. The displayed features are proposed and still need
              confirmation.
            </DialogDescription>
          </DialogHeader>
          <Button onClick={() => setSelected(null)}>Got it</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
