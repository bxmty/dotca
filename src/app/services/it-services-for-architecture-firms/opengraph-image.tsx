import { standardOffer } from "@/lib/plan-catalog";
import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderOgImage } from "@/lib/og";

export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;
export const alt = "IT Services for Architecture Firms - Boximity MSP";

export default function Image() {
  return renderOgImage({
    eyebrow: "SERVICES",
    title: "IT Services for Architecture Firms",
    footer: `Standard: ${standardOffer.price} ${standardOffer.priceUnit}`,
  });
}
