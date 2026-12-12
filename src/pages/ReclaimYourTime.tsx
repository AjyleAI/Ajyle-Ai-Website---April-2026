import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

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
const PENDING_MSG      = "Nearly there. Check your inbox for an email asking you to confirm. The series starts once you do. If it's not there, look in Promotions or spam.";
const SERVER_ERROR_MSG = "Sorry, something went wrong on our side. Your details are fine, so please try again a little later.";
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

// Text hierarchy, black-based for clean white background.
// T4, T5 and RED_TEXT match /hidden-cost and pass WCAG AA (4.5:1) on white
// and on every tinted panel on this page.
const T1   = "#111111";  // headlines, strong labels
const T2   = "#333333";  // body copy
const T3   = "#555555";  // secondary / descriptions
const T4   = "#5A5A5A";  // muted (step counter, meta)
const T5   = "#626262";  // faint (footer, disclaimers, "per week")

const TEAL     = "#006399";  // Ajyle teal deep, AA-safe on white
const RED      = "#E84855";  // annual cost figure (large text only)
const RED_TEXT = "#B3202E";  // small red labels (AA-safe)
// Ends on #0084C4 (as on /hidden-cost) so white button text stays readable
// across the whole gradient.
const GRAD = "linear-gradient(90deg, #006399 0%, #0084C4 100%)";

const CARD_BDR  = "rgba(0,0,0,0.09)";
const CARD_SHAD = "0 1px 4px rgba(0,0,0,0.06), 0 4px 12px rgba(0,0,0,0.04)";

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
  .ryt-root input::placeholder { color: #626262; }

  .ryt-input:focus {
    border-color: #006399 !important;
    box-shadow: 0 0 0 3px rgba(0,99,153,0.09) !important;
    outline: none;
  }
  .ryt-input:hover:not(:focus) { border-color: #BBBBBB !important; }

  .ryt-btn { transition: box-shadow 0.18s ease, transform 0.12s ease !important; }
  .ryt-btn:active:not(:disabled) { transform: scale(0.97) !important; }
  .ryt-btn:hover:not(:disabled)  { box-shadow: 0 12px 32px rgba(0,99,153,0.28) !important; }

  .ryt-hour-opt { transition: background 0.10s ease, border-color 0.10s ease; }
  .ryt-hour-opt:hover:not(.ryt-sel) {
    background: rgba(0,0,0,0.025) !important;
    border-color: rgba(0,0,0,0.14) !important;
  }
  .ryt-rate-chip { transition: background 0.10s ease, border-color 0.10s ease, color 0.10s ease; }
  .ryt-rate-chip:hover:not(.ryt-sel) {
    background: rgba(0,0,0,0.04) !important;
    border-color: rgba(0,0,0,0.18) !important;
  }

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
      background: GRAD, color: "#fff", border: "none",
      padding: wide ? "16px 48px" : "15px 32px",
      borderRadius: 10, fontSize: 19, fontWeight: 700,
      fontFamily: "'Manrope', sans-serif",
      boxShadow: "0 4px 20px rgba(0,99,153,0.22)",
      cursor: disabled ? "default" : "pointer",
      width: wide ? "auto" : "100%",
      maxWidth: wide ? "none" : 360,
      letterSpacing: "0.2px", lineHeight: 1.2,
      display: "block", textAlign: "center",
      opacity: disabled ? 0.32 : 1, ...s,
    }}>{children}</button>
  );
}

