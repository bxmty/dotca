import { getLeadMagnetBySlug } from "@/lib/lead-magnets";
import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderOgImage } from "@/lib/og";

export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;
export const alt = "Boximity MSP resource";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return renderOgImage({
    eyebrow: "RESOURCES",
    title:
      getLeadMagnetBySlug(slug)?.frontmatter.title ?? "Boximity MSP Resources",
  });
}
