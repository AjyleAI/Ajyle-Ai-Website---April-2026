import React, { useEffect, useRef, useState } from "react";
import { motion, MotionConfig } from "motion/react";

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

// Mailchimp subscription handled server-side via /api/subscribe

// Keep in step with EMAIL_PATTERN in api/subscribe.ts, so an address that
// passes here also passes on the server.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Copy from Cee (12 Dec 2026)
const ESTIMATE_MSG     = "Your number is an estimate, built from the ranges you picked.";
const PENDING_MSG      = "Nearly there. Check your inbox for an email asking you to confirm. Nothing else gets sent until you do. If it's not there, look in Promotions or spam.";
const SERVER_ERROR_MSG = "Sorry, something went wrong on our side. Please try again a little later.";
const EMAIL_ERROR_MSG  = "That didn't go through. Check your email address and try again.";

// Free call booking. /book redirects to Zoom Scheduler and keeps the query string.
const BOOK_URL = "/book?source=reclaimyourtime";

// taskTransitions kept, not rendered (progress bar handles momentum)
const taskTransitions = [
  "Right. Next one.",
  "Two down. Keep going.",
  "Halfway. Four more.",
  "Nearly there. Two left.",
  "Last one. Then you'll see your number.",
];
void taskTransitions;

// ─── TOKENS ──────────────────────────────────────────────────────────────────

// Ajyle design system tokens (tokens.json, 12 Dec 2026), as on the rest of the
// site (restyle 15 Dec 2026). Navy text on white, slate for secondary text, teal
// and green as accents only, green buttons with navy text, no shadows.
const NAVY  = "#1C2D5C";
const SLATE = "#4A5878";  // 7.1:1 on white, 6.7:1 on cloud
const T1   = NAVY;       // headlines, strong labels
const T2   = "#3D4D6A";  // body copy (grey-dark)
const T3   = SLATE;      // secondary / descriptions
const T4   = SLATE;      // muted (step counter, meta)
const T5   = SLATE;      // footer, disclaimers, "per week"

const TEAL     = NAVY;       // selected states and figures: navy (teal text fails AA on white)
const TEAL_LINE = "#00A6FB";  // teal, for lines and rules only
const CLOUD    = "#F4F8FC";
const NAVY_LIGHT = "#EEF2FA";
const LINE     = "#DDE4EF";
const LINE_STRONG = "#CFD8E6";
const GREEN    = "#00C853";
const RED      = NAVY;       // the annual cost figure is navy, like every other figure on the site
const RED_TEXT = "#B3261E";  // design system error colour, for error messages only
const GRAD = "linear-gradient(90deg, #00A6FB, #00C853)";  // accent lines only (progress bar, card top line)

const CARD_BDR  = LINE_STRONG;
const CARD_SHAD = "none";

const DISPLAY = "'Montserrat', system-ui, 'Trebuchet MS', sans-serif";
const BODY    = "'Open Sans', 'Segoe UI', Arial, sans-serif";

// ─── INJECTED CSS ─────────────────────────────────────────────────────────────

