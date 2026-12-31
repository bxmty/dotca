import React from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import StripeWrapper, {
  type CheckoutCustomer,
} from "@/app/components/StripeWrapper";
import { getStripe } from "@/lib/stripe";
import { getStripeAppearance } from "@/lib/stripeAppearance";

// Mock the stripe module
jest.mock("@/lib/stripe", () => ({
  getStripe: jest.fn().mockReturnValue({}),
}));

// Mock the Elements component from @stripe/react-stripe-js, recording the
// options of each render
const mockElementsOptions: jest.Mock = jest.fn();
jest.mock("@stripe/react-stripe-js", () => ({
  Elements: ({
    children,
    options,
  }: {
    children: React.ReactNode;
    options: unknown;
  }) => {
    mockElementsOptions(options);
    return <div data-testid="stripe-elements">{children}</div>;
  },
}));

describe("StripeWrapper", () => {
  const originalFetch = global.fetch;
  const mockChildComponent = (
    <div data-testid="child-component">Test Child</div>
  );

  beforeEach(() => {
    jest.clearAllMocks();
    document.cookie.split(";").forEach((c) => {
      const name = c.split("=")[0]?.trim();
      if (name) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
      }
    });
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  const customer: CheckoutCustomer = {
    name: "Test User",
    email: "test@example.com",
    phone: "+11234567890",
    company: "Test Co",
    address: "123 Test St",
    city: "Toronto",
    state: "ON",
    zip: "M5V 1A1",
  };

  const orderProps = {
    plan: "Basic" as const,
    employeeCount: 5,
    billingCycle: "monthly" as const,
    customer,
    wantsBrief: false,
  };

  function lastFetchBody(): Record<string, unknown> {
    const [, init] = (global.fetch as jest.Mock).mock.calls[0];
    return JSON.parse(init.body);
  }

  it("renders loading state initially", async () => {
    // Mock fetch to delay response
    global.fetch = jest.fn(
      () =>
        new Promise((resolve) =>
          setTimeout(() => {
            resolve({
              ok: true,
              json: () => Promise.resolve({ clientSecret: "test_secret" }),
            } as Response);
          }, 100),
        ),
    );

    render(<StripeWrapper {...orderProps}>{mockChildComponent}</StripeWrapper>);

    // Should show loading state
    expect(screen.getByText("Loading payment form…")).toBeInTheDocument();
  });

  it("renders children inside Stripe Elements when the subscription is created successfully", async () => {
    // Mock successful API response
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ clientSecret: "test_secret" }),
    } as unknown as Response);

    render(<StripeWrapper {...orderProps}>{mockChildComponent}</StripeWrapper>);

    // Wait for API call to complete
    await waitFor(() => {
      expect(screen.getByTestId("stripe-elements")).toBeInTheDocument();
      expect(screen.getByTestId("child-component")).toBeInTheDocument();
    });

    // Verify API call was made with correct parameters
    expect(global.fetch).toHaveBeenCalledWith(
      "/api/stripe/create-subscription",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
      }),
    );
    expect(lastFetchBody()).toEqual({
      plan: "Basic",
      employeeCount: 5,
      billingCycle: "monthly",
      customer,
      wantsBrief: false,
      idempotencyKey: expect.any(String),
    });

    // Verify getStripe was called
    expect(getStripe).toHaveBeenCalled();
  });

  it("passes a ticked brief opt-in to create-subscription", async () => {
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ clientSecret: "test_secret" }),
    } as unknown as Response);

    render(
      <StripeWrapper {...orderProps} wantsBrief>
        {mockChildComponent}
      </StripeWrapper>,
    );

    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
    expect(lastFetchBody()).toEqual(
      expect.objectContaining({ wantsBrief: true }),
    );
  });

  it("includes ga_client_id and ga_session_id when both GA cookies are present", async () => {
    const originalEnv = process.env.NEXT_PUBLIC_DEV_GA_ID;
    process.env.NEXT_PUBLIC_DEV_GA_ID = "G-TESTID";
    document.cookie = "_ga=GA1.1.111111111.222222222";
    document.cookie = "_ga_TESTID=GS1.1.333333333.4.1.444444444.0.0.0";

    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ clientSecret: "test_secret" }),
    } as unknown as Response);

    render(<StripeWrapper {...orderProps}>{mockChildComponent}</StripeWrapper>);

    await waitFor(() => {
      expect(screen.getByTestId("stripe-elements")).toBeInTheDocument();
    });

    expect(lastFetchBody()).toEqual(
      expect.objectContaining({
        ga_client_id: "111111111.222222222",
        ga_session_id: "333333333",
      }),
    );

    process.env.NEXT_PUBLIC_DEV_GA_ID = originalEnv;
  });

  it("omits ga_client_id and ga_session_id from the request when both GA cookies are absent", async () => {
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ clientSecret: "test_secret" }),
    } as unknown as Response);

    render(<StripeWrapper {...orderProps}>{mockChildComponent}</StripeWrapper>);

    await waitFor(() => {
      expect(screen.getByTestId("stripe-elements")).toBeInTheDocument();
    });

    const body = lastFetchBody();
    expect(body).not.toHaveProperty("ga_client_id");
    expect(body).not.toHaveProperty("ga_session_id");
  });

  it("includes only ga_client_id when the session cookie is absent", async () => {
    document.cookie = "_ga=GA1.1.111111111.222222222";

    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ clientSecret: "test_secret" }),
    } as unknown as Response);

    render(<StripeWrapper {...orderProps}>{mockChildComponent}</StripeWrapper>);

    await waitFor(() => {
      expect(screen.getByTestId("stripe-elements")).toBeInTheDocument();
    });

    const body = lastFetchBody();
    expect(body).toEqual(
      expect.objectContaining({ ga_client_id: "111111111.222222222" }),
    );
    expect(body).not.toHaveProperty("ga_session_id");
  });

  it("sends the order details for a different plan and billing cycle", async () => {
    // Mock successful API response
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ clientSecret: "test_secret" }),
    } as unknown as Response);

    render(
      <StripeWrapper
        plan="Premium"
        employeeCount={12}
        billingCycle="annual"
        wantsBrief={false}
        customer={customer}
      >
        {mockChildComponent}
      </StripeWrapper>,
    );

    // Wait for API call to complete
    await waitFor(() => {
      expect(screen.getByTestId("stripe-elements")).toBeInTheDocument();
    });

    expect(lastFetchBody()).toEqual(
      expect.objectContaining({
        plan: "Premium",
        employeeCount: 12,
        billingCycle: "annual",
      }),
    );
  });

  it("displays error when API call fails", async () => {
    // Mock failed API response
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: false,
      json: () => Promise.resolve({ error: "API error occurred" }),
    } as unknown as Response);

    render(<StripeWrapper {...orderProps}>{mockChildComponent}</StripeWrapper>);

    // Wait for error to be displayed
    await waitFor(() => {
      expect(screen.getByText("Something went wrong!")).toBeInTheDocument();
      expect(screen.getByText("API error occurred")).toBeInTheDocument();
    });
  });

  it("displays error when API response contains error", async () => {
    // Mock API response with error field
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ error: "Payment initialization failed" }),
    } as unknown as Response);

    render(<StripeWrapper {...orderProps}>{mockChildComponent}</StripeWrapper>);

    // Wait for error to be displayed
    await waitFor(() => {
      expect(screen.getByText("Something went wrong!")).toBeInTheDocument();
      expect(
        screen.getByText("Payment initialization failed"),
      ).toBeInTheDocument();
    });
  });

  it("displays an error when a 200 carries no client secret", async () => {
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({}),
    } as unknown as Response);

    render(<StripeWrapper {...orderProps}>{mockChildComponent}</StripeWrapper>);

    expect(
      await screen.findByText("Something went wrong!"),
    ).toBeInTheDocument();
  });

  it.each([
    [
      "the request never arrives",
      () => Promise.reject(new TypeError("Failed to fetch")),
    ],
    [
      "a 500 is empty or not JSON",
      () =>
        Promise.resolve({
          ok: false,
          json: () =>
            Promise.reject(new SyntaxError("Unexpected end of JSON input")),
        }),
    ],
    [
      "a success response is not JSON",
      () =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.reject(new SyntaxError("Unexpected end of JSON input")),
        }),
    ],
  ])("shows our copy when %s", async (_, respond) => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    global.fetch = jest.fn().mockImplementationOnce(respond);

    render(<StripeWrapper {...orderProps}>{mockChildComponent}</StripeWrapper>);

    expect(
      await screen.findByText(
        "Failed to initialize payment. Please try again.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Failed to fetch|Unexpected end/),
    ).not.toBeInTheDocument();
  });

  describe("appearance", () => {
    const originalMatchMedia = window.matchMedia;
    let prefersDark: boolean;
    let listeners: Set<() => void>;

    beforeEach(() => {
      prefersDark = false;
      listeners = new Set();
      window.matchMedia = jest.fn().mockImplementation((query: string) => ({
        get matches() {
          return query === "(prefers-color-scheme: dark)" && prefersDark;
        },
        media: query,
        addEventListener: (_: string, listener: () => void) =>
          listeners.add(listener),
        removeEventListener: (_: string, listener: () => void) =>
          listeners.delete(listener),
      }));
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ clientSecret: "test_secret" }),
      } as unknown as Response);
    });

    afterEach(() => {
      window.matchMedia = originalMatchMedia;
    });

    function lastAppearance() {
      const calls = mockElementsOptions.mock.calls;
      return (calls[calls.length - 1][0] as { appearance: unknown }).appearance;
    }

    function changeScheme(isDark: boolean) {
      prefersDark = isDark;
      act(() => listeners.forEach((listener) => listener()));
    }

    it("themes the Payment Element for the OS scheme when it mounts", async () => {
      prefersDark = true;
      render(
        <StripeWrapper {...orderProps}>{mockChildComponent}</StripeWrapper>,
      );

      await waitFor(() => {
        expect(screen.getByTestId("stripe-elements")).toBeInTheDocument();
      });
      expect(lastAppearance()).toEqual(getStripeAppearance("dark"));
    });

    it("switches the appearance when the OS scheme changes while open", async () => {
      render(
        <StripeWrapper {...orderProps}>{mockChildComponent}</StripeWrapper>,
      );

      await waitFor(() => {
        expect(screen.getByTestId("stripe-elements")).toBeInTheDocument();
      });
      expect(lastAppearance()).toEqual(getStripeAppearance("light"));

      changeScheme(true);
      expect(lastAppearance()).toEqual(getStripeAppearance("dark"));

      changeScheme(false);
      expect(lastAppearance()).toEqual(getStripeAppearance("light"));
      // A scheme change re-themes the element; it never creates a second
      // subscription.
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });
  });
});
