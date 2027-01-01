/** Ontario page coverage and assessment claims (#948). */
import { render } from "@testing-library/react";
import "@testing-library/jest-dom";
import OntarioPage from "@/app/services/managed-it-services-ontario/page";
import Home from "@/app/page";

it("states the onsite rule once and gives no city its own note", () => {
  const { container } = render(<OntarioPage />);
  const text = container.textContent ?? "";

  expect(text).toContain(
    "Premium clients within about 90 minutes of Whitby get onsite service; everywhere else is remote.",
  );
  expect(text.match(/on-?site/gi)).toHaveLength(1);
  expect(text).not.toMatch(/remote support|logistics firms/i);
});

it.each([
  ["Ontario page", OntarioPage],
  ["home page", Home],
])("gives the assessment scope on the %s", (_name, Page) => {
  const { container } = render(<Page />);

  expect(container.textContent).toContain(
    "It spots where your staff retype between systems; scoping and quoting a connection is a separate step after it.",
  );
});
