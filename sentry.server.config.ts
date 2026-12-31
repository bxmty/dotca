// This file configures the initialization of Sentry on the server.
// The config you add here will be used whenever the server handles a request.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import { serveTunnelIntegration } from "@sentry/core/server";
import * as Sentry from "@sentry/nextjs";
import { scrubLinkTokens } from "./src/lib/sentry-scrub";
import { createMonitoringTunnelOptions } from "./src/lib/sentry-tunnel";

Sentry.init({
  dsn: process.env.SENTRY_DSN,

  // Browser envelopes use NEXT_PUBLIC_SENTRY_DSN. The managed tunnel
  // otherwise forwards only SENTRY_DSN and answers the rest with
  // 403 "DSN not allowed".
  integrations: [
    serveTunnelIntegration(
      createMonitoringTunnelOptions(process.env.NEXT_PUBLIC_SENTRY_DSN),
    ),
  ],

  // Environment tagging for better issue organization
  environment: process.env.NEXT_PUBLIC_ENVIRONMENT,

  // Release tracking for better error grouping and deployment tracking
  release: process.env.NEXT_PUBLIC_COMMIT_HASH,

  // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,

  // Spans are sent one by one, through beforeSendSpan. Pinned because
  // SENTRY_TRACE_LIFECYCLE=static would send transactions unscrubbed.
  traceLifecycle: "stream",

  // v11 collects user info, cookies, and request data by default, which
  // matches the previous sendDefaultPii: true setting.

  // Links carry a token in the URL (`?t=`, or the intake link's path
  // segment), which spans and events record. The scrubber also drops the
  // request body the SDK captures for the intake submission route.
  beforeSend: (event) => scrubLinkTokens(event),
  beforeSendSpan: (span) => scrubLinkTokens(span),

  // Bots/scanners probe for Next.js Server Actions with a bogus Next-Action
  // header even though this app defines none; Next.js's fallback error
  // handling for that case throws this pair of framework-internal errors.
  // Not actionable, so keep them out of the issue stream.
  ignoreErrors: [
    /Failed to find Server Action/,
    /Expected RSC response, got text\/plain/,
  ],
});
