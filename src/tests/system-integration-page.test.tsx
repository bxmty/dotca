/** The integration service page (#944): what a visitor and a search engine receive. */
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import IntegrationPage, {
  metadata,
} from "@/app/services/system-integration/page";
import Home from "@/app/page";
import Footer from "@/app/components/Footer";

const PATH = "/services/system-integration";

describe(PATH, () => {
  it("links to pricing and the assessment", () => {
    render(<IntegrationPage />);

    const hrefs = screen
      .getAllByRole("link")
      .map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("/pricing");
    expect(hrefs).toContain("/security-assessment");
  });

  it("says how connections are quoted, who fixes them and what is not promised", () => {
    const { container } = render(<IntegrationPage />);
    const text = container.textContent;

    expect(text).toMatch(/scoped and quoted separately/);
    expect(text).toContain(
      "we fix our side and coordinate with the vendor when the cause is theirs",
    );
    expect(text).toContain("We do not promise to monitor the connections");
    expect(text).toContain(
      "It spots where your staff retype between systems; scoping and quoting a connection is a separate step after it.",
    );
    for (const platform of ["Microsoft 365", "Salesforce", "Sage Intacct"]) {
      expect(text).toContain(platform);
    }
  });

  it("has its own title, description and service data", () => {
    const { container } = render(<IntegrationPage />);
    const data = Array.from(
      container.querySelectorAll('script[type="application/ld+json"]'),
    ).map((script) => JSON.parse(script.innerHTML));

    expect(metadata.title).toBe("Connect Your Business Systems");
    expect(metadata.description).toMatch(/dispatch, ERP, accounting and CRM/);
    expect(metadata.alternates?.canonical).toBe(PATH);
    expect(data.find((item) => item["@type"] === "Service")?.url).toBe(
      `https://boximity.ca${PATH}`,
    );
  });

  it.each([
    ["home page", Home],
    ["footer", Footer],
  ])("is linked from the %s", (_name, Component) => {
    const { container } = render(<Component />);

    expect(container.querySelector(`a[href="${PATH}"]`)).not.toBeNull();
  });
});

describe("integration page price", () => {
  it("shows no plan price beside separately quoted work", () => {
    const { container } = render(<IntegrationPage />);
    expect(container.textContent).not.toContain("$249");
  });
});
