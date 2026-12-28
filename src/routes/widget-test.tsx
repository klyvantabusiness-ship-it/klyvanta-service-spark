import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getBusiness, getMyBusinesses } from "@/lib/business.functions";
import { getWidgetBusiness } from "@/lib/widget.functions";
import { DEMO_ID } from "@/lib/chatbuddy";
import { embedSnippet } from "@/lib/site";
import { useSession } from "@/lib/session-context";
import { Button } from "@/components/ui/button";

const demoOptions = queryOptions({
  queryKey: ["business", DEMO_ID],
  queryFn: () => getBusiness({ data: { id: DEMO_ID } }),
});

export const Route = createFileRoute("/widget-test")({
  staticData: { sitemap: false },
  loader: ({ context }) => context.queryClient.ensureQueryData(demoOptions),
  head: () => ({ meta: [
    { title: "Temporary widget test | Klyvanta ChatBuddy" },
    { name: "description", content: "Test the actual ChatBuddy website widget and inquiry submissions." },
    { name: "robots", content: "noindex, nofollow" },
    { property: "og:title", content: "Temporary widget test | Klyvanta ChatBuddy" },
    { property: "og:description", content: "Test the actual ChatBuddy website widget and inquiry submissions." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: WidgetTest,
  errorComponent: () => <main className="p-8">The test page could not load. Please refresh and try again.</main>,
  notFoundComponent: () => <main className="p-8">Test page not found.</main>,
});

function WidgetTest() {
  const { data: demo } = useSuspenseQuery(demoOptions);
  const { user, ready } = useSession();
  const loadMine = useServerFn(getMyBusinesses);
  const loadStatus = useServerFn(getWidgetBusiness);
  const own = useQuery({
    queryKey: ["my-businesses", user?.id],
    queryFn: () => loadMine(),
    enabled: !!user,
  });
  const [chosen, setChosen] = useState("");
  const business = own.data?.find((b) => b.id === chosen) ?? own.data?.[0] ?? demo;
  const status = useQuery({
    queryKey: ["widget-business", business?.id],
    queryFn: () => loadStatus({ data: { id: business!.id } }),
    enabled: !!business,
  });
  const [test, setTest] = useState<{ id: string; html: string; sequence: number } | null>(null);
  const loading = !ready || (!!user && own.isPending) || status.isPending;
  function start() {
    if (!business || !status.data?.active) return;
    // The real install script uses this page's host so preview subscriptions stay in test mode.
    const code = embedSnippet(business.id, window.location.origin);
    setTest({ id: business.id, sequence: (test?.sequence ?? 0) + 1, html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ChatBuddy test website</title></head><body style="margin:0;background:#0b0b0f;color:#fff;font:16px system-ui;min-height:100vh"><main style="padding:24px"><h1 style="font-size:24px">Your temporary test website</h1><p style="color:#c7c7ce;line-height:1.6">Open the chat button in the bottom-right corner. This is the actual ChatBuddy install script, not a simulated chat.</p></main>${code}</body></html>` });
  }
  return <main className="mx-auto max-w-5xl px-5 py-8">
    <Link to="/" className="text-sm text-primary underline">Back to workspace</Link>
    <h1 className="mt-6 text-3xl font-bold">Temporary widget test</h1>
    <p className="mt-3 text-sm leading-6 text-muted-foreground">No website or domain needed. This page loads the same ChatBuddy script customers install. It is excluded from search engines, but the page address is not secret.</p>
    <section className="panel mt-6 p-5">
      <h2 className="text-lg font-semibold">Choose what to test</h2>
      {!!own.data?.length && <div role="group" aria-label="Your businesses" className="mt-4 flex flex-wrap gap-2">{own.data.map((b) => <Button key={b.id} variant={business?.id === b.id ? "default" : "outline"} onClick={() => { setChosen(b.id); setTest(null); }}>{b.name}</Button>)}</div>}
      <p className="mt-3 text-sm">Testing: <strong>{business?.name ?? "No business available"}</strong></p>
      {business?.is_demo && <p className="mt-2 text-sm text-muted-foreground">This is Klyvanta’s existing demo, not a newly created business. Sign in and save your own Business knowledge to test your business’s answers.</p>}
      <p className="mt-3 text-sm leading-6 text-muted-foreground">Ask about services, prices and hours. Then choose “Leave an inquiry” and use a name such as “Widget Test Visitor.” Requests are really saved and may send the usual email alert. Klyvanta demo inquiries go to Klyvanta; your own business’s inquiries go to its workspace.</p>
      {own.isError && user && <p role="alert" className="mt-3 text-sm text-destructive">Your businesses could not be loaded. Refresh before testing your own business.</p>}
      {!loading && !status.isError && !status.data?.active && <p role="alert" className="mt-3 text-sm text-destructive">This business’s widget is not active. It needs Growth, Professional, an active Whop membership, or an admin owner. A preview test subscription does not activate a live website widget.</p>}
      {status.isError && <p role="alert" className="mt-3 text-sm text-destructive">Widget availability could not be checked. Please refresh.</p>}
      <div className="mt-4 flex flex-wrap gap-3">
        <Button onClick={start} disabled={loading || !!own.isError || !status.data?.active}>{loading ? "Checking widget…" : test ? "Restart test widget" : "Load test widget"}</Button>
        <Button asChild variant="outline"><Link to="/" search={{ section: "inquiries" }}>View customer inquiries</Link></Button>
        <Button asChild variant="outline"><Link to="/admin">Open admin inbox</Link></Button>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Restart reloads the test page; it does not delete saved conversations or inquiries. This checks the widget here, not installation on WordPress, Wix or another outside platform.</p>
    </section>
    {test && test.id === business?.id && <iframe key={`${test.id}-${test.sequence}`} title="Temporary test website" srcDoc={test.html} className="mt-6 h-[80svh] max-h-[740px] w-full rounded-2xl border border-border" />}
  </main>;
}