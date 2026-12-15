import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { bookHref, BOOKING_URL } from "../constants";
import { NewTab, TRUSTPILOT_URL, wrap } from "./ui";

const LOGO_URL = "/logo.svg";

// Nav: final copy, section 0 (Cee, 12 Dec 2026; Talks on, Ade, 14 Dec 2026).
const links = [
  { name: "How it works", to: "/#how" },
  { name: "Work with me", to: "/#work" },
  { name: "Talks", to: "/#talks" },
  { name: "Reviews", to: "/#reviews" },
  { name: "About", to: "/about" },
];

// Each header button carries the source tag for the page it sits on.
const HEADER_SRC: Record<string, string> = {
  "/": "header",
  "/your-ai-team": "pricing-header",
  "/terms": "terms-header",
};

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const { pathname, hash } = useLocation();
  useEffect(() => setOpen(false), [pathname, hash]);
  const path = pathname.replace(/\/$/, "") || "/";
  const book = bookHref(HEADER_SRC[path]);

  const linkCls = (active: boolean) =>
    `inline-flex min-h-[44px] items-center font-display text-[15px] no-underline transition-colors focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-navy ${
      active ? "font-semibold text-navy underline decoration-teal decoration-2 underline-offset-[6px]" : "font-medium text-navy hover:text-slate"
    }`;
  const items = links.map((l) => {
    const active = l.to === path;
    return (
      <Link key={l.to} to={l.to} className={linkCls(active)} aria-current={active ? "page" : undefined}>
        {l.name}
      </Link>
    );
  });

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-white/95 backdrop-blur font-sans-brand">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[60] focus:rounded focus:bg-white focus:px-4 focus:py-3 focus:font-display focus:font-semibold focus:text-navy focus:outline-3 focus:outline-navy"
      >
        Skip to content
      </a>
      <div className={`${wrap} flex h-[72px] items-center justify-between`}>
        <Link to="/" className="flex h-full min-h-[44px] items-center overflow-hidden" aria-label="Ajyle AI home">
          <img src={LOGO_URL} alt="Ajyle AI Logo" className="h-10 w-auto object-contain" width={184} height={40} />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex xl:gap-8" aria-label="Main">
          {items}
          <a
            href={TRUSTPILOT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden min-h-[44px] items-center gap-2 font-sans-brand text-sm font-semibold text-slate no-underline hover:text-navy xl:inline-flex"
          >
            <span aria-hidden="true" className="inline-grid h-4 w-4 place-items-center bg-trustpilot text-[11px] text-white">★</span>
            Reviews on Trustpilot
            <NewTab />
          </a>
          <a
            href={book}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center rounded bg-green px-5 font-display text-[15px] font-semibold text-navy no-underline transition-colors hover:bg-green-dark focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-navy"
          >
            Book a free call
            <NewTab />
          </a>
        </nav>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center text-navy lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(!open)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-6 w-6" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-white lg:hidden">
          <nav className={`${wrap} flex flex-col py-4`} aria-label="Main">
            {items}
            <a href={TRUSTPILOT_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center font-display text-[15px] font-medium text-navy no-underline">
              Reviews on Trustpilot
              <NewTab />
            </a>
            <a
              href={book}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-[48px] items-center justify-center rounded bg-green font-display text-base font-semibold text-navy no-underline"
            >
              Book a free call
              <NewTab />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}

// Legal line: Eva's brief, 14 Dec 2026 (ALC Limited, Companies House details).
export const LEGAL_LINE =
  "Ajyle AI is a trading name of ALC Limited, registered in England and Wales, company number 11399627. Registered office: 26 Station Road, New Barnet, EN5 1QW. Email: info@ajyle.ai";

export function SiteFooter() {
  const a = "inline-block py-1 text-navy no-underline hover:underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-navy";
  return (
    <footer className="border-t border-line bg-white py-14 font-sans-brand text-[15px] text-slate">
      <div className={`${wrap} grid gap-10 md:grid-cols-[2fr_1fr_1fr]`}>
        <div>
          <Link to="/" aria-label="Ajyle AI home" className="inline-flex min-h-[44px] items-center">
            <img src={LOGO_URL} alt="Ajyle AI Logo" className="h-10 w-auto object-contain" width={184} height={40} loading="lazy" />
          </Link>
          <p className="mt-4 max-w-[34ch]">Your AI team does the work that comes round every week. You stay the person in charge.</p>
        </div>
        <div>
          <h2 className="mb-2 font-display text-sm font-semibold text-navy">Ajyle AI</h2>
          <ul className="space-y-0.5">
            <li><Link className={a} to="/privacy-policy">Privacy policy</Link></li>
            <li><Link className={a} to="/terms">Terms</Link></li>
            <li><a className={a} href={TRUSTPILOT_URL} target="_blank" rel="noopener noreferrer">Trustpilot<NewTab /></a></li>
            <li><Link className={a} to="/about">About</Link></li>
          </ul>
        </div>
        <div>
          {/* Keeps the existing pages reachable from every page (labels as on the live site). */}
          <h2 className="mb-2 font-display text-sm font-semibold text-navy">Explore</h2>
          <ul className="space-y-0.5">
            <li><Link className={a} to="/pace">How PACE Works</Link></li>
            <li><Link className={a} to="/training">AI Training for Teams</Link></li>
            <li><a className={a} href="/academy/">Solopreneur AI Academy</a></li>
            <li><Link className={a} to="/reclaimyourtime">See What Manual Work Costs You</Link></li>
            <li><Link className={a} to="/lets-talk">Contact Us</Link></li>
            <li><a className={a} href="https://www.linkedin.com/in/ade-shokoya/" target="_blank" rel="noopener noreferrer">LinkedIn<NewTab /></a></li>
          </ul>
        </div>
      </div>
      <div className={`${wrap} mt-10`}>
        <p className="border-t border-line pt-5 text-sm">{LEGAL_LINE}</p>
      </div>
    </footer>
  );
}

export { BOOKING_URL };
