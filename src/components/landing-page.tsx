import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Check, Clock3, Mail, MessageCircle, Users } from "lucide-react";
import { BusinessHours } from "@/components/business-hours";
import { ChatWindow } from "@/components/chat-window";
import { Button } from "@/components/ui/button";
import type { Business } from "@/lib/chatbuddy";
import { CONTACT_EMAIL } from "@/lib/contact";
import { LOGO_URL } from "@/lib/logo";
import { PLANS_WITH_COPY } from "@/lib/plan-copy";

const FEATURES = [
  {
    icon: Clock3,
    title: "Answers around the clock",
    text: "Customers get a reply at any hour, including after you close.",
  },
  {
    icon: BookOpen,
    title: "Knows your business",
    text: "Answers come from the services, prices, hours and FAQs you enter.",
  },
  {
    icon: Users,
    title: "Captures inquiries",
    text: "Collects contact details and appointment requests for you to follow up.",
  },
];

const STEPS = [
  ["01", "Choose a plan", "Pick the monthly plan that fits and create your account."],
  [
    "02",
    "Add your information",
    "Enter your business name, services, prices, hours, FAQs and how ChatBuddy should respond.",
  ],
  [
    "03",
    "Add it to your website",
    "On Growth or Professional, paste one line of install code into your site.",
  ],
] as const;

const FAQS = [
  [
    "Does ChatBuddy work after business hours?",
    "Yes. ChatBuddy is available 24/7, even outside regular business hours.",
  ],
  [
    "Where do its answers come from?",
    "From the business information you save. When something isn’t covered, ChatBuddy offers to take an inquiry instead of inventing an answer.",
  ],
  [
    "Can I try it before subscribing?",
    "Yes. The demo on this page is free to use and answers about Klyvanta as an example.",
  ],
  [
    "Which plan puts the chatbot on my website?",
    "Growth and Professional include the website chat widget. Starter does not.",
  ],
] as const;

