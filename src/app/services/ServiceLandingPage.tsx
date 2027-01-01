import type { ReactNode } from "react";
import { ButtonLink } from "@/app/components/Button";
import FaqList from "@/app/components/FaqList";
import { KeyFigureGrid, type KeyFigureProps } from "@/app/components/KeyFigure";
import Offer from "@/app/components/Offer";
import PageHero from "@/app/components/PageHero";
import RuledGrid from "@/app/components/RuledGrid";
import Section from "@/app/components/Section";
import SectionHead from "@/app/components/SectionHead";
import TextLink from "@/app/components/TextLink";
import TickList from "@/app/components/TickList";
import { standardOffer } from "@/lib/plan-catalog";

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServiceLandingContent {
  hero: {
    heading: string;
    lead: string;
    trustLine: string;
    /** Unused since the hero went type-only (decision 7). */
    imageAlt?: string;
  };
  /** Hides the Standard price where the page sells separately quoted work */
  isPriceHidden?: boolean;
  /** e.g. "See pricing page for full details and firm sizes" */
  pricingNote: string;
  /** Optional trust line under the hero; omit when no verifiable claim exists */
  trustSignal?: string;
  /**
   * Optional key figures under the "why" grid. Give a figure a `source`
   * only once the claim is sourced (decision 5).
   */
  keyFigures?: KeyFigureProps[];
  why: {
    heading: string;
    cards: { title: string; body: string }[];
  };
  what: {
    heading: string;
    paragraphs: string[];
    highlight: { title: string; body: string };
    components: {
      heading: string;
      tiles: { label: string }[];
    };
    /** Optional link to a related page */
    link?: { href: string; label: string };
  };
  planHeading: string;
  planIntro: string;
  /** Optional regional coverage section (used by the Ontario page) */
  serviceAreas?: {
    heading: string;
    lead: string;
    areas: {
      name: string;
      description: string;
      /** Remote/onsite coverage note — never a response-time figure */
      coverageNote: string;
    }[];
    footer: string;
    ctaLabel: string;
  };
  faq: {
    heading: string;
    items: ServiceFaq[];
  };
  finalCta: {
    heading: string;
    lead: ReactNode;
  };
}

// The Standard plan is the one offer on every service page.
const PACK_TERMS = "30-day money-back guarantee";
const ASSESSMENT_HREF = "/security-assessment";

export default function ServiceLandingPage({
  content,
}: {
  content: ServiceLandingContent;
}) {
  const {
    hero,
    isPriceHidden,
    pricingNote,
    trustSignal,
    keyFigures,
    why,
    what,
    planHeading,
    planIntro,
    serviceAreas,
    faq,
    finalCta,
  } = content;

  return (
    <>
      <PageHero
        heading={hero.heading}
        lead={hero.lead}
        actions={
          <>
            <ButtonLink variant="primary" href={ASSESSMENT_HREF}>
              Get Free IT Assessment
            </ButtonLink>
            <ButtonLink variant="secondary" href="/pricing">
              View Standard Plan Pricing
            </ButtonLink>
          </>
        }
        // The price is the accent; the trust lines stay muted.
        facts={
          <>
            {!isPriceHidden && (
              <span>
                <b className="font-medium text-fig">{standardOffer.price}</b>{" "}
                {standardOffer.priceUnit}, Standard plan
              </span>
            )}
            <span>{hero.trustLine}</span>
            {trustSignal && <span>{trustSignal}</span>}
          </>
        }
      />

      <Section>
        <SectionHead title={why.heading} />
        <RuledGrid items={why.cards} />
        {keyFigures && keyFigures.length > 0 && (
          <KeyFigureGrid figures={keyFigures} />
        )}
      </Section>

      <Section>
        <SectionHead title={what.heading} />
        <div className="grid gap-10 md:grid-cols-2">
          <div className="grid max-w-[66ch] content-start gap-4">
            {what.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 40)} className="m-0">
                {paragraph}
              </p>
            ))}
            {/* The spec's callout: the periwinkle highlight, no icon */}
            <div className="hl grid gap-1.5 px-5 py-4.5">
              <h3 className="m-0 text-prose font-semibold">
                {what.highlight.title}
              </h3>
              <p className="m-0">{what.highlight.body}</p>
            </div>
            {what.link && (
              <p className="m-0">
                <TextLink href={what.link.href}>{what.link.label}</TextLink>
              </p>
            )}
          </div>
          <div className="grid content-start gap-4">
            <h3 className="m-0 text-h3 leading-tight font-semibold">
              {what.components.heading}
            </h3>
            <TickList items={what.components.tiles} />
          </div>
        </div>
      </Section>

      <Section>
        <SectionHead title={planHeading} lede={planIntro} />
        <Offer
          title="Standard"
          price={isPriceHidden ? undefined : standardOffer.price}
          priceUnit={isPriceHidden ? undefined : standardOffer.priceUnit}
          action={{
            href: ASSESSMENT_HREF,
            label: "Start Your Free Assessment",
          }}
          terms={PACK_TERMS}
          includes={standardOffer.features}
        />
        <p className="m-0 text-small">
          <TextLink href="/pricing">{pricingNote}</TextLink>
        </p>
      </Section>

      {serviceAreas && (
        <Section>
          <SectionHead title={serviceAreas.heading} lede={serviceAreas.lead} />
          <RuledGrid
            items={serviceAreas.areas.map((area) => ({
              kicker: area.coverageNote,
              title: area.name,
              body: area.description,
            }))}
          />
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <p className="m-0">{serviceAreas.footer}</p>
            <ButtonLink variant="secondary" href={ASSESSMENT_HREF}>
              {serviceAreas.ctaLabel}
            </ButtonLink>
          </div>
        </Section>
      )}

      <Section>
        <SectionHead title={faq.heading} />
        <FaqList items={faq.items} />
      </Section>

      <Section>
        <SectionHead title={finalCta.heading} />
        <p className="m-0 max-w-[62ch] text-prose text-muted">
          {finalCta.lead}
        </p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink variant="primary" href={ASSESSMENT_HREF}>
            Get Free IT Assessment
          </ButtonLink>
          <ButtonLink variant="secondary" href="/pricing">
            View All Pricing Options
          </ButtonLink>
        </div>
        <p className="m-0 border-t border-rule pt-3.5 font-mono text-label text-muted">
          {PACK_TERMS}
        </p>
      </Section>
    </>
  );
}
