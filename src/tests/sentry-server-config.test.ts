/**
 * @jest-environment @stryker-mutator/jest-runner/jest-env/node
 */
// The server and edge runtimes must filter link tokens (see sentry-scrub.ts)
// out of both things the SDK sends: events and streamed spans.

const initMock = jest.fn();

jest.mock("@sentry/nextjs", () => ({
  init: (...args: unknown[]) => initMock(...args),
}));
jest.mock("@sentry/core/server", () => ({
  serveTunnelIntegration: () => ({ name: "Tunnel" }),
}));

type Hook = (payload: unknown) => unknown;

describe.each(["../../sentry.server.config", "../../sentry.edge.config"])(
  "%s",
  (configPath) => {
    function loadOptions(): Record<string, unknown> {
      initMock.mockClear();
      jest.isolateModules(() => {
        jest.requireActual(configPath);
      });
      return initMock.mock.calls[0][0];
    }

    it.each(["beforeSend", "beforeSendSpan"])(
      "filters the token out of what %s sends",
      (hookName) => {
        const hook = loadOptions()[hookName] as Hook;

        expect(
          hook({ url: "https://boximity.ca/service-request/k3Zr-9_qLm" }),
        ).toEqual({ url: "https://boximity.ca/service-request/[Filtered]" });
      },
    );

    it("streams spans whatever the environment says", () => {
      expect(loadOptions().traceLifecycle).toBe("stream");
    });
  },
);

// A module, so its names stay out of the global scope
export {};