const PAGE_CSS = `
  .ryt-root *, .ryt-root *::before, .ryt-root *::after { box-sizing: border-box; }
  .ryt-root { -webkit-font-smoothing: antialiased; }
  .ryt-sr {
    position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
    overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0;
  }

  input[type=number]::-webkit-outer-spin-button,
  input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
  input[type=number] { -moz-appearance: textfield; }

  .ryt-input:focus { border-color: #1C2D5C !important; outline: none; }
  .ryt-input:focus-visible { outline: 2px solid #1C2D5C !important; outline-offset: 2px; }
  .ryt-input:hover:not(:focus) { border-color: #4A5878 !important; }

  /* Design system focus ring: 3px navy, 3px offset, on every control */
  .ryt-root a:focus-visible, .ryt-root button:focus-visible { outline: 3px solid #1C2D5C; outline-offset: 3px; }

  .ryt-btn { transition: background-color 0.15s ease !important; }
  .ryt-btn:hover:not(:disabled) { background: #00B14A !important; }

  .ryt-hour-opt { transition: background 0.10s ease, border-color 0.10s ease; }
  .ryt-hour-opt:hover:not(.ryt-sel) { background: #F4F8FC !important; border-color: #4A5878 !important; }
  .ryt-rate-chip { transition: background 0.10s ease, border-color 0.10s ease, color 0.10s ease; }
  .ryt-rate-chip:hover:not(.ryt-sel) { background: #F4F8FC !important; border-color: #4A5878 !important; }
  .ryt-back:hover { color: #1C2D5C !important; border-color: #4A5878 !important; }
  .ryt-root input::placeholder { color: #4A5878; }

  @keyframes ryt-check-bounce {
    0%   { opacity: 0; transform: scale(0.4); }
    70%  { transform: scale(1.12); }
    100% { opacity: 1; transform: scale(1); }
  }
  .ryt-root h1:focus { outline: none; }
  @media (prefers-reduced-motion: reduce) {
    .ryt-root *, .ryt-root *::before, .ryt-root *::after { animation: none !important; transition: none !important; }
  }
  .ryt-check-anim { animation: ryt-check-bounce 0.46s 0.18s both cubic-bezier(0.34, 1.56, 0.64, 1); }

  @keyframes ryt-fade-up {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .ryt-hook-1 { animation: ryt-fade-up 0.45s 0.06s both ease-out; }
  .ryt-hook-2 { animation: ryt-fade-up 0.45s 0.18s both ease-out; }
  .ryt-hook-3 { animation: ryt-fade-up 0.45s 0.30s both ease-out; }
  .ryt-hook-4 { animation: ryt-fade-up 0.45s 0.42s both ease-out; }
`;

// ─── SUB-COMPONENTS ───────────────────────────────────────────────────────────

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
    <button className="ryt-btn" onClick={onClick} disabled={disabled} style={{
      background: GREEN, color: NAVY, border: "none",
      padding: wide ? "0 40px" : "0 28px", minHeight: 52,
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

function StepLabel({ num, total }: { num: number; total: number }) {
  const pct = Math.round(((num - 1) / (total - 1)) * 100);
  return (
    <div style={{ fontSize: 14, fontFamily: DISPLAY, fontWeight: 600, color: T4, marginBottom: 22, display: "flex", alignItems: "center", gap: 10 }}>
      <span>{num} / {total}</span>
      <div style={{ flex: 1, height: 2, background: LINE, borderRadius: 1 }}>
        <div style={{ height: "100%", width: `${pct}%`, background: GRAD, borderRadius: 1, transition: "width 0.3s ease" }} />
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
    1: { bg: "#fff", bdr: CARD_BDR, lbl: T4, val: TEAL, sz: "clamp(22px,6.2vw,32px)",  pad: "20px 14px", glow: CARD_SHAD },
    2: { bg: "#fff", bdr: CARD_BDR, lbl: T4, val: TEAL, sz: "clamp(22px,6.2vw,36px)",  pad: "22px 14px", glow: CARD_SHAD },
    3: { bg: CLOUD,  bdr: CARD_BDR, lbl: T3, val: RED,  sz: "clamp(44px,10.5vw,64px)", pad: "30px 24px", glow: CARD_SHAD },
  } as const;
  // A £0 result is not an alarm, so the big card drops the red for the neutral card style (as on /hidden-cost).
  const c = neutral && tier === 3 ? { ...cfg[1], val: T1, sz: cfg[3].sz, pad: cfg[3].pad } : cfg[tier];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, delay: tier * 0.13, ease: [0.25, 0, 0, 1] }}
      style={{ position: "relative", overflow: "hidden", background: c.bg, border: `1px solid ${c.bdr}`, borderRadius: 4, padding: c.pad, boxShadow: c.glow, height: "100%" }}
    >
      {tier === 3 && <span aria-hidden="true" style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: GRAD }} />}
      <div style={{ fontSize: 14, fontFamily: DISPLAY, fontWeight: 600, color: c.lbl, marginBottom: tier === 3 ? 14 : 8, lineHeight: 1.4, textWrap: "balance" as React.CSSProperties["textWrap"] }}>
        {label}
      </div>
      <div style={{ fontSize: c.sz, fontWeight: 600, fontFamily: DISPLAY, color: c.val, letterSpacing: tier === 3 ? "-0.03em" : "-0.01em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
        {value}
        {suffix && <span style={{ fontSize: 14, color: T4, marginLeft: 8, fontWeight: 400, letterSpacing: 0 }}>{suffix}</span>}
      </div>
    </motion.div>
  );
}

