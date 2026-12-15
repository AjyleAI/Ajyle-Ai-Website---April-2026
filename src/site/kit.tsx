// Components for the Person in Charge redesign (14 Dec 2026), built from the
// design system (tokens.json and the component bundle) in Tailwind utilities.
// Colours come from the theme in index.css only. No shadows.
import type { ReactNode } from "react";
import { NewTab, TRUSTPILOT_URL } from "./ui";

/* ---------- The two-line guarantee ----------
   One component everywhere, so line 1 can never render without line 2
   (Linda, 12 Dec 2026). Wording: Ade's choice, 14 Dec 2026. */
export const GUARANTEE = {
  line1: "Our guarantee: a working PA within 3 working days, or a free month of support.",
  line2: "The 3 working days start once you've paid and sent your business sheet and writing samples.",
  termsLabel: "Terms apply",
  termsHref: "/terms#guarantee",
};

export function GuaranteeBlock({ className = "" }: { className?: string }) {
  return (
    <div className={`leading-[1.55] text-navy ${className}`} data-guarantee="">
      <p className="font-semibold">{GUARANTEE.line1}</p>
      <p>
        {GUARANTEE.line2}{" "}
        <a
          href={GUARANTEE.termsHref}
          className="font-semibold text-navy underline decoration-teal decoration-2 underline-offset-4 hover:decoration-navy focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-navy"
        >
          {GUARANTEE.termsLabel}
        </a>
      </p>
    </div>
  );
}

/* ---------- The gradient underline on one word of an H1 ---------- */
export function Mark({ children }: { children: ReactNode }) {
  return (
    <span className="bg-[linear-gradient(90deg,#00A6FB,#00C853)] bg-[length:100%_6px] bg-[position:0_100%] bg-no-repeat pb-1.5">
      {children}
    </span>
  );
}

/* ---------- Trustpilot ---------- */
export function TrustpilotLink({ href = TRUSTPILOT_URL, children }: { href?: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-[44px] items-center gap-2 font-sans-brand text-sm font-semibold text-slate no-underline hover:text-navy focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-navy"
    >
      <span aria-hidden="true" className="inline-grid h-4 w-4 place-items-center bg-trustpilot text-[11px] leading-none text-white">★</span>
      {children}
      <NewTab />
    </a>
  );
}

// Cee, 14 Dec 2026: no score or count, so the line doesn't go stale. Monthly check:
// if the Trustpilot page ever shows a label other than "Excellent", change it that day.
export const TRUSTPILOT_PROOF = "Rated Excellent on Trustpilot";
export const CREDENTIAL = "Over 10,000 people trained globally";

export function ProofLine() {
  return (
    <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-line pt-4">
      <TrustpilotLink>{TRUSTPILOT_PROOF}</TrustpilotLink>
      <span aria-hidden="true" className="text-slate">·</span>
      <span className="font-display text-[15px] font-semibold">{CREDENTIAL}</span>
    </div>
  );
}

export function StarsImg({ rating = 5 }: { rating?: number }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="tracking-[2px]">
      <span className="text-trustpilot">{"★".repeat(rating)}</span>
      <span className="text-line-strong">{"★".repeat(5 - rating)}</span>
    </span>
  );
}

/* ---------- Quote card ---------- */
const initialsOf = (name: string) => {
  // Post-nominals (MBE and the like) don't count as a surname.
  const w = name.split(" ").filter((x) => x && !/^(MBE|OBE|CBE|KBE|DBE|BEM|PhD)$/.test(x));
  return w.filter((_, i) => i === 0 || i === w.length - 1).map((x) => x[0]).join("");
};

