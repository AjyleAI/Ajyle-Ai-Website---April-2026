// Homepage: The Person in Charge (Ade's pick, 12 Dec 2026).
// Copy: final-copy-person-in-charge.md (Cee, approved). Never edit the words
// here without Cee; modules that are off are noted where they would sit.
import { BookButton, Eyebrow, H2, Page, TextLink, section, wrap } from "./ui";
import { PaceRing } from "./sections";
import { GuaranteeBlock, InfoCard, Mark, NumberedList, ProofLine, QuoteCard, REVIEWS, TrustpilotLink, TrustpilotReview } from "./kit";
import { bookHref } from "../constants";

const signals = [
  { title: "Proposals written late, from rough call notes" },
  { title: "Enquiries that went quiet because the follow-up never got sent" },
  { title: "A team using AI their own way, with no shared set-up" },
];

// Talks 1 and 4 are proposed standing talks from the Speaker Kit; their titles
// still need Ade's yes. "Who Conducts the Orchestra?" is held until after
// 12 Feb 2027 and is not rendered.
const talks = [
  {
    title: "Stop Being the Bottleneck: Hand Off the Busywork, Keep the Judgement",
    text: "You'll see a working AI team do admin jobs live, and leave knowing which jobs in your business you could hand over first.",
  },
  {
    title: "Build Your First AI Assistant, Hands On",
    text: "You build an assistant in the session that works from your own business details and writes in your tone of voice.",
  },
  {
    title: "Getting Started With AI, Safely and Practically",
    text: "For beginners: how to use AI well on your own work, with a few tools already set up before you leave.",
  },
  {
    title: "Guardrails That Speed You Up: Responsible AI for Teams That Can't Afford a Mistake",
    text: "Clear rules your team can follow: approved tools, the data that never goes in, and what a person checks first.",
  },
];

const startSteps = [
  "Pick a time, and tell me the job you'd hand over first.",
  "You and I spend 30 minutes on your week and that one job.",
  "You leave with a next step for that job, and the right way in for you, even if you don't go ahead.",
];

const h3 = "mt-1.5 mb-2 font-display text-[22px] leading-[1.3] font-semibold tracking-[-0.01em]";
const see = "mt-4 font-semibold";

