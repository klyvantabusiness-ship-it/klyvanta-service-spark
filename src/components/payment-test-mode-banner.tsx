import { paymentsEnvironment } from "@/lib/stripe";

/** Shown only while checkout uses test payments; nothing is rendered for live payments. */
export function PaymentTestModeBanner() {
  if (paymentsEnvironment() !== "sandbox") return null;
  return (
    <div className="w-full border-b border-border bg-secondary px-4 py-2 text-center text-sm text-secondary-foreground">
      Test mode: checkout uses test payments only. No real card is charged.{" "}
      <a
        href="https://docs.lovable.dev/features/payments#test-and-live-environments"
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium underline"
      >
        Read more
      </a>
    </div>
  );
}
