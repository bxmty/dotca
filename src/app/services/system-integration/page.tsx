import type { Metadata } from "next";
import JsonLd from "@/app/components/JsonLd";
import { getFAQPageSchema, getServiceSchema } from "@/lib/schema";
import ServiceLandingPage from "../ServiceLandingPage";
import { integrationContent } from "./content";

const DESCRIPTION =
  "Connect dispatch, ERP, accounting and CRM so work is entered once. Each connection is scoped and quoted separately, and one team owns what we build.";

export const metadata: Metadata = {
  title: "Connect Your Business Systems",
  description: DESCRIPTION,
  alternates: {
    canonical: "/services/system-integration",
  },
  openGraph: {
    url: "/services/system-integration",
    title: "Connect Your Business Systems | Boximity",
    description: DESCRIPTION,
  },
};

export default function SystemIntegration() {
  return (
    <>
      <JsonLd
        data={[
          getServiceSchema({
            name: "Business System Integration",
            description: DESCRIPTION,
            url: "/services/system-integration",
          }),
          getFAQPageSchema(integrationContent.faq.items),
        ]}
      />
      <ServiceLandingPage content={integrationContent} />
    </>
  );
}
