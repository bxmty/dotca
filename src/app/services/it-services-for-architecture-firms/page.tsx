import type { Metadata } from "next";
import JsonLd from "@/app/components/JsonLd";
import { getFAQPageSchema, getServiceSchema } from "@/lib/schema";
import { standardOffer } from "@/lib/plan-catalog";
import ServiceLandingPage from "../ServiceLandingPage";
import { architectureFirmsContent } from "./content";

export const metadata: Metadata = {
  title: "IT Services for Architecture Firms | Boximity",
  description: `Managed IT for architecture firms that connects CAD/BIM to project accounting. Standard plan: ${standardOffer.price} ${standardOffer.priceUnit}. Free IT assessment available.`,
  keywords: [
    "IT services for architecture firms",
    "architectural firm IT support",
    "architecture firm technology",
    "design firm IT consulting",
    "architectural practice IT services",
    "building design IT support",
    "architecture technology solutions",
  ],
  alternates: {
    canonical: "/services/it-services-for-architecture-firms",
  },
  openGraph: {
    url: "/services/it-services-for-architecture-firms",
    title: "IT Services for Architecture Firms | Boximity",
    description:
      "Managed IT for architecture firms that connects CAD/BIM to project accounting. Connections are scoped and quoted separately.",
  },
};

export default function ITForArchitectureFirms() {
  return (
    <>
      <JsonLd
        data={[
          getServiceSchema({
            name: "IT Services for Architecture Firms",
            description:
              "Managed IT services for architecture firms: managed antivirus, 24/7 automated monitoring, cloud backup, Microsoft collaboration tools, and email and phone support.",
            url: "/services/it-services-for-architecture-firms",
          }),
          getFAQPageSchema(architectureFirmsContent.faq.items),
        ]}
      />
      <ServiceLandingPage content={architectureFirmsContent} />
    </>
  );
}
