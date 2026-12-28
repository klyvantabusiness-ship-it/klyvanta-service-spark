import { LOGO_URL } from "@/lib/logo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { ArrowLeft, CalendarDays, Inbox, LogOut, Mail, Phone, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SignIn } from "@/components/sign-in";
import { AdminProspects } from "@/components/admin-prospects";
import { useSession } from "@/lib/session-context";
import { getAdminInquiries, setInquiryStatus } from "@/lib/admin.functions";
import {
  ADMIN_PAGE_SIZE,
  INQUIRY_STATUSES,
  inquiryStatusSchema,
  pageMeta,
  type InquiryStatus,
} from "@/lib/chatbuddy";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin")({
  staticData: { sitemap: false },
  validateSearch: z.object({
    status: z.string().optional(),
    page: z.number().optional().catch(undefined),
  }),
  head: () => {
    const base = pageMeta("Admin dashboard");
    return { meta: [...base.meta, { name: "robots", content: "noindex" }] };
  },
  component: Admin,
});

const badge: Record<InquiryStatus, string> = {
  new: "bg-secondary text-primary",
  contacted: "bg-muted text-foreground",
  completed: "bg-success-soft text-success",
};

function Admin() {
  const { user, ready } = useSession();
  const search = Route.useSearch();
  const parsed = inquiryStatusSchema.safeParse(search.status);
  const status = parsed.success ? parsed.data : undefined;
  const page = Math.max(1, Math.floor(search.page ?? 1));
  const qc = useQueryClient();
  const load = useServerFn(getAdminInquiries);
  const update = useServerFn(setInquiryStatus);
  const list = useQuery({
    queryKey: ["admin-inquiries", user?.id, status ?? "all", page],
    queryFn: () => load({ data: { page, ...(status ? { status } : {}) } }),
    enabled: !!user,
    placeholderData: keepPreviousData,
  });
  const change = useMutation({
    mutationFn: (v: { id: string; status: InquiryStatus }) => update({ data: v }),
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: ["admin-inquiries"] });
      void qc.invalidateQueries({ queryKey: ["inquiries"] });
    },
  });
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
  }
  const data = list.data?.admin ? list.data : null;
  const total = data ? (status ? data.counts[status] : data.counts.all) : 0;
  const pages = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  const filters: { id: InquiryStatus | undefined; label: string; count: number }[] = [
    { id: undefined, label: "All", count: data?.counts.all ?? 0 },
    ...INQUIRY_STATUSES.map((s) => ({ ...s, count: data?.counts[s.id] ?? 0 })),
  ];
  if (ready && user && !list.isPending && !list.isError && !data) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-6">
        <section className="panel max-w-sm p-8 text-center">
          <h1 className="text-xl font-semibold">Admin access only</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            This account ({user.email}) doesn’t have admin access, so the dashboard and prospect
            demos stay hidden. Sign in with your admin account to open them.
          </p>
          <Button asChild className="mt-6">
            <Link to="/">Return to ChatBuddy</Link>
          </Button>
        </section>
      </main>
    );
  }
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <img src={LOGO_URL} alt="" className="h-9 w-9 shrink-0" />
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold">Klyvanta admin</h1>
              <p className="truncate text-xs text-muted-foreground">Customer inquiries</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button asChild variant="ghost" size="sm">
              <Link to="/" aria-label="Back to workspace">
                <ArrowLeft />
                <span className="hidden sm:inline">Workspace</span>
              </Link>
            </Button>
            {user && (
              <Button variant="ghost" size="sm" onClick={signOut} aria-label="Sign out">
                <LogOut />
                <span className="hidden sm:inline">Sign out</span>
              </Button>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        {!ready ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : !user ? (
          <section
            aria-labelledby="admin-sign-in-title"
            className="panel mx-auto mt-4 grid max-w-4xl overflow-hidden sm:mt-12 md:grid-cols-2"
          >
            <div className="flex flex-col justify-between bg-secondary p-7 sm:p-10">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 px-3 py-1.5 text-xs font-medium text-primary">
                  <ShieldCheck size={14} aria-hidden="true" />
                  Private admin workspace
                </span>
                <h2 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">
                  Your business.
                  <br />
                  Your inbox.
                </h2>
                <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">
                  One place to review customer requests and keep every conversation moving.
                </p>
              </div>
              <div className="mt-8 space-y-4 border-t border-primary/15 pt-6">
                <div className="flex items-center gap-3 text-sm">
                  <Inbox className="shrink-0 text-primary" size={18} aria-hidden="true" />
                  Review customer inquiries
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <ShieldCheck className="shrink-0 text-primary" size={18} aria-hidden="true" />
                  Restricted to your authorized admin account
                </div>
              </div>
            </div>
            <div className="flex flex-col justify-center bg-card p-7 sm:p-10">
              <p className="text-xs font-semibold tracking-widest text-primary uppercase">
                Klyvanta administration
              </p>
              <h2 id="admin-sign-in-title" className="mt-3 text-2xl font-semibold tracking-tight">
                Admin sign-in
              </h2>
              <p className="mt-3 mb-7 text-sm leading-6 text-muted-foreground">
                Welcome back. Sign in with your authorized admin account to access your dashboard.
              </p>
              <SignIn />
              <p className="mt-6 border-t border-border pt-5 text-xs leading-5 text-muted-foreground">
                This is not a customer login. Signing in with another account does not grant access
                to customer inquiries.
              </p>
              <Link
                to="/"
                className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                <ArrowLeft size={15} aria-hidden="true" />
                Return to ChatBuddy
              </Link>
            </div>
          </section>
        ) : list.isPending ? (
          <p className="text-sm text-muted-foreground">Loading inquiries…</p>
        ) : list.isError ? (
          <div role="alert" className="panel p-6 text-sm">
            <p className="text-destructive">Inquiries could not be loaded.</p>
            <Button className="mt-4" variant="outline" onClick={() => list.refetch()}>
              Try again
            </Button>
          </div>
        ) : !data ? (
          <section className="panel mx-auto mt-6 max-w-sm p-7 text-center">
            <ShieldCheck className="mx-auto mb-3 text-muted-foreground" size={32} />
            <h2 className="font-semibold">Admin access only</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              This account ({user.email}) doesn’t have admin access.
            </p>
          </section>
        ) : (
          <>
            <Button asChild variant="outline" className="mb-5">
              <Link to="/widget-test">Test ChatBuddy widget</Link>
            </Button>
            <AdminProspects userId={user.id} />
            <nav aria-label="Filter by status" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {filters.map((f) => {
                const on = f.id === status;
                return (
                  <Link
                    key={f.label}
                    to="/admin"
                    search={f.id ? { status: f.id } : {}}
                    aria-current={on ? "page" : undefined}
                    className={`panel p-4 transition-colors ${on ? "border-primary bg-secondary" : "hover:border-primary"}`}
                  >
                    <div className="text-2xl font-semibold tabular-nums">{f.count}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{f.label}</div>
                  </Link>
                );
              })}
            </nav>
            {change.isError && (
              <p role="alert" className="mt-4 text-sm text-destructive">
                The status could not be updated. Please try again.
              </p>
            )}
            {data.inquiries.length === 0 ? (
              <div className="panel mt-6 py-16 text-center">
                <Inbox className="mx-auto mb-3 text-primary" size={32} />
                <h2 className="font-medium">No inquiries here yet</h2>
                <p className="mt-2 text-xs text-muted-foreground">
                  {status
                    ? "No inquiries have this status."
                    : "New inquiries appear here as soon as a customer sends one."}
                </p>
              </div>
            ) : (
              <ul className="mt-6 space-y-3">
                {data.inquiries.map((q) => {
                  const pending = change.isPending && change.variables?.id === q.id;
                  const current = pending ? change.variables!.status : q.status;
                  return (
                    <li key={q.id} className="panel p-4 sm:p-5">
                      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                        <div className="min-w-0">
                          <h3 className="truncate font-semibold">{q.name}</h3>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            Submitted{" "}
                            {new Date(q.created_at).toLocaleString(undefined, {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${badge[current]}`}
                        >
                          {INQUIRY_STATUSES.find((s) => s.id === current)?.label}
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-6 whitespace-pre-wrap break-words">
                        {q.message}
                      </p>
                      <div className="mt-3 flex flex-col gap-1.5 text-xs sm:flex-row sm:flex-wrap sm:gap-x-5">
                        <a
                          href={`mailto:${q.email}`}
                          className="flex min-w-0 items-center gap-1.5 text-primary"
                        >
                          <Mail size={14} className="shrink-0" />
                          <span className="truncate">{q.email}</span>
                        </a>
                        <a
                          href={`tel:${q.phone}`}
                          className="flex items-center gap-1.5 text-primary"
                        >
                          <Phone size={14} className="shrink-0" />
                          {q.phone}
                        </a>
                        {q.appointment_date && (
                          <span className="flex items-center gap-1.5 text-muted-foreground">
                            <CalendarDays size={14} className="shrink-0" />
                            Preferred date: {q.appointment_date}
                          </span>
                        )}
                      </div>
                      <div
                        role="group"
                        aria-label={`Status for ${q.name}`}
                        className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-4 sm:flex"
                      >
                        {INQUIRY_STATUSES.map((s) => (
                          <Button
                            key={s.id}
                            size="sm"
                            variant={current === s.id ? "default" : "outline"}
                            aria-pressed={current === s.id}
                            disabled={pending}
                            onClick={() =>
                              current !== s.id && change.mutate({ id: q.id, status: s.id })
                            }
                          >
                            {s.label}
                          </Button>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            {pages > 1 && (
              <div className="mt-6 flex items-center justify-between text-sm">
                <Button asChild variant="outline" size="sm" disabled={page <= 1}>
                  <Link
                    to="/admin"
                    search={{ ...(status ? { status } : {}), page: Math.max(1, page - 1) }}
                    disabled={page <= 1}
                  >
                    Previous
                  </Link>
                </Button>
                <span className="text-muted-foreground">
                  Page {Math.min(page, pages)} of {pages}
                </span>
                <Button asChild variant="outline" size="sm" disabled={page >= pages}>
                  <Link
                    to="/admin"
                    search={{ ...(status ? { status } : {}), page: page + 1 }}
                    disabled={page >= pages}
                  >
                    Next
                  </Link>
                </Button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
