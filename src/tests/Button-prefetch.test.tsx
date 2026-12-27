import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import type { ComponentProps } from "react";
import { ButtonLink, UnboxLink } from "@/app/components/Button";

// next/link only prefetches in a production build, so mark what goes through it.
jest.mock("next/link", () => ({
  __esModule: true,
  default: (props: ComponentProps<"a">) => <a data-next-link {...props} />,
}));

describe("/book links (a 307 to Microsoft Bookings)", () => {
  it("are plain anchors, so the router never prefetches them", () => {
    render(
      <>
        <ButtonLink href="/book" variant="primary">
          Button CTA
        </ButtonLink>
        <UnboxLink href="/book" peek="opens Bookings">
          Unbox CTA
        </UnboxLink>
      </>,
    );

    for (const name of ["Button CTA", "Unbox CTA"]) {
      const link = screen.getByRole("link", { name });
      expect(link).toHaveAttribute("href", "/book");
      expect(link).not.toHaveAttribute("data-next-link");
    }
  });

  it("leaves other links on next/link, which prefetches", () => {
    render(
      <>
        <ButtonLink href="/pricing" variant="secondary">
          Pricing
        </ButtonLink>
        <UnboxLink href="/resources/guide" peek="opens the guide">
          Guide
        </UnboxLink>
      </>,
    );

    for (const name of ["Pricing", "Guide"]) {
      expect(screen.getByRole("link", { name })).toHaveAttribute(
        "data-next-link",
      );
    }
  });
});
