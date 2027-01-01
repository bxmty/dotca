/** The logistics industry page (#945): what a visitor and a search engine receive. */
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import LogisticsPage, { metadata } from "@/app/services/logistics/page";
import IntegrationPage from "@/app/services/system-integration/page";
import Footer from "@/app/components/Footer";

const PATH = "/services/logistics";

describe(PATH, () => {
  it("tells the client case with no size, place or metric", () => {
    const { container } = render(<LogisticsPage />);
    const text = container.textContent;

    expect(text).toContain("shared with their permission: a logistics firm");
    expect(text).toContain("the invoice goes out the day it delivers");
    expect(text).not.toMatch(/\d\s*(%|staff|employees|trucks|hours saved)/i);
  });

  it("is aimed at carriers, couriers and warehouses and says who it excludes", () => {
    const { container } = render(<LogisticsPage />);
    const text = container.textContent;

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "IT for carriers, couriers and warehouses",
    );
    expect(text).toContain(
      "We do not take on freight brokers, forwarders, customs brokers or 3PLs.",
    );
    expect(text).not.toMatch(/logistics firms/i);
    expect(text).toContain(
      "It spots where your staff retype between systems; scoping and quoting a connection is a separate step after it.",
    );
  });

  it("links to the integration page, pricing, the assessment and a reference call", () => {
    render(<LogisticsPage />);

    const hrefs = screen
      .getAllByRole("link")
      .map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(
      expect.arrayContaining([
        "/services/system-integration",
        "/pricing",
        "/security-assessment",
        "/#contact",
      ]),
    );
  });

  it("has its own title, description and service data", () => {
    const { container } = render(<LogisticsPage />);
    const data = Array.from(
      container.querySelectorAll('script[type="application/ld+json"]'),
    ).map((script) => JSON.parse(script.innerHTML));

    expect(metadata.title).toBe("IT for Carriers, Couriers and Warehouses");
    expect(metadata.description).toMatch(/carriers, couriers and warehouses/);
    expect(metadata.alternates?.canonical).toBe(PATH);
    expect(data.find((item) => item["@type"] === "Service")?.url).toBe(
      `https://boximity.ca${PATH}`,
    );
  });

  it.each([
    ["integration page", IntegrationPage],
    ["footer", Footer],
  ])("is linked from the %s", (_name, Component) => {
    const { container } = render(<Component />);

    expect(container.querySelector(`a[href="${PATH}"]`)).not.toBeNull();
  });
});
