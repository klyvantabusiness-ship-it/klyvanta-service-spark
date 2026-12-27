import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createProspectDemo, getAdminProspects } from "@/lib/admin.functions";
import { businessSchema } from "@/lib/chatbuddy";
import { SITE_ORIGIN } from "@/lib/site";

const day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { dateStyle: "medium" });

/** Admin only: free demo requests from the home page, and private demo links for prospects. */
export function AdminProspects({ userId }: { userId: string }) {
  const load = useServerFn(getAdminProspects);
  const create = useServerFn(createProspectDemo);
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ["admin-prospects", userId], queryFn: () => load() });
  const [name, setName] = useState("");
  const [information, setInformation] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const add = useMutation({
    mutationFn: create,
    onSuccess: () => {
      setName("");
      setInformation("");
      void qc.invalidateQueries({ queryKey: ["admin-prospects"] });
    },
  });
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = businessSchema.omit({ id: true }).safeParse({ name, information });
    if (!parsed.success) {
      setError("Enter the prospect's business name and information.");
      return;
    }
    setError("");
    try {
      await add.mutateAsync({ data: parsed.data });
    } catch {
      setError("The demo could not be created. Please try again.");
    }
  }
  const data = list.data?.admin ? list.data : null;
  if (!data) return null;
  return (
    <div className="mb-8 grid gap-5 lg:grid-cols-2">
      <section aria-labelledby="demo-requests-heading" className="panel p-5">
        <h2 id="demo-requests-heading" className="text-base font-semibold">
          Free demo requests
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          From the “Get my free demo” form on the home page, newest first.
        </p>
        {data.requests.length === 0 ? (
          <p className="mt-5 text-sm text-muted-foreground">No demo requests yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {data.requests.map((r) => (
              <li key={r.id} className="rounded-lg border border-border p-3 text-sm">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                  <span className="truncate font-medium">
                    {r.name} · {r.company}
                  </span>
                  <span className="text-xs text-muted-foreground">{day(r.created_at)}</span>
                </div>
                <p className="mt-1 break-all text-xs text-muted-foreground">{r.website}</p>
                <a href={`mailto:${r.email}`} className="mt-1 block break-all text-xs text-primary">
                  {r.email}
                </a>
                {r.alert_status === "failed" && (
                  <p className="mt-1 text-xs text-destructive">Email alert failed</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby="prospect-demos-heading" className="panel p-5">
        <h2 id="prospect-demos-heading" className="text-base font-semibold">
          Prospect demos
        </h2>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Each demo gets a private link labeled “Demo built by Klyvanta”. It is hidden from search
          engines, and test inquiries from it are emailed only to you.
        </p>
        <form onSubmit={submit} className="mt-4">
          <label className="field">
            Prospect’s business name
            <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} />
          </label>
          <label className="field">
            Their business information
            <textarea
              value={information}
              onChange={(e) => setInformation(e.target.value)}
              required
              rows={5}
              maxLength={20000}
              placeholder="Services, prices, service area, hours and common questions"
            />
          </label>
          {error && (
            <p role="alert" className="mb-3 text-xs text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" size="sm" disabled={add.isPending}>
            {add.isPending ? "Creating…" : "Create demo link"}
          </Button>
        </form>
        {data.demos.length > 0 && (
          <ul className="mt-5 space-y-3 border-t border-border pt-4">
            {data.demos.map((d) => {
              const url = `${SITE_ORIGIN}/demo/${d.id}`;
              return (
                <li key={d.id} className="text-sm" data-testid="prospect-demo">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                    <span className="truncate font-medium">{d.name}</span>
                    <span className="text-xs text-muted-foreground">{day(d.created_at)}</span>
                  </div>
                  <p className="mt-1 break-all font-mono text-[11px] text-muted-foreground">{url}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(url);
                          setCopied(d.id);
                        } catch {
                          setCopied("");
                        }
                      }}
                    >
                      {copied === d.id ? <Check size={14} /> : <Copy size={14} />}
                      {copied === d.id ? "Copied" : "Copy link"}
                    </Button>
                    <Button asChild size="sm" variant="ghost">
                      <Link to="/demo/$businessId" params={{ businessId: d.id }}>
                        <ExternalLink size={14} />
                        Open demo
                      </Link>
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
