import { test, expect, type Locator } from "@playwright/test";

// UI polish (#879): what only a real browser computes, such as hover.

/** Hovers the control and returns the computed properties the hover changes. */
async function hoveredStyle(control: Locator) {
  await control.hover();
  return control.evaluate((element) => {
    const { filter, backgroundColor, color } = getComputedStyle(element);
    return { filter, backgroundColor, color };
  });
}

test.describe("Button hover", () => {
  test("link buttons hover like real buttons, disabled ones do not", async ({
    page,
  }) => {
    await page.goto("/");
    const main = page.locator("#main-content");
    const primaryLink = main.getByRole("link", {
      name: "Get a Business-First IT Assessment",
    });
    const secondaryLink = main.getByRole("link", {
      name: "See the Managed Package",
    });
    const primaryButton = page.getByTestId("contact-submit-button");

    expect((await hoveredStyle(primaryLink)).filter).toBe("brightness(1.08)");
    expect((await hoveredStyle(primaryButton)).filter).toBe("brightness(1.08)");

    // Secondary fills with ink: the label takes the page colour.
    const ink = await page
      .locator("body")
      .evaluate((body) => getComputedStyle(body).color);
    expect((await hoveredStyle(secondaryLink)).backgroundColor).toBe(ink);

    await primaryButton.evaluate((button: HTMLButtonElement) => {
      button.disabled = true;
    });
    expect((await hoveredStyle(primaryButton)).filter).toBe("none");
  });
});
