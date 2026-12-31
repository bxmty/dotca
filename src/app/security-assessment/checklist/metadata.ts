import type { Metadata } from "next";

export const metadata = {
  title: "The 10-Point Small Business Security Checklist",
  description:
    "A free, plain-language cybersecurity checklist for small businesses: the ten highest-impact fixes, in priority order, most doable in an evening.",
  alternates: {
    canonical: "/security-assessment/checklist",
  },
  openGraph: {
    url: "/security-assessment/checklist",
    title: "The 10-Point Small Business Security Checklist | Boximity MSP",
    description:
      "The ten highest-impact security fixes for a small business, in priority order. Free, ungated, and most take under an hour.",
    type: "website",
  },
} satisfies Metadata;
