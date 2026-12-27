import { test, expect, type Locator } from "@playwright/test";

// UI polish (#879): what only a real browser computes, such as hover.

const WHEEL_DISTANCE_PX = 400;
// A wheel scroll has no completion event: give it time to land.
const WHEEL_SETTLE_MS = 500;

/** Hovers the control and returns the computed properties the hover changes. */
async function hoverAndReadStyle(control: Locator) {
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

    await expect(primaryLink).toHaveCSS("filter", "none");
    expect((await hoverAndReadStyle(primaryLink)).filter).toBe(
      "brightness(1.08)",
    );
    expect((await hoverAndReadStyle(primaryButton)).filter).toBe(
      "brightness(1.08)",
    );

    // Secondary fills with ink: the label takes the page colour.
    const ink = await page
      .locator("body")
      .evaluate((body) => getComputedStyle(body).color);
    expect((await hoverAndReadStyle(secondaryLink)).backgroundColor).toBe(ink);

    await primaryButton.evaluate((button: HTMLButtonElement) => {
      button.disabled = true;
    });
    expect((await hoverAndReadStyle(primaryButton)).filter).toBe("none");
  });
});

test.describe("Phone country list", () => {
  test("scrolling past its end does not move the page", async ({ page }) => {
    await page.goto("/");
    const form = page.locator("form", {
      has: page.getByTestId("contact-submit-button"),
    });
    await form.locator(".selected-flag").click();
    const list = form.locator(".country-list");
    await list.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    await list.hover();
    const readScrollY = () => page.evaluate(() => window.scrollY);
    const scrollYBeforeWheel = await readScrollY();

    await page.mouse.wheel(0, WHEEL_DISTANCE_PX);
    await page.waitForTimeout(WHEEL_SETTLE_MS);

    expect(await readScrollY()).toBe(scrollYBeforeWheel);
  });
});
