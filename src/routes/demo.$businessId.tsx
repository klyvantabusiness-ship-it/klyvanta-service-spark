import { LOGO_URL } from "@/lib/logo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getWidgetBusiness } from "@/lib/widget.functions";
import { ChatWindow } from "@/components/chat-window";
import { CONTACT_EMAIL } from "@/lib/contact";

const demoOptions = (id: string) =>
  queryOptions({
    queryKey: ["prospect-demo", id],
    queryFn: () => getWidgetBusiness({ data: { id } }),
  });
// A private demo AVXRO builds for one prospect. Reachable only by its link, never listed or indexed.
export const Route = createFileRoute("/demo/$businessId")({
  staticData: { sitemap: false },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(demoOptions(params.businessId)),
  head: () => ({
    meta: [
      { title: "ChatBuddy demo · AVXRO" },
      { name: "description", content: "A private ChatBuddy demo built by AVXRO." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "ChatBuddy demo · AVXRO" },
      { property: "og:description", content: "A private ChatBuddy demo built by AVXRO." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProspectDemo,
  errorComponent: () => <Unavailable />,
  notFoundComponent: () => <Unavailable />,
});
function Unavailable() {
  return (
    <main className="flex min-h-screen items-center justify-center p-8 text-center text-sm text-muted-foreground">
      This demo isn’t available.
    </main>
  );
}
function ProspectDemo() {
  const { businessId } = Route.useParams();
  const { data } = useSuspenseQuery(demoOptions(businessId));
  if (!data?.active || !data.business.is_prospect_demo) return <Unavailable />;
  const { business } = data;
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-4">
          <Link to="/" className="flex min-w-0 items-center gap-3" aria-label="AVXRO home">
          <img src={LOGO_URL} alt="" width={40} height={40} className="size-10 shrink-0 object-contain" />
              <span className="truncate text-sm font-semibold">AVXRO ChatBuddy</span>
          </Link>
          <span
            data-testid="demo-label"
            className="rounded-full border border-primary/30 bg-secondary px-3 py-1.5 text-xs font-semibold text-primary"
          >
            Demo built by AVXRO
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-8 sm:py-12">
        <h1 className="text-3xl leading-tight sm:text-4xl">{business.name}: your ChatBuddy demo</h1>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          This is a private demo of ChatBuddy answering as {business.name}, using the information
          AVXRO added for you. Ask it what your customers ask. Requests sent from this demo are
          tests: they go to AVXRO, not to your team.
        </p>
        <div className="mt-7">
          <ChatWindow business={business} widget />
        </div>
        <p className="mt-7 text-sm leading-6 text-muted-foreground">
          Want this on your website?{" "}
          <Link to="/pricing" className="font-medium text-primary underline">
            See pricing
          </Link>{" "}
          or email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="break-all font-medium text-primary underline">
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </main>
    </div>
  );
}
