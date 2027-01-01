import type { MetadataRoute } from "next";
import type { BlogPostSummary } from "@/types/blog";

jest.mock("@/lib/blog", () => ({
  getBlogPostSummaries: jest.fn(),
}));

import { getBlogPostSummaries } from "@/lib/blog";
import sitemap from "@/app/sitemap";

const getBlogPostSummariesMock = getBlogPostSummaries as jest.MockedFunction<
  typeof getBlogPostSummaries
>;

const BASE_URL = "https://boximity.ca";

function buildSummary(
  overrides: Partial<BlogPostSummary> = {},
): BlogPostSummary {
  return {
    title: "A post",
    description: "About something",
    date: "2026-01-15",
    author: "Matt Mattice",
    tags: ["Security"],
    slug: "a-post",
    readingTime: 4,
    featured: false,
    ...overrides,
  };
}

// Listed explicitly rather than read back off disk: deriving them the way
// sitemap.ts does would compare the sitemap against itself and pass for any
// layout, including one that started leaking fixture directories into the
// crawlable URL set. A new vertical is expected to fail this test until it is
// added here.
const SERVICE_SLUGS = [
  "it-services-for-architecture-firms",
  "logistics",
  "managed-it-services-ontario",
  "system-integration",
];

/** The one entry for a URL, or undefined when the sitemap omits it. */
function findEntry(
  urls: MetadataRoute.Sitemap,
  url: string,
): MetadataRoute.Sitemap[number] | undefined {
  return urls.find((entry) => entry.url === url);
}

beforeEach(() => {
  getBlogPostSummariesMock.mockReturnValue([]);
});

describe("sitemap", () => {
  it("lists the homepage at top priority", () => {
    expect(findEntry(sitemap(), BASE_URL)).toEqual({
      url: BASE_URL,
      changeFrequency: "weekly",
      priority: 1,
    });
  });

  it("lists the marketing and legal pages with their crawl cadence", () => {
    const urls = sitemap();

    expect(findEntry(urls, `${BASE_URL}/pricing`)).toEqual({
      url: `${BASE_URL}/pricing`,
      changeFrequency: "weekly",
      priority: 0.8,
    });
    expect(findEntry(urls, `${BASE_URL}/security-assessment`)).toEqual({
      url: `${BASE_URL}/security-assessment`,
      changeFrequency: "monthly",
      priority: 0.8,
    });
    expect(
      findEntry(urls, `${BASE_URL}/security-assessment/checklist`),
    ).toEqual({
      url: `${BASE_URL}/security-assessment/checklist`,
      changeFrequency: "monthly",
      priority: 0.7,
    });
    expect(findEntry(urls, `${BASE_URL}/privacy-policy`)).toEqual({
      url: `${BASE_URL}/privacy-policy`,
      changeFrequency: "yearly",
      priority: 0.3,
    });
    expect(findEntry(urls, `${BASE_URL}/terms-of-service`)).toEqual({
      url: `${BASE_URL}/terms-of-service`,
      changeFrequency: "yearly",
      priority: 0.3,
    });
  });

  it("lists every service landing page, and only those", () => {
    const serviceUrls = sitemap()
      .map((entry) => entry.url)
      .filter((url) => url.startsWith(`${BASE_URL}/services/`));

    expect(serviceUrls).toEqual(
      SERVICE_SLUGS.map((slug) => `${BASE_URL}/services/${slug}`),
    );
  });

  it("gives each service page a monthly crawl cadence", () => {
    const urls = sitemap();

    for (const slug of SERVICE_SLUGS) {
      expect(findEntry(urls, `${BASE_URL}/services/${slug}`)).toEqual({
        url: `${BASE_URL}/services/${slug}`,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  });

  it("leaves out the /install redirect to the RMM agent installer", () => {
    const urls = sitemap().map((entry) => entry.url);

    expect(urls.filter((url) => url.startsWith(`${BASE_URL}/install`))).toEqual(
      [],
    );
  });

  it("does not mistake loose modules in the services folder for pages", () => {
    const urls = sitemap().map((entry) => entry.url);

    expect(urls).not.toContain(`${BASE_URL}/services/ServiceLandingPage.tsx`);
    expect(urls).not.toContain(`${BASE_URL}/services/heroImage.ts`);
  });

  it("lists each published post under its own slug, dated by frontmatter", () => {
    getBlogPostSummariesMock.mockReturnValue([
      buildSummary({ slug: "newer", date: "2026-03-01" }),
      buildSummary({ slug: "older", date: "2026-01-15" }),
    ]);

    const urls = sitemap();

    expect(findEntry(urls, `${BASE_URL}/blog/newer`)).toEqual({
      url: `${BASE_URL}/blog/newer`,
      lastModified: new Date("2026-03-01"),
      changeFrequency: "monthly",
      priority: 0.6,
    });
    expect(findEntry(urls, `${BASE_URL}/blog/older`)?.lastModified).toEqual(
      new Date("2026-01-15"),
    );
  });

  it("dates the blog index by its newest post, whatever order they arrive in", () => {
    getBlogPostSummariesMock.mockReturnValue([
      buildSummary({ slug: "older", date: "2026-01-15" }),
      buildSummary({ slug: "newest", date: "2026-05-20" }),
      buildSummary({ slug: "middle", date: "2026-03-01" }),
    ]);

    expect(findEntry(sitemap(), `${BASE_URL}/blog`)).toEqual({
      url: `${BASE_URL}/blog`,
      lastModified: new Date("2026-05-20"),
      changeFrequency: "daily",
      priority: 0.8,
    });
  });

  it("omits a date on the blog index rather than stamping the build time", () => {
    expect(
      findEntry(sitemap(), `${BASE_URL}/blog`)?.lastModified,
    ).toBeUndefined();
  });

  it("leaves out the SDR console and presenter", () => {
    const urls = sitemap().map(({ url }) => url);

    expect(urls.filter((url) => url.includes("/call"))).toEqual([]);
  });

  it("leaves out the service request intake", () => {
    const urls = sitemap().map(({ url }) => url);

    expect(urls.filter((url) => url.includes("service-request"))).toEqual([]);
  });
});
