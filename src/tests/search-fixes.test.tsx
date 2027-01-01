/**
 * What a search engine receives: titles, breadcrumbs, tag pages and the
 * structured data of the security assessment (#939).
 */
import fs from "fs";
import path from "path";
import { render } from "@testing-library/react";
import { usePathname } from "next/navigation";
import BreadcrumbSchema from "@/app/components/BreadcrumbSchema";
import { getPageNames } from "@/lib/page-names";
import { metadata as home } from "@/app/page";
import { metadata as ontario } from "@/app/services/managed-it-services-ontario/page";
import { metadata as architecture } from "@/app/services/it-services-for-architecture-firms/page";
import { metadata as integration } from "@/app/services/system-integration/page";
import { metadata as logistics } from "@/app/services/logistics/page";
import { metadata as privacy } from "@/app/privacy-policy/metadata";
import { metadata as terms } from "@/app/terms-of-service/metadata";
import { generateMetadata as postMetadata } from "@/app/blog/[slug]/page";
import { generateMetadata as tagMetadata } from "@/app/blog/tag/[tag]/page";
import SecurityAssessmentPage from "@/app/security-assessment/page";
import sitemap from "@/app/sitemap";
import { getAllTags, getBlogPostSummaries, tagToSlug } from "@/lib/blog";

jest.mock("next/navigation", () => ({ usePathname: jest.fn() }));
jest.mock("@/app/security-assessment/SecurityAssessmentQuiz", () => () => null);
// ESM-only, and only imported by the post page whose metadata is read here
jest.mock("react-markdown", () => () => null);
jest.mock("remark-gfm", () => () => null);
jest.mock("remark-smartypants", () => () => null);

const APP_DIR = path.join(process.cwd(), "src/app");
const post = getBlogPostSummaries()[0];
const tag = getAllTags()[0];

/** Whether a URL path is served by a page.tsx, static or dynamic. */
function isRealPage(url: string): boolean {
  const pattern = url
    .replace(/^\/blog\/tag\/[^/]+$/, "/blog/tag/[tag]")
    .replace(/^\/blog\/(?!tag\b)[^/]+$/, "/blog/[slug]")
    .replace(/^\/resources\/[^/]+$/, "/resources/[slug]");
  return fs.existsSync(path.join(APP_DIR, pattern, "page.tsx"));
}

function crumbsFor(pathname: string): { name: string; item: string }[] {
  (usePathname as jest.Mock).mockReturnValue(pathname);
  const { container, unmount } = render(
    <BreadcrumbSchema pageNames={getPageNames()} />,
  );
  const script = container.querySelector("script");
  const items = script
    ? JSON.parse(script.textContent ?? "").itemListElement
    : [];
  unmount();
  return items;
}

describe("breadcrumbs", () => {
  it("lead only to real pages, for every address in the sitemap", () => {
    const pathnames = sitemap().map(({ url }) => new URL(url).pathname);

    for (const pathname of pathnames.filter((p) => p !== "/")) {
      const items = crumbsFor(pathname);
      expect(items.length).toBeGreaterThan(1);
      for (const { item } of items) {
        expect(isRealPage(new URL(item).pathname)).toBe(true);
      }
    }
  });

  it("use the real post title, and skip /blog/tag", () => {
    expect(crumbsFor(`/blog/${post.slug}`).at(-1)?.name).toBe(post.title);
    expect(
      crumbsFor(`/blog/tag/${tagToSlug(tag)}`).map(({ name }) => name),
    ).toEqual(["Home", "Blog", tag]);
  });

  it("are left out for addresses with no page", () => {
    expect(crumbsFor("/blog/no-such-post")).toEqual([]);
    expect(crumbsFor("/service-request/secret-token")).toEqual([]);
  });
});

describe("titles", () => {
  it("names the brand once on the home page", () => {
    expect(home.title).toEqual({
      absolute: "Managed IT That Connects Your Business | Boximity MSP",
    });
  });

  it("leaves the brand to the layout template everywhere else", async () => {
    const params = Promise.resolve({ slug: post.slug });
    const tagParams = Promise.resolve({ tag: tagToSlug(tag) });
    const titles = [
      ontario.title,
      architecture.title,
      integration.title,
      logistics.title,
      privacy.title,
      terms.title,
      (await postMetadata({ params })).title,
      (await tagMetadata({ params: tagParams })).title,
    ];

    for (const title of titles) {
      expect(title).not.toMatch(/boximity|\| Blog/i);
    }
  });
});

describe("tag pages", () => {
  it("are noindex, follow", async () => {
    const params = Promise.resolve({ tag: tagToSlug(tag) });

    expect((await tagMetadata({ params })).robots).toEqual({
      index: false,
      follow: true,
    });
  });

  it("are absent from the sitemap, which has no duplicates", () => {
    const urls = sitemap().map(({ url }) => url);

    expect(urls.filter((url) => url.includes("/blog/tag/"))).toEqual([]);
    expect(new Set(urls).size).toBe(urls.length);
  });
});

describe("security assessment", () => {
  it("carries no FAQ or second breadcrumb markup", () => {
    const { container } = render(<SecurityAssessmentPage />);

    expect(container.querySelector("script")).toBeNull();
  });
});

describe("posts and tag pages", () => {
  it("have no loading placeholder to stream behind", () => {
    expect(fs.existsSync(path.join(APP_DIR, "blog/loading.tsx"))).toBe(false);
  });
});
