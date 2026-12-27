import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { saveNotificationEmail } from "@/lib/business.functions";
import { notificationEmailSchema } from "@/lib/chatbuddy";

/** Where this business's lead alerts are emailed. Blank means the owner's sign-in email. */
export function NotificationEmailSettings({
  businessId,
  initialEmail,
  accountEmail,
}: {
  businessId: string;
  initialEmail: string | null;
  accountEmail: string | undefined;
}) {
  const [email, setEmail] = useState(initialEmail ?? "");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const fn = useServerFn(saveNotificationEmail);
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: fn,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["my-businesses"] });
      setSaved(true);
    },
  });
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = notificationEmailSchema.safeParse(email.trim());
    if (!parsed.success) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    try {
      await save.mutateAsync({ data: { businessId, email: parsed.data } });
    } catch {
      setError("The notification email could not be saved. Please try again.");
    }
  }
  return (
    <form onSubmit={submit} className="text-sm">
      <label className="field">
        Lead alert email
        <span className="mb-1 block text-xs font-normal leading-5 text-muted-foreground">
          Each inquiry and appointment request from your chatbot is emailed here and saved under
          Customer inquiries.
          {accountEmail ? ` Leave blank to use your sign-in email (${accountEmail}).` : ""}
        </span>
        <input
          type="email"
          value={email}
          maxLength={255}
          autoComplete="email"
          placeholder={accountEmail ?? "you@yourcompany.com"}
          onChange={(e) => {
            setEmail(e.target.value);
            setSaved(false);
          }}
        />
      </label>
      {error && (
        <p role="alert" className="mb-3 text-xs text-destructive">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="mb-3 text-xs text-success">
          Lead alerts now go to {email.trim() || accountEmail || "your sign-in email"}.
        </p>
      )}
      <Button type="submit" size="sm" disabled={save.isPending}>
        {save.isPending ? "Saving…" : "Save alert email"}
      </Button>
    </form>
  );
}
