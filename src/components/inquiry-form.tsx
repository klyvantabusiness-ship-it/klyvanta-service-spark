import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { captureInquiry } from "@/lib/business.functions";
import { inquirySchema } from "@/lib/chatbuddy";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
export function InquiryForm({
  businessId,
  appointment,
  onClose,
}: {
  businessId: string;
  appointment: boolean;
  onClose: () => void;
}) {
  const [error, setError] = useState("");
  const fn = useServerFn(captureInquiry);
  const qc = useQueryClient();
  const mutation = useMutation({
    mutationFn: fn,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["inquiries"] }),
  });
  const [done, setDone] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const date = String(form.get("appointmentDate") ?? "");
    const parsed = inquirySchema.safeParse({
      businessId,
      name: form.get("name"),
      email: form.get("email"),
      phone: form.get("phone"),
      message: form.get("message"),
      trap: form.get("trap"),
      ...(date ? { appointmentDate: date } : {}),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your details.");
      return;
    }
    setError("");
    try {
      const result = await mutation.mutateAsync({ data: parsed.data });
      if (!result.ok) {
        setError("Your request could not be saved. Please try again.");
        return;
      }
      setDone(true);
    } catch {
      setError("Your request could not be saved. Please try again.");
    }
  }
  if (done)
    return (
      <div className="p-6 text-center">
        <CheckCircle2 className="mx-auto mb-4 text-success" size={36} />
        <h3 className="font-semibold">Your request has been received</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Your details have been sent to the business. An appointment is not confirmed until the
          business contacts you.
        </p>
        <Button className="mt-5" onClick={onClose}>
          Back to chat
        </Button>
      </div>
    );
  return (
    <form onSubmit={submit} className="p-5">
      <h3 className="mb-1 font-semibold">
        {appointment ? "Request an appointment" : "How can we help?"}
      </h3>
      <p className="mb-5 text-xs text-muted-foreground">
        Share your details with the business so they can get in touch.
      </p>
      <label className="field">
        Your name
        <input name="name" required maxLength={100} autoComplete="name" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="field">
          Email address
          <input type="email" name="email" required maxLength={255} autoComplete="email" />
        </label>
        <label className="field">
          Phone number
          <input type="tel" name="phone" required maxLength={30} autoComplete="tel" />
        </label>
      </div>
      {appointment && (
        <label className="field">
          Preferred date
          <input type="date" name="appointmentDate" required />
        </label>
      )}
      <label className="field">
        Your inquiry
        <textarea name="message" required maxLength={3000} rows={3} />
      </label>
      <input aria-hidden="true" tabIndex={-1} name="trap" className="hidden" autoComplete="off" />
      <p className="mb-4 text-[11px] text-muted-foreground">
        By sending, you agree to share these contact details with the business for this request.
      </p>
      {error && (
        <p role="alert" className="mb-3 text-xs text-destructive">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Sending…" : "Send request"}
        </Button>
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