/** The public homepage shown to visitors who are not signed in. */
export function LandingPage({ demo, onSignIn }: { demo: Business; onSignIn: () => void }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <Link to="/" className="flex min-w-0 items-center gap-3" aria-label="Klyvanta home">
            <img src={LOGO_URL} alt="" className="size-10 shrink-0" />
            <div className="text-lg font-semibold tracking-tight">
              Klyvanta<span className="text-primary">.</span>
              <span className="block text-[10px] tracking-[0.2em] text-muted-foreground">
                CHATBUDDY
              </span>
            </div>
          </Link>
          <nav aria-label="Website navigation" className="flex items-center gap-4 text-sm font-medium sm:gap-6">
            <a href="#demo" className="hidden text-muted-foreground hover:text-foreground sm:inline">
              Demo
            </a>
            <a href="#plans" className="hidden text-muted-foreground hover:text-foreground sm:inline">
              Plans
            </a>
            <a href="#contact" className="hidden text-muted-foreground hover:text-foreground sm:inline">
              Contact
            </a>
            <Link to="/pricing" className="text-muted-foreground hover:text-foreground sm:hidden">
              Pricing
            </Link>
            <Button variant="outline" size="sm" onClick={onSignIn}>
              Sign in
            </Button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        <section className="py-12 sm:py-20">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-card px-3 py-1.5 text-xs font-medium text-primary">
              <MessageCircle size={13} aria-hidden="true" />
              AI customer service for small businesses
            </div>
            <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
              Customer questions, answered 24/7.
            </h1>
            <p className="mt-5 text-base leading-7 text-muted-foreground">
              ChatBuddy is a chatbot for your website. It answers customers from your own business
              information and takes inquiries and appointment requests, so you can stay focused on
              the work.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <a href="#demo">
                  Try the live demo
                  <ArrowRight size={15} />
                </a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href="#plans">See monthly plans</a>
              </Button>
            </div>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="panel flex items-start gap-3 p-5">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                  <f.icon size={17} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold leading-5">{f.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="demo" aria-labelledby="demo-heading" className="scroll-mt-6 py-10">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-start">
            <div>
              <h2 id="demo-heading" className="text-2xl font-bold sm:text-3xl">
                Ask it what your customers would ask.
              </h2>
              <p className="mt-4 text-sm leading-6 text-muted-foreground" data-testid="demo-note">
                This is an example of how ChatBuddy works. Here it answers as Klyvanta. When you
                subscribe, you set up your own ChatBuddy that answers from your business’s
                information. Demo conversations are not saved.
              </p>
              <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
                {["What services do you offer?", "What are your business hours?", "How much does it cost?"].map(
                  (q) => (
                    <li key={q} className="flex items-start gap-2">
                      <Check size={15} className="mt-1 shrink-0 text-primary" aria-hidden="true" />
                      <span>Try: “{q}”</span>
                    </li>
                  ),
                )}
              </ul>
            </div>
            <ChatWindow key={demo.id} business={demo} />
          </div>
        </section>

        <section aria-labelledby="steps-heading" className="py-10">
          <h2 id="steps-heading" className="text-2xl font-bold sm:text-3xl">
            Set up in three steps.
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {STEPS.map(([number, title, text]) => (
              <div key={number} className="panel p-5">
                <span className="text-sm font-bold text-primary">{number}</span>
                <h3 className="mt-3 text-sm font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="plans" aria-labelledby="plans-heading" className="scroll-mt-6 py-10">
          <h2 id="plans-heading" className="text-2xl font-bold sm:text-3xl">
            Three monthly plans.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            Starter lets you set up ChatBuddy with your business information. Growth adds the chat
            widget for your own website and lets you edit your information any time. Professional
            adds inquiry statuses and filters.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {PLANS_WITH_COPY.map((plan) => (
              <article key={plan.priceId} className="panel flex flex-col p-6" data-testid="home-plan">
                <h3 className="text-base font-semibold">{plan.name}</h3>
                <p className="mt-2 text-3xl font-bold">
                  ${plan.price}
                  <span className="text-sm font-medium text-muted-foreground"> / month</span>
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
                <ul className="mt-4 space-y-2 text-sm">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check size={15} className="mt-1 shrink-0 text-primary" aria-hidden="true" />
                      <span>{feature.replace("Everything proposed in", "Everything in")}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <Button asChild className="mt-6">
            <Link to="/pricing">
              Choose a plan
              <ArrowRight size={14} />
            </Link>
          </Button>
        </section>

        <section aria-labelledby="faq-heading" className="py-10">
          <div className="panel p-6">
            <h2 id="faq-heading" className="text-xl font-bold">
              Common questions
            </h2>
            {FAQS.map(([question, answer]) => (
              <details key={question} className="border-b border-border py-4 last:border-0">
                <summary className="cursor-pointer text-sm font-semibold text-primary">
                  {question}
                </summary>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="contact" aria-labelledby="contact-heading" className="scroll-mt-6 py-10">
          <div className="panel p-7">
            <h2 id="contact-heading" className="text-xl font-bold">
              Contact Klyvanta
            </h2>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <Mail size={15} className="shrink-0 text-primary" aria-hidden="true" />
              <span>Email:</span>
              <a href={`mailto:${CONTACT_EMAIL}`} className="break-all font-medium text-primary underline">
                {CONTACT_EMAIL}
              </a>
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              You can also choose Leave an inquiry in the demo chat above to send us a message.
            </p>
            <div className="mt-5 text-sm text-muted-foreground">
              <BusinessHours />
            </div>
          </div>
        </section>

        <footer
          role="contentinfo"
          className="mt-6 flex flex-col gap-4 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between"
        >
          <p>© Klyvanta ChatBuddy</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link to="/pricing" className="hover:text-primary hover:underline">
                Pricing
              </Link>
            </li>
            <li>
              <Link to="/privacy-policy" className="hover:text-primary hover:underline">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms-of-service" className="hover:text-primary hover:underline">
                Terms of Service
              </Link>
            </li>
          </ul>
        </footer>
      </main>
    </div>
  );
}
