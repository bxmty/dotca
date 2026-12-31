import type { Metadata } from "next";

export const metadata = {
  title: "Pricing Plans",
  description:
    "Choose the IT service package that fits your small business needs. Basic, Standard, and Premium plans available with features including password management, web hosting, and Microsoft tools.",
  alternates: {
    canonical: "/pricing",
  },
  openGraph: {
    url: "/pricing",
    title: "IT Service Pricing Plans | Boximity MSP",
    description:
      "Enterprise-grade technology solutions without enterprise-level complexity or cost. Choose the package that best fits your business needs.",
  },
} satisfies Metadata;
