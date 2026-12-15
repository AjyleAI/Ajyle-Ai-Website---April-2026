import React, { useEffect, useRef, useState } from "react";
import { motion, MotionConfig } from "motion/react";

// Hidden Cost Audit.
// Same questions and calculations as /reclaimyourtime. No data is collected,
// stored or sent. The result is shown on screen only.

// ─── DATA (DO NOT MODIFY) ────────────────────────────────────────────────────

const TASKS = [
  { id: "research",    label: "Research and analysis",   description: "Searching online, reading reports, finding what you need" },
  { id: "content",     label: "Content creation",         description: "Writing posts, newsletters, articles, marketing copy" },
  { id: "proposals",   label: "Proposals and documents",  description: "Writing proposals, reports, anything client-facing" },
  { id: "emails",      label: "Email follow-ups",         description: "Chasing replies, writing follow-ups, keeping on top of threads" },
  { id: "admin",       label: "Admin and CRM",            description: "Updating records, scheduling emails, keeping the CRM tidy" },
  { id: "postmeeting", label: "Post-meeting work",        description: "Writing up notes, summarising calls, building action lists" },
];

const HOUR_OPTIONS = [
  { label: "0 hrs",    value: 0 },
  { label: "1 to 2 hrs",  value: 1.5 },
  { label: "3 to 5 hrs",  value: 4 },
  { label: "6 to 10 hrs", value: 8 },
  { label: "10+ hrs",  value: 12 },
];

const RATE_CHIPS = [50, 75, 100, 150, 200];
// Free call booking. /book redirects to Zoom Scheduler and keeps the query string.
const BOOK_URL = "/book?source=hidden-cost";

// ─── TOKENS ──────────────────────────────────────────────────────────────────
// Ajyle design system tokens (tokens.json, 12 Dec 2026), as on the rest of the
// site (restyle 15 Dec 2026). Navy and slate text, teal and green accents only,
// green buttons with navy text, no shadows. All pass WCAG AA on white and cloud.

const NAVY  = "#1C2D5C";
const SLATE = "#4A5878";
const T1   = NAVY;       // headlines, strong labels
const T2   = "#3D4D6A";  // body copy (grey-dark)
const T3   = SLATE;      // secondary / descriptions
const T4   = SLATE;      // muted (meta, small print)
const T5   = SLATE;      // footer, "per week"

const TEAL      = NAVY;       // selected states and figures (teal text fails AA on white)
const TEAL_LINE = "#00A6FB";  // teal, for lines and rules only
const CLOUD     = "#F4F8FC";
const NAVY_LIGHT = "#EEF2FA";
const LINE      = "#DDE4EF";
const LINE_STRONG = "#CFD8E6";
const GREEN     = "#00C853";
const RED       = NAVY;       // the annual cost figure is navy, like every figure on the site
const RED_TEXT  = SLATE;      // labels that were red are slate now
const GRAD      = "linear-gradient(90deg, #00A6FB, #00C853)";  // accent lines only

const CARD_BDR  = LINE_STRONG;
const CARD_SHAD = "none";

const DISPLAY = "'Montserrat', system-ui, 'Trebuchet MS', sans-serif";
const BODY    = "'Open Sans', 'Segoe UI', Arial, sans-serif";

// ─── CSS ─────────────────────────────────────────────────────────────────────

