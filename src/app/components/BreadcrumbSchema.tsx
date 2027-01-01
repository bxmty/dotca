"use client";

import { usePathname } from "next/navigation";
import JsonLd from "./JsonLd";
import { getBreadcrumbSchema } from "@/lib/schema";

// Every static page a crumb may lead to. Pages built from content are named by
// the layout (lib/page-names); any other address has no page and no crumb.
const ROUTE_NAMES: Record<string, string> = {
  "/services/it-services-for-architecture-firms":
    "IT Services for Architecture Firms",
  "/services/logistics": "IT for Carriers, Couriers and Warehouses",
  "/services/managed-it-services-ontario": "Managed IT Services Ontario",
  "/services/system-integration": "System Integration",
  "/blog": "Blog",
  "/pricing": "Pricing",
  "/onboarding": "Onboarding",
  "/checkout": "Checkout",
  "/checkout/confirmation": "Payment Confirmation",
  "/security-assessment": "Security Assessment",
  "/security-assessment/checklist": "Security Checklist",
  "/privacy-policy": "Privacy Policy",
  "/terms-of-service": "Terms of Service",
};

export default function BreadcrumbSchema({
  pageNames,
}: {
  pageNames: Record<string, string>;
}) {
  const pathname = usePathname();
  const names = { ...ROUTE_NAMES, ...pageNames };

  // No breadcrumbs on the home page, or on an address that is not a page
  if (!pathname || !names[pathname]) {
    return null;
  }

  const breadcrumbs = [{ name: "Home", url: "/" }];
  let currentPath = "";
  for (const segment of pathname.split("/").filter(Boolean)) {
    currentPath += `/${segment}`;
    const name = names[currentPath];
    if (name) {
      breadcrumbs.push({ name, url: currentPath });
    }
  }

  return <JsonLd data={getBreadcrumbSchema(breadcrumbs)} />;
}