export default function HomePage() {
  return (
    <Page
      title="Ade Shokoya: build an AI team and stay in charge | Ajyle AI"
      description="An AI team that drafts your weekly admin in your voice and waits for your yes, set up in your accounts and looked after once it's live."
    >
      {/* 1. Hero */}
      <section className={`bg-white ${section}`} aria-labelledby="hero-h1">
        <div className={wrap}>
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
            <div className="min-w-0">
              <div className="animate-rise"><Eyebrow>Ade Shokoya, Ajyle AI</Eyebrow></div>
              <h1
                id="hero-h1"
                className="mt-4 mb-6 max-w-[14ch] animate-rise font-display text-[clamp(40px,5.6vw,72px)] leading-[1.04] font-semibold tracking-[-0.035em] [animation-delay:.12s]"
              >
                Hand off the weekly work. Stay the person in <Mark>charge</Mark>.
              </h1>
              <p className="max-w-[46ch] animate-rise text-xl leading-[1.55] text-slate [animation-delay:.24s]">
                Proposals and follow-ups still land on you every week. I'll help you build an AI team that drafts them in your voice for your yes. Then my AI team and I look after it.
              </p>
              <div className="mt-8 flex animate-rise flex-wrap items-center gap-6 [animation-delay:.36s]">
                <BookButton src="hero" />
                <p className="max-w-[30ch] text-[15px] leading-[1.6] text-slate">You'll leave with the first job worth handing over and the right way in.</p>
              </div>
              <div className="mt-2">
                <TextLink to="/reclaimyourtime">Or try the 90-second calculator</TextLink>
              </div>
            </div>
            <div className="flex w-full max-w-[520px] items-center justify-center justify-self-center lg:justify-self-end">
              <img
                src="/illustrations/hero.svg"
                width={480}
                height={400}
                fetchPriority="high"
                className="h-auto w-full"
                alt="Illustration of a founder relaxing in an armchair as drafts from their AI team arrive on their phone, waiting for their yes"
              />
            </div>
          </div>
          <ProofLine />
        </div>
      </section>

      {/* 2. The problem */}
      <section className={`bg-cloud ${section}`} aria-labelledby="problem-h">
        <div className={`${wrap} grid items-center gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16`}>
          <div className="min-w-0">
            <Eyebrow>The problem</Eyebrow>
            <H2 id="problem-h">Every week, the same jobs land on you</H2>
            <p className="mt-4 max-w-[46ch] text-xl leading-[1.55] text-slate">
              You're the one who writes the proposal and chases the invoice. Maybe you've tried AI for some of it. What came back didn't sound like you, so you rewrote it, and the admin kept spilling into the evenings. That's a set-up problem.
            </p>
            <div className="mt-8 max-w-[620px]">
              <NumberedList items={signals} strong />
            </div>
          </div>
          <div className="flex justify-center">
            <img
              src="/illustrations/problem.svg"
              width={480}
              height={360}
              loading="lazy"
              className="h-auto w-full max-w-[460px]"
              alt="Illustration of a founder still at their laptop late in the evening, with a pile of unfinished admin beside them"
            />
          </div>
        </div>
      </section>

      {/* 3. Why I work this way */}
      <section className={`bg-white ${section}`} aria-labelledby="why-h">
        <div className={`${wrap} grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16`}>
          <div className="min-w-0 lg:order-2">
            <Eyebrow>My story</Eyebrow>
            <H2 id="why-h">Why I work this way</H2>
            <div className="mt-6 max-w-[62ch] space-y-4 text-[17px] leading-[1.7] text-grey-dark">
              <p>Have you ever meant to be there for the people you love, then got pulled back into work?</p>
              <p>I'm a single co-parent of three boys. They'd ask for time with me, and I'd be caught up in work. When I'd finally come down for a movie, they'd be asleep on the couch. At times like that, I felt like I'd let them down. I was so busy building a better future for them, I was missing the present.</p>
              <p>I was pushing hard in the business and doing everything myself. Even with AI, the back-and-forth still ate my time.</p>
              <p>So I built my own AI team. Now I dictate from my phone, and the team handles proposals, emails, invoicing, website builds, legal drafts, you name it. I check it all at a set time.</p>
              <p>I get over 60 hours a month back. I'm less stressed, I feel better in myself, and I'm there for my sons. Roller coasters, hours on the PlayStation, movies on the couch, creating memories together. They're teenagers now, so this time matters.</p>
              <p>If you're stretched thin and your evenings still disappear into boring, repetitive jobs that eat your time, energy and headspace, I get it. It doesn't have to stay that way.</p>
            </div>
          </div>
          <div className="min-w-0 lg:order-1">
            {/* AI-edited for lighting (design system Imagery). Kept unaltered so its content credentials stay intact. */}
            <img
              src="/images/ade-desk-microphone.png"
              width={1655}
              height={950}
              loading="lazy"
              decoding="async"
              className="block aspect-[4/3] h-auto w-full rounded object-cover object-[50%_40%]"
              alt="Ade Shokoya speaking to camera at his desk"
            />
            <div className="mt-8">
              <QuoteCard
                quote="I was so busy building a better future for them, I was missing the present."
                name="Ade Shokoya"
                stars={false}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. How it works (PACE) */}
      <section id="how" className={`scroll-mt-[88px] bg-cloud ${section}`} aria-labelledby="pace-h">
        <div className={wrap}>
          <Eyebrow>How it works</Eyebrow>
          <H2 id="pace-h">Four stages I call PACE: Prepare, Act, Check, Embed</H2>
          <div className="mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
            <div className="mx-auto aspect-square w-full max-w-[320px] lg:sticky lg:top-24 lg:max-w-[420px]">
              <PaceRing lit={4} startDeg={-180} label="PACE: Prepare, Act, Check, Embed, with a review point between each stage" />
            </div>
            <div className="grid min-w-0 gap-10">
              <div className="grid gap-10 md:grid-cols-2">
                <div className="border-t border-line pt-6">
                  <Eyebrow>Prepare</Eyebrow>
                  <h3 className={h3}>Pick the jobs first</h3>
                  <p className="max-w-[62ch] text-slate">You and I pick the jobs worth handing over. You show me how you work and share a few things you've written, and that's what your AI team learns from.</p>
                  <p className={see}>A short list of jobs, agreed with you before anything's built.</p>
                </div>
                <div className="border-t border-line pt-6">
                  <Eyebrow>Act</Eyebrow>
                  <h3 className={h3}>Your AI team gets built</h3>
                  <p className="max-w-[62ch] text-slate">We set up Claude for your business, in your own account and your name. Your PA learns how you write and starts on your real work.</p>
                  <p className={see}>A working PA, ready for you to check, within 3 working days. The 3 working days start once you've paid and sent your business sheet and writing samples.</p>
                  <TextLink to="#work">See Your AI Team</TextLink>
                </div>
              </div>

              <div className="border-t-2 border-navy pt-6">
                <Eyebrow>Check</Eyebrow>
                <h3 className={h3}>Checked before it reaches anyone</h3>
                {/* Clip sentence and recording frame are held until the recording exists
                    ("In this clip, I catch a line that doesn't sound like me and fix it first."). */}
                <p className="max-w-[62ch] text-slate">Every agent has built-in checks before anything reaches you. Drafts wait for your yes until you decide a job can run on its own.</p>
                <div className="mt-8 max-w-[620px]">
                  <p className="mb-2 font-display text-sm font-semibold text-slate">On Ade's training</p>
                  <TrustpilotReview r={REVIEWS.yvonne} />
                </div>
              </div>

              <div className="border-t border-line pt-6">
                <Eyebrow>Embed</Eyebrow>
                <h3 className={h3}>Looked after once it's live</h3>
                <p className="max-w-[62ch] text-slate">We keep your agents working when Claude updates or your tools change. The first 30 days are included, with a strategy call at day 30. Then paid monthly support follows automatically, and you can say no or stop any time.</p>
                <p className={see}>Your agents checked regularly, with a summary each month.</p>
                {/* Each stop keeps its circle beside its label; on phones the stops stack. */}
                <div className="mt-6 flex flex-col items-start gap-4 font-display text-[15px] font-semibold md:flex-row md:items-center">
                  <span className="flex items-center gap-4 md:whitespace-nowrap">
                    <span aria-hidden="true" className="box-border h-6 w-6 flex-none rounded-full border-[2.5px] border-navy bg-white" />
                    Day 30: strategy call
                  </span>
                  <span aria-hidden="true" className="hidden h-0.5 min-w-10 flex-[1_1_40px] bg-[linear-gradient(90deg,#00A6FB,#00C853)] md:block" />
                  <span className="flex min-w-0 items-center gap-4 md:max-w-[30ch]">
                    <span aria-hidden="true" className="box-border h-6 w-6 flex-none rounded-full border-[2.5px] border-navy bg-white" />
                    <span>Month 3: health checks carry on, with monthly support</span>
                  </span>
                </div>
                {/* Modules S3 (measured results) and S4 (before and after scores) are off until real data exists. */}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Ways to work with me */}
      <section id="work" className={`scroll-mt-[88px] bg-white ${section}`} aria-labelledby="ways-h">
        <div className={wrap}>
          <Eyebrow>Ways in</Eyebrow>
          <H2 id="ways-h">Ways to work with me</H2>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <InfoCard kicker="Learn it yourself" title="Solopreneur AI Academy">
              <span className="mt-2 block font-semibold text-navy">For you if you'd rather learn it and build it yourself.</span>
              <span className="mt-2 block">A live session every Monday where you bring what you're stuck on, with other solo founders doing the same. You set the pace.</span>
              <span className="mt-2 block"><TextLink to="/academy/">See the Academy</TextLink></span>
            </InfoCard>
            <InfoCard kicker="Build with me" title="Your AI Build: One to One">
              <span className="mt-2 block font-semibold text-navy">For you if you want to build it yourself, with me alongside each week.</span>
              <span className="mt-2 block">A one-hour, hands-on session each week, your personal AI roadmap, and help between sessions if you get stuck before an important meeting or event. You own what you build.</span>
              <span className="mt-2 block">Got a team? <TextLink to="/training">Training for your team</TextLink></span>
              {/* Module S6 (bootcamp or One Day AI Build date) is off until a real date exists. */}
              <span className="mt-2 block"><TextLink to={bookHref("doors-dwy")}>Book a free call</TextLink></span>
            </InfoCard>
          </div>

          <div className="relative mt-6 overflow-hidden rounded-2xl border border-line-strong bg-white px-6 pt-8 pb-6 md:px-8 md:pt-10 md:pb-8">
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-[linear-gradient(90deg,#00A6FB,#00C853)]" />
            <span className="font-display text-sm font-semibold text-slate">Done for you</span>
            <h3 className="mt-1.5 mb-2 font-display text-[28px] leading-[1.3] font-semibold tracking-[-0.01em]">Your AI Team</h3>
            <p className="font-semibold text-navy">For you if you'd rather hand the jobs over and keep the final say.</p>
            <p className="mt-2 max-w-[62ch] text-slate">Your AI team set up in your accounts and your name, drafting in your voice, with 30 days' support and a strategy call at day 30.</p>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              <InfoCard title="Your PA" as="h4">Your everyday admin, taken off your hands, in your voice.</InfoCard>
              <InfoCard title="Your Core Team" as="h4">Your PA plus two specialists, working from one business brain</InfoCard>
              <InfoCard title="Your Full Team" as="h4">A team of 8 agents across the main areas of your business.</InfoCard>
            </div>
            <div className="mt-4">
              <TextLink to="/your-ai-team" track="home-dfy-prices">See packages and prices</TextLink>
            </div>
            <GuaranteeBlock className="mt-6 max-w-[70ch] border-t border-line pt-6 text-[17px]" />
            <div className="mt-4">
              <TextLink to={bookHref("doors-dfy")}>Not sure which fits? Book a free 30-minute call</TextLink>
            </div>
            {/* Module S2 (Discovery Workshop line) removed: the free call is the one front door (Ade, 15 Dec 2026). */}
          </div>
        </div>
      </section>

      {/* 6. Talks and live demos */}
      <section id="talks" className={`scroll-mt-[88px] bg-cloud ${section}`} aria-labelledby="talks-h">
        <div className={`${wrap} grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16`}>
          <figure className="m-0 min-w-0">
            <picture>
              <source type="image/webp" srcSet="/images/shrewsbury-2026-05-hall-800.webp 800w, /images/shrewsbury-2026-05-hall-1200.webp 1200w" sizes="(min-width: 1024px) 480px, 100vw" />
              <img
                src="/images/shrewsbury-2026-05-hall-1200.jpg"
                srcSet="/images/shrewsbury-2026-05-hall-800.jpg 800w, /images/shrewsbury-2026-05-hall-1200.jpg 1200w"
                sizes="(min-width: 1024px) 480px, 100vw"
                width={1200}
                height={900}
                loading="lazy"
                decoding="async"
                className="block aspect-[4/3] h-auto w-full rounded object-cover"
                alt="Ade Shokoya presenting to a packed hall, seen from the back of the room, as an attendee raises a hand"
              />
            </picture>
          </figure>
          <div className="min-w-0">
            <Eyebrow>Talks</Eyebrow>
            <H2 id="talks-h">Talks and live demos</H2>
            <p className="mt-4 max-w-[62ch] text-slate">I can show my own AI team working live, with dummy data, including the moment it stops and waits for my yes.</p>
            <ol className="mt-6 list-none p-0">
              {talks.map((t, i) => (
                <li key={t.title} className="grid grid-cols-[56px_1fr] gap-2 border-t border-line py-4 last:border-b">
                  <span aria-hidden="true" className="pt-0.5 font-display text-sm font-semibold text-slate">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="m-0 font-display text-lg leading-[1.45] font-semibold">{t.title}</h3>
                    <p className="text-[17px] text-slate">{t.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <TextLink to="/lets-talk">Book me to speak</TextLink>
          </div>
        </div>
      </section>

      {/* 7. Reviews */}
      <section id="reviews" className={`scroll-mt-[88px] bg-white ${section}`} aria-labelledby="reviews-h">
        <div className={wrap}>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <div>
              <Eyebrow>Reviews</Eyebrow>
              <H2 id="reviews-h">In their words</H2>
            </div>
            <TrustpilotLink>Read every Trustpilot review</TrustpilotLink>
          </div>
          <div className="mt-8 grid items-stretch gap-6 md:grid-cols-2">
            <TrustpilotReview r={REVIEWS.dilawar} />
            <div>
              <TrustpilotReview r={REVIEWS.theresa} />
            </div>
          </div>
        </div>
      </section>

      {/* 8. Start here: the page's one navy band */}
      <section className="relative bg-navy py-14 text-white lg:py-[72px]" aria-labelledby="start-h">
        <div className={`${wrap} grid items-center gap-10 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <Eyebrow light>The first call</Eyebrow>
            <h2 id="start-h" className="mt-3 max-w-[22ch] font-display text-[clamp(30px,3.6vw,46px)] leading-[1.12] font-semibold tracking-[-0.025em]">
              Start with the job you'd hand over first
            </h2>
            <p className="mt-4 max-w-[46ch] text-xl leading-[1.55] text-on-navy-muted">
              Book a free 30-minute AI Consultation Call and tell me the job you'd most like off your plate. If it's too soon for AI, I'll tell you.
            </p>
            <div className="mt-8"><BookButton src="final" /></div>
          </div>
          <ol className="m-0 grid list-none gap-6 p-0">
            {startSteps.map((s, i) => (
              <li key={s} className="grid grid-cols-[40px_1fr] gap-4 border-t border-navy-mid pt-4 text-[17px] text-on-navy-muted">
                <span className="font-display text-[15px] font-semibold text-eyebrow-on-navy" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </div>
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-[linear-gradient(90deg,#00A6FB,#00C853)]" />
      </section>

      {/* 9. Free first steps (newsletter S5 and event S6 cards are off until they exist) */}
      <section className={`bg-cloud ${section}`} aria-labelledby="free-h">
        <div className={wrap}>
          <div aria-hidden="true"><Eyebrow>Free first steps</Eyebrow></div>
          <h2 id="free-h" className="sr-only">Free first steps</h2>
          <div className="mt-4 max-w-[720px]">
            <InfoCard title="What's manual work costing you?">
              <span className="block">A 90-second calculator that shows what manual work costs your business each year. No sign-up to see your result.</span>
              <span className="mt-2 block"><TextLink to="/reclaimyourtime">Try the calculator</TextLink></span>
            </InfoCard>
          </div>
        </div>
      </section>
    </Page>
  );
}