const PAGE_CSS = `
  .ryt-root *, .ryt-root *::before, .ryt-root *::after { box-sizing: border-box; }
  .ryt-root { -webkit-font-smoothing: antialiased; font-size: 16px; }
  .ryt-root h1, .ryt-root h2, .ryt-root p { margin: 0; }

  .ryt-sr {
    position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
    overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0;
  }

  input[type=number]::-webkit-outer-spin-button,
  input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
  input[type=number] { -moz-appearance: textfield; }

  .ryt-root :focus-visible {
    outline: 3px solid #1C2D5C !important;
    outline-offset: 3px !important;
  }
  .ryt-root h1:focus { outline: none !important; }
  .ryt-rate-input-wrap:focus-within {
    border-color: #1C2D5C !important;
    outline: 2px solid #1C2D5C;
    outline-offset: 2px;
  }
  .ryt-rate-input-wrap input:focus-visible { outline: none !important; }

  .ryt-btn { transition: background-color 0.15s ease !important; }
  .ryt-btn:hover:not(:disabled) { background: #00B14A !important; }

  .ryt-ghost { transition: color 0.12s ease, border-color 0.12s ease; }
  .ryt-ghost:hover { color: #1C2D5C !important; border-color: #4A5878 !important; }

  .ryt-hour-opt { transition: background 0.10s ease, border-color 0.10s ease; }
  .ryt-hour-opt:hover:not(.ryt-sel) { background: #F4F8FC !important; border-color: #4A5878 !important; }
  .ryt-rate-chip { transition: background 0.10s ease, border-color 0.10s ease, color 0.10s ease; }
  .ryt-rate-chip:hover:not(.ryt-sel) { background: #F4F8FC !important; border-color: #4A5878 !important; }
  .ryt-root input::placeholder { color: #4A5878; }

  @keyframes ryt-fade-up {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .ryt-hook-1 { animation: ryt-fade-up 0.45s 0.06s both ease-out; }
  .ryt-hook-2 { animation: ryt-fade-up 0.45s 0.18s both ease-out; }
  .ryt-hook-3 { animation: ryt-fade-up 0.45s 0.30s both ease-out; }
  .ryt-hook-4 { animation: ryt-fade-up 0.45s 0.42s both ease-out; }

  @media (prefers-reduced-motion: reduce) {
    .ryt-root *, .ryt-root *::before, .ryt-root *::after {
      animation: none !important;
      transition: none !important;
    }
  }
`;

// ─── HEAD (client side, mirrors the static tags written at build time) ───────

const PAGE_TITLE = "Hidden Cost Audit | What Is Manual Work Costing You?";

// ─── SUB-COMPONENTS ──────────────────────────────────────────────────────────

function Btn({
  onClick, children, disabled = false, wide = false, style: s = {},
}: {
  onClick?: () => void;
  children: React.ReactNode;
  disabled?: boolean;
  wide?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <button type="button" className="ryt-btn" onClick={onClick} disabled={disabled} style={{
      background: GREEN, color: NAVY, border: "none",
      padding: wide ? "0 40px" : "0 28px",
      minHeight: 52,
      borderRadius: 4, fontSize: 17, fontWeight: 600,
      fontFamily: DISPLAY,
      cursor: disabled ? "default" : "pointer",
      width: wide ? "auto" : "100%",
      maxWidth: wide ? "none" : 360,
      lineHeight: 1.2,
      display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
      opacity: disabled ? 0.45 : 1, ...s,
    }}>{children}</button>
  );
}

function BackBtn({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Back to the previous question"
      className="ryt-ghost"
      style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "none", border: `1px solid ${LINE_STRONG}`, borderRadius: 4, color: SLATE, fontSize: 15, fontFamily: DISPLAY, fontWeight: 600, cursor: "pointer", padding: "8px 14px", minHeight: 44, marginBottom: 24 }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M19 12H5M12 5l-7 7 7 7"/>
      </svg>
      Back
    </button>
  );
}

function StepLabel({ num, total }: { num: number; total: number }) {
  const pct = Math.round(((num - 1) / (total - 1)) * 100);
  return (
    <div style={{ fontSize: 14, fontFamily: DISPLAY, fontWeight: 600, color: T4, marginBottom: 20, display: "flex", alignItems: "center", gap: 12 }}>
      <span aria-label={`Question ${num} of ${total}`}>{num} / {total}</span>
      <div aria-hidden="true" style={{ flex: 1, height: 2, background: LINE, borderRadius: 1 }}>
        <div style={{ height: "100%", width: `${pct}%`, background: GRAD, borderRadius: 2, transition: "width 0.3s ease" }} />
      </div>
    </div>
  );
}

