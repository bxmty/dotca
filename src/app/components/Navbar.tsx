"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import { ButtonLink } from "./Button";

type NavLink = { href: string; label: string };

// Five links: the home page's in-page anchors (Solutions, Benefits,
// Process) folded into Services, since a nav that jumps around one page
// breaks on every other route. Contact is the one cross-page jump, to the
// home contact section, as #617 asks. There is no /services index, so Services opens the main
// landing page and stays current across every /services/* route that has no
// link of its own.
const navLinks: readonly NavLink[] = [
  { href: "/services/managed-it-services-ontario", label: "Services" },
  { href: "/services/system-integration", label: "Integration" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Blog" },
  { href: "/#contact", label: "Contact" },
];

// The direct CTA from msp-playbook §4.4, the one primary button in view at
// the top of every route. /book redirects to the Bookings page.
const cta = { href: "/book", label: "Get a Business-First IT Assessment" };

/**
 * A link is current on its own page. Any other page belongs to the first link
 * in its top-level section: /blog/some-post keeps Blog current, and a service
 * page without a link of its own keeps Services. In-page anchors never are.
 */
function getCurrentHref(pathname: string | null): string | undefined {
  if (!pathname) return undefined;
  const pageLinks = navLinks.filter(({ href }) => !href.includes("#"));
  const exactMatch = pageLinks.find(({ href }) => href === pathname);
  const sectionMatch = pageLinks.find(({ href }) =>
    `${pathname}/`.startsWith(`/${href.split("/")[1]}/`),
  );
  return (exactMatch ?? sectionMatch)?.href;
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const currentHref = getCurrentHref(usePathname());
  const closeMenu = () => setIsOpen(false);

  return (
    <header className="border-b border-rule bg-bg">
      <nav
        aria-label="Main"
        className="mx-auto flex flex-wrap items-center justify-between gap-x-4 px-4 py-3.5 lg:flex-nowrap lg:px-6 lg:py-[18px]"
      >
        {/* 13 px of clear space around the lockup, which the focus ring
            follows; the negative margin keeps it out of the layout. */}
        <Link href="/" className="-m-[13px] p-[13px]">
          <Logo className="block h-7 w-auto md:h-[34px]" />
        </Link>
        <button
          className="min-h-11 cursor-pointer rounded-ctl border border-rule px-3 font-mono text-label leading-none font-medium text-ink lg:hidden"
          type="button"
          aria-controls="navbarNav"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((isOpenNow) => !isOpenNow)}
        >
          {isOpen ? "Close" : "Menu"}
        </button>
        {/* Phone: a full-width panel of ruled rows that opens instantly.
            The basis and negative margins stretch it across the nav's
            padding. From 1024 px it is the inline link list and CTA: five links do
            not fit at 768. */}
        <div
          id="navbarNav"
          className={`${isOpen ? "flex" : "hidden"} -mx-4 -mb-3.5 mt-3.5 basis-[calc(100%+2rem)] flex-col border-t border-rule lg:m-0 lg:flex lg:basis-auto lg:flex-row lg:items-center lg:gap-6 lg:border-0`}
        >
          <ul className="m-0 flex list-none flex-col p-0 lg:flex-row lg:gap-6">
            {navLinks.map(({ href, label }) => (
              <li
                key={href}
                className="border-t border-rule first:border-t-0 lg:border-0"
              >
                <Link
                  href={href}
                  aria-current={href === currentHref ? "page" : undefined}
                  className="flex min-h-12 items-center px-4 text-body text-ink no-underline decoration-fig underline-offset-6 hover:underline aria-[current=page]:shadow-[inset_2px_0_0_var(--fig)] lg:block lg:min-h-0 lg:px-0 lg:py-1 lg:aria-[current=page]:shadow-[inset_0_-2px_0_var(--fig)] forced-colors:aria-[current=page]:underline forced-colors:aria-[current=page]:decoration-4"
                  onClick={closeMenu}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="border-t border-rule px-4 py-3.5 lg:border-0 lg:p-0">
            <ButtonLink
              href={cta.href}
              variant="primary"
              isBlock
              className="lg:min-h-10 lg:w-auto lg:px-3.5 lg:py-2.5 lg:text-small"
              onClick={closeMenu}
            >
              {cta.label}
            </ButtonLink>
          </div>
        </div>
      </nav>
    </header>
  );
}
