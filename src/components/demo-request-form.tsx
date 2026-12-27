import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { requestDemo } from "@/lib/demo-requests.functions";
import { demoRequestSchema } from "@/lib/chatbuddy";

/** The "Get my free demo" form: name, company, website and email, sent to Klyvanta. */
export function DemoRequestForm({ onDone }: { onDone: () => void }) {
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");
  const send = useServerFn(requestDemo);
  const mutation = useMutation({ mutationFn: send });
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const parsed = demoRequestSchema.safeParse({
      name: form.get("name"),
      company: form.get("company"),
      website: form.get("website"),
      email: form.get("email"),
      trap: form.get("trap"),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your details.");
      return;
    }
    setError("");
    try {
      const result = await mutation.mutateAsync({ data: parsed.data });
      if (!result.ok) {
        setError("Your request could not be sent. Please try again.");
        return;
      }
      setSentTo(parsed.data.email);
    } catch {
      setError("Your request could not be sent. Please try again.");
    }
  }
  if (sentTo)
    return (
      <div className="py-4 text-center" role="status">
        <CheckCircle2 className="mx-auto mb-4 text-success" size={36} aria-hidden="true" />
        <h3 className="font-semibold">Your demo request was sent</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Klyvanta has your details and will reply to {sentTo}.
        </p>
        <Button className="mt-5" onClick={onDone}>
          Done
        </Button>
      </div>
    );
  return (
    <form onSubmit={submit}>
      <label className="field">
        Your name
        <input name="name" required maxLength={100} autoComplete="name" />
      </label>
      <label className="field">
        Company
        <input name="company" required maxLength={150} autoComplete="organization" />
      </label>
      <label className="field">
        Website
        <input
          name="website"
          required
          maxLength={300}
          inputMode="url"
          autoComplete="url"
          placeholder="yourcompany.com"
        />
      </label>
      <label className="field">
        Email
        <input type="email" name="email" required maxLength={255} autoComplete="email" />
      </label>
      <input aria-hidden="true" tabIndex={-1} name="trap" className="hidden" autoComplete="off" />
      <p className="mb-4 text-xs leading-5 text-muted-foreground">
        We use these details to prepare and send your demo. See our{" "}
        <Link to="/privacy-policy" className="text-primary underline">
          Privacy Policy
        </Link>
        .
      </p>
      {error && (
        <p role="alert" className="mb-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={mutation.isPending}>
        {mutation.isPending ? "Sending…" : "Request my free demo"}
      </Button>
    </form>
  );
}
