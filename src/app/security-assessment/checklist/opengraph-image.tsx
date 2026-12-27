import { metadata } from "./metadata";
import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderOgImage } from "@/lib/og";

export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;
export const alt = `${metadata.title} - Boximity MSP`;

export default function Image() {
  return renderOgImage({
    eyebrow: "SECURITY CHECKLIST",
    title: String(metadata.title),
  });
}
