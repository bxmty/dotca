import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderOgImage } from "@/lib/og";

export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;
export const alt =
  "Enter it once. Get it right. Bill it on time. - Boximity MSP";

// The brand card: home, and every page without share tags of its own.
export default function Image() {
  return renderOgImage({
    eyebrow: "Managed IT that connects your business",
    title: "Enter it once. Get it right. Bill it on time.",
  });
}
