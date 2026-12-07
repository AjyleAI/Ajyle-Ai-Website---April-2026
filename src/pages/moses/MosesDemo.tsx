import { useEffect, useId, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, ChevronDown, Clock, Info, Monitor, PenLine, ShieldCheck, Users, X } from "lucide-react";
import { H2, Tick, section, wrap } from "../../site/ui";
import { ChatPanel } from "./ChatPanel";
import { ImageSlot } from "./ImageSlot";
import * as copy from "./copy";

// Demo landing page for /moses. Standalone route (no site nav or footer),
// not linked from the site, kept out of search with noindex. All words come
// from ./copy so copy can be swapped without touching layout.

const focusLight = "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-navy";
const focusDark = "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white";
const gradientBar = "bg-[linear-gradient(90deg,#00A6FB,#00C853)]";
const primaryBtn =
  "group inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded bg-green px-7 font-display text-base font-semibold text-navy no-underline transition-colors hover:bg-green-dark";

function useNoIndex(title: string, description: string) {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title;

    const descTag = document.querySelector('meta[name="description"]');
    const prevDesc = descTag?.getAttribute("content") ?? null;
    descTag?.setAttribute("content", description);

    // The prerendered head already says noindex. This covers any load that
    // skips it (for example local dev), and is undone when the page unmounts.
    let robots = document.querySelector('meta[name="robots"]');
    const prevRobots = robots?.getAttribute("content") ?? null;
    const created = !robots;
    if (!robots) {
      robots = document.createElement("meta");
      robots.setAttribute("name", "robots");
      document.head.appendChild(robots);
    }
    robots.setAttribute("content", "noindex, nofollow");

    return () => {
      document.title = prevTitle;
      if (descTag && prevDesc !== null) descTag.setAttribute("content", prevDesc);
      if (created) robots?.remove();
      else if (prevRobots !== null) robots?.setAttribute("content", prevRobots);
    };
  }, [title, description]);
}

