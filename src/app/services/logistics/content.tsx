import TextLink from "@/app/components/TextLink";
import type { ServiceLandingContent } from "../ServiceLandingPage";

// The client case is the proof case in docs/content/positioning.md: add no
// metric, size, place or product name to it.
export const logisticsContent: ServiceLandingContent = {
  hero: {
    heading: "IT for carriers, couriers and warehouses",
    lead: "Dispatch, accounting and GPS tracking should not each need the same job typed in. We run your IT and connect those systems, so a job is entered once.",
    trustLine:
      "Connections are scoped and quoted separately from the plan price",
  },
  pricingNote: "See pricing page for full plan details",
  why: {
    heading: "Where a load gets typed twice",
    cards: [
      {
        title: "Order to dispatch",
        body: "A load arrives by email or phone, and someone keys it into the TMS.",
      },
      {
        title: "Dispatch to tracking",
        body: "GPS tracking keeps its own list of stops, so someone retypes them or checks one screen against another.",
      },
      {
        title: "Delivery to invoice",
        body: "The truck is unloaded, but the invoice waits until the delivery is typed into accounting.",
      },
      {
        title: "Warehouse to office",
        body: "Counts and pick sheets get entered again before storage or handling can be billed.",
      },
    ],
  },
  what: {
    heading: "A logistics client, before and now",
    paragraphs: [
      "A real client, shared with their permission: a logistics firm. Before: the TMS, the accounting suite and GPS tracking each kept their own copy of the job, and someone retyped it.",
      "Now: the job is entered once, and the invoice goes out the day it delivers.",
    ],
    highlight: {
      title: "Reference call available",
      body: "Ask us, and you can hear about it from the client.",
    },
    components: {
      heading: "What each kept its own copy of the job",
      tiles: [
        { label: "TMS" },
        { label: "Accounting suite" },
        { label: "GPS tracking" },
      ],
    },
    link: {
      href: "/services/system-integration",
      label: "How we connect your business systems",
    },
  },
  planHeading: "The plan that covers your IT",
  planIntro:
    "The Standard plan covers the IT your dispatch and office staff work on. Connections are not part of it: each one is quoted separately.",
  faq: {
    heading: "Questions from carriers, couriers and warehouses",
    items: [
      {
        question: "Do you work with freight brokers or 3PLs?",
        answer:
          "No. We do not take on freight brokers, forwarders, customs brokers or 3PLs.",
      },
      {
        question: "Do we have to replace our TMS?",
        answer:
          "No. We are vendor-neutral: nothing gets replaced unless it should. We start with the systems you already run.",
      },
      {
        question: "Can you connect our TMS, GPS tracking or warehouse system?",
        answer:
          "It depends on what each system lets other software read and write. We check that when we scope the connection, and quote it separately before you spend anything.",
      },
      {
        question: "Dispatch runs nights and weekends. Who answers then?",
        answer:
          "Standard includes 24/7 automated monitoring and email and phone support. It does not promise an overnight response: 24/7 support is part of the Premium plan.",
      },
      {
        question: "Who fixes a connection when it breaks?",
        answer:
          "We do, for the connections we build. We fix our side and coordinate with the vendor when the cause is theirs. We do not promise to monitor the connections, so tell us when something stops arriving.",
      },
      {
        question: "Does the free assessment cover integration?",
        answer:
          "In part. The free assessment takes 30 minutes to an hour and covers your IT and security. It spots where your staff retype between systems; scoping and quoting a connection is a separate step after it.",
      },
    ],
  },
  finalCta: {
    heading: "Show us where a load gets typed twice",
    lead: (
      <>
        Start with a free assessment of your IT and security. To speak with the
        client above,{" "}
        <TextLink href="/#contact">ask for a reference call</TextLink>.
      </>
    ),
  },
};
