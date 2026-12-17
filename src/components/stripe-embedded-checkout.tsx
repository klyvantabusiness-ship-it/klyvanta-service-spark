import { useCallback } from "react";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import { useServerFn } from "@tanstack/react-start";
import { createCheckoutSession } from "@/lib/payments.functions";
import type { PlanPriceId } from "@/lib/plans";
import { getStripe } from "@/lib/stripe";

export function StripeEmbeddedCheckout({ priceId }: { priceId: PlanPriceId }) {
  const createSession = useServerFn(createCheckoutSession);
  const fetchClientSecret = useCallback(async () => {
    const result = await createSession({
      data: {
        priceId,
        returnUrl: `${window.location.origin}/checkout/return?session_id={CHECKOUT_SESSION_ID}`,
      },
    });
    if ("error" in result) throw new Error(result.error);
    return result.clientSecret;
  }, [createSession, priceId]);
  return (
    <div id="checkout">
      <EmbeddedCheckoutProvider stripe={getStripe()} options={{ fetchClientSecret }}>
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </div>
  );
}
