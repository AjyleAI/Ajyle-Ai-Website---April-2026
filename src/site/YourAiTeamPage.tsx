// /your-ai-team: copy from your-ai-team-copy.md (Cee, 12 Dec 2026, with Ade's
// 14 Dec decisions). Every price renders from pricing.json via pricing.ts.
import type { ReactNode } from "react";
import { BookButton, Eyebrow, H2, Lead, Page, TextLink, Tick, section, wrap } from "./ui";
import { Faq, GuaranteeBlock, Mark, NumberedList, ProofLine, QuoteCard, REVIEWS, TrustpilotLink, TrustpilotReview, inlineLink } from "./kit";
import { P } from "./pricing";

const anchor = "scroll-mt-[88px]";

const chips = [
  { id: "your-pa", name: "Your PA", who: "If you run the business yourself", off: "Your everyday admin, taken off your hands, in your voice." },
  { id: "your-core-team", name: "Your Core Team", who: "For a small team ready to share the work out.", off: "Your admin plus two areas of work, like enquiries and quotes." },
  { id: "your-full-team", name: "Your Full Team", who: "For a team sharing work across the main areas", off: "Your PA plus 7 specialists across your main areas." },
];

const examples = [
  { title: "A morning inbox sort, flagging what needs you, with drafts waiting for your yes" },
  { title: "Proposals drafted from your call notes, written the way you write them" },
  { title: "Follow-ups drafted for enquiries that have gone quiet, in your words" },
];

type Row = { ben: string; prod: string; price?: string; ex?: string; academy?: boolean };

const included = (academy?: boolean) => (
  <span className="inline-flex items-center justify-end gap-2 text-right">
    <Tick size="sm" />
    {academy ? `Included (${P.academy})` : "Included"}
  </span>
);

function Stack({ label, rows }: { label: string; rows: Row[] }) {
  return (
    <ul className="m-0 list-none border-t border-line-strong p-0" aria-label={label}>
      {rows.map((r) => (
        <li key={r.ben} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 border-b border-line py-3.5">
          <div>
            <p className="font-display text-[17px] leading-[1.45] font-semibold">{r.ben}</p>
            {r.ex && <p className="mt-1 text-sm leading-[1.5] text-slate">{r.ex}</p>}
            <p className="mt-0.5 text-sm leading-[1.5] text-slate">{r.prod}</p>
          </div>
          <p className="max-w-[120px] text-right font-display text-[17px] leading-[1.45] font-semibold tabular-nums sm:max-w-none sm:whitespace-nowrap">
            {r.price ?? included(r.academy)}
          </p>
        </li>
      ))}
    </ul>
  );
}

function Panel({
  reveal,
  commit,
  src,
  pkg,
}: {
  reveal: [string, string][];
  commit: string;
  src: string;
  pkg: string;
}) {
  return (
    <div className="grid gap-5 rounded border border-line-strong bg-cloud p-6 text-lg leading-[1.5] text-navy lg:text-xl">
      <dl className="m-0">
        {reveal.map(([k, v]) => {
          const total = k === "Package price";
          const first = reveal[0][0] === k;
          return (
            <div
              key={k}
              className={`flex flex-wrap justify-between gap-x-4 gap-y-1 py-2.5 ${first ? "pt-0" : ""} ${
                total ? (first ? "" : "border-t-2 border-navy") : first ? "" : "border-t border-line-strong"
              }`}
            >
              <dt className="font-display font-semibold">{k}</dt>
              <dd className="m-0 ml-auto text-right font-display font-semibold tabular-nums">{v}</dd>
            </div>
          );
        })}
      </dl>
      <p>{commit}</p>
      <GuaranteeBlock />
      <BookButton src={src} extra={{ package: pkg }} block />
    </div>
  );
}

const commit = (level: string, price: string) =>
  `After your first 30 days, ${level} support starts automatically at ${price}. Say no before it starts, or cancel any time; support stops at the end of that month of support. You keep everything either way. You'll also need a paid Claude account.`;

