import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import PrivacyPolicy from "@/app/privacy-policy/page";
import TermsOfService from "@/app/terms-of-service/page";

// The legal pages use the post typography without the dek or the end CTA.

describe.each([
  ["privacy policy", PrivacyPolicy, "Privacy Policy"],
  ["terms of service", TermsOfService, /Terms and Conditions/],
] as const)("%s", (_name, Page, title) => {
  it("renders inside the .prose scope", () => {
    render(<Page />);

    const heading = screen.getByRole("heading", { level: 1, name: title });
    expect(heading.closest(".prose")).not.toBeNull();
  });

  it("has no dek and no end CTA", () => {
    const { container } = render(<Page />);

    expect(container.querySelector(".dek")).toBeNull();
    expect(
      screen.queryByRole("link", { name: /assessment/i }),
    ).not.toBeInTheDocument();
    expect(container.querySelector('a[href="/book"]')).toBeNull();
  });

  it("carries no Bootstrap classes", () => {
    const { container } = render(<Page />);

    const classNames = Array.from(
      container.querySelectorAll("[class]"),
    ).flatMap((element) => Array.from(element.classList));
    const bootstrapClasses = classNames.filter((name) =>
      /^(container|row|col(-.*)?|mb-\d|h[1-6]|small|alert(-.*)?)$/.test(name),
    );

    expect(bootstrapClasses).toEqual([]);
  });
});

describe("terms of service notice", () => {
  it("renders the B2B notice as a periwinkle callout", () => {
    render(<TermsOfService />);

    const notice = screen.getByText(/IMPORTANT NOTICE:/).closest(".callout");
    expect(notice).toHaveClass("hl");
  });
});

describe("terms of service exit rule", () => {
  const renderTerms = () => render(<TermsOfService />).container.textContent;

  it("lets a client leave on 90 days' notice with a capped exit fee", () => {
    const terms = renderTerms();

    expect(terms).toMatch(/for any reason upon ninety \(90\) days/);
    expect(terms).toMatch(/lesser of/);
    expect(terms).toMatch(/three \(3\) months/);
    expect(terms).toMatch(
      /No exit fee applies once the original minimum term has ended/,
    );
    expect(terms).toMatch(/Monthly billing has no minimum term/);
    expect(terms).not.toMatch(/all remaining payments as liquidated damages/);
  });

  it("states the money-back guarantee and what it excludes", () => {
    const terms = renderTerms();

    expect(terms).toMatch(/Money-back guarantee/);
    expect(terms).toMatch(/within thirty \(30\) days of Your first payment/);
    expect(terms).toMatch(
      /hardware, third-party licences that are not refundable/,
    );
  });

  it("limits security-breach liability and spares existing agreements", () => {
    const terms = renderTerms();

    expect(terms).toMatch(/not liable for any security breach/);
    expect(terms).toMatch(/Agreements made before that date are not affected/);
  });
});

describe("Terms exit refunds and handover", () => {
  it("refunds prepayment when Boximity ends it and waives guarantee handover", () => {
    const { container } = render(<TermsOfService />);
    const text = container.textContent?.replace(/\s+/g, " ");
    expect(text).toContain("If We terminate under clause 4.3, We refund");
    expect(text).toContain("if You cancel under clause 4.7");
  });
});