function ResultCard({
  label, value, suffix, tier, neutral = false,
}: {
  label: string; value: string; suffix?: string; tier: 1 | 2 | 3; neutral?: boolean;
}) {
  const cfg = {
    1: { bg: "#fff", bdr: CARD_BDR, lbl: T4, val: TEAL, sz: "clamp(22px,6.2vw,32px)", pad: "20px 14px", glow: CARD_SHAD },
    2: { bg: "#fff", bdr: CARD_BDR, lbl: T4, val: TEAL, sz: "clamp(22px,6.2vw,34px)", pad: "20px 14px", glow: CARD_SHAD },
    3: { bg: CLOUD,  bdr: CARD_BDR, lbl: T3, val: RED,  sz: "clamp(44px,12vw,64px)",  pad: "28px 20px", glow: CARD_SHAD },
  } as const;
  // A £0 result is not an alarm, so the big card drops the red for the neutral card style.
  const c = neutral && tier === 3 ? { ...cfg[1], val: T1, pad: cfg[3].pad } : cfg[tier];
  // Long figures (very high rates) step down so the number never breaks mid-digit.
  const bigSize = value.length <= 8 ? "clamp(44px,12vw,64px)" : value.length <= 10 ? "clamp(32px,9vw,52px)" : "clamp(24px,6.5vw,40px)";
  const size = tier === 3 ? bigSize : c.sz;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, delay: tier * 0.13, ease: [0.25, 0, 0, 1] }}
      style={{ position: "relative", overflow: "hidden", background: c.bg, border: `1px solid ${c.bdr}`, borderRadius: 4, padding: c.pad, boxShadow: c.glow, height: "100%" }}
    >
      {tier === 3 && <span aria-hidden="true" style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: GRAD }} />}
      <div style={{ fontSize: 14, fontFamily: DISPLAY, fontWeight: 600, color: c.lbl, marginBottom: tier === 3 ? 14 : 10, lineHeight: 1.4 }}>
        {label}
      </div>
      <div style={{ fontSize: size, fontWeight: 600, fontFamily: DISPLAY, color: c.val, letterSpacing: tier === 3 ? "-0.03em" : "-0.01em", lineHeight: 1.1, overflowWrap: "anywhere", fontVariantNumeric: "tabular-nums" }}>
        {value}
        {suffix && <span style={{ fontSize: 15, color: T4, marginLeft: 8, fontWeight: 400, letterSpacing: 0 }}>{suffix}</span>}
      </div>
    </motion.div>
  );
}

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────