function Package({
  id,
  name,
  line,
  who,
  children,
}: {
  id: string;
  name: string;
  line: string;
  who: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`${anchor} relative overflow-hidden rounded-2xl border border-line-strong bg-white px-6 pt-8 pb-6 md:px-8 md:pt-10 md:pb-8`} aria-labelledby={`${id}-h`}>
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-[linear-gradient(90deg,#00A6FB,#00C853)]" />
      <div className="max-w-[62ch]">
        <h3 id={`${id}-h`} className="mt-1.5 mb-2 font-display text-[28px] leading-[1.25] font-semibold tracking-[-0.015em]">{name}</h3>
        <p className="font-display text-lg leading-[1.45] font-semibold">{line}</p>
        <p className="mt-2 text-[17px] text-slate">{who}</p>
      </div>
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">{children}</div>
    </section>
  );
}

const levels = [
  { name: "Essential", aside: "Default after Your PA", price: P.pa.support, cells: ["Monthly", "Included", "Up to 2", "Not included", "Included", "Quarterly, written"] },
  { name: "Standard", aside: "Default after Your Core Team", price: P.core.support, cells: ["Fortnightly", "Included", "Up to 4", "One a quarter", "Included", "30-minute strategy call, quarterly"] },
  { name: "Premium", aside: "Default after Your Full Team", price: P.full.support, cells: ["Weekly, written", "Included", "Up to 8", "One a month", "Included", "45-minute strategy call, monthly"] },
];
const levelRows = [
  "Health check of your agents",
  "Fixes when something breaks",
  "Small changes a month",
  "New skill for an existing agent",
  "Monthly summary of what your agents did",
  "Review",
];

const addons = [
  { name: "Extra specialist agent", what: "Takes one more area off your PA, coordinated by your PA like the rest of your team.", price: P.addon.agent },
  { name: "Business brain, with learning (for Your PA package clients)", what: "Your prices, services and how you do things in one place. Your PA keeps only the lessons you approve.", note: "Already in Your Core Team and Your Full Team.", price: P.addon.brain },
  { name: "Second language", what: "An agent writes and replies in a second language as well as English, signed off by a native speaker you choose.", price: P.addon.language },
  { name: "Custom connection", what: "For an app you don't have yet, or haven't set up, that needs a custom setup.", note: "Connections to apps you already have are included in every package.", price: P.addon.connection },
  { name: "Phone answering", what: "Answers your calls in your business name, with your wording and prices, and tells callers it's an AI assistant.", price: P.addon.phone },
  // "Learning from your corrections" is held: not on the page at launch.
];

const threeThings = [
  { title: "Your business sheet", text: "The details of your business your PA works from, in one sheet." },
  { title: "A few writing samples", text: "Emails or proposals you've already written, so your PA learns how you write." },
  { title: "A paid Claude account", text: "Claude Pro or higher, paid to Anthropic directly, so everything runs in your own account." },
];

const faqs = [
  { q: "Can I start with Your PA and add more later?", a: "Yes. You can add specialist agents, the business brain or any other add-on when you're ready. Each one is priced in the add-ons list above, except GoHighLevel, which we price once we've scoped it.", open: true },
  { q: "What if I need 4 to 6 agents?", a: `Start with Your Core Team, which has 3 agents in all, and add specialist agents at ${P.addon.agentBare} each. Up to 6 agents in all, that costs less to build than Your Full Team. At 7 or 8, Your Full Team costs less to build.` },
  { q: "What's a skill?", a: "Each job done your way is a skill: something your agent knows how to do your way, like writing a quote or drafting an invoice chaser, written down once so it's done the same way every time." },
  { q: "Which Claude plan do I need?", a: "Claude Pro or higher, paid to Anthropic directly. That's the minimum your set-up needs, and everything runs in your own account." },
  { q: "Do I own what you build?", a: "Yes. Everything is set up in your own accounts and your name, with a handover guide. If you stop support, you keep everything and run it yourself." },
];

export default function YourAiTeamPage() {
  return (
    <Page
      title="Your AI Team: weekly admin off your plate | Ajyle AI"
      description="Hand off proposals, follow-ups and the inbox to an AI team that drafts in your voice. See every package, part by part, then book a free call."
    >
      {/* 1. Hero */}
      <section className={`bg-white ${section}`} aria-labelledby="yat-h1">
        <div className={wrap}>
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
            <div className="min-w-0">
              <Eyebrow>Your AI Team</Eyebrow>
              <h1 id="yat-h1" className="mt-4 mb-6 max-w-[16ch] font-display text-[clamp(40px,4.4vw,52px)] leading-[1.08] font-semibold tracking-[-0.03em]">
                Hand off the weekly admin. Keep the <Mark>final</Mark> say.
              </h1>
              <p className="max-w-[46ch] text-xl leading-[1.55] text-slate">
                Proposals, follow-ups and the inbox still land on you every week, and spill into your evenings. We build you an AI team that drafts the work in your voice and waits for your yes.
              </p>
              <GuaranteeBlock className="mt-8 max-w-[60ch] text-[17px]" />
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <BookButton src="pricing-hero" />
                <p className="max-w-[30ch] text-[15px] leading-[1.6] text-slate">You'll leave the call knowing the first job to hand over and which package fits.</p>
              </div>
            </div>
            <ul className="m-0 grid list-none gap-4 p-0" aria-label="The three packages">
              {chips.map((c) => (
                <li key={c.id} className="rounded border border-l-[3px] border-line-strong border-l-teal bg-white px-5 py-4">
                  <p className="font-display text-xl leading-[1.3] font-semibold">{c.name}</p>
                  <p className="mt-0.5 text-[15px] leading-[1.5] text-slate">{c.who}</p>
                  <p className="mt-2 text-[17px] leading-[1.55]">{c.off}</p>
                  <TextLink to={`#${c.id}`} ariaLabel={`See what's in it and the price: ${c.name}`}>
                    See what's in it and the price
                  </TextLink>
                </li>
              ))}
            </ul>
          </div>
          <ProofLine />
        </div>
      </section>

      {/* 2. What comes off your plate */}
      <section id="your-week" className={`${anchor} bg-cloud ${section}`} aria-labelledby="week-h">
        <div className={`${wrap} grid items-start gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16`}>
          <div className="min-w-0">
            <H2 id="week-h">What comes off your plate</H2>
            <div className="mt-8 max-w-[620px]">
              <NumberedList items={examples} strong />
            </div>
            <p className="mt-6 max-w-[62ch] text-[17px]">They're examples. You and I pick your jobs together, before anything's built.</p>
          </div>
          <div className="min-w-0">
            <p className="mb-2 font-display text-sm font-semibold text-slate">On Ade's training</p>
            <TrustpilotReview r={REVIEWS.yvonne} />
          </div>
        </div>
      </section>

      {/* 3. The three packages */}
      <section id="packages" className={`${anchor} bg-white ${section}`} aria-labelledby="pkgs-h">
        <div className={wrap}>
          <H2 id="pkgs-h">Pick your team</H2>
          <Lead>Here's everything you get, part by part: what each one takes off you and what it costs. Take a team package and you save on the parts.</Lead>

          <div className="mt-10 grid gap-10">
            <Package id="your-pa" name="Your PA" line="Your everyday admin, taken off your hands, in your voice." who="For you if you're running the business yourself and want your first AI team member.">
              <div className="min-w-0">
                <Stack
                  label="What's in Your PA"
                  rows={[
                    { ben: "A PA that writes like you", prod: "Claude set up for your business, plus your PA", price: P.parts.paBase },
                    { ben: "Three jobs off your plate, done your way", ex: "For example: a morning inbox sort, proposals from your call notes, follow-ups for enquiries that went quiet.", prod: "Jobs done your way (3 skills)" },
                    { ben: "Nothing written goes out without your yes", prod: "Built-in checks, your voice, your yes before any written work goes out" },
                    { ben: "Connected to the apps you already use, for your agreed jobs", prod: "All the connections your agreed jobs need" },
                    { ben: "Yours to keep", prod: "Everything in your name, with a handover guide" },
                    { ben: "Looked after for your first 30 days", prod: "30 days' support and a day-30 strategy call" },
                    { ben: "Bonus: keep learning after handover", prod: "A month in the Solopreneur AI Academy", academy: true },
                  ]}
                />
                <p className="mt-6 max-w-[62ch] text-[17px]">
                  Start with your PA. <a className={inlineLink} href="#add-ons">Add a specialist or the business brain whenever you're ready.</a>
                </p>
              </div>
              <Panel reveal={[["Package price", P.pa.build]]} commit={commit(P.pa.level, P.pa.support)} src="pricing-pa" pkg="your-pa" />
            </Package>

            <Package id="your-core-team" name="Your Core Team" line="Your PA plus two specialists, working from one business brain" who="For a small team ready to share the work out.">
              <div className="min-w-0">
                <Stack
                  label="What's in Your Core Team"
                  rows={[
                    { ben: "Everything in Your PA, now leading your team", prod: "Everything in Your PA", price: P.parts.paBase },
                    { ben: "Every agent working from your real prices and services", prod: "Your business brain, with learning", price: P.parts.brain },
                    { ben: "Enquiries and bookings, drafted for your yes (for example)", prod: "Specialist agent 1", price: P.parts.specialist },
                    { ben: "Quotes and follow-ups, drafted for your yes (for example)", prod: "Specialist agent 2", price: P.parts.specialist },
                    { ben: "At least 10 jobs off your plate", prod: "Jobs done your way (at least 10 skills)" },
                    { ben: "Checks, connections and support for the whole team", prod: "Built-in checks, connections, handover, support, strategy call" },
                    { ben: "Bonus: keep learning after handover", prod: "A month in the Solopreneur AI Academy", academy: true },
                  ]}
                />
              </div>
              <Panel
                reveal={[["Parts bought separately", P.core.usual], ["Package price", P.core.build], ["You save", P.core.save]]}
                commit={commit(P.core.level, P.core.support)}
                src="pricing-core"
                pkg="your-core-team"
              />
            </Package>

            <Package id="your-full-team" name="Your Full Team" line="A team of 8 agents across the main areas of your business." who="For a team ready to share work across the main areas of the business.">
              <div className="min-w-0">
                <Stack
                  label="What's in Your Full Team"
                  rows={[
                    { ben: "Everything in Your PA, now leading your team", prod: "Everything in Your PA", price: P.parts.paBase },
                    { ben: "Every agent working from your real prices and services", prod: "Your business brain, with learning", price: P.parts.brain },
                    { ben: "7 specialists, each looking after one of your main areas", prod: `7 specialist agents (${P.parts.specialist} each)`, price: P.parts.fullSpecialists },
                    { ben: "Every job you agree, done your way", prod: "Jobs done your way (every agreed job)" },
                    { ben: "Checks, connections and support for the whole team", prod: "Built-in checks, connections, handover, support, strategy call" },
                    { ben: "Bonus: keep learning after handover", prod: "A month in the Solopreneur AI Academy", academy: true },
                  ]}
                />
              </div>
              <Panel
                reveal={[["Parts bought separately", P.full.usual], ["Package price", P.full.build], ["You save", `${P.full.save} for a full team of 8`]]}
                commit={commit(P.full.level, P.full.support)}
                src="pricing-full"
                pkg="your-full-team"
              />
            </Package>
          </div>

          <p className="mt-6 max-w-[70ch] text-[17px]">
            Need 4 to 6 agents in all? Your Core Team plus extra specialist agents, at {P.addon.agentBare} each, costs less to build. <a className={inlineLink} href="#add-ons">See add-ons</a>
          </p>
        </div>
      </section>

      {/* 4. Your risks, covered */}
      <section id="risks" className={`${anchor} bg-cloud ${section}`} aria-labelledby="risks-h">
        <div className={wrap}>
          <H2 id="risks-h">Your risks, covered</H2>
          <ul className="mt-8 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [<strong key="a" className="font-display font-semibold">Nothing written goes out without your yes,</strong>, " until you choose which jobs can run on their own."],
              [<strong key="b" className="font-display font-semibold">Built in your own accounts and your name.</strong>, ""],
              [<strong key="c" className="font-display font-semibold">You keep everything</strong>, " if you stop."],
              [<strong key="d" className="font-display font-semibold">No lock-in:</strong>, " say no to monthly support before it starts, or cancel any time; support stops at the end of that month of support."],
            ].map((r, i) => (
              <li key={i} className="grid grid-cols-[22px_minmax(0,1fr)] items-start gap-3 border-t border-line-strong pt-4 text-[17px]">
                <span className="mt-1"><Tick /></span>
                <p>
                  {r[0]}
                  {r[1]}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <p className="font-display text-sm font-semibold text-slate">On Ade's training</p>
            <div className="mt-2 grid items-stretch gap-6 md:grid-cols-2">
              <TrustpilotReview r={REVIEWS.petrus} />
              <TrustpilotReview r={REVIEWS.dilawar} />
            </div>
            <div className="mt-2"><TrustpilotLink>Read every Trustpilot review</TrustpilotLink></div>
          </div>
        </div>
      </section>

      {/* 5. After 30 days */}
      <section id="support" className={`${anchor} bg-white ${section}`} aria-labelledby="support-h">
        <div className={wrap}>
          <H2 id="support-h">After 30 days: we keep it working</H2>
          <Lead>Monthly support keeps your agents working when Claude updates, a tool changes or your business changes.</Lead>
          {/* Desktop: one table. Phone: one card per level. */}
          <div className="mt-8 hidden overflow-x-auto focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-navy md:block" tabIndex={0}>
            <table className="w-full min-w-[560px] border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-navy font-display">
                  <th scope="col" className="w-[24%] py-3 pr-6 text-sm font-semibold text-slate"><span className="sr-only">What's included</span></th>
                  {levels.map((l) => (
                    <th key={l.name} scope="col" className="py-3 pr-6 text-lg font-semibold">
                      {l.name} <span className="block text-sm font-medium text-slate">{l.aside}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-line-strong">
                  <th scope="row" className="py-4 pr-6 font-display text-sm font-semibold text-slate">Price</th>
                  {levels.map((l) => (
                    <td key={l.name} className="py-4 pr-6 font-display text-[17px] font-semibold tabular-nums">{l.price}</td>
                  ))}
                </tr>
                {levelRows.map((row, i) => (
                  <tr key={row} className="border-b border-line-strong">
                    <th scope="row" className="py-4 pr-6 font-display text-sm font-semibold text-slate">{row}</th>
                    {levels.map((l) => (
                      <td key={l.name} className="py-4 pr-6 text-[17px]">{l.cells[i]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-8 grid gap-4 md:hidden">
            {levels.map((l) => (
              <div key={l.name} className="rounded border border-line-strong bg-white p-6">
                <span className="font-display text-sm font-semibold text-slate">{l.aside}</span>
                <h3 className="mt-1.5 mb-2 flex flex-wrap justify-between gap-4 font-display text-[22px] leading-[1.3] font-semibold">
                  <span>{l.name}</span>
                  <span className="text-lg tabular-nums">{l.price}</span>
                </h3>
                {levelRows.map((row, i) => (
                  <span key={row} className="mt-1 block text-slate">
                    <b className="font-display font-semibold text-navy">{row}:</b> {l.cells[i]}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <p className="mt-4 text-[15px] text-slate">A small change is a change to how an agent does a job you already have, not a new job.</p>
          {/* Reminder line is off until Leon's reminder step is built. */}
        </div>
      </section>

      {/* 6. Add-ons */}
      <section id="add-ons" className={`${anchor} bg-cloud ${section}`} aria-labelledby="addons-h">
        <div className={wrap}>
          <H2 id="addons-h">Add more when you're ready</H2>
          <Lead>Every add-on is set up in your voice, with built-in checks.</Lead>
          <div aria-hidden="true" className="mt-8 hidden border-b-2 border-navy py-2.5 font-display text-sm font-semibold text-slate md:grid md:grid-cols-[3fr_6fr_3fr] md:gap-6">
            <span>Add-on</span>
            <span>What it gives you</span>
            <span className="text-right">Price</span>
          </div>
          <ul className="m-0 mt-8 list-none p-0 md:mt-0">
            {addons.map((a) => (
              <li
                key={a.name}
                className="mt-3 grid gap-1.5 rounded border border-line-strong bg-white p-4 md:mt-0 md:grid-cols-[3fr_6fr_3fr] md:gap-6 md:rounded-none md:border-0 md:border-b md:bg-transparent md:px-0"
              >
                <h3 className="m-0 font-display text-lg leading-[1.4] font-semibold">{a.name}</h3>
                <p className="text-[17px] text-slate">
                  {a.what}
                  {a.note && <span className="mt-1 block text-sm">{a.note}</span>}
                </p>
                <p className="font-display text-[17px] font-semibold tabular-nums md:text-right">{a.price}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-[70ch] text-[17px]">GoHighLevel, set up for you: your pipelines and calendars set up around how you sell. Priced once we've scoped it.</p>
          <div className="mt-6"><BookButton src="pricing-addons" /></div>
        </div>
      </section>

      {/* 7. Three things from you */}
      <section id="your-part" className={`${anchor} bg-white ${section}`} aria-labelledby="part-h">
        <div className={wrap}>
          <H2 id="part-h">Three things from you</H2>
          <div className="mt-6">
            <NumberedList items={threeThings} rows />
          </div>
        </div>
      </section>

      {/* 8. Short questions */}
      <section id="questions" className={`${anchor} bg-cloud ${section}`} aria-labelledby="faq-h">
        <div className={wrap}>
          <H2 id="faq-h">Short questions</H2>
          <div className="mt-8 max-w-[860px]">
            <Faq items={faqs} />
          </div>
        </div>
      </section>

      {/* 9. Final call: the page's one navy band */}
      <section className="relative bg-navy py-14 text-white lg:py-[72px]" aria-labelledby="final-h">
        <div className={`${wrap} grid items-center gap-10 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <h2 id="final-h" className="max-w-[22ch] font-display text-[clamp(30px,3.6vw,46px)] leading-[1.12] font-semibold tracking-[-0.025em]">
              Not sure which fits? Book a free 30-minute call
            </h2>
            <p className="mt-4 max-w-[46ch] text-xl leading-[1.55] text-on-navy-muted">
              Bring the job you'd hand over first. You'll leave knowing which package fits and where to start, even if you don't go ahead.
            </p>
            <div className="mt-8"><BookButton src="pricing-final" /></div>
            <div className="mt-4">
              <TextLink to="/#work" onDark>Rather build it yourself, with me alongside? See ways to work with me</TextLink>
            </div>
          </div>
          <div className="max-w-[520px]">
            <QuoteCard quote={REVIEWS.theresa.quote} name={REVIEWS.theresa.name} stars={false} />
          </div>
        </div>
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-[linear-gradient(90deg,#00A6FB,#00C853)]" />
      </section>
    </Page>
  );
}
