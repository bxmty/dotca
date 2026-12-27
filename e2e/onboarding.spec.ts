import { test, expect } from "@playwright/test";

// #893: only a real browser shows "Next" turning into the submit button
// while its own click is still in flight. The API is stubbed: nothing is sent.
test("onboarding submits only from step 3, with the opt-in", async ({
  page,
}) => {
  const submissions: unknown[] = [];
  await page.route("**/api/onboarding", async (route) => {
    submissions.push(route.request().postDataJSON());
    await route.fulfill({ json: { success: true } });
  });
  await page.route("**/api/geocode**", (route) => route.fulfill({ json: [] }));
  await page.goto("/onboarding");
  // Input typed before hydration is lost
  await page.waitForLoadState("networkidle");
  const next = page.getByRole("button", { name: "Next", exact: true });

  await page.getByLabel("Company Name").fill("Test Company");
  await page.getByLabel("Industry").fill("Technology");
  await page.getByLabel("Number of Employees").selectOption("11-25");
  await next.click();

  await page.getByLabel("Contact Name").fill("John Doe");
  await page.getByLabel("Email").fill("john@example.com");
  await page.locator("#contactPhone").fill("+1 (289) 555-0142");
  await page.getByLabel("Address").fill("123 Main St");
  await page.getByLabel("City").fill("Toronto");
  await page.getByLabel("Province/State").fill("ON");
  await page.getByLabel("Postal Code").fill("M5V 1A1");
  await next.click();

  await expect(
    page.getByRole("heading", { name: "IT Environment" }),
  ).toBeVisible();
  expect(submissions).toEqual([]);

  await page.locator("#onboarding-wants-brief").check();
  await page.getByRole("button", { name: "Complete Onboarding" }).click();

  await expect(
    page.getByRole("heading", { name: "Onboarding Complete" }),
  ).toBeVisible();
  expect(submissions).toHaveLength(1);
  expect(submissions[0]).toMatchObject({ wantsBrief: true });
});
