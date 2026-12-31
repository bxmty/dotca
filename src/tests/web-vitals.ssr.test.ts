/**
 * @jest-environment @stryker-mutator/jest-runner/jest-env/node
 */
import { initWebVitals } from "@/lib/web-vitals";
import type { FCPMetric } from "web-vitals";

jest.mock("@/lib/gtag", () => ({
  event: jest.fn(),
}));

jest.mock("@/lib/ga4Cookies", () => ({
  resolveGa4MeasurementId: jest.fn(() => "GA-TEST-ID"),
}));

jest.mock("web-vitals", () => ({
  onCLS: jest.fn(),
  onFCP: jest.fn(),
  onINP: jest.fn(),
  onLCP: jest.fn(),
  onTTFB: jest.fn(),
}));

import { event as gaEvent } from "@/lib/gtag";
import { onFCP } from "web-vitals";

const mockOnFCP = onFCP as jest.MockedFunction<typeof onFCP>;
const mockFetch = jest.fn();

describe("web-vitals.ts without a window (SSR)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = mockFetch;
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true }),
    } as Response);
  });

  it("still sends to the API and skips GA through the observer", async () => {
    initWebVitals();
    const reportCallback = mockOnFCP.mock.calls[0][0];

    expect(typeof window).toBe("undefined");

    const metric: FCPMetric = {
      name: "FCP",
      value: 1200,
      id: "fcp-id",
      delta: 1200,
      rating: "good",
      navigationType: "navigate",
      entries: [],
      navigationId: 1,
    };

    reportCallback(metric);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(mockFetch).toHaveBeenCalled();
    expect(gaEvent).not.toHaveBeenCalled();
  });
});
