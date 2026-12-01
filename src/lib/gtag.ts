// Google Analytics configuration
import { resolveGa4Environment, resolveGa4MeasurementId } from "./ga4Cookies";

// Define types for Google Analytics
interface GtagEventParams {
  event_category?: string;
  event_label?: string;
  value?: number;
  [key: string]: unknown; // For other valid gtag event parameters
}

// Add type definition for window with gtag
declare global {
  interface Window {
    dataLayer: Array<IArguments | unknown[]>;
    gtag: (
      command: "js" | "config" | "event" | string,
      target: Date | string,
      ...args: Array<{ [key: string]: unknown }>
    ) => void;
  }
}

// Initialize Google Analytics if the measurement ID is available
export const initGA = () => {
  const measurementId = resolveGa4MeasurementId();
  if (!measurementId) {
    console.error(
      "GA Measurement ID is missing. Google Analytics will not be initialized.",
    );
    return;
  }

  // Nothing to set up during server rendering
  if (typeof window === "undefined") {
    return;
  }

  // Check if gtag is already available (script might be loaded)
  if (typeof window.gtag === "function") {
    console.log("GA script already loaded, configuring directly...");
    try {
      configureGA(measurementId);
    } catch (error) {
      console.error("Error initializing Google Analytics:", error);
    }
    return;
  }

  // Add Google Analytics script to the document
  window.dataLayer = window.dataLayer || [];

  // Define gtag function using the standard implementation.
  // gtag.js only processes `arguments` objects pushed to the dataLayer;
  // pushing a plain array would be silently ignored.
  window.gtag = function () {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };

  // Commands queue in the dataLayer until the GA script loads,
  // so it is safe to configure immediately.
  try {
    configureGA(measurementId);
  } catch (error) {
    console.error("Error initializing Google Analytics:", error);
  }
};

// Separate configuration function for reusability.
// All config calls use send_page_view: false — page views are sent exactly
// once per navigation by pageview(), so repeated config calls (inline script,
// initGA, analytics init) can never inflate the pageview count.
let hasConfiguredGA = false;

/** Clears the configure-once guard so tests can initialise GA again. */
export function resetGAConfigured(): void {
  hasConfiguredGA = false;
}

const configureGA = (measurementId: string) => {
  if (!window.gtag) {
    console.error("Cannot configure GA: gtag function missing");
    return;
  }

  if (hasConfiguredGA) {
    return;
  }
  hasConfiguredGA = true;

  window.gtag("js", new Date());

  // Configure with environment-specific settings
  const environment = resolveGa4Environment();
  if (environment === "production") {
    console.log("Configuring GA for production");
    window.gtag("config", measurementId, {
      send_page_view: false,
      transport_type: "beacon",
    });
  } else if (environment === "staging") {
    console.log("Configuring GA for staging");
    window.gtag("config", measurementId, {
      send_page_view: false,
    });
  } else {
    console.log("Configuring GA for development");
    window.gtag("config", measurementId, {
      debug_mode: true,
      send_page_view: false,
    });
  }
};

// Track page views
export const pageview = (url: string) => {
  if (!resolveGa4MeasurementId()) {
    console.error("GA Measurement ID is missing. Page view not tracked.");
    return;
  }

  const environment = resolveGa4Environment();

  // Allow tracking in any environment, just debug in development
  if (environment === "development") {
    console.log(`[DEV] Tracking pageview: ${url}`);
  }

  // Check if gtag is available
  if (!window.gtag) {
    console.warn("GA not ready, skipping pageview tracking:", url);
    return;
  }

  try {
    // Send an explicit page_view event rather than re-calling config,
    // which would re-run configuration on every navigation.
    window.gtag("event", "page_view", {
      page_path: url,
      page_location: `${window.location.origin}${url}`,
    });

    if (environment === "production") {
      console.log(`Tracked pageview in production: ${url}`);
    }
  } catch (error) {
    console.error("Error tracking pageview:", error);
  }
};

// Track custom events
export const event = ({
  action,
  category,
  label,
  value,
  params,
}: {
  action: string;
  category: string;
  label: string;
  value?: number;
  /** Extra event parameters (e.g. GA4 custom dimensions). Core fields win on key clashes. */
  params?: Record<string, string | number>;
}) => {
  if (!resolveGa4MeasurementId()) {
    console.error("GA Measurement ID is missing. Event not tracked.");
    return;
  }

  // Check if gtag is available
  if (!window.gtag) {
    console.warn("GA not ready, skipping event tracking:", action);
    return;
  }

  const environment = resolveGa4Environment();

  // Allow tracking in any environment, just debug in development
  if (environment === "development") {
    console.log(`[DEV] Tracking event: ${action} in category ${category}`);
  }

  try {
    const eventParams: GtagEventParams = {
      ...params,
      event_category: category,
      event_label: label,
      value: value,
      environment,
    };

    window.gtag("event", action, eventParams);

    if (environment === "production") {
      console.log(`Tracked event in production: ${action}`);
    }
  } catch (error) {
    console.error("Error tracking event:", error);
  }
};
