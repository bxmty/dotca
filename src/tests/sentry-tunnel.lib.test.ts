import fs from "fs";
import path from "path";
import {
  createMonitoringTunnelOptions,
  SENTRY_TUNNEL_PATH,
} from "@/lib/sentry-tunnel";

const BROWSER_DSN = "https://public@o1.ingest.us.sentry.io/2";

describe("createMonitoringTunnelOptions", () => {
  it("forwards a browser DSN on the monitoring path", () => {
    expect(createMonitoringTunnelOptions(`  ${BROWSER_DSN}  `)).toEqual({
      path: "/monitoring",
      allowedDsns: [BROWSER_DSN],
    });
  });

  it("allowlists nothing extra when the browser DSN is missing", () => {
    expect(createMonitoringTunnelOptions(undefined)).toEqual({
      path: "/monitoring",
      allowedDsns: [],
    });
    expect(createMonitoringTunnelOptions("   ")).toEqual({
      path: "/monitoring",
      allowedDsns: [],
    });
  });

  it("uses the tunnel route from next.config.js", () => {
    const nextConfig = fs.readFileSync(
      path.join(process.cwd(), "next.config.js"),
      "utf8",
    );
    const serverConfig = fs.readFileSync(
      path.join(process.cwd(), "sentry.server.config.ts"),
      "utf8",
    );

    expect(SENTRY_TUNNEL_PATH).toBe("/monitoring");
    expect(nextConfig).toContain(`tunnelRoute: "${SENTRY_TUNNEL_PATH}"`);
    expect(serverConfig).toContain(
      "serveTunnelIntegration(\n      createMonitoringTunnelOptions(process.env.NEXT_PUBLIC_SENTRY_DSN),",
    );
  });
});
