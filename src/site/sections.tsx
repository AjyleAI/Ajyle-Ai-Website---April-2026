import { useEffect, useRef, useState } from "react";
import { BookButton, Eyebrow, H2, Lead, NewTab, Stars, TextLink, Tick, TRUSTPILOT_URL, section, wrap } from "./ui";
import { StarsImg } from "./kit";

/* ---------- PACE ring (echoes the logo's arcs) ---------- */
const NAMES = ["Prepare", "Act", "Check", "Embed"];
const LETTERS = ["P", "A", "C", "E"];

// startDeg -90 puts Prepare top right (existing pages); -180 puts it top left (homepage design, 14 Dec 2026).
export function PaceRing({ lit, label, startDeg = -90 }: { lit: number; label: string; startDeg?: number }) {
  const c = 200, r = 150, gap = 9;
  const rad = (d: number) => (d * Math.PI) / 180;
  return (
    <svg viewBox="-40 -40 480 480" className="h-full w-full overflow-visible" role="img" aria-label={label}>
      <defs>
        <linearGradient id="paceGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#00A6FB" />
          <stop offset="1" stopColor="#00C853" />
        </linearGradient>
      </defs>
      {NAMES.map((name, i) => {
        const a0 = rad(startDeg + i * 90 + gap), a1 = rad(startDeg + (i + 1) * 90 - gap), am = rad(startDeg + i * 90 + 45);
        const d = `M${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)} A${r} ${r} 0 0 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)}`;
        const ag = rad(startDeg + (i + 1) * 90);
        return (
          <g key={name}>
            <path d={d} fill="none" strokeWidth={14} strokeLinecap="round" stroke={i < lit ? "url(#paceGrad)" : "#DDE4EF"} style={{ transition: "stroke .5s" }} />
            <text x={c + (r + 46) * Math.cos(am)} y={c + (r + 46) * Math.sin(am)} textAnchor="middle" dominantBaseline="middle" className="fill-navy font-display text-[15px] font-semibold">
              {name}
            </text>
            <text x={c + (r - 44) * Math.cos(am)} y={c + (r - 44) * Math.sin(am)} textAnchor="middle" dominantBaseline="central" className="fill-navy font-display text-[30px] font-semibold">
              {LETTERS[i]}
            </text>
            {i < 3 && <circle cx={c + r * Math.cos(ag)} cy={c + r * Math.sin(ag)} r={9} fill="#fff" stroke="#1C2D5C" strokeWidth={2.5} />}
          </g>
        );
      })}
      <text x={c} y={c - 10} textAnchor="middle" className="fill-slate font-display text-[15px] font-semibold">ONE</text>
      <text x={c} y={c + 18} textAnchor="middle" className="fill-navy font-display text-[22px] font-semibold">process</text>
    </svg>
  );
}

export function HeroRing() {
  const [lit, setLit] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setLit(4);
    const timers = [0, 1, 2, 3].map((i) => window.setTimeout(() => setLit(i + 1), 600 + i * 450));
    return () => timers.forEach(clearTimeout);
  }, []);
  return (
    <div className="aspect-square w-full max-w-[320px] justify-self-start lg:max-w-[460px] lg:justify-self-end">
      <PaceRing lit={lit} label="PACE: Prepare, Act, Check, Embed, with a review point between each stage" />
    </div>
  );
}

/* ---------- Home: who it's for ---------- */
const situations = [
  ["Your team may already be saving time with AI tools.", "You'd like to know which ones, and what customer information has gone into them."],
  ["AI could help with decisions about people.", "Applicants, clients, staff. Before it touches those decisions, you want to be sure it's fair."],
  ["Someone may ask how a decision was made.", "A client or a regulator, one day. You want the answer written down already."],
];

