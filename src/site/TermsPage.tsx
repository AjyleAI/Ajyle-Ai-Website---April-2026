// /terms: guarantee terms, section 5a of final-copy-person-in-charge.md, word
// for word. Linda's [CHECK AGAINST CLIENT AGREEMENT v2.7] markers are internal
// and are not rendered; the three points stay open with her until she clears them.
import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { Eyebrow, Page, wrap, section } from "./ui";

const rows: [string, string][] = [
  ["What it covers", "Your PA, in all three packages (Your PA, Your Core Team and Your Full Team). It doesn't cover the other agents in your team."],
  ["Start", "Once you've paid and sent your business sheet and writing samples. If you choose a later start date, the 3 working days start from that date."],
  ["Working days", "Monday to Friday, not counting bank holidays in England and Wales."],
  ["The only pause", "While we're waiting for you to give us access to a tool we need."],
  ['What "working" means', "Your PA is running on your real tasks for you to check. That's the test: you check its work on those tasks, then we sign it off together."],
  [
    "If we miss it",
    "We add a free month of support, at your package's support level, after your 30 days of included support. Unless you've said no to paid monthly support, it starts after the free month, or when your last agent is signed off, whichever is later.",
  ],
  ["Full terms", "In your client agreement, which you'll see before you sign. This guarantee is on top of your other legal rights."],
];

export default function TermsPage() {
  const { hash } = useLocation();
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Arriving from "Terms apply": move keyboard focus to the guarantee heading.
  useEffect(() => {
    if (hash !== "#guarantee") return;
    const id = window.setTimeout(() => headingRef.current?.focus({ preventScroll: true }), 50);
    return () => window.clearTimeout(id);
  }, [hash]);

  return (
    <Page title="Terms | Ajyle AI" description="What our Your AI Team guarantee covers, when it starts and what happens if we miss it, in plain words. Given by ALC Limited, trading as Ajyle AI.">
      <section className={`bg-white ${section}`} aria-labelledby="terms-h1">
        <div className={wrap}>
          <Eyebrow>Ajyle AI</Eyebrow>
          <h1 id="terms-h1" className="mt-4 mb-6 font-display text-[clamp(40px,4.4vw,52px)] leading-[1.08] font-semibold tracking-[-0.03em]">
            Terms
          </h1>

          <div id="guarantee" className="mt-10 scroll-mt-[88px] border-t-2 border-navy pt-8">
            <h2
              id="guarantee-h"
              ref={headingRef}
              tabIndex={-1}
              className="max-w-[22ch] font-display text-[clamp(30px,3.6vw,46px)] leading-[1.12] font-semibold tracking-[-0.025em] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-navy"
            >
              Our 3-working-day guarantee
            </h2>
            <p className="mt-4 max-w-[62ch]">This guarantee is given by ALC Limited, trading as Ajyle AI.</p>
            <dl className="mt-8 max-w-[70ch]">
              {rows.map(([dt, dd]) => (
                <div key={dt} className="border-t border-line-strong py-4 last:border-b">
                  <dt className="font-display text-[17px] font-semibold">{dt}</dt>
                  <dd className="mt-1 text-[17px] leading-[1.65]">{dd}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </Page>
  );
}
