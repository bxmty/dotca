import type { Metadata } from "next";
import JsonLd from "@/app/components/JsonLd";
import { getFAQPageSchema, getServiceSchema } from "@/lib/schema";
import { standardOffer } from "@/lib/plan-catalog";
import ServiceLandingPage from "../ServiceLandingPage";
import { ontarioContent } from "./content";

export const metadata: Metadata = {
  title: "Managed IT Services Ontario | Professional IT Support | Boximity",
  description: `Managed IT for Ontario firms that connects the systems you already run. Standard plan: ${standardOffer.price} ${standardOffer.priceUnit}. Free IT assessment available.`,
  keywords: [
    "managed IT services Ontario",
    "IT support Ontario",
    "managed service provider Ontario",
    "MSP Ontario",
    "IT services Ontario",
    "cloud IT services Ontario",
    "business IT support Ontario",
    "Ontario IT managed services",
    "professional IT services Ontario",
    "IT outsourcing Ontario",
  ],
  alternates: {
    canonical: "/services/managed-it-services-ontario",
  },
  openGraph: {
    url: "/services/managed-it-services-ontario",
    title: "Managed IT Services Ontario | Professional IT Support | Boximity",
    description:
      "Managed IT for Ontario firms that connects the systems you already run. Standard includes managed antivirus, 24/7 automated monitoring, cloud backup and Microsoft collaboration tools.",
  },
};

export default function ManagedITServicesOntario() {
  return (
    <>
      <JsonLd
        data={[
          getServiceSchema({
            name: "Managed IT Services Ontario",
            description:
              "Managed IT services for Ontario businesses: managed antivirus, 24/7 automated monitoring, cloud backup, Microsoft collaboration tools, and email and phone support.",
            url: "/services/managed-it-services-ontario",
          }),
          getFAQPageSchema(ontarioContent.faq.items),
        ]}
      />
      <ServiceLandingPage content={ontarioContent} />
    </>
  );
}
