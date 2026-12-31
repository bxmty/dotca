import { initWebVitals, reportWebVitals } from "@/lib/web-vitals";
import type { CLSMetric, FCPMetric, INPMetric, LCPMetric } from "web-vitals";

// Mock the dependencies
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
import { resolveGa4MeasurementId } from "@/lib/ga4Cookies";
import { onCLS, onFCP, onINP, onLCP, onTTFB } from "web-vitals";

const mockGaEvent = gaEvent as jest.MockedFunction<typeof gaEvent>;
const mockOnCLS = onCLS as jest.MockedFunction<typeof onCLS>;
const mockOnFCP = onFCP as jest.MockedFunction<typeof onFCP>;
const mockOnINP = onINP as jest.MockedFunction<typeof onINP>;
const mockOnLCP = onLCP as jest.MockedFunction<typeof onLCP>;
const mockOnTTFB = onTTFB as jest.MockedFunction<typeof onTTFB>;

// Mock fetch globally
const mockFetch = jest.fn();
global.fetch = mockFetch;

describe("web-vitals.ts web performance tracking", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true }),
    } as Response);

    // Setup default environment
    process.env = { ...originalEnv, NODE_ENV: "production" };
    window.history.pushState({}, "", "/");
  });

  afterEach(() => {
    // Restore original environment
    process.env = originalEnv;
  });

  describe("web vitals reporting through observers", () => {
    it("reports CLS metric correctly through observer", async () => {
      initWebVitals();

      const clsMetric: CLSMetric = {
        name: "CLS",
        value: 0.1,
        id: "cls-id",
        delta: 0.05,
        rating: "good",
        navigationType: "navigate",
        entries: [],
        navigationId: 1,
      };

      const reportCallback = mockOnCLS.mock.calls[0][0];
      await reportCallback(clsMetric);

      expect(mockGaEvent).toHaveBeenCalledWith({
        action: "web_vitals",
        category: "Web Vitals",
        label: "cls-id",
        value: 50, // CLS delta * 1000 = 0.05 * 1000 = 50
        params: { metric_name: "CLS", page_path: "/", rating: "good" },
      });
    });

    it("reports FCP metric correctly through observer", async () => {
      initWebVitals();

      const fcpMetric: FCPMetric = {
        name: "FCP",
        value: 1200,
        id: "fcp-id",
        delta: 1200,
        rating: "good",
        navigationType: "navigate",
        entries: [],
        navigationId: 1,
      };

      const reportCallback = mockOnFCP.mock.calls[0][0];
      await reportCallback(fcpMetric);

      expect(mockGaEvent).toHaveBeenCalledWith({
        action: "web_vitals",
        category: "Web Vitals",
        label: "fcp-id",
        value: 1200,
        params: { metric_name: "FCP", page_path: "/", rating: "good" },
      });
    });

    it("tags the GA4 event with metric name, page path and rating", async () => {
      window.history.pushState({}, "", "/services/law");
      initWebVitals();

      const lcpMetric: LCPMetric = {
        name: "LCP",
        value: 2500,
        id: "lcp-id",
        delta: 2500,
        rating: "needs-improvement",
        navigationType: "navigate",
        entries: [],
        navigationId: 1,
      };

      const reportCallback = mockOnLCP.mock.calls[0][0];
      await reportCallback(lcpMetric);

      expect(mockGaEvent).toHaveBeenCalledWith({
        action: "web_vitals",
        category: "Web Vitals",
        label: "lcp-id",
        value: 2500,
        params: {
          metric_name: "LCP",
          page_path: "/services/law",
          rating: "needs-improvement",
        },
      });
    });

    it("leaves the query string out of page_path", async () => {
      window.history.pushState(
        {},
        "",
        "/contact?email=jane%40example.com&ref=ad#form",
      );
      initWebVitals();

      const inpMetric: INPMetric = {
        name: "INP",
        value: 180,
        id: "inp-id",
        delta: 180,
        rating: "good",
        navigationType: "navigate",
        entries: [],
        navigationId: 1,
      };

      const reportCallback = mockOnINP.mock.calls[0][0];
      await reportCallback(inpMetric);

      expect(mockGaEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          params: expect.objectContaining({ page_path: "/contact" }),
        }),
      );
    });

    it("reports all metrics to API endpoint", async () => {
      initWebVitals();

      const metric: LCPMetric = {
        name: "LCP",
        value: 2500,
        id: "lcp-id",
        delta: 2500,
        rating: "needs-improvement",
        navigationType: "navigate",
        entries: [],
        navigationId: 1,
      };

      const reportCallback = mockOnLCP.mock.calls[0][0];
      await reportCallback(metric);

      expect(mockFetch).toHaveBeenCalledWith("/api/analytics/web-vitals", {
        body: JSON.stringify({
          name: "LCP",
          id: "lcp-id",
          value: 2500,
          rating: "needs-improvement",
          delta: 2500,
          navigationType: "navigate",
        }),
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
    });

    it("handles API errors gracefully", async () => {
      initWebVitals();
      mockFetch.mockRejectedValueOnce(new Error("API error"));

      // Set to development mode so error gets logged
      process.env = { ...originalEnv, NODE_ENV: "development" };

      const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();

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

      // Should not throw despite API error
      const reportCallback = mockOnFCP.mock.calls[0][0];
      await expect(reportCallback(metric)).resolves.not.toThrow();

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Error reporting web vitals:",
        expect.any(Error),
      );

      consoleErrorSpy.mockRestore();
    });

    it("does not send GA events when no measurement ID resolves", async () => {
      (resolveGa4MeasurementId as jest.Mock).mockReturnValueOnce(undefined);

      await reportWebVitals({
        name: "FCP",
        value: 1200,
        id: "fcp-id",
        delta: 1200,
        rating: "good",
        navigationType: "navigate",
        entries: [],
        navigationId: 1,
      });

      expect(mockGaEvent).not.toHaveBeenCalled();
      expect(mockFetch).toHaveBeenCalled(); // API call should still happen
    });
  });

  describe("initWebVitals", () => {
    it("initializes all web vitals observers", () => {
      initWebVitals();

      expect(mockOnCLS).toHaveBeenCalledWith(reportWebVitals);
      expect(mockOnFCP).toHaveBeenCalledWith(reportWebVitals);
      expect(mockOnINP).toHaveBeenCalledWith(reportWebVitals);
      expect(mockOnLCP).toHaveBeenCalledWith(reportWebVitals);
      expect(mockOnTTFB).toHaveBeenCalledWith(reportWebVitals);
    });

    it("calls each observer exactly once", () => {
      initWebVitals();

      expect(mockOnCLS).toHaveBeenCalledTimes(1);
      expect(mockOnFCP).toHaveBeenCalledTimes(1);
      expect(mockOnINP).toHaveBeenCalledTimes(1);
      expect(mockOnLCP).toHaveBeenCalledTimes(1);
      expect(mockOnTTFB).toHaveBeenCalledTimes(1);
    });
  });

  describe("error handling and edge cases", () => {
    it("handles malformed metrics gracefully through observer", async () => {
      initWebVitals();
      const reportCallback = mockOnFCP.mock.calls[0][0];

      const malformedMetric = {
        name: "UNKNOWN",
        value: "invalid",
        id: "test-id",
        delta: "invalid",
      };

      // Should not throw despite malformed data
      // @ts-expect-error -- deliberately malformed metric
      await expect(reportCallback(malformedMetric)).resolves.not.toThrow();

      // Should still attempt to send to API
      expect(mockFetch).toHaveBeenCalledWith("/api/analytics/web-vitals", {
        body: JSON.stringify({
          name: "UNKNOWN",
          id: "test-id",
          value: "invalid",
          rating: undefined,
          delta: "invalid",
          navigationType: undefined,
        }),
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
    });

    it("handles missing metric properties through observer", async () => {
      initWebVitals();
      const reportCallback = mockOnFCP.mock.calls[0][0];

      const incompleteMetric = {
        name: "FCP",
        // missing value, id, delta, etc.
      };

      // @ts-expect-error -- deliberately incomplete metric
      await reportCallback(incompleteMetric);

      expect(mockFetch).toHaveBeenCalledWith("/api/analytics/web-vitals", {
        body: JSON.stringify({
          name: "FCP",
          id: undefined,
          value: undefined,
          rating: undefined,
          delta: undefined,
          navigationType: undefined,
        }),
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
    });
  });
});
