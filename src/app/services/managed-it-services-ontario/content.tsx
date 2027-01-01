import TextLink from "@/app/components/TextLink";
import type { ServiceLandingContent } from "../ServiceLandingPage";

export const ontarioContent: ServiceLandingContent = {
  hero: {
    heading: "Managed IT Services Ontario",
    lead: "Managed IT for Ontario firms, built to connect the systems you already run. Our Standard plan covers your IT; connections are scoped and quoted separately.",
    trustLine: "Serving Toronto, Ottawa, Hamilton, London & surrounding areas",
    imageAlt: "Office setting with technology",
    card: {
      intro: "What the Standard plan includes for your team:",
    },
  },
  pricingNote: "See pricing page for full details and team sizes",
  why: {
    heading: "Why Ontario Businesses Choose Managed IT Services",
    cards: [
      {
        title: "Reduce Business Risk",
        body: "Ontario businesses face unique cybersecurity threats and compliance requirements. Our managed IT services Ontario include managed antivirus, 24/7 automated monitoring and cloud backup to lower the risk from ransomware and system failures that could cost your business thousands of dollars.",
      },
      {
        title: "Increase Productivity",
        body: "Stop wasting valuable time troubleshooting IT issues. Our managed IT services Ontario ensure your systems work reliably so your team can focus on what matters most - serving clients and growing your Ontario business.",
      },
      {
        title: "Control Costs",
        body: "Predictable monthly pricing with our managed IT services Ontario eliminates unexpected IT expenses. Know exactly what you’ll pay each month without surprise repair bills or emergency IT support costs.",
      },
      {
        title: "Stay Ahead of Technology",
        body: "Technology evolves rapidly, and Ontario businesses need to keep pace. Our managed IT services Ontario include a quarterly IT assessment, so you know which tools are falling behind.",
      },
    ],
  },
  what: {
    heading: "What Are Managed IT Services Ontario?",
    paragraphs: [
      "Managed IT services Ontario refer to the practice of outsourcing your business technology management to a trusted partner. Instead of handling IT issues internally or hiring full-time IT staff, you subscribe to a comprehensive service that monitors, maintains, and supports all your technology infrastructure.",
      "Our managed IT services Ontario are specifically designed for Ontario firms that run on several business systems, connecting the business systems you already run and keeping them supported. We become your virtual IT department, handling security, backup and technical support.",
    ],
    highlight: {
      title: "The Business-First Difference",
      body: "Unlike traditional IT companies that focus solely on technology, our managed IT services Ontario prioritize your business outcomes. We speak your language, understand your challenges, and deliver technology solutions that drive real business results.",
    },
    components: {
      heading: "Key Components of Our Managed IT Services Ontario",
      tiles: [
        { label: "Security" },
        { label: "Monitoring" },
        { label: "Backup" },
        { label: "Support" },
        { label: "Cloud" },
        { label: "Integration" },
      ],
    },
  },
  pack: {
    heading: "The Standard Plan: Managed IT Services Ontario",
  },
  serviceAreas: {
    heading: "Managed IT Services Ontario Coverage",
    lead: "We provide managed IT services Ontario-wide, with local expertise across major business centers.",
    areas: [
      {
        name: "Toronto",
        description:
          "Firms across the GTA with several business systems that don’t talk to each other, connected and supported by one team.",
        coverageNote: "Onsite and remote support",
      },
      {
        name: "Ottawa",
        description:
          "Operations-heavy firms whose systems need connecting and supporting, remotely, wherever they are in the region.",
        coverageNote: "Remote support only",
      },
      {
        name: "Hamilton",
        description:
          "Manufacturing, wholesale and logistics firms with dispatch, ERP and accounting systems to connect.",
        coverageNote: "Onsite and remote support",
      },
      {
        name: "London",
        description:
          "Construction, agriculture and distribution firms running separate systems for jobs and billing.",
        coverageNote: "Onsite and remote support",
      },
    ],
    footer:
      "Don’t see your city? We serve all of Ontario with our managed IT services.",
    ctaLabel: "Check Service Availability",
  },
  faq: {
    heading: "Frequently Asked Questions About Managed IT Services Ontario",
    items: [
      {
        question:
          "What makes your managed IT services Ontario different from others?",
        answer:
          "Our managed IT services Ontario are designed specifically for firms that run on several business systems, with a business-first approach that prioritizes your outcomes over technical complexity. We speak your language, understand Ontario-specific challenges, and provide personalized support that grows with your business. Unlike large MSPs, we maintain the personal touch and accessibility that growing firms need.",
      },
      {
        question:
          "How quickly can you start providing managed IT services Ontario?",
        answer:
          "Most Ontario businesses can be up and running with our managed IT services within 1–2 weeks. We begin with a comprehensive IT assessment to understand your current setup, then set up our Standard plan.",
      },
      {
        question:
          "Do you require long-term contracts for managed IT services Ontario?",
        answer:
          "No long-term contracts required. Our managed IT services Ontario operate month-to-month, giving you the flexibility to adjust or cancel services as your business needs change. This approach builds trust and ensures our partnership remains mutually beneficial. We focus on delivering ongoing value that keeps you as a satisfied customer.",
      },
      {
        question:
          "What happens if there’s an IT emergency outside business hours?",
        answer:
          "Our Standard plan includes 24/7 automated monitoring, which flags many problems before they become emergencies. Support is by email and phone, and we do not promise an overnight response.",
      },
      {
        question: "Can you work with our existing IT setup?",
        answer:
          "Yes, and that is the point. We are vendor-neutral. We connect what you already run, whether that is dispatch, ERP, accounting, CRM or CAD, instead of asking you to replace it. Platforms we have connected include Microsoft 365, Salesforce and Sage Intacct. Connections are scoped and quoted separately from the package, before you spend anything, so you decide which are worth it. Our free assessment covers your IT and security and takes 30 minutes to an hour; we scope connections after it.",
      },
    ],
  },
  finalCta: {
    heading:
      "Ready to Transform Your Ontario Business with Managed IT Services?",
    lead: (
      <>
        We’re a young Ontario MSP building our client base — here’s exactly what
        that means for you:{" "}
        <TextLink href="/#process">see our approach</TextLink>. Start with a
        free IT assessment today.
      </>
    ),
  },
};
