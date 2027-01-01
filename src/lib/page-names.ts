import { getAllTags, getBlogPostSummaries, tagToSlug } from "@/lib/blog";
import { getAllLeadMagnets } from "@/lib/lead-magnets";

/** Breadcrumb names of the pages that come from content, by path. */
export function getPageNames(): Record<string, string> {
  return Object.fromEntries([
    ...getBlogPostSummaries().map(
      ({ slug, title }) => [`/blog/${slug}`, title] as const,
    ),
    ...getAllTags().map((tag) => [`/blog/tag/${tagToSlug(tag)}`, tag] as const),
    ...getAllLeadMagnets().map(
      ({ slug, frontmatter }) =>
        [`/resources/${slug}`, frontmatter.title] as const,
    ),
  ]);
}
