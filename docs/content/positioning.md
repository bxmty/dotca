# Positioning and copy rules

Source of truth for site copy. Read before changing any page, meta, og-image, JSON-LD, plan blurb or blog post. Origin: #766, #767 (decisions 2026-11-09 to 2026-11-11).

## Buyer and category

- **Buyer:** firms whose work runs on several business systems that do not talk (dispatch, ERP, accounting, CRM, CAD): trucking, warehousing, construction, engineering and architecture, manufacturing, wholesale.
- **Size is a targeting filter, never public copy.** The 25-100 staff range lives in the playbook and the prospect-list filters. No headcount range, and no "around N staff", in any page, meta, JSON-LD, og-image or post. Describe the audience by situation ("firms that run on several business systems") and by the systems it runs.
- **Category:** managed IT that connects your business.
- **One-liner:** "Enter it once. Get it right. Bill it on time. Managed IT that connects your business." It is the meta description (home, layout, manifest). The home H1 is the category line ("Managed IT that connects your business."), and the lead carries the outcome line and the systems.
- **Lead with** integration outcomes. Compliance and cyber-fear statistics stay secondary.

## Names and sizes

- **Offer name:** Standard, the plan as the pricing page lists it. "Comprehensive Cloud Stack" is retired (#936, reverses the 2026-11-09 decision in #767). Service pages list only what Standard includes, read from `src/lib/plan-catalog.ts`.
- **Price and minimum:** the offer card reads "per user per month, 5-user minimum". Both figures come from `plan-catalog.ts` and `pricing.ts`.
- **Monitoring:** "24/7 automated monitoring". Promise no overnight response; 24/7 support is Premium only.
- **Retired terms:** "Comprehensive Cloud Stack", `Cloud 5 Pack`, "away from the desk", "Small Business Cloud Bundle", "Limited Time Offer", team sizes 5-10 / 5-15 and "5-user team" as an audience. Exceptions: `content/blog/fractional-cto.md`, the onboarding team-size dropdown, `docs/` and `tasks/` history.

## Prices

- The home page shows no price.
- Prices live in `src/lib/plan-catalog.ts` (display) and Stripe Prices (charged). Copy changes never edit a price.
- A price inside a blog post is an assumption and says so. Do not state a per-user rate that the pricing page does not publish.

## Claims

- **Proof case:** one anonymised client (logistics; TMS, accounting suite, GPS tracking; invoice the day it delivers), shared with their permission, reference calls allowed. It carries no invented metric.
- **Platforms named:** Microsoft 365, Salesforce, Sage Intacct. Name a platform only after it has been connected for a client.
- **Assessment:** free, 30 minutes to an hour, covers IT and security. It spots where staff retype between systems; scoping and quoting a connection is a separate step after it.
- **Not our audience:** freight brokers, forwarders, customs brokers and 3PLs. Name carriers, couriers and warehouses, never "logistics firms" (the proof case excepted).
- **Onsite:** Premium clients within about 90 minutes of Whitby; remote everywhere else. State it once, with no per-city notes.
- **Responsibility:** "One team owns the connections we build: we fix our side and coordinate with the vendor when the cause is theirs." Promise no more than that: monitoring the connections is not promised.
- **Numbers in posts:** every figure carries a source or is labelled an assumption. A shared assumption (hourly rate, firm size, price per user) is identical in every post.

## Where the copy lives

- Rendered copy: each service route's `content.ts(x)` and `page.tsx` (meta, JSON-LD), `src/app/page.tsx`, the shared `ServiceLandingPage`, the share cards (`opengraph-image.tsx`: service pages, root brand card, pricing, security assessment, checklist, resources), `src/lib/plan-catalog.ts`.

## Done when a copy change ships

1. `rg -i "cloud 5 pack|\b5[-–](10|15)\b|away from the desk" src content` returns only the exceptions above and the retired-copy assertion in `src/tests/page.test.tsx`. The `\b` matters: a bare `5-10` also matches "25-100".
2. `rg -i "25[–-]100|around 100 staff" src content` returns nothing.
3. `npm run check` passes, with tests updated where they assert the old copy.