function StepLabel({ num, total }: { num: number; total: number }) {
  const pct = Math.round(((num - 1) / (total - 1)) * 100);
  return (
    <div style={{ fontSize: 12, fontFamily: "'Space Mono', monospace", textTransform: "uppercase", letterSpacing: "0.14em", color: T4, marginBottom: 22, display: "flex", alignItems: "center", gap: 10 }}>
      <span>{num} / {total}</span>
      <div style={{ flex: 1, height: 2, background: "rgba(0,0,0,0.08)", borderRadius: 1 }}>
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
    1: { bg: "#fff",                 bdr: CARD_BDR,               lbl: T4,       val: TEAL, sz: "clamp(22px,6.2vw,32px)",  pad: "20px 14px", glow: CARD_SHAD                          },
    2: { bg: "#fff",                 bdr: CARD_BDR,               lbl: T4,       val: TEAL, sz: "clamp(22px,6.2vw,36px)",  pad: "22px 14px", glow: CARD_SHAD                          },
    3: { bg: "rgba(232,72,85,0.05)", bdr: "rgba(232,72,85,0.20)", lbl: RED_TEXT, val: RED,  sz: "clamp(44px,10.5vw,64px)", pad: "30px 24px", glow: "0 12px 48px rgba(232,72,85,0.14)" },
  } as const;
  // A £0 result is not an alarm, so the big card drops the red for the neutral card style (as on /hidden-cost).
  const c = neutral && tier === 3 ? { ...cfg[1], val: T1, sz: cfg[3].sz, pad: cfg[3].pad } : cfg[tier];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, delay: tier * 0.13, ease: [0.25, 0, 0, 1] }}
      style={{ background: c.bg, border: `1px solid ${c.bdr}`, borderRadius: 14, padding: c.pad, boxShadow: c.glow, height: "100%" }}
    >
      <div style={{ fontSize: 12, fontFamily: "'Space Mono', monospace", textTransform: "uppercase", letterSpacing: "0.12em", color: c.lbl, marginBottom: tier === 3 ? 14 : 8, lineHeight: 1.4, textWrap: "balance" as React.CSSProperties["textWrap"] }}>
        {label}
      </div>
      <div style={{ fontSize: c.sz, fontWeight: 700, fontFamily: "'Space Mono', monospace", color: c.val, letterSpacing: tier === 3 ? "-0.025em" : "0", lineHeight: 1 }}>
        {value}
        {suffix && <span style={{ fontSize: 14, color: T4, marginLeft: 8, fontWeight: 400, letterSpacing: 0 }}>{suffix}</span>}
      </div>
    </motion.div>
  );
}