export function QuoteCard({
  quote,
  name,
  role,
  stars = true,
  rating = 5,
  link,
}: {
  quote: string;
  name: string;
  role?: string;
  stars?: boolean;
  rating?: number;
  // Shown inside the card, under the name and date, so side-by-side cards
  // stay the same height (Ade, 15 Dec 2026).
  link?: { href: string; label: string };
}) {
  return (
    <figure className="relative m-0 flex h-full flex-col overflow-hidden rounded-lg border border-line-strong bg-white px-7 pt-8 pb-7 text-navy">
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-[linear-gradient(90deg,#00A6FB,#00C853)]" />
      <span aria-hidden="true" className="block h-8 bg-[linear-gradient(90deg,#00A6FB,#00C853)] bg-clip-text font-display text-[64px] leading-[.9] font-bold text-transparent">
        “
      </span>
      {stars && <StarsImg rating={rating} />}
      <blockquote className="mt-3.5 mb-6 text-[17px] leading-[1.65] text-navy italic">{quote}</blockquote>
      <figcaption className="mt-auto flex items-center gap-3 border-t border-line pt-4">
        <span aria-hidden="true" className="grid h-10 w-10 flex-none place-items-center rounded-full bg-navy font-display text-[15px] font-semibold text-white">
          {initialsOf(name)}
        </span>
        <span>
          <b className="block font-display text-[17px] font-semibold">{name}</b>
          {role && <span className="block text-sm text-slate">{role}</span>}
          {link && (
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex min-h-[24px] items-center border-b-2 border-teal font-display text-[15px] font-semibold leading-[1.5] text-navy no-underline transition-colors hover:border-navy focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-navy"
            >
              Read the full review<span className="sr-only">{link.label}</span>
              <NewTab />
            </a>
          )}
        </span>
      </figcaption>
    </figure>
  );
}

/* ---------- Reviews, word for word from the live Trustpilot page (read 12 Dec 2026) ---------- */
export const REVIEWS = {
  yvonne: {
    name: "Yvonne",
    role: "Trustpilot, posted 12 Dec 2026",
    href: "https://uk.trustpilot.com/reviews/6b1d08eb14bbf6472f546c2d",
    quote:
      "Ade's session on building AI agents with ChatGPT and Claude has been a game changer for my business. He was so patient, and his prompts were brilliant. I now have my own pipeline, lead tracker and an email agent, so I'm saving time and feeling far less overwhelmed by my emails because I have structure and order to support me.",
  },
  dilawar: {
    name: "Dilawar",
    role: "Trustpilot, posted 2 Nov 2026",
    href: "https://uk.trustpilot.com/reviews/6ae7ed6c312b499810db78c8",
    quote:
      "We had an excellent 4-hr AI Build workshop with Ade to quickly bring us up to speed with using AI to save time on daily tasks. With Ade's prepared prompts and Claude skills, Ade helped us train AI with the business context, connecting to email, crm, trello boards, finance apps and more for brilliant results, in the required tone of voice. Ade is a fantastic, knowledgeable and patient instructor.",
  },
  petrus: {
    name: "Petrus Van Staden",
    role: "Trustpilot, posted 11 Jun 2026",
    href: "https://uk.trustpilot.com/reviews/6a2ad7bfa69f66571202f845",
    quote:
      "Ade provided our team with some solid hands-on AI training. He is a very good teacher and has completely transformed how the team works today. We've booked him twice now, and will do so again. Highly recommend.",
  },
  // Her live review opens "Brother Ade teaches..."; the honorific is dropped with
  // her consent (Ade's decision, confirmed 15 Dec 2026). Everything else is word for word.
  theresa: {
    name: "Theresa",
    role: "Trustpilot, posted 17 Aug 2026",
    href: "https://uk.trustpilot.com/reviews/6a83740fb3753f07903d9f64",
    quote: "Ade teaches like someone who genuinely wants you to build, not just watch. Practical, generous, and no hype.",
  },
};

export type TpReview = { name: string; role: string; href: string; quote: string; rating?: number };

export function TrustpilotReview({ r }: { r: TpReview }) {
  return (
    <QuoteCard
      quote={r.quote}
      name={r.name}
      role={r.role}
      rating={r.rating ?? 5}
      link={{ href: r.href, label: ` by ${r.name} on Trustpilot` }}
    />
  );
}

/* ---------- Numbered list ---------- */
export function NumberedList({
  items,
  strong = false,
  rows = false,
}: {
  items: { title: string; text?: string }[];
  strong?: boolean;
  rows?: boolean;
}) {
  const border = strong ? "border-line-strong" : "border-line";
  return (
    <ol className="m-0 list-none p-0">
      {items.map((it, i) => (
        <li
          key={it.title}
          className={`grid border-t ${border} last:border-b ${
            rows ? "grid-cols-1 gap-2 py-[22px] md:grid-cols-[80px_5fr_6fr] md:items-baseline md:gap-8" : "grid-cols-[56px_1fr] gap-2 py-4"
          }`}
        >
          <span className="pt-0.5 font-display text-sm font-semibold text-slate" aria-hidden="true">
            {String(i + 1).padStart(2, "0")}
          </span>
          {rows ? (
            <>
              <h3 className="m-0 font-display text-[22px] leading-[1.3] font-semibold tracking-[-0.01em]">{it.title}</h3>
              <p className="m-0 text-slate">{it.text}</p>
            </>
          ) : (
            <div>
              <b className="block font-display text-lg font-semibold">{it.title}</b>
              {it.text && <span className="text-[17px] text-slate">{it.text}</span>}
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}

/* ---------- Info card ---------- */
export function InfoCard({
  kicker,
  title,
  aside,
  children,
  as: Tag = "h3",
}: {
  kicker?: string;
  title: string;
  aside?: string;
  children: ReactNode;
  as?: "h3" | "h4";
}) {
  return (
    <div className="rounded border border-line-strong bg-white p-6">
      {kicker && <span className="font-display text-sm font-semibold text-slate">{kicker}</span>}
      <Tag className="mt-1.5 mb-2 flex flex-wrap justify-between gap-4 font-display text-[22px] leading-[1.3] font-semibold">
        <span>{title}</span>
        {aside && <span className="text-lg">{aside}</span>}
      </Tag>
      <div className="m-0 text-slate">{children}</div>
    </div>
  );
}

/* ---------- Questions ---------- */
export function Faq({ items }: { items: { q: string; a: string; open?: boolean }[] }) {
  return (
    <div>
      {items.map((it) => (
        <details key={it.q} open={it.open} className="group border-t border-line last:border-b">
          <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-6 py-3 font-display text-lg font-semibold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-navy [&::-webkit-details-marker]:hidden">
            <h3 className="m-0 text-lg font-semibold">{it.q}</h3>
            <span aria-hidden="true" className="text-2xl font-normal text-slate transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="m-0 pb-5 text-slate">{it.a}</p>
        </details>
      ))}
    </div>
  );
}

/* ---------- Gradient line under the navy band and on package containers ---------- */
export const GradientLine = ({ className }: { className: string }) => (
  <span aria-hidden="true" className={`absolute inset-x-0 bg-[linear-gradient(90deg,#00A6FB,#00C853)] ${className}`} />
);

/* ---------- Text link inside running text ---------- */
export const inlineLink =
  "font-semibold text-navy underline decoration-teal decoration-2 underline-offset-4 hover:decoration-navy focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-navy";
