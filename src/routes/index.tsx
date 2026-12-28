import { LOGO_URL } from "@/lib/logo";
import { BusinessHours } from "@/components/business-hours";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  queryOptions,
  useSuspenseQuery,
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  MessageCircle,
  LayoutDashboard,
  BookOpen,
  Users,
  Code2,
  Settings2,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ShieldCheck,
  Clock3,
  Lightbulb,
  ArrowRight,
  Globe,
  CalendarDays,
  HeartHandshake,
  Plus,
  LogOut,
  X,
  Copy,
  CreditCard,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChatWindow } from "@/components/chat-window";
import { SignIn } from "@/components/sign-in";
import { CONTACT_EMAIL } from "@/lib/contact";
import { useSession } from "@/lib/session-context";
import { getBusiness, getMyBusinesses, saveBusiness, getInquiries } from "@/lib/business.functions";
import { DEMO_ID, INQUIRY_STATUSES, businessSchema, type Business } from "@/lib/chatbuddy";
import {
  KNOWLEDGE_SECTIONS,
  composeKnowledge,
  emptyKnowledge,
  parseKnowledge,
  type KnowledgeKey,
} from "@/lib/business-knowledge";
import { setInquiryStatus } from "@/lib/admin.functions";
import { embedSnippet } from "@/lib/site";
import { WidgetConversations } from "@/components/widget-conversations";
import { WidgetColorSettings } from "@/components/widget-color-settings";
import { supabase } from "@/integrations/supabase/client";
import { useSubscription } from "@/hooks/use-subscription";
import { REQUIRED_TIER, canUse, planForTier, type LockedFeature } from "@/lib/plans";
const demoOptions = queryOptions({
  queryKey: ["business", DEMO_ID],
  queryFn: () => getBusiness({ data: { id: DEMO_ID } }),
});
export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  validateSearch: z.object({ section: z.string().optional() }),
  loader: ({ context }) => context.queryClient.ensureQueryData(demoOptions),
  head: () => ({
    links: [{ rel: "canonical", href: "https://avxro.com/" }],
    meta: [
      { title: "AVXRO ChatBuddy — AI Customer Service for Small Businesses" },
      {
        name: "description",
        content:
          "AVXRO ChatBuddy answers customer questions 24/7 from your business information and captures inquiries. Plans from $49/month. Try the live demo.",
      },
      {
        property: "og:title",
        content: "AVXRO ChatBuddy — AI Customer Service for Small Businesses",
      },
      {
        property: "og:description",
        content:
          "A 24/7 AI assistant that answers customer questions from your business information and captures inquiries. Plans from $49/month.",
      },
      { property: "og:url", content: "https://avxro.com/" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
  errorComponent: () => (
    <div className="p-10">The workspace could not load. Please refresh and try again.</div>
  ),
  notFoundComponent: () => <div className="p-10">Workspace not found.</div>,
});
function Index() {
  const { data: demo } = useSuspenseQuery(demoOptions);
  const { user, ready } = useSession();
  const { section = "playground" } = Route.useSearch();
  const [modal, setModal] = useState<"signin" | "embed" | "help" | null>(null);
  const qc = useQueryClient();
  const getMine = useServerFn(getMyBusinesses);
  const own = useQuery({
    queryKey: ["my-businesses", user?.id],
    queryFn: () => getMine(),
    enabled: !!user,
  });
  const business = own.data?.[0] ?? demo;
  const adminAccess = useQuery({
    queryKey: ["admin-access", user?.id],
    queryFn: async () => {
      const result = await supabase.rpc("has_role", { _user_id: user!.id, _role: "admin" });
      return !result.error && result.data === true;
    },
    enabled: !!user,
  });
  const isAdmin = !!user && adminAccess.data === true;
  const subscription = useSubscription();
  // Plan locks apply once checkout is available here; the admin always keeps full access.
  const lockedPlan = (feature: LockedFeature) =>
    !subscription.paymentsOpen || isAdmin || canUse(feature, subscription.tier)
      ? null
      : (planForTier(REQUIRED_TIER[feature])?.name ?? null);
  const widgetPlan = lockedPlan("websiteWidget");
  const navigate = Route.useNavigate();
  // A business owner's dashboard: their own inquiries and website chats (the database returns no one else's).
  const ownsBusiness = !!user && !!own.data?.length;
  const hasDashboard = isAdmin || ownsBusiness;
  const getLeads = useServerFn(getInquiries);
  const leads = useQuery({
    queryKey: ["inquiries", user?.id],
    queryFn: () => getLeads(),
    enabled: hasDashboard,
    refetchOnMount: "always",
  });
  const changeStatus = useServerFn(setInquiryStatus);
  const status = useMutation({
    mutationFn: changeStatus,
    onSettled: () => qc.invalidateQueries({ queryKey: ["inquiries"] }),
  });
  const [copied, setCopied] = useState(false);
  const [embedCode, setEmbedCode] = useState("");
  if (!business) return <div className="p-10">Sample business not found.</div>;
  const tabs = [
    { id: "playground", label: "Playground", icon: LayoutDashboard },
    { id: "knowledge", label: "Business knowledge", icon: BookOpen },
    ...(hasDashboard
      ? [
          { id: "inquiries", label: "Customer inquiries", icon: Users },
          { id: "conversations", label: "Conversations", icon: MessageCircle },
        ]
      : []),
    { id: "embed", label: "Website widget", icon: Code2 },
    { id: "settings", label: "Settings", icon: Settings2 },
  ];
  const active = tabs.find((t) => t.id === section) ?? tabs[0]!;
  function openEmbed() {
    if (widgetPlan) {
      void navigate({ to: "/", search: { section: "embed" } });
      return;
    }
    // The install code belongs to the caller's own business; the sample is only AVXRO's.
    if (business!.is_demo && !isAdmin) {
      void navigate({ to: "/", search: { section: "knowledge" } });
      return;
    }
    setEmbedCode(embedSnippet(business!.id));
    setModal("embed");
    setCopied(false);
  }
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
  }
  const overlays = (
    <>
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 p-5"
          onClick={() => setModal(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={
              modal === "signin"
                ? "Sign in"
                : modal === "embed"
                  ? "Add ChatBuddy to your website"
                  : "Getting started"
            }
            className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-7 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              aria-label="Close dialog"
              onClick={() => setModal(null)}
              className="absolute right-4 top-4 rounded-md border border-primary/40 bg-primary/10 p-1 text-primary hover:bg-primary/20"
            >
              <X size={18} />
            </button>
            {modal === "signin" ? (
              <>
                <img src={LOGO_URL} alt="AVXRO logo" width={56} height={56} className="mb-5 size-14 object-contain" />
                <h2 className="text-xl font-semibold">Make room for better conversations.</h2>
                <p className="mb-6 mt-3 text-sm leading-6 text-muted-foreground">
                  Sign in to add your business information, save conversations, and manage customer
                  inquiries.
                </p>
                <SignIn />
              </>
            ) : modal === "embed" ? (
              <>
                <h2 className="text-lg font-semibold">Add ChatBuddy to your website</h2>
                <p className="mt-3 text-xs leading-5 text-muted-foreground">
                  This code is unique to your business. Paste it just before the closing
                  &lt;/body&gt; tag of your website.{" "}
                  <Link to="/install" className="font-medium text-primary underline">
                    See the installation guide
                  </Link>
                </p>
                <textarea
                  aria-label="Website embed code"
                  readOnly
                  value={embedCode}
                  className="mt-5 h-32 w-full rounded-lg border border-border bg-muted p-3 font-mono text-xs"
                />
                <Button
                  className="mt-4"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(embedCode);
                      setCopied(true);
                    } catch {
                      setCopied(false);
                    }
                  }}
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}{" "}
                  {copied ? "Copied" : "Copy embed code"}
                </Button>
              </>
            ) : (
              <>
                <h2 className="text-xl font-semibold">Your first hello is three steps away.</h2>
                <div className="my-6 space-y-5">
                  {[
                    "Sign in and add your business information.",
                    "Test ChatBuddy with your customers’ common questions.",
                    "Choose a plan and add the chat to your website.",
                  ].map((s, i) => (
                    <div key={s} className="flex items-start gap-3 text-sm">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs text-primary">
                        {i + 1}
                      </span>
                      {s}
                    </div>
                  ))}
                </div>
                <Button onClick={() => setModal("signin")}>
                  Get started
                  <ArrowRight size={14} />
                </Button>
              </>
            )}
          </div>
        </div>
      )}
      <span data-testid="client-ready" data-ready={ready ? "true" : "false"} hidden />
    </>
  );
  return (
    <div className="workspace">
      <aside className="sidebar">
        <Link to="/" className="brand">
          <img src={LOGO_URL} alt="" width={40} height={40} className="size-10 shrink-0 object-contain" />
          <div>
            <div className="brand-name">
              AVXRO<span className="text-primary">.</span>
            </div>
            <div className="brand-sub">CHATBUDDY</div>
          </div>
        </Link>
        <div className="workspace-label mt-10 mb-4 text-[10px] font-semibold uppercase tracking-[1.7px] text-muted-foreground">
          Your workspace
        </div>
        <nav className="mt-1">
          {tabs.map((t) => (
            <Link
              key={t.id}
              to="/"
              search={{ section: t.id }}
              className={`nav-item ${active.id === t.id ? "active" : ""}`}
            >
              <t.icon />
              {t.label}
              {active.id === t.id && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
              )}
            </Link>
          ))}
          <Link to="/pricing" className="nav-item">
            <CreditCard />
            Pricing
          </Link>
        </nav>
        <div className="sidebar-bottom mt-auto">
          <div className="rounded-xl border border-border bg-background p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold">
              <Lightbulb size={15} className="text-primary" />
              Made for your business
            </div>
            <p className="text-[11px] leading-5 text-muted-foreground">
              Less time answering. More time doing what you love.
            </p>
            <button
              onClick={() => setModal("help")}
              className="mt-3 flex items-center gap-1 text-[11px] font-semibold text-primary"
            >
              Explore ChatBuddy
              <ArrowUpRight size={12} />
            </button>
          </div>
          <button
            onClick={() => setModal("help")}
            className="mt-6 flex items-center gap-2 rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary hover:bg-primary/20"
          >
            <HeartHandshake size={16} />
            Help & getting started
            <ArrowUpRight size={13} />
          </button>
          <div className="mt-6 flex items-center gap-3 border-t border-border pt-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-primary">
              {user ? "YB" : <img src={LOGO_URL} alt="" width={24} height={24} className="size-6 object-contain" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold">
                {user ? "Your business" : "AVXRO demo"}
              </div>
              <div className="mt-1 text-[10px] text-muted-foreground">
                {user ? "Business owner" : "Explore ChatBuddy"}
              </div>
            </div>
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="main-top">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-muted-foreground hidden sm:inline">Workspace</span>
            <span className="hidden sm:inline text-border">/</span>
            <span className="font-medium">{active.label}</span>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <Button variant="ghost" size="sm" onClick={signOut}>
                <LogOut size={13} />
                Sign out
              </Button>
            ) : (
              <Button variant="outline" size="sm" onClick={() => setModal("signin")}>
                Sign in
                <ArrowUpRight size={13} />
              </Button>
            )}
          </div>
        </header>
        <main className="content">
          <div className="mb-7 flex items-start justify-between gap-4">
            <div>
              <h1 className="section-heading">
                {active.id === "playground"
                  ? "Your customers have questions? ChatBuddy answers them 24/7."
                  : active.label}
              </h1>
              <p className="mt-2 text-[13px] text-muted-foreground">
                {active.id === "playground"
                  ? "Answer questions, capture inquiries, and keep the conversation going—even after closing time."
                  : "Give your customers a helpful, personal experience."}
              </p>
            </div>
            <Button className="shrink-0 hidden md:flex" onClick={openEmbed}>
              <Plus size={15} />
              Add to website
            </Button>
          </div>
          {active.id === "playground" ? (
            <>
              <section className="hero-panel">
                <div className="hero-copy max-w-[70%]">
                  <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-card/60 px-2.5 py-1 text-[10px] font-medium text-primary">
                    <MessageCircle size={11} />
                    AI customer service for small businesses
                  </div>
                  <h2 className="text-[27px] font-bold leading-tight tracking-[-.8px] sm:text-[34px]">
                    More answers.
                    <br />
                    Fewer interruptions.
                  </h2>
                  <p className="mt-3 max-w-[400px] text-sm leading-6 text-muted-foreground">
                    Give customers answers from your business information and a simple way to get in touch. You stay focused on running your business.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Button asChild><Link to="/pricing">See monthly plans<ArrowRight size={14} /></Link></Button>
                    <Button variant="outline" onClick={() => document.getElementById("chat-preview")?.scrollIntoView({ behavior: "smooth", block: "start" })}>Try ChatBuddy</Button>
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">Plans from $49/month · Try the live demo without subscribing</p>
                </div>
                <div className="hero-art" aria-hidden="true">
                  <div className="hero-orbit" />
                  <div className="face">
                    <img src={LOGO_URL} alt="" width={88} height={88} className="size-22 object-contain" />
                  </div>
                  <span className="badge">
                    <Check size={23} />
                  </span>
                  <span className="hero-hello absolute -left-2 top-6 rounded-lg bg-card px-3 py-2 text-[11px] font-medium text-primary shadow-sm">
                    Hello there! 👋
                  </span>
                </div>
              </section>
              <div className="feature-grid mt-5 grid grid-cols-3 gap-4">
                {[
                  {
                    icon: Clock3,
                    title: "Ready around the clock",
                    text: "A helping hand, even after hours.",
                    color: "primary",
                  },
                  {
                    icon: BookOpen,
                    title: "Knows your business",
                    text: "Answers grounded in your information.",
                    color: "success",
                  },
                  {
                    icon: Users,
                    title: "Turns chats into connections",
                    text: "Capture inquiries & appointment requests.",
                    color: "warm",
                  },
                ].map((f, i) => (
                  <div className="panel flex items-start gap-3 p-4" key={f.title}>
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${i === 0 ? "bg-secondary text-primary" : i === 1 ? "bg-success-soft text-success" : "bg-warm-soft text-warm"}`}
                    >
                      <f.icon size={17} />
                    </div>
                    <div>
                      <h3 className="text-[13px] font-semibold leading-5">{f.title}</h3>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">{f.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="studio-grid">
                <div className="flex flex-col">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-base font-semibold tracking-[-.3px]">
                      Your ChatBuddy, at a glance
                    </h2>
                    <span className="rounded-full bg-secondary px-2 py-1 text-[9px] font-medium text-primary">
                      {business.is_demo ? "AVXRO EXAMPLE" : "YOUR BUSINESS"}
                    </span>
                  </div>
                  <section className="panel flex-1 p-5">
                    <div className="flex items-center gap-3 border-b border-border pb-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">
                        <Globe size={19} />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold">{business.name}</h3>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {business.is_demo
                            ? "AVXRO services & subscription support"
                            : "Connected business knowledge"}
                        </p>
                      </div>
                    </div>
                    <div className="feature-row">
                      <BookOpen className="mt-1 shrink-0 text-primary" size={17} />
                      <div>
                        <h4 className="text-sm font-medium">Business knowledge</h4>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          Services, pricing, and hours — all in one place.
                        </p>
                        <Link
                          to="/"
                          search={{ section: "knowledge" }}
                          className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-primary"
                        >
                          Manage information
                          <ArrowUpRight size={12} />
                        </Link>
                      </div>
                    </div>
                    <div className="feature-row">
                      <CalendarDays className="mt-1 shrink-0 text-primary" size={17} />
                      <div>
                        <h4 className="text-sm font-medium">Customer connections</h4>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          Collect contact details and capture appointment requests without missing a
                          beat.
                        </p>
                      </div>
                    </div>
                    <div className="feature-row">
                      <ShieldCheck className="mt-1 shrink-0 text-success" size={17} />
                      <div>
                        <h4 className="text-sm font-medium">Thoughtful by design</h4>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          Private conversations. Answers from your information. A friendly, human
                          touch.
                        </p>
                      </div>
                    </div>
                  </section>
                </div>
                <section id="chat-preview" className="scroll-mt-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-base font-semibold tracking-[-.3px]">
                      {business.is_demo ? "Try the demo" : "Your customer chat"}
                    </h2>
                  </div>
                  {business.is_demo && (
                    <p className="mb-4 text-xs leading-5 text-muted-foreground" data-testid="demo-note">
                      This is an example of how ChatBuddy works. Here it answers as AVXRO. When
                      you subscribe, you set up your own ChatBuddy that answers from your
                      business’s information. Demo conversations are not saved.
                    </p>
                  )}
                  {business.is_demo ? (
                    <ChatWindow key={business.id} business={business} />
                  ) : (
                    <div className="panel p-8 text-center">
                      <MessageCircle className="mx-auto text-primary" size={32} />
                      <h3 className="mt-4 font-semibold">Your ChatBuddy is ready</h3>
                      <p className="mt-2 text-xs text-muted-foreground">
                        Open your customer chat to start and save a conversation.
                      </p>
                      <Button asChild className="mt-5">
                        <Link to="/chat/$businessId" params={{ businessId: business.id }}>
                          Open customer chat
                          <ArrowUpRight size={14} />
                        </Link>
                      </Button>
                    </div>
                  )}
                </section>
              </div>

            </>
          ) : active.id === "knowledge" ? (
            <BusinessEditor
              key={business.id}
              business={business}
              signedIn={!!user}
              lockedPlan={
                user ? lockedPlan(business.is_demo ? "addBusinessInfo" : "editBusinessInfo") : null
              }
              onSignIn={() => setModal("signin")}
            />
          ) : active.id === "inquiries" ? (
            <section className="panel p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">Every connection starts here</h2>
                {isAdmin && (
                  <Link to="/admin" className="text-xs font-semibold text-primary">
                    Open admin dashboard →
                  </Link>
                )}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Every inquiry and appointment request your customers send appears here, newest
                first.
              </p>
              {!user ? (
                <div className="mt-8 max-w-sm">
                  <p className="mb-5 text-sm">
                    Sign in to view your business’s private customer inquiries.
                  </p>
                  <SignIn />
                </div>
              ) : leads.isError ? (
                <p role="alert" className="mt-8 text-destructive">
                  Could not load inquiries. Please try again.
                </p>
              ) : leads.data?.length ? (
                <div className="mt-6 space-y-3">
                  {leads.data.map((l) => (
                    <article key={l.id} className="rounded-lg border border-border p-4">
                      <div className="flex justify-between">
                        <h3 className="font-medium">{l.name}</h3>
                        <span className="text-xs text-muted-foreground">
                          {new Date(l.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-2 text-sm">{l.message}</p>
                      <p className="mt-3 text-xs text-muted-foreground">
                        {l.email} · {l.phone}
                        {l.appointment_date && ` · Preferred date: ${l.appointment_date}`}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={`Status for ${l.name}`}>
                        {INQUIRY_STATUSES.map((s) => (
                          <Button
                            key={s.id}
                            size="sm"
                            variant={l.status === s.id ? "default" : "outline"}
                            aria-pressed={l.status === s.id}
                            disabled={status.isPending}
                            onClick={() => status.mutate({ data: { id: l.id, status: s.id } })}
                          >
                            {s.label}
                          </Button>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="py-14 text-center">
                  <Users className="mx-auto mb-4 text-primary" size={35} />
                  <h3 className="font-medium">Room for your next customer</h3>
                  <p className="mt-2 text-xs text-muted-foreground">
                    New inquiries will appear here as soon as a customer sends one.
                  </p>
                </div>
              )}
            </section>
          ) : active.id === "conversations" && user ? (
            <WidgetConversations businessId={business.id} userId={user.id} />
          ) : active.id === "embed" && widgetPlan ? (
            <section className="panel p-8">
              <PlanLock plan={widgetPlan} feature="The website chat widget" />
              <WidgetInstallInstructions />
              <Link to="/install" className="mt-5 inline-block text-sm font-medium text-primary underline">
                Installation guide for WordPress, Wix, Squarespace and Shopify
              </Link>
            </section>
          ) : active.id === "embed" ? (
            <section className="panel p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary text-primary">
                <Code2 />
              </div>
              <h2 className="mt-5 text-xl font-semibold">
                A friendly hello, right on your website.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
                Add your business’s own chatbot to your website with one line of code. A chat
                button appears on every page, and each conversation, inquiry and appointment
                request is saved to your workspace.
              </p>
              {business.is_demo && (
                <p className="mt-4 text-xs text-warm">
                  You’re viewing AVXRO’s demo. Add your own business information to get your business’s install code.
                </p>
              )}
              {business.is_demo && !isAdmin ? (
                <Button asChild className="mt-6">
                  <Link to="/" search={{ section: "knowledge" }}>
                    <BookOpen size={15} />
                    Set up your business
                  </Link>
                </Button>
              ) : (
                <InstallCode code={embedSnippet(business.id)} />
              )}
              <WidgetInstallInstructions />
              {ownsBusiness && !business.is_demo && (
                <WidgetColorSettings key={business.id} businessId={business.id} initialColor={business.widget_accent_color} />
              )}
              <p className="mt-5 text-sm">
                <Link to="/widget-test" className="mr-4 font-medium text-primary underline">
                  Test widget without a website
                </Link>
                <Link to="/install" className="font-medium text-primary underline">
                  Installation guide for WordPress, Wix, Squarespace and Shopify
                </Link>
              </p>
            </section>
          ) : (
            <section className="panel p-8">
              <h2 className="text-lg font-semibold">Workspace settings</h2>
              <p className="mt-3 text-sm text-muted-foreground">
                ChatBuddy keeps business information separate from private customer conversations.
              </p>
              <div className="mt-6 max-w-lg space-y-5">
                <div className="flex justify-between gap-4 border-b border-border pb-4 text-sm">
                  <span>Response style</span>
                  <Link to="/" search={{ section: "knowledge" }} className="text-right text-primary">
                    Set in Business knowledge
                  </Link>
                </div>
                <div className="flex justify-between border-b border-border pb-4 text-sm">
                  <span>Conversation history</span>
                  <span className="text-primary">Separate, saved threads</span>
                </div>
                <div className="text-sm">
                  <p>Owner notifications</p>
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">
                    Inquiries are stored securely and appear under Customer inquiries in your
                    workspace.
                  </p>
                </div>
              </div>
            </section>
          )}
          {active.id === "playground" && (
            <section className="mt-8" aria-labelledby="getting-started-heading">
              <h2 id="getting-started-heading" className="text-xl font-bold">Your business. Your answers. Three simple steps.</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                {[
                  ["01", "Add your information", "Tell ChatBuddy about your services, prices, hours, and common customer questions."],
                  ["02", "Try a conversation", "Ask the questions your customers ask and see how ChatBuddy responds."],
                  ["03", "Bring it to your website", "Choose a qualifying plan and add your business’s chat widget to your site."],
                ].map(([number, title, text]) => (
                  <div key={number} className="panel p-5">
                    <span className="text-sm font-bold text-primary">{number}</span>
                    <h3 className="mt-3 text-sm font-semibold">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
                  </div>
                ))}
              </div>
              <div className="panel mt-5 p-6">
                <h2 className="text-lg font-bold">A few things worth knowing</h2>
                {[
                  ["Does ChatBuddy work after business hours?", "Yes. AVXRO ChatBuddy is available 24/7, even outside regular business hours."],
                  ["Where do its answers come from?", "Your saved business information. When information is missing, ChatBuddy can offer to capture an inquiry instead of inventing an answer."],
                  ["Can I try it before subscribing?", "Yes. Use the live demo above; it answers about AVXRO as an example. Business setup and the website widget require a qualifying plan."],
                ].map(([question, answer]) => (
                  <details key={question} className="border-b border-border py-4 last:border-0">
                    <summary className="cursor-pointer text-sm font-semibold text-primary">{question}</summary>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">{answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}
          <section aria-labelledby="contact-heading" className="panel mt-8 p-7">
            <h2 id="contact-heading" className="text-lg font-semibold">Contact AVXRO</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Email{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="break-all font-medium text-primary underline">
                {CONTACT_EMAIL}
              </a>
              , or use Leave an inquiry in ChatBuddy to send us a message.
            </p>
            <div className="mt-5 text-sm text-muted-foreground"><BusinessHours /></div>
          </section>
          <footer role="contentinfo" className="mt-8 flex flex-col gap-5 border-t border-border pt-5 text-xs text-muted-foreground sm:flex-row sm:justify-between">
            <div className="space-y-4">
              <span>Made for small businesses. Built for real connections.</span>
              <BusinessHours />
            </div>
            <ul className="flex flex-wrap items-start gap-x-6 gap-y-2 text-sm">
              <li>
                <Link to="/privacy-policy" className="hover:text-primary hover:underline">Privacy Policy</Link>
              </li>
              <li>
                <Link to="/terms-of-service" className="hover:text-primary hover:underline">Terms of Service</Link>
              </li>
            </ul>
          </footer>
        </main>
      </div>
      {overlays}
    </div>
  );
}
function PlanLock({ plan, feature }: { plan: string; feature: string }) {
  return (
    <section className="panel p-8" data-testid="plan-lock">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary text-primary">
        <Lock aria-hidden="true" />
      </div>
      <h2 className="mt-5 text-xl font-semibold">Available on the {plan} plan</h2>
      <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
        {feature} is included with the {plan} plan and higher.
      </p>
      <Button asChild className="mt-6">
        <Link to="/pricing">View plans</Link>
      </Button>
    </section>
  );
}
function BusinessEditor({
  business,
  signedIn,
  lockedPlan,
  onSignIn,
}: {
  business: Business;
  signedIn: boolean;
  lockedPlan: string | null;
  onSignIn: () => void;
}) {
  const [name, setName] = useState(business.is_demo ? "" : business.name);
  const [sections, setSections] = useState(() =>
    business.is_demo ? emptyKnowledge() : parseKnowledge(business.information),
  );
  const information = composeKnowledge(sections);
  const setSection = (key: KnowledgeKey, value: string) => {
    setSections((prev) => ({ ...prev, [key]: value }));
    setSuccess(false);
  };
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const fn = useServerFn(saveBusiness);
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: fn,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["my-businesses"] });
      void qc.invalidateQueries({ queryKey: ["business"] });
      setSuccess(true);
    },
  });
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!signedIn) {
      onSignIn();
      return;
    }
    if (!information) {
      setError("Please fill in at least one section about your business.");
      return;
    }
    if (information.length > 20000) {
      setError("Your information is too long. Please shorten it to 20,000 characters.");
      return;
    }
    const result = businessSchema.safeParse({
      name,
      information,
      ...(!business.is_demo ? { id: business.id } : {}),
    });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Please check your information.");
      return;
    }
    setError("");
    try {
      await save.mutateAsync({ data: result.data });
    } catch (e) {
      // Show the plan requirement when that is why the save was refused.
      setError(
        e instanceof Error && /plan is required/.test(e.message)
          ? `${e.message} Your changes were not saved.`
          : "Your information could not be saved. Please try again.",
      );
    }
  }
  return (
    <section className="panel max-w-3xl p-7">
      <h2 className="text-lg font-semibold">A good conversation starts with good information.</h2>
      <p className="mt-3 mb-7 text-sm leading-6 text-muted-foreground">
        This is your business’s own ChatBuddy. Fill in the sections below and it answers your
        customers from them. Only include information you want customers to see.
      </p>
      <form onSubmit={submit}>
        <label className="field">
          Business name
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setSuccess(false);
            }}
            required
            maxLength={100}
            placeholder="Your business name"
          />
        </label>
        {KNOWLEDGE_SECTIONS.map((s) => (
          <label key={s.key} className="field">
            {s.label}
            <span className="mb-1 block text-xs font-normal leading-5 text-muted-foreground">
              {s.hint}
            </span>
            <textarea
              value={sections[s.key]}
              onChange={(e) => setSection(s.key, e.target.value)}
              rows={s.rows}
              maxLength={20000}
              placeholder={s.placeholder}
            />
          </label>
        ))}
        <p className="mb-2 text-xs text-muted-foreground" data-testid="knowledge-length">
          {information.length.toLocaleString("en-US")} of 20,000 characters used
        </p>
        <p className="mb-5 text-xs leading-5 text-muted-foreground">
          ChatBuddy uses this information for answers. If something isn’t covered, it will offer to
          capture an inquiry instead of guessing.
        </p>
        {error && (
          <p role="alert" className="mb-4 text-xs text-destructive">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="mb-4 text-xs text-success">
            Your business information has been saved.
          </p>
        )}
        {lockedPlan && (
          <p role="note" className="mb-4 text-xs leading-5 text-muted-foreground">
            {business.is_demo ? "Adding" : "Editing"} your business information is included with the{" "}
            {lockedPlan} plan and higher.{" "}
            <Link to="/pricing" className="font-medium text-primary underline">
              View plans
            </Link>
          </p>
        )}
        <Button disabled={save.isPending || !!lockedPlan} type="submit">
          <CheckCircle2 size={15} />
          {save.isPending ? "Saving…" : signedIn ? "Save business information" : "Sign in to save"}
        </Button>
      </form>
    </section>
  );
}
function InstallCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-6 max-w-2xl">
      <h3 className="text-sm font-semibold">Your install code</h3>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">
        This code is unique to your business. Paste it just before the closing &lt;/body&gt; tag
        of your website, then save or publish your site.
      </p>
      <textarea
        aria-label="Your install code"
        readOnly
        value={code}
        onFocus={(e) => e.target.select()}
        className="mt-3 h-24 w-full rounded-lg border border-border bg-muted p-3 font-mono text-xs"
      />
      <Button
        className="mt-3"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
          } catch {
            setCopied(false);
          }
        }}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copied" : "Copy install code"}
      </Button>
    </div>
  );
}

function WidgetInstallInstructions() {
  return (
              <div className="mt-7 max-w-2xl rounded-xl border border-primary/25 bg-primary/5 p-5">
                <h3 className="text-base font-semibold">How to add ChatBuddy to your website</h3>
                <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6 text-muted-foreground marker:font-semibold marker:text-primary">
                  <li><strong className="text-foreground">Prepare your chatbot.</strong> Save your business name, services, prices, hours and FAQs in Business knowledge. Use your own business’s install code, not AVXRO’s demo code.</li>
                  <li><strong className="text-foreground">Copy your code.</strong> Once your widget is unlocked and your business is set up, press Copy install code. Keep the entire code unchanged so it connects visitors to your chatbot.</li>
                  <li><strong className="text-foreground">Add it to your website.</strong> In your website editor, look for Custom Code, Code Injection, or a header-and-footer code tool. Paste the code in the footer or end-of-body area and apply it to all pages where you want ChatBuddy. If you edit HTML directly, paste it just before <code>&lt;/body&gt;</code>. Don’t paste it into an ordinary text box.</li>
                  <li><strong className="text-foreground">Save and publish.</strong> Open your published website in a new tab and refresh it. With an eligible active plan or Whop membership, the chat button should appear in the bottom corner.</li>
                  <li><strong className="text-foreground">Try it as a customer.</strong> Open the chat button, ask about your services, and send an inquiry labeled “Test”. Check Customer inquiries in your workspace for the submission.</li>
                </ol>
                <p className="mt-4 text-xs leading-5 text-muted-foreground">Some website plans restrict custom code. Use the installation guide for WordPress, Wix, Squarespace or Shopify instructions, or share your install code with the person who manages your website.</p>
                <p className="mt-3 text-xs leading-5 text-muted-foreground">No chat button? Check that your plan is active, your complete code is saved, and you’re viewing the published website—not just the editor. Don’t have a website yet? Use the Test widget without a website link once your widget is unlocked.</p>
              </div>
  );
}
