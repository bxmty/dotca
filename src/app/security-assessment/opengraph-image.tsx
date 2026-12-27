import { loadQuizConfig } from "@/lib/security-assessment";

import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderOgImage } from "@/lib/og";

const { title } = loadQuizConfig().landing;

export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;
export const alt = `${title} - Boximity MSP`;

export default function Image() {
  return renderOgImage({
    eyebrow: "SECURITY ASSESSMENT",
    title: String(title),
  });
}