export default function ReclaimYourTimeWebinar() {

  // ── State ──────────────────────────────────────────────────────────────────
  const [screen, setScreen]                 = useState(0);
  const [hourlyRate, setHourlyRate]         = useState(75);
  const [rateInput, setRateInput]           = useState("75");
  const [showCustomRate, setShowCustomRate] = useState(false);
  const [taskHours, setTaskHours]           = useState<Record<string, number>>({});
  const [fade, setFade]                     = useState(true);

  const contentRef = useRef<HTMLDivElement>(null);

  // ── Calculations (unchanged) ───────────────────────────────────────────────
  // Single source of truth: weekly hours x 52 weeks x hourly rate
  const totalWeekly:  number = (Object.values(taskHours) as number[]).reduce((s, v) => s + v, 0);
  const annualCost:   number = totalWeekly * 52 * hourlyRate;
  const totalMonthly: number = annualCost / 12 / hourlyRate;  // hours/month for display
  const isZero: boolean = annualCost === 0;  // £0 result: neutral styling and its own wording

  const reducedMotion = () => {
    try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
    catch { return false; }
  };

  const transition = (next: number) => {
    if (reducedMotion()) { setScreen(next); return; }
    setFade(false);
    setTimeout(() => { setScreen(next); setFade(true); }, 200);
  };

  const progress    = screen === 0 ? 0 : Math.round((screen / 8) * 100);
  const taskIdx     = screen - 2;
  const currentTask = TASKS[taskIdx];
  const canProceed  = currentTask ? taskHours[currentTask.id] !== undefined : true;

  // Page title (static tags are also written at build time). Fonts are self-hosted via /fonts/fonts.css.
  useEffect(() => {
    document.title = PAGE_TITLE;
  }, []);

  // Move focus to the new screen heading so screen reader and keyboard users
  // land at the top of each step.
  useEffect(() => {
    if (screen === 0) return;
    window.scrollTo(0, 0);
    const h = contentRef.current?.querySelector("h1");
    if (h instanceof HTMLElement) h.focus({ preventScroll: true });
  }, [screen]);

  const h1Base: React.CSSProperties = { fontFamily: DISPLAY, color: T1, fontWeight: 600 };

  // ── RENDER ─────────────────────────────────────────────────────────────────
  return (
    <MotionConfig reducedMotion="user">
    <div className="ryt-root" style={{ minHeight: "100vh", background: "#fff", color: T1, display: "flex", flexDirection: "column", alignItems: "center", padding: "0 20px 32px", position: "relative", fontFamily: BODY }}>
      <style dangerouslySetInnerHTML={{ __html: PAGE_CSS }} />

      {/* Standalone campaign page (no site nav, on purpose): the site logo, linked home, in the same treatment as the site header. */}
      <header style={{ width: "100%", maxWidth: 1240, height: 72, display: "flex", alignItems: "center", justifyContent: "center", borderBottom: `1px solid ${LINE}`, marginBottom: 48 }}>
        <a href="/" aria-label="Ajyle AI home" style={{ display: "flex", alignItems: "center", height: "100%", minHeight: 44 }}>
          <img src="/logo.svg" alt="Ajyle AI Logo" width={184} height={40} style={{ height: 40, width: "auto", objectFit: "contain" }} />
        </a>
      </header>
      <main style={{ width: "100%", display: "flex", justifyContent: "center" }}>

      {/* Progress bar */}
      {screen > 0 && screen < 8 && (
        <div
          role="progressbar"
          aria-label="Audit progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          style={{ position: "fixed", top: 0, left: 0, right: 0, height: 3, background: LINE, zIndex: 200 }}
        >
          <div style={{ height: "100%", width: `${progress}%`, background: GRAD, transition: "width 0.4s ease" }} />
        </div>
      )}

      {/* Content */}
      <div ref={contentRef} style={{ maxWidth: screen === 0 ? 600 : 480, width: "100%", position: "relative", zIndex: 1, opacity: fade ? 1 : 0, transform: fade ? "translateY(0)" : "translateY(10px)", transition: "opacity 0.2s ease, transform 0.2s ease" }}>

        {screen > 0 && screen < 8 && <BackBtn onClick={() => transition(screen - 1)} />}

        {/* ── HOOK ──────────────────────────────────────────────────────── */}
        {screen === 0 && (
          <div style={{ textAlign: "center" }}>
            <p className="ryt-hook-1" style={{ fontSize: 14, fontFamily: DISPLAY, fontWeight: 600, letterSpacing: "0.02em", color: SLATE, marginBottom: 20 }}>Ajyle AI · Hidden Cost Audit</p>

            <h1 tabIndex={-1} className="ryt-hook-2" style={{ ...h1Base, fontSize: "clamp(32px, 7vw, 46px)", lineHeight: 1.1, letterSpacing: "-0.03em", margin: "0 0 20px", textWrap: "balance" as React.CSSProperties["textWrap"] }}>
              How much is manual work costing your business?
            </h1>

            <p className="ryt-hook-3" style={{ fontSize: 20, lineHeight: 1.55, color: T3, margin: "0 auto 40px", maxWidth: 420, textWrap: "balance" as React.CSSProperties["textWrap"] }}>
              Seven quick questions, then your number.
            </p>

            <div className="ryt-hook-4" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
              <Btn onClick={() => transition(1)} wide>Calculate my number</Btn>
              <p style={{ fontSize: 15, color: T4, lineHeight: 1.5 }}>Your answers stay on this page. Nothing is saved.</p>
            </div>
          </div>
        )}

        {/* ── RATE ──────────────────────────────────────────────────────── */}
        {screen === 1 && (
          <div>
            <StepLabel num={1} total={7} />
            <h1 tabIndex={-1} style={{ ...h1Base, fontSize: 28, margin: "0 0 10px", letterSpacing: "-0.02em", lineHeight: 1.2 }}>
              What's your time worth?
            </h1>
            <p style={{ fontSize: 17, color: T3, margin: "0 0 24px", lineHeight: 1.55 }}>
              Pick your hourly rate below, or type your own.
            </p>

            <div role="group" aria-label="Hourly rate" style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
              {RATE_CHIPS.map((v) => {
                const sel = hourlyRate === v && !showCustomRate;
                return (
                  <button type="button" key={v} aria-pressed={sel} className={`ryt-rate-chip${sel ? " ryt-sel" : ""}`}
                    onClick={() => { setHourlyRate(v); setRateInput(String(v)); setShowCustomRate(false); }}
                    style={{ background: sel ? NAVY_LIGHT : "#fff", border: `${sel ? 2 : 1}px solid ${sel ? NAVY : LINE_STRONG}`, color: sel ? NAVY : T2, borderRadius: 4, padding: "12px 18px", minHeight: 48, minWidth: 48, fontSize: 17, fontFamily: DISPLAY, fontWeight: 600, cursor: "pointer" }}
                  >£{v}/hr</button>
                );
              })}
              <button type="button" aria-pressed={showCustomRate} className={`ryt-rate-chip${showCustomRate ? " ryt-sel" : ""}`}
                onClick={() => { setShowCustomRate(true); setRateInput(""); }}
                style={{ background: showCustomRate ? NAVY_LIGHT : "#fff", border: `${showCustomRate ? 2 : 1}px solid ${showCustomRate ? NAVY : LINE_STRONG}`, color: showCustomRate ? NAVY : T2, borderRadius: 4, padding: "12px 18px", minHeight: 48, fontSize: 17, fontFamily: DISPLAY, fontWeight: 600, cursor: "pointer" }}
              >Custom</button>
            </div>

            {showCustomRate && (
              <div className="ryt-rate-input-wrap" style={{ display: "flex", alignItems: "center", gap: 10, background: CLOUD, border: `1px solid ${LINE_STRONG}`, borderRadius: 4, padding: "12px 18px", marginBottom: 8 }}>
                <span aria-hidden="true" style={{ fontSize: 28, fontWeight: 600, color: NAVY, fontFamily: DISPLAY }}>£</span>
                <input type="number" inputMode="numeric" min={1} value={rateInput} placeholder="0" autoFocus
                  aria-label="Your hourly rate in pounds"
                  onChange={(e) => { setRateInput(e.target.value); const v = parseInt(e.target.value); if (!isNaN(v) && v > 0) setHourlyRate(v); }}
                  style={{ background: "none", border: "none", outline: "none", fontSize: 28, fontWeight: 600, color: T1, fontFamily: DISPLAY, flex: 1, minWidth: 0, minHeight: 44 }}
                />
                <span aria-hidden="true" style={{ fontSize: 16, color: T4, whiteSpace: "nowrap" }}>/hour</span>
              </div>
            )}

            <p style={{ fontSize: 16, color: T4, margin: "16px 0 32px", lineHeight: 1.55 }}>Don't overthink this. A rough number works.</p>
            <Btn onClick={() => transition(2)}>Next →</Btn>
          </div>
        )}

        {/* ── TASKS ─────────────────────────────────────────────────────── */}
        {screen >= 2 && screen <= 7 && currentTask && (
          <div>
            <StepLabel num={screen} total={7} />
            <h1 tabIndex={-1} style={{ ...h1Base, fontSize: 28, margin: "0 0 8px", letterSpacing: "-0.02em", lineHeight: 1.2 }}>
              {currentTask.label}
            </h1>
            <p style={{ fontSize: 17, color: T3, margin: "0 0 24px", lineHeight: 1.55 }}>
              {currentTask.description}
            </p>
            <p id="ryt-hours-label" style={{ fontSize: 14, fontFamily: DISPLAY, color: T4, margin: "0 0 12px", fontWeight: 600 }}>
              Hours per week
            </p>

            <div role="group" aria-labelledby="ryt-hours-label" style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 32 }}>
              {HOUR_OPTIONS.map((opt) => {
                const sel = taskHours[currentTask.id] === opt.value;
                return (
                  <button type="button" key={opt.value} aria-pressed={sel} className={`ryt-hour-opt${sel ? " ryt-sel" : ""}`}
                    onClick={() => setTaskHours((p) => ({ ...p, [currentTask.id]: opt.value }))}
                    style={{
                      background:   sel ? NAVY_LIGHT : "#fff",
                      borderTop:    `1px solid ${sel ? NAVY : LINE_STRONG}`,
                      borderRight:  `1px solid ${sel ? NAVY : LINE_STRONG}`,
                      borderBottom: `1px solid ${sel ? NAVY : LINE_STRONG}`,
                      borderLeft:   `3px solid ${sel ? TEAL_LINE : LINE_STRONG}`,
                      color:        T1,
                      borderRadius: 4, padding: "15px 20px", minHeight: 56,
                      fontSize: 17, fontFamily: DISPLAY,
                      fontWeight: 600,
                      textAlign: "left" as const,
                      display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12,
                      cursor: "pointer",
                    }}
                  >
                    <span style={{ whiteSpace: "nowrap" }}>{opt.label}</span>
                    <span style={{ fontSize: 14, fontFamily: BODY, fontWeight: 400, color: T5, whiteSpace: "nowrap" }}>per week</span>
                  </button>
                );
              })}
            </div>
            <Btn onClick={() => transition(screen + 1)} disabled={!canProceed}>
              {screen === 7 ? "Show me the number" : "Next →"}
            </Btn>
          </div>
        )}

        {/* ── RESULTS ───────────────────────────────────────────────────── */}
        {screen === 8 && (
          <div style={{ textAlign: "center" }}>
            <div style={{ display: "inline-flex", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontSize: 14, fontFamily: DISPLAY, letterSpacing: "0.02em", color: T3, fontWeight: 600 }}>Your number</span>
            </div>

            <h1 tabIndex={-1} style={{ ...h1Base, fontSize: 28, lineHeight: 1.2, letterSpacing: "-0.02em", margin: "0 0 10px", textWrap: "balance" as React.CSSProperties["textWrap"] }}>
              {isZero ? "Here's your number." : "You already knew some of this. Now you can see it."}
            </h1>
            <p style={{ fontSize: 18, color: T3, margin: "0 0 28px", lineHeight: 1.55 }}>
              {isZero ? "Worked out from your hourly rate and the hours you picked." : "This is what your time on these six jobs costs your business every year."}
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, marginBottom: 8 }}>
              <ResultCard label="Hours / week"  value={totalWeekly.toFixed(1)}  suffix="hrs" tier={1} />
              <ResultCard label="Hours / month" value={totalMonthly.toFixed(1)} suffix="hrs" tier={2} />
            </div>
            <p style={{ fontSize: 14, fontFamily: BODY, color: T4, textAlign: "right", margin: "0 0 12px" }}>
              {totalWeekly.toFixed(1)} hrs/week × 52 ÷ 12
            </p>
            <ResultCard label="Annual cost of these six jobs" value={`£${annualCost.toLocaleString("en-GB", { maximumFractionDigits: 0 })}`} tier={3} neutral={isZero} />

            <section aria-labelledby="ryt-call-h" style={{ background: CLOUD, border: `1px solid ${LINE_STRONG}`, borderRadius: 4, padding: "24px 20px 24px", margin: "28px 0 0", textAlign: "left" }}>
              <p style={{ fontSize: 14, fontFamily: DISPLAY, color: SLATE, marginBottom: 12, fontWeight: 600, lineHeight: 1.4 }}>
                Free 30-minute call
              </p>
              {!isZero ? (
                <>
                  <h2 id="ryt-call-h" style={{ fontSize: 26, fontFamily: DISPLAY, fontWeight: 600, color: T1, margin: "0 0 14px", lineHeight: 1.2, letterSpacing: "-0.02em", textWrap: "balance" as React.CSSProperties["textWrap"] }}>
                    So where would you start?
                  </h2>
                  <p style={{ fontSize: 17, color: T2, margin: "0 0 12px", lineHeight: 1.6 }}>
                    Somewhere in that number could be the first job you hand to AI. It's worth knowing which one before you spend money on tools.
                  </p>
                  <p style={{ fontSize: 17, color: T2, margin: "0 0 12px", lineHeight: 1.6 }}>
                    That's what the call is for. I'm Ade, and I'll get to know your business and where your time goes. Then I'll tell you honestly where AI could help and where it wouldn't.
                  </p>
                </>
              ) : (
                <>
                  <h2 id="ryt-call-h" style={{ fontSize: 26, fontFamily: DISPLAY, fontWeight: 600, color: T1, margin: "0 0 14px", lineHeight: 1.2, letterSpacing: "-0.02em", textWrap: "balance" as React.CSSProperties["textWrap"] }}>
                    Nothing showing up. That's useful to know too.
                  </h2>
                  <p style={{ fontSize: 17, color: T2, margin: "0 0 12px", lineHeight: 1.6 }}>
                    So these six jobs aren't what's filling your week. If something else is, that's what the call is for.
                  </p>
                  <p style={{ fontSize: 17, color: T2, margin: "0 0 12px", lineHeight: 1.6 }}>
                    I'm Ade, and I'll get to know your business and where your time goes. Then I'll tell you honestly where AI could help and where it wouldn't.
                  </p>
                </>
              )}
              <p style={{ fontSize: 17, color: T2, margin: "0 0 22px", lineHeight: 1.6 }}>
                You'll leave clear on your next steps. What you do with them is up to you.
              </p>
              <a
                href={BOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="ryt-btn"
                style={{ background: GREEN, color: NAVY, padding: "0 24px", minHeight: 52, borderRadius: 4, fontSize: 17, fontWeight: 600, fontFamily: DISPLAY, lineHeight: 1.2, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", textDecoration: "none" }}
              >
                Book my free call<span className="ryt-sr"> (opens in a new tab)</span>
              </a>
              <p style={{ fontSize: 15, color: T4, margin: "12px 0 0", textAlign: "center", lineHeight: 1.55, textWrap: "balance" as React.CSSProperties["textWrap"] }}>
                {isZero ? "Opens in a new tab, so this page stays open." : "Opens in a new tab, so your number stays here."}
              </p>
            </section>
            <p style={{ fontSize: 15, color: T4, margin: "16px 0 0", lineHeight: 1.6 }}>
              Your number is an estimate, built from the ranges you picked. This page doesn't save your answers.
            </p>
          </div>
        )}

      </div>

      </main>
      <div style={{ flex: 1 }} />

      {/* Footer: same legal line and links as the site footer. */}
      <footer style={{ width: "100%", maxWidth: 1240, marginTop: 56, borderTop: `1px solid ${LINE}`, paddingTop: 20, textAlign: "center", fontSize: 14, lineHeight: 1.6, color: T5, fontFamily: BODY }}>
        <p style={{ margin: "0 0 8px" }}>
          <a href="/privacy-policy" style={{ color: NAVY, textDecoration: "underline", textDecorationColor: TEAL_LINE, textUnderlineOffset: 4, display: "inline-block", padding: "4px 0" }}>Privacy policy</a>
          <span aria-hidden="true" style={{ margin: "0 10px" }}>·</span>
          <a href="/terms" style={{ color: NAVY, textDecoration: "underline", textDecorationColor: TEAL_LINE, textUnderlineOffset: 4, display: "inline-block", padding: "4px 0" }}>Terms</a>
        </p>
        <p style={{ margin: "0 auto", maxWidth: 760 }}>
          Ajyle AI is a trading name of ALC Limited, registered in England and Wales, company number 11399627. Registered office: 26 Station Road, New Barnet, EN5 1QW. Email: info@ajyle.ai
        </p>
      </footer>
    </div>
    </MotionConfig>
  );
}