// Today's date in the UK as YYYY-MM-DD, so the swap happens at UK midnight.
function ukToday(): string {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

// The text link under each "Book your seat" button: the taster up to and
// including 14 January 2027, then the free call.
function NotSureLink({ dark = false }: { dark?: boolean }) {
  const { tasterUntil, taster, call } = copy.notSureLink;
  const link = ukToday() <= tasterUntil ? taster : call;
  const external = link.href.startsWith("http");
  // No taster sign-up exists on this demo page, so the taster line shows as text, not a dead link
  if (link.href.startsWith("#taster")) {
    return (
      <p className={`inline-block py-2 text-[15px] font-semibold ${dark ? "text-white" : "text-navy"}`}>{link.text}</p>
    );
  }
  return (
    <a
      href={link.href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`inline-block py-2 text-[15px] font-semibold underline decoration-2 underline-offset-4 hover:no-underline ${
        dark ? `text-white decoration-teal ${focusDark}` : `text-navy decoration-teal ${focusLight}`
      }`}
    >
      {link.text}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="border-b border-line-strong">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          id={`${id}-button`}
          onClick={() => setOpen(!open)}
          className={`flex w-full items-center justify-between gap-6 py-5 text-left font-display text-lg font-semibold text-navy ${focusLight}`}
        >
          {q}
          <ChevronDown aria-hidden="true" className={`h-5 w-5 flex-none text-slate transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </h3>
      <div id={`${id}-panel`} role="region" aria-labelledby={`${id}-button`} hidden={!open} className="pb-5 pr-10 text-slate">
        {a}
      </div>
    </div>
  );
}

const paraCls = "mt-4 max-w-[60ch] text-lg leading-[1.65] text-slate";

export default function MosesDemo() {
  const { meta, banner, hero, problem, days, leaveWith, howItWorks, included, fit, guarantee, faq, finalCta, footer, images } = copy;
  useNoIndex(meta.title, meta.description);

  const detailIcons = [CalendarDays, Clock, Users];
  const details = hero.details.split(" | ");

  return (
    <div className="min-h-screen bg-white font-sans-brand text-[17px] leading-[1.7] text-navy antialiased">
      {/* Demo banner */}
      <div className="bg-navy text-white">
        <p className={`${wrap} flex items-center justify-center gap-2 py-2.5 text-center text-sm`}>
          <Info className="h-4 w-4 flex-none text-teal" aria-hidden="true" />
          {banner}
        </p>
      </div>

      <header className="border-b border-line bg-white">
        <div className={`${wrap} flex h-16 items-center`}>
          <Link to="/" className={`flex h-full items-center overflow-hidden ${focusLight}`} aria-label="Ajyle AI home">
            <img src="/logo.svg" alt="Ajyle AI Logo" className="h-10 w-auto object-contain" />
          </Link>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-cloud" aria-labelledby="hero-h">
          <div className={`${wrap} grid items-center gap-10 py-14 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-20`}>
            <div className="motion-safe:animate-rise">
              <p className="font-display text-sm font-semibold uppercase tracking-[2px] text-slate">{hero.eyebrow}</p>
              <h1 id="hero-h" className="mt-3 max-w-[16ch] font-display text-[clamp(38px,4.8vw,52px)] font-bold leading-[1.08] tracking-[-0.025em]">
                {hero.h1}
              </h1>
              <p className="mt-5 inline-block max-w-[34ch] font-display text-xl font-semibold leading-[1.4]">
                {hero.subline}
                <span aria-hidden="true" className={`mt-2 block h-1 w-24 rounded ${gradientBar}`} />
              </p>
              <p className="mt-4 max-w-[48ch] text-lg leading-[1.6] text-slate">{hero.supporting}</p>
              <ul className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-5" aria-label="Bootcamp details">
                {details.map((d, i) => {
                  const Icon = detailIcons[i] ?? CalendarDays;
                  return (
                    <li key={d} className="flex items-center gap-2 text-[15px] font-semibold text-navy">
                      <Icon className="h-4 w-4 flex-none" aria-hidden="true" />
                      {d}
                    </li>
                  );
                })}
              </ul>
              <div className="mt-8 flex flex-col items-start gap-2">
                <a href="#book-demo" className={`${primaryBtn} ${focusLight}`}>
                  {hero.button}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-[3px]" aria-hidden="true" />
                </a>
                <NotSureLink />
              </div>
            </div>
            <ImageSlot {...images.hero} icon={Monitor} ratio="aspect-video" priority className="shadow-[0_20px_50px_rgba(28,45,92,0.12)]" />
          </div>
        </section>

        {/* Problem: tension */}
        <section className={section} aria-labelledby="problem-h">
          <div className={`${wrap} grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:gap-14`}>
            <div>
              <span aria-hidden="true" className={`block h-1 w-16 rounded ${gradientBar}`} />
              <H2 id="problem-h">{problem.h2}</H2>
            </div>
            <div className="lg:pt-6">
              {problem.paragraphs.map((p) => (
                <p key={p} className={paraCls}>
                  {p}
                </p>
              ))}
            </div>
          </div>
        </section>

        {/* What you'll do: one card per day */}
        <section className={`bg-cloud ${section}`} aria-labelledby="days-h">
          <div className={wrap}>
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <H2 id="days-h">{days.h2}</H2>
              <ImageSlot {...images.work} icon={PenLine} />
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              {days.items.map((d) => (
                <div key={d.title} className="relative overflow-hidden rounded-xl border border-line bg-white p-7 lg:p-8">
                  <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${gradientBar}`} />
                  <h3 className="font-display text-[22px] font-semibold leading-[1.3]">
                    <span className="block text-sm font-semibold text-slate">{d.label}</span>
                    {d.title}
                  </h3>
                  <p className="mt-3 text-slate">{d.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* What you leave with: possibility */}
        <section className={`bg-navy text-white ${section}`} aria-labelledby="leave-h">
          <div className={wrap}>
            <H2 id="leave-h">{leaveWith.h2}</H2>
            <ul className="mt-10 grid gap-x-10 gap-y-5 md:grid-cols-2">
              {leaveWith.items.map((item) => (
                <li key={item} className="flex gap-3 text-[17px] leading-[1.6] text-[#E3E9F4]">
                  <span aria-hidden="true" className="mt-[3px] inline-grid h-[22px] w-[22px] flex-none place-items-center rounded-full bg-green">
                    <svg viewBox="0 0 24 24" fill="none" stroke="#1C2D5C" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="h-[11px] w-[11px]">
                      <path d="M5 12l5 5 9-10" />
                    </svg>
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works: you stay in charge, with the check image */}
        <section className={section} aria-labelledby="how-h">
          <div className={`${wrap} grid items-center gap-10 lg:grid-cols-2 lg:gap-14`}>
            <ImageSlot {...images.check} icon={ShieldCheck} className="order-2 lg:order-1" />
            <div className="order-1 lg:order-2">
              <H2 id="how-h">{howItWorks.h2}</H2>
              {howItWorks.paragraphs.map((p) => (
                <p key={p} className={paraCls}>
                  {p}
                </p>
              ))}
            </div>
          </div>
        </section>

        {/* Included and price (the "Book your seat" buttons land here) */}
        <section className={`bg-cloud ${section}`} aria-labelledby="inc-h">
          <div className={`${wrap} grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-center`}>
            <div>
              <H2 id="inc-h">{included.h2}</H2>
              <ul className="mt-8 space-y-4">
                {included.items.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-[5px]"><Tick size="sm" /></span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div id="book-demo" className="relative scroll-mt-6 overflow-hidden rounded-2xl border border-line bg-white p-8 shadow-[0_12px_36px_rgba(28,45,92,0.08)]">
              <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1.5 ${gradientBar}`} />
              <p className="font-display text-sm font-semibold text-slate">{included.priceLabel}</p>
              <p className="mt-2 font-display text-[40px] font-bold leading-none">{included.price}</p>
            </div>
          </div>
        </section>

        {/* Who it's for and not for */}
        <section className={section} aria-labelledby="fit-h">
          <div className={wrap}>
            <H2 id="fit-h">{fit.h2}</H2>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              <div className="rounded-xl border-2 border-navy p-7 lg:p-8">
                <h3 className="font-display text-[21px] font-semibold">{fit.forTitle}</h3>
                <ul className="mt-5 space-y-3.5">
                  {fit.forItems.map((t) => (
                    <li key={t} className="flex gap-3">
                      <span className="mt-[5px]"><Tick size="sm" /></span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-line bg-cloud p-7 lg:p-8">
                <h3 className="font-display text-[21px] font-semibold">{fit.notTitle}</h3>
                <ul className="mt-5 space-y-3.5">
                  {fit.notItems.map((t) => (
                    <li key={t} className="flex gap-3 text-slate">
                      <span aria-hidden="true" className="mt-[5px] inline-grid h-5 w-5 flex-none place-items-center rounded-full border-2 border-slate">
                        <X className="h-3 w-3" strokeWidth={3} />
                      </span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Guarantee (placeholder until Ade confirms the terms) */}
        <section className="pb-14 lg:pb-[72px]" aria-labelledby="guarantee-h">
          <div className={wrap}>
            <div className="flex flex-col gap-5 rounded-2xl border-2 border-dashed border-line-strong p-7 sm:flex-row sm:items-start lg:p-9">
              <span className="grid h-12 w-12 flex-none place-items-center rounded-full bg-[#EEF2FA] text-navy">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <h2 id="guarantee-h" className="font-display text-[26px] font-semibold leading-[1.25]">{guarantee.h2}</h2>
                <p className="mt-2 text-slate">{guarantee.body}</p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className={`bg-cloud ${section}`} aria-labelledby="faq-h">
          <div className={`${wrap} grid gap-10 lg:grid-cols-[1fr_1.6fr]`}>
            <div>
              <H2 id="faq-h">{faq.h2}</H2>
            </div>
            <div>
              <div className="border-t border-line-strong">
                {faq.items.map((f) => (
                  <div key={f.q}>
                    <FaqItem q={f.q} a={f.a} />
                  </div>
                ))}
              </div>
              <a
                href={faq.buttonHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-8 inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded border-2 border-navy px-6 font-display text-base font-semibold text-navy no-underline transition-colors hover:bg-white ${focusLight}`}
              >
                {faq.button}
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
          </div>
        </section>

        {/* Final call to action */}
        <section className={`bg-navy text-white ${section}`} aria-labelledby="cta-h">
          <div className={`${wrap} text-center`}>
            <span aria-hidden="true" className={`mx-auto block h-1 w-20 rounded ${gradientBar}`} />
            <h2 id="cta-h" className="mx-auto mt-6 max-w-[24ch] font-display text-[clamp(30px,3.6vw,44px)] font-semibold leading-[1.15] tracking-[-0.02em]">
              {finalCta.h2}
            </h2>
            <p className="mx-auto mt-5 max-w-[56ch] text-lg leading-[1.6] text-[#C9D3E6]">{finalCta.body}</p>
            <div className="mt-8 flex flex-col items-center gap-2">
              <a href="#book-demo" className={`${primaryBtn} ${focusDark}`}>
                {finalCta.button}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-[3px]" aria-hidden="true" />
              </a>
              <NotSureLink dark />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-white pt-10 pb-28 text-[15px] text-slate sm:pb-24">
        <div className={`${wrap} flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`}>
          <img src="/logo.svg" alt="Ajyle AI Logo" className="h-10 w-auto self-start object-contain" />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <Link to="/privacy-policy" className={`text-navy underline underline-offset-4 hover:no-underline ${focusLight}`}>
              {footer.privacy}
            </Link>
            <span>{footer.copyright}</span>
          </div>
        </div>
      </footer>

      <ChatPanel />
    </div>
  );
}