function BenefitLine({ text }: { text: string }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
      <div style={{ width: 18, height: 18, borderRadius: "50%", background: "rgba(0,99,153,0.08)", border: "1px solid rgba(0,99,153,0.20)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 2 }}>
        <svg width="9" height="9" viewBox="0 0 12 12" fill="none">
          <path d="M2 6l3 3 5-5" stroke="#006399" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      <p style={{ fontSize: 14, fontFamily: "'Inter', sans-serif", color: T2, margin: 0, lineHeight: 1.65, textWrap: "pretty" as React.CSSProperties["textWrap"] }}>{text}</p>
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
    border: "1px solid rgba(0,0,0,0.14)",
    borderRadius: 10, padding: "14px 18px",
    fontSize: 16, color: T1,
    fontFamily: "'Inter', sans-serif",
    width: "100%",
  };

  // ── RENDER ─────────────────────────────────────────────────────────────────
  return (
    <div className="ryt-root" style={{ minHeight: "100vh", background: "#fff", color: T1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "56px 20px 44px", position: "relative", fontFamily: "'Inter', sans-serif" }}>
      <style dangerouslySetInnerHTML={{ __html: PAGE_CSS }} />

      {/* Progress bar */}
      {screen > 0 && screen < 8 && (
        <div aria-hidden="true" style={{ position: "fixed", top: 0, left: 0, right: 0, height: 3, background: "rgba(0,0,0,0.07)", zIndex: 200 }}>
          <div style={{ height: "100%", width: `${progress}%`, background: GRAD, transition: "width 0.4s ease" }} />
        </div>
      )}



      {/* Content */}
      <div ref={contentRef} style={{ maxWidth: 468, width: "100%", position: "relative", zIndex: 1, opacity: fade ? 1 : 0, transform: fade ? "translateY(0)" : "translateY(10px)", transition: "opacity 0.2s ease, transform 0.2s ease" }}>

        {screen > 0 && screen < 9 && (
          <button
            onClick={() => transition(screen - 1)}
            style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "none", border: "1px solid rgba(0,0,0,0.10)", borderRadius: 8, color: "#555555", fontSize: 13, fontFamily: "'Inter', sans-serif", fontWeight: 500, cursor: "pointer", padding: "8px 14px", marginBottom: 28, transition: "border-color 0.15s, color 0.15s" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#111111"; (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(0,0,0,0.22)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#555555"; (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(0,0,0,0.10)"; }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
            Back
          </button>
        )}

        {/* ── HOOK ──────────────────────────────────────────────────────── */}
        {screen === 0 && (
          <div style={{ textAlign: "center" }}>
            <div className="ryt-hook-1" style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 36 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9.5" stroke="url(#ryt-rg0)" strokeWidth="2.5"/>
                <circle cx="12" cy="12" r="3" fill="url(#ryt-rg0)"/>
                <defs>
                  <linearGradient id="ryt-rg0" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#00A6FB"/>
                    <stop offset="100%" stopColor="#00C853"/>
                  </linearGradient>
                </defs>
              </svg>
              <span style={{ fontSize: 11, fontFamily: "'Space Mono', monospace", textTransform: "uppercase", letterSpacing: "0.22em", color: TEAL }}>Ajyle AI</span>
            </div>

            <h1 tabIndex={-1} className="ryt-hook-2" style={{ fontSize: "clamp(28px, 7vw, 44px)", fontFamily: "'Manrope', sans-serif", fontWeight: 800, lineHeight: 1.12, letterSpacing: "-0.025em", color: T1, margin: "0 0 20px", textWrap: "balance" as React.CSSProperties["textWrap"] }}>
              How much is manual work costing your business?
            </h1>

            <p className="ryt-hook-3" style={{ fontSize: 17, lineHeight: 1.65, color: T3, margin: "0 0 48px", maxWidth: 320, marginLeft: "auto", marginRight: "auto", textWrap: "balance" as React.CSSProperties["textWrap"] }}>
              Seven quick questions, then your number.
            </p>

            <div className="ryt-hook-4" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
              <Btn onClick={() => transition(1)} wide>Calculate my number</Btn>
              <p style={{ fontSize: 12, color: T5, fontFamily: "'Inter', sans-serif" }}>No sign-up needed to see your result.</p>
            </div>
          </div>
        )}

        {/* ── RATE ──────────────────────────────────────────────────────── */}
        {screen === 1 && (
          <div>
            <StepLabel num={1} total={7} />
            <h1 tabIndex={-1} style={{ fontSize: 24, fontFamily: "'Manrope', sans-serif", fontWeight: 700, color: T1, margin: "0 0 8px", letterSpacing: "-0.016em" }}>
              What's your time worth?
            </h1>
            <p style={{ fontSize: 14, color: T3, margin: "0 0 28px", lineHeight: 1.6 }}>
              Pick your hourly rate below, or type your own.
            </p>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
              {[50, 75, 100, 150, 200].map((v) => {
                const sel = hourlyRate === v && !showCustomRate;
                return (
                  <button key={v} className={`ryt-rate-chip${sel ? " ryt-sel" : ""}`}
                    onClick={() => { setHourlyRate(v); setRateInput(String(v)); setShowCustomRate(false); }}
                    style={{ background: sel ? "rgba(0,99,153,0.07)" : "rgba(0,0,0,0.03)", border: `1px solid ${sel ? TEAL : "rgba(0,0,0,0.10)"}`, color: sel ? TEAL : T3, borderRadius: 8, padding: "11px 18px", fontSize: 14, fontFamily: "'Manrope', sans-serif", fontWeight: sel ? 600 : 400, cursor: "pointer" }}
                  >£{v}/hr</button>
                );
              })}
              <button className={`ryt-rate-chip${showCustomRate ? " ryt-sel" : ""}`}
                onClick={() => { setShowCustomRate(true); setRateInput(""); }}
                style={{ background: showCustomRate ? "rgba(0,99,153,0.07)" : "rgba(0,0,0,0.03)", border: `1px solid ${showCustomRate ? TEAL : "rgba(0,0,0,0.10)"}`, color: showCustomRate ? TEAL : T3, borderRadius: 8, padding: "11px 18px", fontSize: 14, fontFamily: "'Manrope', sans-serif", fontWeight: showCustomRate ? 600 : 400, cursor: "pointer" }}
              >Custom</button>
            </div>

            {showCustomRate && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(0,99,153,0.04)", border: "1px solid rgba(0,99,153,0.20)", borderRadius: 12, padding: "15px 20px", marginBottom: 8 }}>
                <span style={{ fontSize: 26, fontWeight: 700, color: TEAL, fontFamily: "'Space Mono', monospace" }}>£</span>
                <input type="number" value={rateInput} placeholder="0" autoFocus className="ryt-input"
                  onChange={(e) => { setRateInput(e.target.value); const v = parseInt(e.target.value); if (!isNaN(v) && v > 0) setHourlyRate(v); }}
                  style={{ background: "none", border: "none", outline: "none", fontSize: 26, fontWeight: 700, color: T1, fontFamily: "'Space Mono', monospace", flex: 1, minWidth: 0 }}
                />
                <span style={{ fontSize: 13, color: T4, whiteSpace: "nowrap" }}>/hour</span>
              </div>
            )}

            <p style={{ fontSize: 13, color: T4, margin: "16px 0 34px", lineHeight: 1.55 }}>Don't overthink this. A rough number works.</p>
            <Btn onClick={() => transition(2)}>Next →</Btn>
          </div>
        )}

        {/* ── TASKS ─────────────────────────────────────────────────────── */}
        {screen >= 2 && screen <= 7 && currentTask && (
          <div>
            <StepLabel num={screen} total={7} />
            <h1 tabIndex={-1} style={{ fontSize: 23, fontFamily: "'Manrope', sans-serif", fontWeight: 700, color: T1, margin: "0 0 6px", letterSpacing: "-0.012em" }}>
              {currentTask.label}
            </h1>
            <p style={{ fontSize: 14, color: T3, margin: "0 0 28px", lineHeight: 1.6 }}>
              {currentTask.description}
            </p>
            <p style={{ fontSize: 11, fontFamily: "'Space Mono', monospace", textTransform: "uppercase", letterSpacing: "0.14em", color: T4, margin: "0 0 12px" }}>
              Hours per week
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 36 }}>
              {HOUR_OPTIONS.map((opt) => {
                const sel = taskHours[currentTask.id] === opt.value;
                return (
                  <button key={opt.value} className={`ryt-hour-opt${sel ? " ryt-sel" : ""}`}
                    onClick={() => setTaskHours((p) => ({ ...p, [currentTask.id]: opt.value }))}
                    style={{
                      background:   sel ? "rgba(0,99,153,0.06)" : "rgba(0,0,0,0.018)",
                      borderTop:    `1px solid ${sel ? "rgba(0,99,153,0.22)" : "rgba(0,0,0,0.08)"}`,
                      borderRight:  `1px solid ${sel ? "rgba(0,99,153,0.22)" : "rgba(0,0,0,0.08)"}`,
                      borderBottom: `1px solid ${sel ? "rgba(0,99,153,0.22)" : "rgba(0,0,0,0.08)"}`,
                      borderLeft:   `3px solid ${sel ? TEAL : "transparent"}`,
                      color:        sel ? T1 : T2,
                      borderRadius: 10, padding: "17px 22px",
                      fontSize: 15, fontFamily: "'Inter', sans-serif",
                      fontWeight: sel ? 500 : 400,
                      textAlign: "left" as const,
                      display: "flex", justifyContent: "space-between", alignItems: "center",
                      cursor: "pointer",
                    }}
                  >
                    <span style={{ whiteSpace: "nowrap" }}>{opt.label}</span>
                    <span style={{ fontSize: 12, fontFamily: "'Space Mono', monospace", letterSpacing: "0.06em", color: T5, whiteSpace: "nowrap" }}>per week</span>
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
            <div style={{ display: "inline-flex", alignItems: "center", background: isZero ? "rgba(0,0,0,0.04)" : "rgba(232,72,85,0.07)", border: isZero ? `1px solid ${CARD_BDR}` : "1px solid rgba(232,72,85,0.18)", borderRadius: 999, padding: "6px 16px", marginBottom: 24 }}>
              <span style={{ fontSize: 12, fontFamily: "'Space Mono', monospace", textTransform: "uppercase", letterSpacing: "0.14em", color: isZero ? T3 : RED_TEXT }}>Your number</span>
            </div>

            <h1 tabIndex={-1} style={{ fontSize: 15, fontWeight: 400, fontFamily: "'Inter', sans-serif", color: T2, margin: "0 0 6px", lineHeight: 1.65, letterSpacing: 0, textWrap: "balance" as React.CSSProperties["textWrap"] }}>
              {isZero ? "Here's your number." : "You already knew some of this. Now you can see it."}
            </h1>
            <p style={{ fontSize: 15, color: T3, margin: "0 0 32px", lineHeight: 1.65, textWrap: "balance" as React.CSSProperties["textWrap"] }}>
              {isZero ? "Worked out from your hourly rate and the hours you picked." : "This is what your time on these six jobs costs your business every year."}
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, marginBottom: 6 }}>
              <ResultCard label="Hours / week"  value={totalWeekly.toFixed(1)}  suffix="hrs" tier={1} />
              <ResultCard label="Hours / month" value={totalMonthly.toFixed(1)} suffix="hrs" tier={2} />
            </div>
            <p style={{ fontSize: 11, fontFamily: "'Space Mono', monospace", color: T5, textAlign: "right", margin: "0 0 10px", letterSpacing: "0.04em" }}>
              {totalWeekly.toFixed(1)} hrs/week × 52 ÷ 12
            </p>
            <ResultCard label="Annual cost of these six jobs" value={`£${annualCost.toLocaleString("en-GB", { maximumFractionDigits: 0 })}`} tier={3} neutral={isZero} />

            {!isZero ? (
              <>
                <p style={{ fontSize: 14, color: T3, margin: "22px 0 40px", lineHeight: 1.65, fontStyle: "italic", textWrap: "balance" as React.CSSProperties["textWrap"] }}>Five short emails on where to start winning some of it back.</p>
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <Btn onClick={() => transition(9)} wide>Get the five emails{"\u00A0"}→</Btn>
                </div>
                <p style={{ fontSize: 14, color: T4, margin: "20px 0 0", lineHeight: 1.6, textWrap: "balance" as React.CSSProperties["textWrap"] }}>
                  {ESTIMATE_MSG}
                </p>
              </>
            ) : (
              // £0 result: no email series offered (Mark, 12 Dec 2026). Same call block and wording as the £0 state on /hidden-cost.
              <section aria-labelledby="ryt-call-h" style={{ background: "#F4F6FA", border: "1px solid rgba(0,0,0,0.10)", borderRadius: 14, padding: "24px 20px 24px", margin: "28px 0 0", textAlign: "left" }}>
                <p style={{ fontSize: 13, fontFamily: "'Space Mono', monospace", textTransform: "uppercase", letterSpacing: "0.1em", color: TEAL, margin: "0 0 12px", fontWeight: 700, lineHeight: 1.4 }}>
                  Free 30-minute call
                </p>
                <h2 id="ryt-call-h" style={{ fontSize: 26, fontFamily: "'Manrope', sans-serif", fontWeight: 800, color: T1, margin: "0 0 14px", lineHeight: 1.2, letterSpacing: "-0.02em", textWrap: "balance" as React.CSSProperties["textWrap"] }}>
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
                  style={{ background: GRAD, color: "#fff", padding: "17px 24px", minHeight: 56, borderRadius: 10, fontSize: 19, fontWeight: 700, fontFamily: "'Manrope', sans-serif", boxShadow: "0 4px 20px rgba(0,99,153,0.22)", letterSpacing: "0.2px", lineHeight: 1.2, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", textDecoration: "none" }}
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
              style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "none", border: "1px solid rgba(0,0,0,0.10)", borderRadius: 8, color: "#555555", fontSize: 13, fontFamily: "'Inter', sans-serif", fontWeight: 500, cursor: "pointer", padding: "8px 14px", marginBottom: 20, transition: "border-color 0.15s, color 0.15s" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#111111"; (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(0,0,0,0.22)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#555555"; (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(0,0,0,0.10)"; }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                <path d="M19 12H5M12 5l-7 7 7 7"/>
              </svg>
              Back
            </button>
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <h1 tabIndex={-1} style={{ fontSize: 22, fontFamily: "'Manrope', sans-serif", fontWeight: 800, color: "#111111", margin: 0, lineHeight: 1.2, letterSpacing: "-0.020em" }}>
                Reclaim Your Time
              </h1>
              <p style={{ fontSize: 13, color: "#006399", fontWeight: 500, fontFamily: "'Inter', sans-serif", margin: "3px 0 0", textWrap: "balance" as React.CSSProperties["textWrap"] }}>
                A short email series on winning hours back with AI.
              </p>
            </div>

            <div style={{ background: "#F4F6FA", border: "1px solid rgba(0,0,0,0.07)", borderRadius: 14, padding: "22px 22px 24px", marginBottom: 24 }}>
              <p style={{ fontSize: 15, color: T1, margin: "0 0 14px", lineHeight: 1.65, textWrap: "pretty" as React.CSSProperties["textWrap"] }}>
                You've seen your number. {totalMonthly.toFixed(1)} hours a month on these six jobs. Some of it, AI could help with. Some of it still needs you.
              </p>
              <p style={{ fontSize: 14, color: T2, margin: "0 0 14px", lineHeight: 1.65, textWrap: "pretty" as React.CSSProperties["textWrap"] }}>
                I'm Ade. Over the next few days I'll send you five short emails, one area at a time: your inbox, meetings, proposals, research, and the small set-up habits that make AI outputs actually usable.
              </p>
              <p style={{ fontSize: 14, color: T2, margin: "0 0 20px", lineHeight: 1.65, textWrap: "pretty" as React.CSSProperties["textWrap"] }}>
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
                  <p style={{ fontSize: 15, color: T1, background: "rgba(0,99,153,0.06)", border: "1px solid rgba(0,99,153,0.20)", borderRadius: 12, padding: "18px 20px", margin: "0 auto 16px", lineHeight: 1.6, maxWidth: 360, textAlign: "left", textWrap: "pretty" as React.CSSProperties["textWrap"] }}>
                    {PENDING_MSG}
                  </p>
                )}
              </div>
              {!pending && (
                <>
                  <p style={{ fontSize: 14, color: T3, margin: "0 0 18px", lineHeight: 1.6 }}>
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
                  <p style={{ fontSize: 14, color: RED_TEXT, margin: "0 auto 12px", lineHeight: 1.55, maxWidth: 360, textWrap: "pretty" as React.CSSProperties["textWrap"] }}>
                    {submitProblem === "email" ? EMAIL_ERROR_MSG : SERVER_ERROR_MSG}
                  </p>
                )}
              </div>
              <p style={{ fontSize: 12, color: T5 }}>Unsubscribe any time.</p>
              <p style={{ fontSize: 12, color: T5, marginTop: 8 }}>
                <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" style={{ color: T3, textDecoration: "underline" }}>Privacy policy<span className="ryt-sr"> (opens in a new tab)</span></a>
              </p>
            </div>
          </div>
        )}

        {/* ── CONFIRMATION ──────────────────────────────────────────────── */}
        {screen === 9 && submitted && (
          <div style={{ textAlign: "center" }}>
            <div className="ryt-check-anim" style={{ width: 48, height: 48, borderRadius: "50%", background: "rgba(0,99,153,0.08)", border: "1px solid rgba(0,99,153,0.18)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#006399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5"/>
              </svg>
            </div>

            <h1 tabIndex={-1} style={{ fontSize: 34, fontFamily: "'Manrope', sans-serif", fontWeight: 800, color: T1, margin: "0 0 14px", letterSpacing: "-0.026em" }}>You're in.</h1>

            <div style={{ display: "inline-flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: "2px 8px", background: "rgba(0,99,153,0.06)", border: "1px solid rgba(0,99,153,0.14)", borderRadius: 999, padding: "8px 18px", marginBottom: 28 }}>
              <span style={{ fontSize: 12, fontFamily: "'Space Mono', monospace", color: TEAL, letterSpacing: "0.04em", whiteSpace: "nowrap" }}>Email one</span>
              <span aria-hidden="true" style={{ color: T5, fontSize: 12 }}>·</span>
              <span style={{ fontSize: 12, fontFamily: "'Space Mono', monospace", color: T3, letterSpacing: "0.04em", whiteSpace: "nowrap" }}>Landing in your inbox</span>
            </div>

            <div style={{ background: "rgba(232,72,85,0.05)", border: "1px solid rgba(232,72,85,0.20)", borderRadius: 14, padding: "28px 24px 24px", marginBottom: 24, boxShadow: "0 8px 36px rgba(232,72,85,0.10)" }}>
              <div style={{ fontSize: 12, fontFamily: "'Space Mono', monospace", textTransform: "uppercase", letterSpacing: "0.12em", color: RED_TEXT, marginBottom: 14, lineHeight: 1.4, textWrap: "balance" as React.CSSProperties["textWrap"] }}>
                Annual cost of these six jobs
              </div>
              <div style={{ fontSize: "clamp(44px, 11vw, 60px)", fontWeight: 700, fontFamily: "'Space Mono', monospace", color: RED, letterSpacing: "-0.025em", lineHeight: 1, marginBottom: 12 }}>
                £{annualCost.toLocaleString("en-GB", { maximumFractionDigits: 0 })}
              </div>
              <div style={{ fontSize: 12, color: T4, fontFamily: "'Inter', sans-serif" }}>in time spent on manual work</div>
            </div>

            <p style={{ fontSize: 14, color: T3, margin: "0 0 12px", lineHeight: 1.7, maxWidth: 340, marginLeft: "auto", marginRight: "auto" }}>
              Hold that number. Email one starts with the easiest area to reclaim first.
            </p>
            <p style={{ fontSize: 11, fontFamily: "'Space Mono', monospace", color: T5, letterSpacing: "0.06em" }}>
              Check your inbox. If it doesn't arrive, look in Promotions or spam.
            </p>
          </div>
        )}

      </div>

      {/* Footer */}
      {/* In the page flow (as on /hidden-cost), so it never sits on top of the form on short screens */}
      <p style={{ marginTop: 36, marginBottom: 0, textAlign: "center", fontSize: 11, color: T5, fontFamily: "'Space Mono', monospace", letterSpacing: "0.06em" }}>
        ajyle.ai/reclaimyourtime
      </p>
    </div>
  );
}
