"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { Elements } from "@stripe/react-stripe-js";
import { getStripe } from "../../lib/stripe";
import type {
  BillingCycle,
  CheckoutCustomer,
  PlanName,
  SubscriptionPayload,
} from "../../lib/pricing";
import { parseGa4CookieIds } from "../../lib/ga4Cookies";
import { getStripeAppearance, STRIPE_FONTS } from "../../lib/stripeAppearance";
import { useColorScheme } from "../../lib/useColorScheme";
import StatusNote from "./StatusNote";
import { isRecord } from "@/lib/isRecord";

export type { CheckoutCustomer };

interface StripeWrapperProps {
  children: ReactNode;
  plan: PlanName;
  employeeCount: number;
  billingCycle: BillingCycle;
  customer: CheckoutCustomer;
  /** The monthly brief opt-in; create-subscription carries it in metadata. */
  wantsBrief: boolean;
}

const INIT_FAILED_MESSAGE = "Failed to initialize payment. Please try again.";

export default function StripeWrapper({
  children,
  plan,
  employeeCount,
  billingCycle,
  customer,
  wantsBrief,
}: StripeWrapperProps) {
  const [clientSecret, setClientSecret] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const colorScheme = useColorScheme();

  // One key per distinct order, so a re-render or double-fire can only
  // replay the same subscription create, never mint a second one.
  const idempotencyKey = useMemo(
    () => globalThis.crypto.randomUUID(),
    [plan, employeeCount, billingCycle, customer, wantsBrief],
  );

  useEffect(() => {
    // Create the subscription as soon as the order details are confirmed
    const createSubscription = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Read synchronously from document.cookie rather than the async
        // gtag('get', ...) callback: if that callback hasn't fired by
        // submit time, the identifier would be silently lost. Absent
        // cookies (ad blocker, consent declined) just omit the fields below.
        const { clientId: gaClientId, sessionId: gaSessionId } =
          parseGa4CookieIds(document.cookie);

        const payload: SubscriptionPayload = {
          plan,
          employeeCount,
          billingCycle,
          customer,
          wantsBrief,
          idempotencyKey,
          ...(gaClientId ? { ga_client_id: gaClientId } : {}),
          ...(gaSessionId ? { ga_session_id: gaSessionId } : {}),
        };

        // The server resolves the price from these order details;
        // no amount is sent from the client.
        const response = await fetch("/api/stripe/create-subscription", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data: unknown = await response.json().catch(() => null);
        const reply = isRecord(data) ? data : {};

        if (
          !response.ok ||
          reply.error ||
          typeof reply.clientSecret !== "string"
        ) {
          setError(
            (typeof reply.error === "string" && reply.error) ||
              INIT_FAILED_MESSAGE,
          );
          return;
        }

        setClientSecret(reply.clientSecret);
      } catch (err) {
        console.error("Payment initialization error:", err);
        setError(INIT_FAILED_MESSAGE);
      } finally {
        setIsLoading(false);
      }
    };

    void createSubscription();
  }, [plan, employeeCount, billingCycle, customer, wantsBrief, idempotencyKey]);

  // Elements re-themes the mounted Payment Element when appearance changes,
  // so an OS theme switch restyles it without a new subscription.
  const options = {
    clientSecret,
    appearance: getStripeAppearance(colorScheme),
    fonts: STRIPE_FONTS,
  };

  if (isLoading) {
    return (
      <p role="status" className="m-0 py-3 font-mono text-label text-muted">
        Loading payment form…
      </p>
    );
  }

  if (error) {
    return (
      <StatusNote tone="error" label="Error">
        <p className="m-0 font-semibold">Something went wrong!</p>
        <p className="m-0">{error}</p>
        {process.env.NEXT_PUBLIC_ENVIRONMENT === "staging" && (
          <p className="m-0 font-mono text-label text-muted">
            Environment: {process.env.NEXT_PUBLIC_ENVIRONMENT}, API URL:{" "}
            {process.env.NEXT_PUBLIC_API_URL}, Stripe Key Set:{" "}
            {process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ? "Yes" : "No"}
          </p>
        )}
      </StatusNote>
    );
  }

  if (!clientSecret) {
    return (
      <StatusNote tone="error" label="Error">
        <p className="m-0">
          Failed to initialize payment. Please refresh the page or try again
          later.
        </p>
      </StatusNote>
    );
  }

  return (
    <Elements stripe={getStripe()} options={options}>
      {children}
    </Elements>
  );
}
