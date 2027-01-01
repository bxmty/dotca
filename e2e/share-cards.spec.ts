import { test, expect } from "@playwright/test";

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

test.describe("Share cards @read-only", () => {
  for (const path of [
    "/",
    "/blog",
    "/pricing",
    "/security-assessment",
    "/security-assessment/checklist",
    "/services/managed-it-services-ontario",
    "/services/system-integration",
    "/services/logistics",
  ]) {
    test(`${path} shares its own title and a real image`, async ({
      page,
      request,
    }) => {
      await page.goto(path);
      const getMetaContent = (selector: string) =>
        page.locator(`meta${selector}`).getAttribute("content");

      const title = await getMetaContent('[property="og:title"]');
      expect(title).toBeTruthy();
      expect(title).not.toBe(
        "Boximity MSP — Managed IT That Connects Your Business",
      );
      expect(await getMetaContent('[name="twitter:title"]')).toBe(title);

      const ogImage = await getMetaContent('[property="og:image"]');
      expect(await getMetaContent('[name="twitter:image"]')).toBe(ogImage);

      // Image URLs are absolute and point at production: fetch the path from
      // the environment under test instead.
      const { pathname, search } = new URL(ogImage!);
      const response = await request.get(pathname + search);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toBe("image/png");
      expect([...(await response.body()).subarray(0, 8)]).toEqual(
        PNG_SIGNATURE,
      );
    });
  }
});
