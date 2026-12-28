import { LOGO_URL } from "@/lib/logo";
import { useState } from "react";
import { Link, useHydrated } from "@tanstack/react-router";
import { ArrowRight, Check, Mail, MessageCircle, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BusinessHours } from "@/components/business-hours";
import { DemoRequestForm } from "@/components/demo-request-form";
import { CONTACT_EMAIL } from "@/lib/contact";
import { OFFER } from "@/lib/plan-copy";

const STEPS = [
  {
    title: "We set it up for you",
    text: "Send us your services, prices and hours. We add them to your ChatBuddy, so it answers the way your business does.",
  },
  {
    title: "It answers your website visitors",
    text: "Visitors ask about move-out cleans, deep cleans or pricing and get answers from your information, any time of day.",
  },
  {
    title: "You get their contact details by email",
    text: "When a visitor leaves a quote request, you get an email with their name, email, phone, message and preferred date.",
  },
];

const FAQ = [
  [
    "What happens when someone asks for a quote at 10 PM?",
    "ChatBuddy is on your website 24/7. It answers from your business information and offers to take the visitor's contact details, then emails them to you. A quote request is not a confirmed booking: you follow up.",
  ],
  [
    "Where do the answers come from?",
    "From the business information saved for your company: services, prices, hours and common questions. If something isn't covered, ChatBuddy offers to take a request instead of guessing.",
  ],
  [
    "Do I have to set it up myself?",
    "No. Setup is included. ChatBuddy goes on your existing website with one line of code.",
  ],
  ["What does it cost?", OFFER.priceLine],
] as const;

export function SalesPage({ onSignIn }: { onSignIn: () => void }) {
  const hydrated = useHydrated();
  const [open, setOpen] = useState(false);
  const demoButton = (extra = "") => (
    <Button size="lg" className={extra} disabled={!hydrated} onClick={() => setOpen(true)}>
      Get my free demo
      <ArrowRight size={16} aria-hidden="true" />
    </Button>
  );
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-4 sm:px-8">
          <Link to="/" className="flex min-w-0 items-center gap-3" aria-label="AVXRO home">
          <img src={LOGO_URL} alt="" width={40} height={40} className="size-10 shrink-0 object-contain" />
              <span className="truncate text-base font-semibold tracking-tight">
              AVXRO<span className="text-primary">.</span>{" "}
              <span className="text-muted-foreground">ChatBuddy</span>
            </span>
          </Link>
          <nav aria-label="Website navigation" className="flex shrink-0 items-center gap-2 text-sm">
            <Link to="/pricing" className="px-2 font-medium text-muted-foreground hover:text-foreground">
              Pricing
            </Link>
            <Button variant="outline" size="sm" disabled={!hydrated} onClick={onSignIn}>
              Sign in
            </Button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 sm:px-8">
        <section className="grid items-center gap-10 py-12 sm:py-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-secondary px-3 py-1.5 text-xs font-medium text-primary">
              <Moon size={13} aria-hidden="true" />
              For residential cleaning companies
            </p>
            <h1 className="mt-6 text-4xl leading-[1.05] sm:text-6xl">
              Stop losing quote requests after hours.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
              ChatBuddy answers your website visitors and emails you their contact details.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              {demoButton()}
              <Link to="/pricing" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
                See pricing
              </Link>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">{OFFER.priceLine}</p>
          </div>
          <div aria-label="Example of ChatBuddy on a cleaning company's website" role="img" className="panel p-5 sm:p-6">
            <p className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase">
              Example · 9:42 PM
            </p>
            <div className="mt-4 space-y-3 text-sm leading-6">
              <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-primary-foreground">
                Do you do move-out cleans? I need a quote for a 3-bedroom house.
              </p>
              <div className="max-w-[90%] rounded-2xl rounded-bl-sm bg-secondary px-4 py-2.5">
                <span className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                  <MessageCircle size={12} aria-hidden="true" />
                  ChatBuddy
                </span>
                Yes, we do move-out cleans. Leave your name, email and phone and the team will
                send your quote.
              </div>
            </div>
            <div className="mt-5 rounded-xl border border-border bg-background p-4">
              <p className="flex items-center gap-2 text-xs font-semibold text-primary">
                <Mail size={14} aria-hidden="true" />
                Emailed to you
              </p>
              <p className="mt-2 text-sm font-medium">New ChatBuddy customer inquiry</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Name, email, phone, message and preferred date, with a link to the inquiry in
                your dashboard.
              </p>
            </div>
          </div>
        </section>
        <section aria-labelledby="how-heading" className="border-t border-border py-12 sm:py-16">
          <h2 id="how-heading" className="text-2xl sm:text-3xl">
            How it works
          </h2>
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="panel p-6">
                <span className="text-sm font-bold text-primary">0{i + 1}</span>
                <h3 className="mt-3 text-base font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="offer-heading" className="border-t border-border py-12 sm:py-16">
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <h2 id="offer-heading" className="text-2xl sm:text-3xl">
                Choose the right plan for your business.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">{OFFER.priceLine}</p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                {demoButton()}
                <Link to="/pricing" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
                  See pricing
                </Link>
              </div>
            </div>
            <ul className="panel space-y-4 p-6">
              {OFFER.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm leading-6">
                  <Check className="mt-1 shrink-0 text-primary" size={16} aria-hidden="true" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section aria-labelledby="faq-heading" className="border-t border-border py-12 sm:py-16">
          <h2 id="faq-heading" className="text-2xl sm:text-3xl">
            Questions cleaning companies ask
          </h2>
          <div className="panel mt-7 px-6">
            {FAQ.map(([question, answer]) => (
              <details key={question} className="border-b border-border py-4 last:border-0">
                <summary className="cursor-pointer text-sm font-semibold">{question}</summary>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{answer}</p>
              </details>
            ))}
          </div>
        </section>
        <section aria-labelledby="contact-heading" className="border-t border-border py-12 sm:py-16">
          <h2 id="contact-heading" className="text-2xl sm:text-3xl">
            Contact AVXRO
          </h2>
          <p className="mt-4 text-sm text-muted-foreground">
            Email{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="break-all font-medium text-primary underline">
              {CONTACT_EMAIL}
            </a>
          </p>
          <div className="mt-5 text-sm text-muted-foreground">
            <BusinessHours />
          </div>
        </section>
      </main>
      <footer role="contentinfo" className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-6 text-sm text-muted-foreground sm:flex-row sm:justify-between sm:px-8">
          <span>AVXRO ChatBuddy</span>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link to="/pricing" className="hover:text-primary hover:underline">Pricing</Link>
            </li>
            <li>
              <Link to="/privacy-policy" className="hover:text-primary hover:underline">Privacy Policy</Link>
            </li>
            <li>
              <Link to="/terms-of-service" className="hover:text-primary hover:underline">Terms of Service</Link>
            </li>
          </ul>
        </div>
      </footer>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Get my free demo</DialogTitle>
            <DialogDescription>
              Tell us about your cleaning company and we’ll build a ChatBuddy demo for it.
            </DialogDescription>
          </DialogHeader>
          {open && <DemoRequestForm onDone={() => setOpen(false)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
