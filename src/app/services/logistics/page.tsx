import type { Metadata } from "next";
import JsonLd from "@/app/components/JsonLd";
import { getFAQPageSchema, getServiceSchema } from "@/lib/schema";
import ServiceLandingPage from "../ServiceLandingPage";
import { logisticsContent } from "./content";

const DESCRIPTION =
  "Managed IT for logistics firms. We connect TMS, accounting and GPS tracking so a job is entered once. See how one client invoices the day a job delivers.";

export const metadata: Metadata = {
  title: "IT for Logistics Firms",
  description: DESCRIPTION,
  alternates: {
    canonical: "/services/logistics",
  },
  openGraph: {
    url: "/services/logistics",
    title: "IT for Logistics Firms | Boximity",
    description: DESCRIPTION,
  },
};

export default function Logistics() {
  return (
    <>
      <JsonLd
        data={[
          getServiceSchema({
            name: "Managed IT for Logistics Firms",
            description: DESCRIPTION,
            url: "/services/logistics",
          }),
          getFAQPageSchema(logisticsContent.faq.items),
        ]}
      />
      <ServiceLandingPage content={logisticsContent} />
    </>
  );
}