function BenefitLine({ text }: { text: string }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
      <div aria-hidden="true" style={{ width: 20, height: 20, borderRadius: "50%", background: NAVY, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 2 }}>
        <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
          <path d="M2 6l3 3 5-5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      <p style={{ fontSize: 15, fontFamily: BODY, color: T2, margin: 0, lineHeight: 1.65, textWrap: "pretty" as React.CSSProperties["textWrap"] }}>{text}</p>
    </div>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function ReclaimYourTime() {

  // ── State (DO NOT MODIFY) ──────────────────────────────────────────────────
  const [screen, setScreen]                 = useState(0);
  const [hourlyRate, setHourlyRate]         = useState(75);
  const [rateInput, setRateInput]           = useState("75");
  const [showCustomRate, setShowCustomRate] = useState(false);
  const [taskHours, setTaskHours]           = useState<Record<string, number>>({});
  const [email, setEmail]                   = useState("");
  const [firstName, setFirstName]           = useState("");
  const [submitted, setSubmitted]           = useState(false);
  const [submitting, setSubmitting]         = useState(false);
  // "email": address failed validation (here or on the server). "server": only ever after the address passed validation.
  const [submitProblem, setSubmitProblem]   = useState<null | "email" | "server">(null);
  const [pending, setPending]               = useState(false);  // Mailchimp has sent its confirmation email
  const [fade, setFade]                     = useState(true);

  // ── Calculations ───────────────────────────────────────────────────────────
  // Single source of truth: weekly hours × 52 weeks × hourly rate
  const totalWeekly:  number = (Object.values(taskHours) as number[]).reduce((s, v) => s + v, 0);
  const annualCost:   number = totalWeekly * 52 * hourlyRate;
  const totalMonthly: number = annualCost / 12 / hourlyRate;  // hours/month for display
  const isZero: boolean = annualCost === 0;  // £0 result: neutral styling and its own wording (as on /hidden-cost)

  const contentRef = useRef<HTMLDivElement>(null);

  const reducedMotion = () => {
    try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
    catch { return false; }
  };

  const transition = (next: number) => {
    if (reducedMotion()) { setScreen(next); return; }
    setFade(false);
    setTimeout(() => { setScreen(next); setFade(true); }, 200);
  };

  // Move focus to the new screen's h1 (as on /hidden-cost), so screen reader
  // and keyboard users land at the top of each step, including after sign-up.
  useEffect(() => {
    if (screen === 0) return;
    window.scrollTo(0, 0);
    const h = contentRef.current?.querySelector("h1");
    if (h instanceof HTMLElement) h.focus({ preventScroll: true });
  }, [screen, submitted]);

  // Progress bar shows on the seven questions only (screens 1 to 7), as on /hidden-cost.
  const progress    = screen === 0 ? 0 : Math.round((screen / 8) * 100);
  const taskIdx     = screen - 2;
  const currentTask = TASKS[taskIdx];
  const canProceed  = currentTask ? taskHours[currentTask.id] !== undefined : true;

  // ── Mailchimp submission via API (tags supported) ─────────────────────────
  const handleSubmit = async () => {
    if (!email || submitting) return;
    setSubmitProblem(null);

    // Check the address first. SERVER_ERROR_MSG says "Your details are fine",
    // so it may only show once the address has passed this check.
    const cleanEmail = email.trim();
    if (!EMAIL_PATTERN.test(cleanEmail)) { setSubmitProblem("email"); return; }

    setSubmitting(true);
    // Only show "You're in" when /api/subscribe confirms the sign-up.
    // On any failure, keep the form and say what to do next.
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          firstName,
          tags: ["audit-lead-magnet"],
        }),
      });
      const data = await res.json().catch(() => ({})) as { status?: string; error?: string };

      if (res.ok && data.status === "pending") {
        setPending(true);
      } else if (res.ok) {
        setSubmitted(true);
      } else {
        console.error("Subscribe error:", res.status, data?.error);
        setSubmitProblem(res.status === 400 ? "email" : "server");
      }
    } catch (err) {
      // The address passed the same check the server uses, so this is on our side.
      console.error("Subscribe exception:", err);
      setSubmitProblem("server");
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    background: "#fff",
    border: `1px solid ${LINE_STRONG}`,
    borderRadius: 4, padding: "12px 16px",
    fontSize: 16, color: T1,
    fontFamily: BODY,
    width: "100%",
  };

  // ── RENDER ─────────────────────────────────────────────────────────────────
  return (
    <MotionConfig reducedMotion="user">
    <div className="ryt-root" style={{ minHeight: "100vh", background: "#fff", color: T1, display: "flex", flexDirection: "column", alignItems: "center", padding: "0 20px 32px", position: "relative", fontFamily: BODY, fontSize: 17, lineHeight: 1.7 }}>
      <style dangerouslySetInnerHTML={{ __html: PAGE_CSS }} />

      {/* Standalone campaign page (no site nav, on purpose): the site logo, linked home, in the same treatment as the site header. */}
      <header style={{ width: "100%", maxWidth: 1240, height: 72, display: "flex", alignItems: "center", justifyContent: "center", borderBottom: `1px solid ${LINE}`, marginBottom: 48 }}>
        <a href="/" aria-label="Ajyle AI home" style={{ display: "flex", alignItems: "center", height: "100%", minHeight: 44 }}>
          <img src="/logo.svg" alt="Ajyle AI Logo" width={184} height={40} style={{ height: 40, width: "auto", objectFit: "contain" }} />
        </a>
      </header>

      {/* Progress bar */}
      {screen > 0 && screen < 8 && (
        <div aria-hidden="true" style={{ position: "fixed", top: 0, left: 0, right: 0, height: 3, background: LINE, zIndex: 200 }}>
          <div style={{ height: "100%", width: `${progress}%`, background: GRAD, transition: "width 0.4s ease" }} />
        </div>
      )}



      {/* Content */}
      <div ref={contentRef} style={{ maxWidth: screen === 0 ? 600 : 468, width: "100%", position: "relative", zIndex: 1, opacity: fade ? 1 : 0, transform: fade ? "translateY(0)" : "translateY(10px)", transition: "opacity 0.2s ease, transform 0.2s ease" }}>

        {screen > 0 && screen < 9 && (
          <button
            onClick={() => transition(screen - 1)}
            className="ryt-back"
            style={{ display: "inline-flex", alignItems: "center", gap: 6, minHeight: 44, background: "none", border: `1px solid ${LINE_STRONG}`, borderRadius: 4, color: SLATE, fontSize: 15, fontFamily: DISPLAY, fontWeight: 600, cursor: "pointer", padding: "8px 14px", marginBottom: 28, transition: "border-color 0.15s, color 0.15s" }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
            Back
          </button>
        )}

        {/* ── HOOK ──────────────────────────────────────────────────────── */}
        {screen === 0 && (
          <div style={{ textAlign: "center" }}>
            <h1 tabIndex={-1} className="ryt-hook-2" style={{ fontSize: "clamp(32px, 7vw, 46px)", fontFamily: DISPLAY, fontWeight: 600, lineHeight: 1.1, letterSpacing: "-0.03em", color: T1, margin: "0 0 20px", textWrap: "balance" as React.CSSProperties["textWrap"] }}>
              How much is manual work costing your business?
            </h1>

            <p className="ryt-hook-3" style={{ fontSize: 20, lineHeight: 1.55, color: T3, margin: "0 0 40px", maxWidth: 320, marginLeft: "auto", marginRight: "auto", textWrap: "balance" as React.CSSProperties["textWrap"] }}>
              Seven quick questions, then your number.
            </p>

            <div className="ryt-hook-4" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
              <Btn onClick={() => transition(1)} wide>Calculate my number</Btn>
              <p style={{ fontSize: 15, color: T5, fontFamily: BODY, margin: 0 }}>No sign-up needed to see your result.</p>
            </div>
          </div>
        )}

        {/* ── RATE ──────────────────────────────────────────────────────── */}
        {screen === 1 && (
          <div>
            <StepLabel num={1} total={7} />
            <h1 tabIndex={-1} style={{ fontSize: 28, fontFamily: DISPLAY, fontWeight: 600, color: T1, margin: "0 0 8px", lineHeight: 1.2, letterSpacing: "-0.02em" }}>
              What's your time worth?
            </h1>
            <p style={{ fontSize: 17, color: T3, margin: "0 0 28px", lineHeight: 1.6 }}>
              Pick your hourly rate below, or type your own.
            </p>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
              {[50, 75, 100, 150, 200].map((v) => {
                const sel = hourlyRate === v && !showCustomRate;
                return (
                  <button key={v} className={`ryt-rate-chip${sel ? " ryt-sel" : ""}`}
                    onClick={() => { setHourlyRate(v); setRateInput(String(v)); setShowCustomRate(false); }}
                    style={{ background: sel ? NAVY_LIGHT : "#fff", border: `${sel ? 2 : 1}px solid ${sel ? NAVY : LINE_STRONG}`, color: sel ? NAVY : T3, borderRadius: 4, minHeight: 44, padding: sel ? "10px 17px" : "11px 18px", fontSize: 15, fontFamily: DISPLAY, fontWeight: 600, cursor: "pointer" }}
                  >£{v}/hr</button>
                );
              })}
              <button className={`ryt-rate-chip${showCustomRate ? " ryt-sel" : ""}`}
                onClick={() => { setShowCustomRate(true); setRateInput(""); }}
                style={{ background: showCustomRate ? NAVY_LIGHT : "#fff", border: `${showCustomRate ? 2 : 1}px solid ${showCustomRate ? NAVY : LINE_STRONG}`, color: showCustomRate ? NAVY : T3, borderRadius: 4, minHeight: 44, padding: showCustomRate ? "10px 17px" : "11px 18px", fontSize: 15, fontFamily: DISPLAY, fontWeight: 600, cursor: "pointer" }}
              >Custom</button>
            </div>

            {showCustomRate && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, background: CLOUD, border: `1px solid ${LINE_STRONG}`, borderRadius: 4, padding: "15px 20px", marginBottom: 8 }}>
                <span style={{ fontSize: 26, fontWeight: 600, color: NAVY, fontFamily: DISPLAY }}>£</span>
                <input type="number" value={rateInput} placeholder="0" autoFocus className="ryt-input"
                  onChange={(e) => { setRateInput(e.target.value); const v = parseInt(e.target.value); if (!isNaN(v) && v > 0) setHourlyRate(v); }}
                  style={{ background: "none", border: "none", fontSize: 26, fontWeight: 600, color: T1, fontFamily: DISPLAY, flex: 1, minWidth: 0 }}
                />
                <span style={{ fontSize: 15, color: T4, whiteSpace: "nowrap" }}>/hour</span>
              </div>
            )}

            <p style={{ fontSize: 15, color: T4, margin: "16px 0 34px", lineHeight: 1.55 }}>Don't overthink this. A rough number works.</p>
            <Btn onClick={() => transition(2)}>Next →</Btn>
          </div>
        )}

        {/* ── TASKS ─────────────────────────────────────────────────────── */}
        {screen >= 2 && screen <= 7 && currentTask && (
          <div>
            <StepLabel num={screen} total={7} />
            <h1 tabIndex={-1} style={{ fontSize: 28, fontFamily: DISPLAY, fontWeight: 600, color: T1, margin: "0 0 8px", lineHeight: 1.2, letterSpacing: "-0.02em" }}>
              {currentTask.label}
            </h1>
            <p style={{ fontSize: 17, color: T3, margin: "0 0 28px", lineHeight: 1.6 }}>
              {currentTask.description}
            </p>
            <p style={{ fontSize: 14, fontFamily: DISPLAY, fontWeight: 600, color: T4, margin: "0 0 12px" }}>
              Hours per week
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 36 }}>
              {HOUR_OPTIONS.map((opt) => {
                const sel = taskHours[currentTask.id] === opt.value;
                return (
                  <button key={opt.value} className={`ryt-hour-opt${sel ? " ryt-sel" : ""}`}
                    onClick={() => setTaskHours((p) => ({ ...p, [currentTask.id]: opt.value }))}
                    style={{
                      background:   sel ? NAVY_LIGHT : "#fff",
                      borderTop:    `1px solid ${sel ? NAVY : LINE_STRONG}`,
                      borderRight:  `1px solid ${sel ? NAVY : LINE_STRONG}`,
                      borderBottom: `1px solid ${sel ? NAVY : LINE_STRONG}`,
                      borderLeft:   `3px solid ${sel ? TEAL_LINE : LINE_STRONG}`,
                      color:        T1,
                      borderRadius: 4, padding: "15px 20px", minHeight: 52,
                      fontSize: 17, fontFamily: DISPLAY,
                      fontWeight: 600,
                      textAlign: "left" as const,
                      display: "flex", justifyContent: "space-between", alignItems: "center",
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
              <span style={{ fontSize: 14, fontFamily: DISPLAY, fontWeight: 600, letterSpacing: "0.02em", color: T3 }}>Your number</span>
            </div>

            <h1 tabIndex={-1} style={{ fontSize: 28, fontWeight: 600, fontFamily: DISPLAY, color: T1, margin: "0 0 10px", lineHeight: 1.2, letterSpacing: "-0.02em", textWrap: "balance" as React.CSSProperties["textWrap"] }}>
              {isZero ? "Here's your number." : "You already knew some of this. Now you can see it."}
            </h1>
            <p style={{ fontSize: 17, color: T3, margin: "0 0 32px", lineHeight: 1.65, textWrap: "balance" as React.CSSProperties["textWrap"] }}>
              {isZero ? "Worked out from your hourly rate and the hours you picked." : "This is what your time on these six jobs costs your business every year."}
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, marginBottom: 6 }}>
              <ResultCard label="Hours / week"  value={totalWeekly.toFixed(1)}  suffix="hrs" tier={1} />
              <ResultCard label="Hours / month" value={totalMonthly.toFixed(1)} suffix="hrs" tier={2} />
            </div>
            <p style={{ fontSize: 14, fontFamily: BODY, color: T5, textAlign: "right", margin: "0 0 10px" }}>
              {totalWeekly.toFixed(1)} hrs/week × 52 ÷ 12
            </p>
            <ResultCard label="Annual cost of these six jobs" value={`£${annualCost.toLocaleString("en-GB", { maximumFractionDigits: 0 })}`} tier={3} neutral={isZero} />

            {!isZero ? (
              <>
                <p style={{ fontSize: 17, color: T2, margin: "24px 0 24px", lineHeight: 1.6, textWrap: "balance" as React.CSSProperties["textWrap"] }}>Five short emails on where to start winning some of it back.</p>
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <Btn onClick={() => transition(9)} wide>Get the five emails{"\u00A0"}→</Btn>
                </div>
                <p style={{ fontSize: 15, color: T4, margin: "16px 0 0", lineHeight: 1.6, textWrap: "balance" as React.CSSProperties["textWrap"] }}>
                  {ESTIMATE_MSG}
                </p>
              </>
            ) : (
              // £0 result: no email series offered (Mark, 12 Dec 2026). Same call block and wording as the £0 state on /hidden-cost.
              <section aria-labelledby="ryt-call-h" style={{ background: CLOUD, border: `1px solid ${LINE_STRONG}`, borderRadius: 4, padding: "24px 20px 24px", margin: "28px 0 0", textAlign: "left" }}>
                <p style={{ fontSize: 14, fontFamily: DISPLAY, color: SLATE, margin: "0 0 12px", fontWeight: 600, lineHeight: 1.4 }}>
                  Free 30-minute call
                </p>
                <h2 id="ryt-call-h" style={{ fontSize: 26, fontFamily: DISPLAY, fontWeight: 600, color: T1, margin: "0 0 14px", lineHeight: 1.2, letterSpacing: "-0.02em", textWrap: "balance" as React.CSSProperties["textWrap"] }}>
                  Nothing showing up. That's useful to know too.
                </h2>
                <p style={{ fontSize: 17, color: T2, margin: "0 0 12px", lineHeight: 1.6 }}>
                  So these six jobs aren't what's filling your week. If something else is, that's what the call is for.
                </p>
                <p style={{ fontSize: 17, color: T2, margin: "0 0 12px", lineHeight: 1.6 }}>
                  I'm Ade, and I'll get to know your business and where your time goes. Then I'll tell you honestly where AI could help and where it wouldn't.
                </p>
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
                  Opens in a new tab, so this page stays open.
                </p>
              </section>
            )}
          </div>
        )}

        {/* ── CAPTURE (not offered for a £0 result) ─────────────────────── */}
        {screen === 9 && !submitted && !isZero && (
          <div>
            <button
              onClick={() => transition(screen - 1)}
              className="ryt-back"
              style={{ display: "inline-flex", alignItems: "center", gap: 6, minHeight: 44, background: "none", border: `1px solid ${LINE_STRONG}`, borderRadius: 4, color: SLATE, fontSize: 15, fontFamily: DISPLAY, fontWeight: 600, cursor: "pointer", padding: "8px 14px", marginBottom: 20, transition: "border-color 0.15s, color 0.15s" }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                <path d="M19 12H5M12 5l-7 7 7 7"/>
              </svg>
              Back
            </button>
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <h1 tabIndex={-1} style={{ fontSize: 28, fontFamily: DISPLAY, fontWeight: 600, color: T1, margin: 0, lineHeight: 1.2, letterSpacing: "-0.02em" }}>
                Reclaim Your Time
              </h1>
              <p style={{ fontSize: 17, color: T3, fontWeight: 400, fontFamily: BODY, margin: "6px 0 0", textWrap: "balance" as React.CSSProperties["textWrap"] }}>
                A short email series on winning hours back with AI.
              </p>
            </div>

            <div style={{ background: CLOUD, border: `1px solid ${LINE_STRONG}`, borderRadius: 4, padding: "22px 22px 24px", marginBottom: 24 }}>
              <p style={{ fontSize: 17, color: T1, margin: "0 0 14px", lineHeight: 1.65, textWrap: "pretty" as React.CSSProperties["textWrap"] }}>
                You've seen your number. {totalMonthly.toFixed(1)} hours a month on these six jobs. Some of it, AI could help with. Some of it still needs you.
              </p>
              <p style={{ fontSize: 16, color: T2, margin: "0 0 14px", lineHeight: 1.65, textWrap: "pretty" as React.CSSProperties["textWrap"] }}>
                I'm Ade. Over the next few days I'll send you five short emails, one area at a time: your inbox, meetings, proposals, research, and the small set-up habits that make AI outputs actually usable.
              </p>
              <p style={{ fontSize: 16, color: T2, margin: "0 0 20px", lineHeight: 1.65, textWrap: "pretty" as React.CSSProperties["textWrap"] }}>
                Each one gives you something to try, and how to know it worked.
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <BenefitLine text="Five short emails, one useful thing each" />
                <BenefitLine text="Real prompts and workflows you can copy" />
              </div>
            </div>

            <div style={{ textAlign: "center" }}>
              {/* Mailchimp needs them to confirm (they'd unsubscribed or bounced before): the form makes way for PENDING_MSG */}
              <div role="status">
                {pending && (
                  <p style={{ fontSize: 16, color: T1, background: CLOUD, borderTop: `1px solid ${LINE_STRONG}`, borderRight: `1px solid ${LINE_STRONG}`, borderBottom: `1px solid ${LINE_STRONG}`, borderLeft: `3px solid ${TEAL_LINE}`, borderRadius: 4, padding: "18px 20px", margin: "0 auto 16px", lineHeight: 1.6, maxWidth: 360, textAlign: "left", textWrap: "pretty" as React.CSSProperties["textWrap"] }}>
                    {PENDING_MSG}
                  </p>
                )}
              </div>
              {!pending && (
                <>
                  <p style={{ fontSize: 16, color: T3, margin: "0 0 18px", lineHeight: 1.6 }}>
                    Enter your details below. First email lands in your inbox within minutes.
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16, maxWidth: 360, marginLeft: "auto", marginRight: "auto" }}>
                    <input type="text" placeholder="First name" aria-label="First name" autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="ryt-input" style={inputStyle} />
                    <input type="email" placeholder="Email address" aria-label="Email address" autoComplete="email" aria-invalid={submitProblem === "email"} value={email} onChange={(e) => { setEmail(e.target.value); if (submitProblem) setSubmitProblem(null); }} className="ryt-input" style={inputStyle} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
                    <Btn onClick={handleSubmit} disabled={!email || submitting}>
                      {submitting ? "Sending" : "Send me the series"}
                    </Btn>
                  </div>
                </>
              )}
              <div role="alert" aria-live="assertive">
                {submitProblem && (
                  <p style={{ fontSize: 16, fontWeight: 600, color: RED_TEXT, margin: "0 auto 12px", lineHeight: 1.55, maxWidth: 360, textWrap: "pretty" as React.CSSProperties["textWrap"] }}>
                    {submitProblem === "email" ? EMAIL_ERROR_MSG : SERVER_ERROR_MSG}
                  </p>
                )}
              </div>
              <p style={{ fontSize: 14, color: T5, margin: 0 }}>Unsubscribe any time.</p>
              <p style={{ fontSize: 14, color: T5, marginTop: 8 }}>
                <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" style={{ color: NAVY, textDecoration: "underline", textDecorationColor: TEAL_LINE, textUnderlineOffset: 4, display: "inline-block", padding: "4px 0" }}>Privacy policy<span className="ryt-sr"> (opens in a new tab)</span></a>
              </p>
            </div>
          </div>
        )}

        {/* ── CONFIRMATION ──────────────────────────────────────────────── */}
        {screen === 9 && submitted && (
          <div style={{ textAlign: "center" }}>
            <div className="ryt-check-anim" aria-hidden="true" style={{ width: 48, height: 48, borderRadius: "50%", background: NAVY, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5"/>
              </svg>
            </div>

            <h1 tabIndex={-1} style={{ fontSize: 40, fontFamily: DISPLAY, fontWeight: 600, color: T1, margin: "0 0 14px", letterSpacing: "-0.03em" }}>You're in.</h1>

            <div style={{ display: "inline-flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: "2px 8px", background: NAVY_LIGHT, border: `1px solid ${LINE_STRONG}`, borderRadius: 9999, padding: "8px 18px", marginBottom: 28 }}>
              <span style={{ fontSize: 14, fontFamily: DISPLAY, fontWeight: 600, color: NAVY, whiteSpace: "nowrap" }}>Email one</span>
              <span aria-hidden="true" style={{ color: T5, fontSize: 14 }}>·</span>
              <span style={{ fontSize: 14, fontFamily: DISPLAY, fontWeight: 600, color: T3, whiteSpace: "nowrap" }}>Landing in your inbox</span>
            </div>

            <div style={{ position: "relative", overflow: "hidden", background: CLOUD, border: `1px solid ${LINE_STRONG}`, borderRadius: 4, padding: "28px 24px 24px", marginBottom: 24 }}>
              <span aria-hidden="true" style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: GRAD }} />
              <div style={{ fontSize: 14, fontFamily: DISPLAY, fontWeight: 600, color: T3, marginBottom: 14, lineHeight: 1.4, textWrap: "balance" as React.CSSProperties["textWrap"] }}>
                Annual cost of these six jobs
              </div>
              <div style={{ fontSize: "clamp(44px, 11vw, 60px)", fontWeight: 600, fontFamily: DISPLAY, color: RED, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 12, fontVariantNumeric: "tabular-nums" }}>
                £{annualCost.toLocaleString("en-GB", { maximumFractionDigits: 0 })}
              </div>
              <div style={{ fontSize: 15, color: T4, fontFamily: BODY }}>in time spent on manual work</div>
            </div>

            <p style={{ fontSize: 17, color: T2, margin: "0 0 12px", lineHeight: 1.7, maxWidth: 380, marginLeft: "auto", marginRight: "auto" }}>
              Hold that number. Email one starts with the easiest area to reclaim first.
            </p>
            <p style={{ fontSize: 15, fontFamily: BODY, color: T5 }}>
              Check your inbox. If it doesn't arrive, look in Promotions or spam.
            </p>
          </div>
        )}

      </div>

      <div style={{ flex: 1 }} />

      {/* Footer: in the page flow (as on /hidden-cost), so it never sits on top of the form on short screens.
          Same legal line and links as the site footer. */}
      <footer style={{ width: "100%", maxWidth: 1240, marginTop: 56, borderTop: `1px solid ${LINE}`, paddingTop: 20, textAlign: "center", fontSize: 14, lineHeight: 1.6, color: T5, fontFamily: BODY }}>
        <p style={{ margin: "0 0 8px" }}>
          <a href="/privacy-policy" style={{ color: NAVY, textDecoration: "underline", textDecorationColor: TEAL_LINE, textUnderlineOffset: 4, display: "inline-block", padding: "4px 0" }}>Privacy policy</a>
          <span aria-hidden="true" style={{ margin: "0 10px" }}>·</span>
          <a href="/terms" style={{ color: NAVY, textDecoration: "underline", textDecorationColor: TEAL_LINE, textUnderlineOffset: 4, display: "inline-block", padding: "4px 0" }}>Terms</a>
        </p>
        <p style={{ margin: 0, maxWidth: 760, marginLeft: "auto", marginRight: "auto" }}>
          Ajyle AI is a trading name of ALC Limited, registered in England and Wales, company number 11399627. Registered office: 26 Station Road, New Barnet, EN5 1QW. Email: info@ajyle.ai
        </p>
      </footer>
    </div>
    </MotionConfig>
  );
}
