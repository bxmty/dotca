/**
 * Path of the managed Sentry tunnel. Must stay the same string as `tunnelRoute`
 * in `next.config.js`: `serveTunnelIntegration` replaces the tunnel options the
 * Next.js SDK installed, it does not merge with them.
 */
export const SENTRY_TUNNEL_PATH = "/monitoring";

/**
 * Options for the server tunnel. `tunnelRoute` allowlists only `SENTRY_DSN`.
 * The browser DSN is a separate value (`NEXT_PUBLIC_SENTRY_DSN`), so without
 * this the tunnel rejects every browser envelope with 403 "DSN not allowed"
 * and Sentry never sees the error, the session, or the replay.
 */
export function createMonitoringTunnelOptions(browserDsn: string | undefined): {
  path: string;
  allowedDsns: string[];
} {
  const trimmedBrowserDsn = browserDsn?.trim();

  return {
    path: SENTRY_TUNNEL_PATH,
    allowedDsns: trimmedBrowserDsn ? [trimmedBrowserDsn] : [],
  };
}