export function WhoFor() {
  return (
    <section className={`bg-cloud ${section}`} aria-labelledby="who-h">
      <div className={wrap}>
        <Eyebrow>Who it's for</Eyebrow>
        <H2 id="who-h">You want the time back. You can't afford to get it wrong.</H2>
        <Lead>That's the bind when your work involves customer data or decisions about people.</Lead>
        <div className="mt-10 border-t border-line-strong">
          {situations.map(([h, p], i) => (
            <div key={h} className="grid gap-2 border-b border-line-strong py-[22px] md:grid-cols-[80px_5fr_6fr] md:items-baseline md:gap-8">
              <span className="font-display text-sm font-semibold text-slate">0{i + 1}</span>
              <h3 className="font-display text-[22px] font-semibold leading-[1.3] tracking-[-0.01em]">{h}</h3>
              <p className="text-slate">{p}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- PACE scroll story ---------- */
const stages = [
  { name: "Prepare", text: "Turn “we want AI” into one process. Measure what it costs you today, name an owner and agree the guardrails.", rp: "Guardrails agreed before anything is built." },
  { name: "Act", text: "Try the change on real work, with your people, in small steps. Nothing reaches a customer until it's earned it.", rp: "Every go or no-go decision is written down." },
  { name: "Check", text: "Compare the results with the numbers from the start. Then decide on the evidence: roll it out, adjust, or stop.", rp: "The decision is made against the numbers, so nobody has to make it personal." },
  { name: "Embed", text: "Roll it out team by team until it's how the work gets done. Then your team can run the next one without us.", rp: "" },
];

export function PaceStory() {
  const [cur, setCur] = useState(0);
  const ringRef = useRef<HTMLDivElement>(null);
  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const wide = window.innerWidth >= 1024;
      const rr = ringRef.current?.getBoundingClientRect();
      const target = wide && rr ? rr.top + rr.height / 2 : window.innerHeight / 2;
      let best = 0, bd = Infinity;
      stageRefs.current.forEach((s, i) => {
        if (!s) return;
        const b = s.getBoundingClientRect();
        const d = Math.abs(b.top + b.height / 2 - target);
        if (d < bd) { bd = d; best = i; }
      });
      setCur(best);
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", update); };
  }, []);

  return (
    <section className={section} id="pace" aria-labelledby="pace-h">
      <div className={wrap}>
        <div className="max-w-[760px]">
          <Eyebrow>How it works</Eyebrow>
          <H2 id="pace-h">PACE. One process at a time, done properly.</H2>
          <Lead>Four stages, each with its own checks. A person reviews every output, whether AI produced it or not.</Lead>
        </div>
        <div className="mt-10 grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:flex lg:h-[calc(100vh-120px)] lg:max-h-[560px] lg:flex-col lg:justify-center lg:self-start">
            <div ref={ringRef} className="hidden aspect-square w-full max-w-[420px] lg:block">
              <PaceRing lit={cur + 1} label={`PACE progress: stage ${cur + 1} of 4, ${NAMES[cur]}`} />
            </div>
            <p className="flex items-center gap-2.5 text-[17px] text-slate lg:mt-6">
              <span aria-hidden="true" className="inline-block h-[18px] w-[18px] rounded-full border-[2.5px] border-navy" />
              Review point. Nothing moves on until it's set up properly.
            </p>
          </div>
          <div>
            {stages.map((s, i) => (
              <div
                key={s.name}
                ref={(el) => { stageRefs.current[i] = el; }}
                className={`flex flex-col justify-center border-t border-line py-7 transition-opacity duration-400 lg:min-h-[min(46vh,420px)] ${
                  i === cur ? "lg:opacity-100" : "lg:opacity-40"
                }`}
              >
                <span className="font-display text-sm font-semibold text-slate">Stage {i + 1}</span>
                <h3 className="mt-2 mb-3.5 font-display text-[clamp(36px,4.6vw,60px)] font-semibold leading-none tracking-[-0.035em]">{s.name}</h3>
                <p className="max-w-[32ch] text-xl leading-[1.55]">{s.text}</p>
                {s.rp && (
                  <p className="mt-5 flex items-center gap-3 text-[17px] text-slate">
                    <Tick />
                    <span><b className="font-semibold text-navy">Review point.</b> {s.rp}</span>
                  </p>
                )}
              </div>
            ))}
            <TextLink to="/pace">See how each stage works</TextLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Principles ---------- */
const rules = [
  ["Guardrails before anything is built.", "What's allowed, who owns it and who decides. Agreed first."],
  ["Start small enough to be wrong.", "If it's wrong, the cost is small and contained."],
  ["The numbers decide.", "We agree up front what good looks like. Then the numbers do the talking."],
  ["People before tools, sceptics included.", "The people who doubt it get a say too, so the evidence means something."],
  ["You keep the capability, or it didn't work.", "Your team learns to run the next one themselves."],
];

export function Principles() {
  return (
    <section className={`border-t border-line ${section}`} aria-labelledby="rules-h">
      <div className={`${wrap} grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16`}>
        <div>
          <Eyebrow>How we work</Eyebrow>
          <H2 id="rules-h">Five rules we don't bend.</H2>
          <p className="mt-7 max-w-[24ch] font-display text-[22px] font-semibold leading-[1.35] tracking-[-0.01em]">
            We bring the experience. You know your business. We work it out together, inside your constraints.
          </p>
        </div>
        <ol className="list-none">
          {rules.map(([b, s], i) => (
            <li key={b} className="grid grid-cols-[56px_1fr] gap-2 border-t border-line py-4 last:border-b">
              <span className="pt-0.5 font-display text-sm font-semibold text-slate">0{i + 1}</span>
              <div>
                <b className="block font-display text-lg font-semibold">{b}</b>
                <span className="text-[17px] text-slate">{s}</span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Not yet ---------- */
export function NotYet() {
  return (
    <section className={`relative bg-navy text-white ${section}`} aria-labelledby="ny-h">
      <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-teal to-green" aria-hidden="true" />
      <div className={`${wrap} grid items-center gap-8 lg:grid-cols-2 lg:gap-16`}>
        <p className="font-display text-[clamp(72px,11vw,152px)] font-light leading-[.9] tracking-[-0.05em]" aria-hidden="true">
          Not yet.
        </p>
        <div>
          <h2 id="ny-h" className="font-display text-[clamp(26px,2.6vw,32px)] font-semibold leading-[1.2] tracking-[-0.02em]">
            We'll tell you if it's too soon for AI.
          </h2>
          <p className="mt-4 max-w-[42ch] text-xl leading-[1.55] text-[#DCE3F0]">
            Sometimes the basics need sorting first, like clean data or a clear owner. If so, we'll say so before you spend money on AI, and show you what to fix.
          </p>
          <p className="mt-3 max-w-[42ch] text-xl leading-[1.55] text-[#DCE3F0]">
            And if a process can be fixed without AI at all, we'll tell you that too.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ---------- Reviews (editorial pull quotes, /about) ---------- */
// Trustpilot only: word for word from uk.trustpilot.com/review/ajyle.ai, with the
// name as on the card, stars, posted date and a link to the review. No job titles
// or companies. Mark's picks, read from the live page 15 Dec 2026.
export type Review = { text: string; name: string; rating: number; posted: string; href: string };

export const REVIEWS: Review[] = [
  {
    text: "In just under 2 years, Ade has enabled me to go from AI novice to now actually teaching others how to utilise AI. I joined Ade's free session initially, then his Bootcamp and then the membership group. At each stage I've got great value and always come away with new knowledge and understanding.",
    name: "Kay",
    rating: 5,
    posted: "5 Aug 2026",
    href: "https://uk.trustpilot.com/reviews/6a7352350f9f05ebe3ff78c0",
  },
  {
    text: "Ade is our Ai guru. He generously shares his knowledge, challenging mindsets to help us overcome fears of embracing new technology then showing us step by step how to use it effectively. Our work processes are now completely transformed and Ai enabled thanks to Ade\u2019s coaching and we are ready to level up again thanks to his recent phenomenal workshop. Highly recommend him for both training and consulting services.",
    name: "Andrea Taylor-Cummings",
    rating: 5,
    posted: "5 Jun 2025",
    href: "https://uk.trustpilot.com/reviews/6841a1aa478aba3a2f7e2dc6",
  },
  {
    text: "From being very skeptical of AI to seeing it as a very useful tool to help with life. From having no business ideas to so many! Ade is so approachable and makes time to help with challenges. I have enjoyed learning new things to help me be more productive and advance with life goals. Would recommend 100%",
    name: "Lk",
    rating: 5,
    posted: "17 Aug 2026",
    href: "https://uk.trustpilot.com/reviews/6a835e9dee2a3f89a70705b1",
  },
];

export function Reviews({ reviews = REVIEWS }: { reviews?: Review[] }) {
  return (
    <div className="mt-14 border-t border-line pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>What clients say</Eyebrow>
          <h2 className="mt-3 font-display text-[clamp(26px,2.6vw,32px)] font-semibold leading-[1.2] tracking-[-0.02em]">What they said after.</h2>
        </div>
        <a href={TRUSTPILOT_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-slate no-underline hover:text-navy">
          <span aria-hidden="true" className="inline-grid h-4 w-4 place-items-center bg-[#00B67A] text-[11px] text-white">{"\u2605"}</span>
          Read every review on Trustpilot
          <NewTab />
        </a>
      </div>
      <div className="mt-10">
        {reviews.map((r) => (
          <figure key={r.name} className="grid gap-4 border-t border-line py-8 last:border-b md:grid-cols-[260px_1fr] md:gap-16">
            <figcaption>
              <StarsImg rating={r.rating} />
              <b className="mt-2 block font-display text-[17px] font-semibold">{r.name}</b>
              <span className="mt-0.5 block text-sm text-slate">Trustpilot, posted {r.posted}</span>
            </figcaption>
            <div>
              <blockquote className="max-w-[62ch] border-l-[3px] border-teal pl-6 text-[17px] italic leading-[1.65] md:pl-7">
                {r.text}
              </blockquote>
              <div className="pl-6 md:pl-7">
                <a
                  href={r.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block border-b-2 border-teal pt-[13px] pb-1 font-display text-[15px] font-semibold leading-[1.7] text-navy no-underline transition-colors hover:border-navy focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-navy"
                >
                  Read the full review<span className="sr-only"> by {r.name} on Trustpilot</span>
                  <NewTab />
                </a>
              </div>
            </div>
          </figure>
        ))}
      </div>
    </div>
  );
}

/* ---------- How to start ---------- */
// The free call is the one front door (Ade, 15 Dec 2026: Discovery Workshop removed).
export function Start() {
  return (
    <section className={`bg-cloud ${section}`} id="start" aria-labelledby="s-h">
      <div className={`${wrap} grid items-start gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16`}>
        <div>
          <Eyebrow>How to start</Eyebrow>
          <H2 id="s-h">Start with a conversation.</H2>
          <Lead>Tell us the problem in your own words. We'll be straight about whether PACE fits.</Lead>
          <div className="mt-8">
            <BookButton />
          </div>
        </div>
        <div className="rounded border border-line-strong bg-white p-6">
          <h3 className="mb-2 flex flex-wrap justify-between gap-4 font-display text-[22px] font-semibold leading-[1.3]">
            A free 30-minute call <span className="text-lg">Free</span>
          </h3>
          <p className="max-w-[46ch] text-slate">We listen, ask a few questions and give you an honest answer on whether we can help.</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- Larger organisations band ---------- */
export function FullBand() {
  return (
    <section className="border-b border-line bg-white py-10" aria-label="For larger organisations">
      <div className={`${wrap} flex flex-wrap items-center justify-between gap-6`}>
        <p className="max-w-[70ch]">
          <b className="font-display font-semibold">Larger organisation?</b> PACE Full uses the same stages, run through your existing risk or change committees.
        </p>
        <TextLink to="/pace#full">PACE for larger organisations</TextLink>
      </div>
    </section>
  );
}
