import { getAllBlogPosts, getBlogPostBySlug } from "@/lib/blog";

// The real posts in content/blog, read the way every page reads them.
describe("published blog posts", () => {
  it("carry no template placeholder", () => {
    const posts = getAllBlogPosts();
    expect(posts.length).toBeGreaterThan(0);
    for (const { slug, content } of posts) {
      expect({
        slug,
        found: content.match(/\[(your|insert)\b[^\]]*\]|555-5555/i)?.[0],
      }).toEqual({ slug, found: undefined });
    }
  });

  it("name Boximity as a Microsoft partner, not a certified one", () => {
    const { content } = getBlogPostBySlug("ms-teams")!;
    expect(content).toContain("Boximity is a Microsoft partner");
    expect(content).not.toMatch(/certified/i);
  });

  it("add up the five-user Microsoft 365 alternative from labelled assumptions", () => {
    const { content } = getBlogPostBySlug("ms-business-premium")!;
    const paragraph = content
      .split("\n")
      .find((line) => line.startsWith("A standalone business email"))!;
    const perUser = [...paragraph.matchAll(/\$(\d+)–(\d+)\/user\/month/g)].map(
      ([, low, high]) => [Number(low), Number(high)],
    );
    const [low, high] = [0, 1].map(
      (end) => 5 * perUser.reduce((sum, range) => sum + range[end], 0),
    );

    expect(perUser).toHaveLength(4);
    expect(content).toContain(`$${low}–$${high}/month in software costs`);
    expect(content).toMatch(/our assumptions/i);
  });
});
