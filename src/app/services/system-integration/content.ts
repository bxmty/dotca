import type { ServiceLandingContent } from "../ServiceLandingPage";

export const integrationContent: ServiceLandingContent = {
  hero: {
    heading: "Connect your business systems",
    lead: "Dispatch, ERP, accounting and CRM each keep their own copy of the job. We connect them, so it is entered once and billed on time.",
    trustLine:
      "Connections are scoped and quoted separately from the plan price",
    card: {
      intro:
        "The Standard plan covers your IT. Connections are not part of it: each one is quoted separately.",
    },
  },
  pricingNote: "See pricing page for full plan details",
  why: {
    heading: "What disconnected systems cost you",
    cards: [
      {
        title: "Hours spent retyping",
        body: "Someone keys the same job into each system, every week.",
      },
      {
        title: "Billing that lags the work",
        body: "Invoices wait while paperwork is retyped before it can go out.",
      },
      {
        title: "Errors your customer finds",
        body: "A retyped number can be a wrong number, and it often surfaces after the customer sees it.",
      },
      {
        title: "Work that stalls",
        body: "When the process lives in one person’s head, it stops when that person is away.",
      },
    ],
  },
  what: {
    heading: "How a connection is scoped and quoted",
    paragraphs: [
      "We start with the systems you already run and where the same information is typed twice. Each connection is scoped and quoted separately, before you spend anything, so you decide which are worth it.",
      "We are vendor-neutral: nothing gets replaced unless it should. Whether the system is dispatch, ERP, accounting, CRM or CAD, we work with what you have.",
    ],
    highlight: {
      title: "Who fixes a broken connection",
      body: "One team owns the connections we build: we fix our side and coordinate with the vendor when the cause is theirs.",
    },
    components: {
      heading: "Platforms we have connected",
      tiles: [
        { label: "Microsoft 365" },
        { label: "Salesforce" },
        { label: "Sage Intacct" },
      ],
    },
    link: {
      href: "/services/logistics",
      label: "Connecting systems at a logistics firm",
    },
  },
  pack: {
    heading: "The plan that covers your IT",
  },
  faq: {
    heading: "Questions about connecting your systems",
    items: [
      {
        question: "What does a connection cost?",
        answer:
          "It depends on the systems and what has to move between them. Each connection is scoped and quoted separately from the plan, before you spend anything.",
      },
      {
        question: "Does the free assessment cover integration?",
        answer:
          "No. The free assessment takes 30 minutes to an hour and covers your IT and security. It does not cover connecting your systems: we scope connections after it, as a separate step.",
      },
      {
        question: "Which platforms have you connected?",
        answer:
          "Platforms we have connected include Microsoft 365, Salesforce and Sage Intacct. If yours is not listed, we tell you what is possible when we scope it.",
      },
      {
        question: "Who fixes a connection when it breaks?",
        answer:
          "We do. We fix our side and coordinate with the vendor when the cause is theirs. We do not promise to monitor the connections, so tell us when something stops arriving.",
      },
      {
        question: "Does the money-back guarantee cover connection work?",
        answer:
          "No. The 30-day money-back guarantee refunds plan fees. It does not refund connection work that is quoted separately.",
      },
    ],
  },
  finalCta: {
    heading: "Tell us what you type twice",
    lead: "Start with a free IT assessment of your IT and security. We scope connections after it, as a separate step.",
  },
};
