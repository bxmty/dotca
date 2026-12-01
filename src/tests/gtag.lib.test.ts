import { event, initGA, pageview, resetGAConfigured } from "@/lib/gtag";

// Mock window and document for browser environment testing
const mockGtag = jest.fn();
const mockDataLayer: Array<IArguments | unknown[]> = [];

// Extend window interface for testing
declare global {
  interface Window {
    gtag: typeof mockGtag;
    dataLayer: Array<IArguments | unknown[]>;
  }
}

Object.defineProperty(window, "gtag", {
  writable: true,
  value: mockGtag,
});

Object.defineProperty(window, "dataLayer", {
  writable: true,
  value: mockDataLayer,
});

// Mock setTimeout
jest.useFakeTimers();

describe("gtag.ts Google Analytics utilities", () => {
  const originalEnv = process.env;
  const originalConsoleLog = console.log;
  const originalConsoleError = console.error;
  const originalConsoleWarn = console.warn;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.NEXT_PUBLIC_ENVIRONMENT;
    delete process.env.NEXT_PUBLIC_PRODUCTION_GA_ID;
    delete process.env.NEXT_PUBLIC_STAGING_GA_ID;
    delete process.env.NEXT_PUBLIC_DEV_GA_ID;
    resetGAConfigured();

    // Reset all mocks before each test
    jest.clearAllMocks();
    mockGtag.mockReset(); // Reset implementation and call history
    mockDataLayer.length = 0;

    // Mock window.gtag
    window.gtag = mockGtag;
    window.dataLayer = mockDataLayer;

    // Mock console methods to avoid noise in tests
    console.log = jest.fn();
    console.error = jest.fn();
    console.warn = jest.fn();
  });

  afterEach(() => {
    // Restore original environment and console
    process.env = originalEnv;
    console.log = originalConsoleLog;
    console.error = originalConsoleError;
    console.warn = originalConsoleWarn;
  });

  describe("configuration read at call time", () => {
    it("has no side effects on import", async () => {
      await jest.isolateModulesAsync(async () => {
        await import("@/lib/gtag");
      });

      expect(console.log).not.toHaveBeenCalled();
      expect(console.error).not.toHaveBeenCalled();
      expect(console.warn).not.toHaveBeenCalled();
    });

    it("uses the environment and ID current at each call", () => {
      process.env.NEXT_PUBLIC_ENVIRONMENT = "staging";
      process.env.NEXT_PUBLIC_STAGING_GA_ID = "GA-STAGING-ID";
      process.env.NEXT_PUBLIC_PRODUCTION_GA_ID = "GA-PRODUCTION-ID";

      initGA();
      event({ action: "first", category: "c", label: "l" });

      process.env.NEXT_PUBLIC_ENVIRONMENT = "production";
      resetGAConfigured();

      initGA();
      event({ action: "second", category: "c", label: "l" });

      expect(mockGtag).toHaveBeenCalledWith("config", "GA-STAGING-ID", {
        send_page_view: false,
      });
      expect(mockGtag).toHaveBeenCalledWith("config", "GA-PRODUCTION-ID", {
        send_page_view: false,
        transport_type: "beacon",
      });
      expect(mockGtag).toHaveBeenCalledWith(
        "event",
        "first",
        expect.objectContaining({ environment: "staging" }),
      );
      expect(mockGtag).toHaveBeenCalledWith(
        "event",
        "second",
        expect.objectContaining({ environment: "production" }),
      );
    });
  });

  describe("initGA", () => {
    describe("without a measurement ID", () => {
      beforeEach(() => {
        process.env.NEXT_PUBLIC_ENVIRONMENT = "production";
      });

      it("sets up nothing on init", () => {
        window.gtag = undefined;
        initGA();

        expect(window.gtag).toBeUndefined();
        expect(window.dataLayer).toHaveLength(0);
      });

      it("sends no config when gtag is already loaded", () => {
        initGA();

        expect(mockGtag).not.toHaveBeenCalled();
      });

      it("tracks no page view", () => {
        pageview("/pricing");

        expect(mockGtag).not.toHaveBeenCalled();
      });

      it("tracks no event", () => {
        event({ action: "click", category: "interaction", label: "cta" });

        expect(mockGtag).not.toHaveBeenCalled();
      });
    });

    it("sends the config only once however often it is initialised", () => {
      process.env.NEXT_PUBLIC_ENVIRONMENT = "production";
      process.env.NEXT_PUBLIC_PRODUCTION_GA_ID = "GA-PRODUCTION-ID";

      initGA();
      initGA();
      initGA();

      expect(
        mockGtag.mock.calls.filter(([command]) => command === "config"),
      ).toHaveLength(1);
      expect(
        mockGtag.mock.calls.filter(([command]) => command === "js"),
      ).toHaveLength(1);
    });

    it("keeps commands already queued in the dataLayer", () => {
      process.env.NEXT_PUBLIC_ENVIRONMENT = "production";
      process.env.NEXT_PUBLIC_PRODUCTION_GA_ID = "GA-PRODUCTION-ID";
      window.gtag = undefined;
      const queuedCommand = ["consent", "default"];
      window.dataLayer = [queuedCommand];

      initGA();

      expect(window.dataLayer[0]).toBe(queuedCommand);
      expect(window.dataLayer).toHaveLength(3);
    });

    it("creates the dataLayer when the page has none yet", () => {
      process.env.NEXT_PUBLIC_ENVIRONMENT = "production";
      process.env.NEXT_PUBLIC_PRODUCTION_GA_ID = "GA-PRODUCTION-ID";
      window.gtag = undefined;
      (window as unknown as { dataLayer: undefined }).dataLayer = undefined;

      initGA();

      expect(window.dataLayer).toHaveLength(2);
    });

    it("configures GA immediately if gtag is already available", () => {
      process.env.NEXT_PUBLIC_ENVIRONMENT = "production";
      process.env.NEXT_PUBLIC_PRODUCTION_GA_ID = "GA-PRODUCTION-ID";

      // Pre-set gtag function
      window.gtag = mockGtag;

      initGA();

      expect(console.log).toHaveBeenCalledWith(
        "GA script already loaded, configuring directly...",
      );
      expect(mockGtag).toHaveBeenCalledWith("js", expect.any(Date));
    });

    it("initializes GA script and sets up gtag function", () => {
      process.env.NEXT_PUBLIC_ENVIRONMENT = "production";
      process.env.NEXT_PUBLIC_PRODUCTION_GA_ID = "GA-PRODUCTION-ID";

      // Remove gtag initially (delete is not possible: the property is
      // defined non-configurable in this test file)
      window.gtag = undefined;

      initGA();

      // Should define gtag function
      expect(typeof window.gtag).toBe("function");

      // Configuration is queued in the dataLayer immediately, as
      // `arguments` objects (the only form gtag.js processes)
      expect(window.dataLayer).toHaveLength(2);
      expect(Array.from(window.dataLayer[0] as IArguments)).toEqual([
        "js",
        expect.any(Date),
      ]);
      expect(Array.from(window.dataLayer[1] as IArguments)).toEqual([
        "config",
        "GA-PRODUCTION-ID",
        { send_page_view: false, transport_type: "beacon" },
      ]);
    });

    it("configures GA with production settings", () => {
      process.env.NEXT_PUBLIC_ENVIRONMENT = "production";
      process.env.NEXT_PUBLIC_PRODUCTION_GA_ID = "GA-PRODUCTION-ID";

      window.gtag = mockGtag;

      initGA();

      expect(mockGtag).toHaveBeenCalledWith("config", "GA-PRODUCTION-ID", {
        send_page_view: false,
        transport_type: "beacon",
      });
    });

    it("configures GA with staging settings", () => {
      process.env.NEXT_PUBLIC_ENVIRONMENT = "staging";
      process.env.NEXT_PUBLIC_STAGING_GA_ID = "GA-STAGING-ID";

      window.gtag = mockGtag;

      initGA();

      expect(mockGtag).toHaveBeenCalledWith("config", "GA-STAGING-ID", {
        send_page_view: false,
      });
    });

    it("configures GA with development settings", () => {
      process.env.NEXT_PUBLIC_ENVIRONMENT = "development";
      process.env.NEXT_PUBLIC_DEV_GA_ID = "GA-DEV-ID";

      window.gtag = mockGtag;

      initGA();

      expect(mockGtag).toHaveBeenCalledWith("config", "GA-DEV-ID", {
        debug_mode: true,
        send_page_view: false,
      });
    });
  });

  describe("pageview", () => {
    beforeEach(() => {
      process.env.NEXT_PUBLIC_ENVIRONMENT = "production";
      process.env.NEXT_PUBLIC_PRODUCTION_GA_ID = "GA-PRODUCTION-ID";
      window.gtag = mockGtag;
    });

    it("warns when gtag is not available", () => {
      // Temporarily set window.gtag to undefined
      const originalGtag = window.gtag;
      window.gtag = undefined;

      pageview("/test-page");

      // Should not call gtag when it's not available
      expect(mockGtag).not.toHaveBeenCalled();
      expect(console.warn).toHaveBeenCalledWith(
        "GA not ready, skipping pageview tracking:",
        "/test-page",
      );

      // Restore
      window.gtag = originalGtag;
    });

    it("tracks pageview successfully", () => {
      pageview("/test-page");

      expect(mockGtag).toHaveBeenCalledWith("event", "page_view", {
        page_path: "/test-page",
        page_location: `${window.location.origin}/test-page`,
      });
      expect(console.log).toHaveBeenCalledWith(
        "Tracked pageview in production: /test-page",
      );
    });

    it("logs debug info in development", () => {
      process.env.NEXT_PUBLIC_ENVIRONMENT = "development";
      process.env.NEXT_PUBLIC_DEV_GA_ID = "GA-DEV-ID";

      pageview("/test-page");

      expect(console.log).toHaveBeenCalledWith(
        "[DEV] Tracking pageview: /test-page",
      );
    });

    it("handles errors gracefully", () => {
      // Ensure window.gtag is set to our mock that throws
      window.gtag = jest.fn(() => {
        throw new Error("GA error");
      });

      pageview("/test-page");

      expect(console.error).toHaveBeenCalledWith(
        "Error tracking pageview:",
        expect.any(Error),
      );
    });
  });

  describe("event", () => {
    beforeEach(() => {
      process.env.NEXT_PUBLIC_ENVIRONMENT = "production";
      process.env.NEXT_PUBLIC_PRODUCTION_GA_ID = "GA-PRODUCTION-ID";
      window.gtag = mockGtag;
    });

    it("warns when gtag is not available", () => {
      // Temporarily set window.gtag to undefined
      const originalGtag = window.gtag;
      window.gtag = undefined;

      event({
        action: "test_action",
        category: "test_category",
        label: "test_label",
      });

      expect(mockGtag).not.toHaveBeenCalled();
      expect(console.warn).toHaveBeenCalledWith(
        "GA not ready, skipping event tracking:",
        "test_action",
      );

      // Restore
      window.gtag = originalGtag;
    });

    it("tracks event successfully in production", () => {
      event({
        action: "test_action",
        category: "test_category",
        label: "test_label",
        value: 42,
      });

      expect(mockGtag).toHaveBeenCalledWith("event", "test_action", {
        event_category: "test_category",
        event_label: "test_label",
        value: 42,
        environment: "production",
      });
    });

    it("tracks event in staging environment", () => {
      process.env.NEXT_PUBLIC_ENVIRONMENT = "staging";
      process.env.NEXT_PUBLIC_STAGING_GA_ID = "GA-STAGING-ID";

      event({
        action: "test_action",
        category: "test_category",
        label: "test_label",
      });

      expect(mockGtag).toHaveBeenCalledWith("event", "test_action", {
        event_category: "test_category",
        event_label: "test_label",
        value: undefined,
        environment: "staging",
      });
    });

    it("tracks event in development environment", () => {
      process.env.NEXT_PUBLIC_ENVIRONMENT = "development";
      process.env.NEXT_PUBLIC_DEV_GA_ID = "GA-DEV-ID";

      event({
        action: "test_action",
        category: "test_category",
        label: "test_label",
      });

      expect(mockGtag).toHaveBeenCalledWith("event", "test_action", {
        event_category: "test_category",
        event_label: "test_label",
        value: undefined,
        environment: "development",
      });
    });

    it("logs debug info in development", () => {
      process.env.NEXT_PUBLIC_ENVIRONMENT = "development";
      process.env.NEXT_PUBLIC_DEV_GA_ID = "GA-DEV-ID";

      event({
        action: "test_action",
        category: "test_category",
        label: "test_label",
      });

      expect(console.log).toHaveBeenCalledWith(
        "[DEV] Tracking event: test_action in category test_category",
      );
    });

    it("handles errors gracefully", () => {
      mockGtag.mockImplementation(() => {
        throw new Error("GA error");
      });

      event({
        action: "test_action",
        category: "test_category",
        label: "test_label",
      });

      expect(console.error).toHaveBeenCalledWith(
        "Error tracking event:",
        expect.any(Error),
      );
    });

    it("merges extra params into the event payload", () => {
      event({
        action: "web_vitals",
        category: "Web Vitals",
        label: "lcp-id",
        value: 2500,
        params: { metric_name: "LCP", page_path: "/pricing", rating: "poor" },
      });

      expect(mockGtag).toHaveBeenCalledWith("event", "web_vitals", {
        event_category: "Web Vitals",
        event_label: "lcp-id",
        value: 2500,
        environment: "production",
        metric_name: "LCP",
        page_path: "/pricing",
        rating: "poor",
      });
    });

    it("does not let extra params override the core fields", () => {
      event({
        action: "test_action",
        category: "test_category",
        label: "test_label",
        value: 1,
        params: { event_label: "spoofed", value: 999, environment: "x" },
      });

      expect(mockGtag).toHaveBeenCalledWith("event", "test_action", {
        event_category: "test_category",
        event_label: "test_label",
        value: 1,
        environment: "production",
      });
    });

    it("handles missing optional parameters", () => {
      event({
        action: "test_action",
        category: "test_category",
        label: "test_label",
        // value is optional and not provided
      });

      expect(mockGtag).toHaveBeenCalledWith("event", "test_action", {
        event_category: "test_category",
        event_label: "test_label",
        value: undefined,
        environment: "production",
      });
    });
  });

  describe("window.gtag function", () => {
    it("pushes arguments objects to dataLayer", () => {
      process.env.NEXT_PUBLIC_ENVIRONMENT = "production";
      process.env.NEXT_PUBLIC_PRODUCTION_GA_ID = "GA-PRODUCTION-ID";

      // Remove gtag initially
      window.gtag = undefined;

      initGA();

      // Call the gtag function (js + config entries are already queued)
      window.gtag("test_command", "test_target", { key: "value" });

      const lastEntry = window.dataLayer[window.dataLayer.length - 1];
      expect(Array.from(lastEntry as IArguments)).toEqual([
        "test_command",
        "test_target",
        { key: "value" },
      ]);
    });
  });
});
