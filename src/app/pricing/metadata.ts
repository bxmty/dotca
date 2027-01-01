import type { Metadata } from "next";

export const metadata = {
  title: "Pricing Plans",
  description:
    "Managed IT pricing per user: Free, Basic, Standard and Premium plans. System connections are scoped and quoted separately.",
  alternates: {
    canonical: "/pricing",
  },
  openGraph: {
    url: "/pricing",
    title: "IT Service Pricing Plans | Boximity MSP",
    description:
      "Per-user plans for managed IT that connects your business. System connections are scoped and quoted separately.",
  },
} satisfies Metadata;
