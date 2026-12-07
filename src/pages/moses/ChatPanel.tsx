import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { chat, type ChatAnswer } from "./copy";

// Scripted demo chat. Runs entirely in the browser: no network calls, no
// cookies, no storage. Messages live in component state and vanish on reload.

type Message = { from: "bot" | "you"; text: string; link?: ChatAnswer["link"] };

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function findAnswer(question: string): ChatAnswer {
  const q = question.toLowerCase();
  for (const topic of chat.topics) {
    const hit = topic.keywords.some((k) =>
      /^\w/.test(k) ? new RegExp(`\\b${escapeRe(k)}`).test(q) : q.includes(k),
    );
    if (hit) return topic.answer;
  }
  return chat.fallback;
}

function answerFor(topicId: string): ChatAnswer {
  return chat.topics.find((t) => t.id === topicId)?.answer ?? chat.fallback;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ChatPanel() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Message[]>([{ from: "bot", text: chat.greeting }]);
  const [typing, setTyping] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const wasOpen = useRef(false);

  const titleId = useId();
  const noticeId = useId();
  const inputId = useId();

  // Focus into the panel on open; back to the launcher on close.
  useEffect(() => {
    if (open) {
      const finePointer = window.matchMedia("(pointer: fine)").matches;
      // On touch screens, don't pop the keyboard up straight away.
      (finePointer ? inputRef.current : closeRef.current)?.focus();
    } else if (wasOpen.current) {
      launcherRef.current?.focus();
    }
    wasOpen.current = open;
  }, [open]);

  // Keep the newest message in view.
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const reply = (question: string, answer: ChatAnswer) => {
    setMessages((m) => [...m, { from: "you", text: question }]);
    setTyping(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, { from: "bot", text: answer.text, link: answer.link }]);
    }, 450);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = draft.trim().slice(0, 300);
    if (!q) return;
    setDraft("");
    reply(q, findAnswer(q));
  };

  // Escape closes; Tab stays inside the panel while it's open.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      setOpen(false);
      return;
    }
    if (e.key !== "Tab" || !panelRef.current) return;
    const items: HTMLElement[] = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const ring = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-navy";

  return (
    <>
      {!open && (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          className="fixed right-4 bottom-4 z-40 inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-navy px-5 font-display text-[15px] font-semibold text-white shadow-[0_8px_24px_rgba(28,45,92,0.28)] transition-colors hover:bg-[#2E4175] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-teal sm:right-6 sm:bottom-6"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          {chat.launcher}
        </button>
      )}

      {open && (
        <>
          <div className="fixed inset-0 z-40 bg-navy/30" aria-hidden="true" onClick={() => setOpen(false)} />
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={noticeId}
            onKeyDown={onKeyDown}
            className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col overflow-hidden rounded-t-2xl border border-line bg-white font-sans-brand text-navy shadow-[0_16px_48px_rgba(28,45,92,0.25)] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:max-h-[min(620px,calc(100dvh-48px))] sm:w-[400px] sm:rounded-2xl"
          >
            <div className="flex items-center justify-between gap-3 bg-navy px-5 py-4 text-white">
              <h2 id={titleId} className="font-display text-base font-semibold">
                {chat.title}
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label={chat.close}
                className="grid h-11 w-11 place-items-center rounded-full text-white transition-colors hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-offset-0 focus-visible:outline-teal"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <p id={noticeId} className="border-b border-line bg-[#EEF2FA] px-5 py-2.5 text-[13px] leading-snug text-slate">
              {chat.notice}
            </p>

            <div ref={logRef} role="log" aria-live="polite" aria-label="Chat messages" className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.from === "you" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[15px] leading-[1.55] ${
                      m.from === "you" ? "rounded-br-sm bg-navy text-white" : "rounded-bl-sm bg-cloud text-navy"
                    }`}
                  >
                    <span className="sr-only">{m.from === "you" ? "You said: " : "Answer: "}</span>
                    {m.text}
                    {m.link && (
                      <a
                        href={m.link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`mt-2 block font-display text-sm font-semibold text-navy underline decoration-teal decoration-2 underline-offset-4 ${ring}`}
                      >
                        {m.link.label}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    )}
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start" aria-hidden="true">
                  <div className="flex gap-1 rounded-2xl rounded-bl-sm bg-cloud px-4 py-3.5">
                    <span className="h-2 w-2 rounded-full bg-slate motion-safe:animate-pulse" />
                    <span className="h-2 w-2 rounded-full bg-slate motion-safe:animate-pulse [animation-delay:150ms]" />
                    <span className="h-2 w-2 rounded-full bg-slate motion-safe:animate-pulse [animation-delay:300ms]" />
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-line px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
              <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Suggested questions">
                {chat.chips.map((c) => (
                  <button
                    key={c.topic}
                    type="button"
                    onClick={() => reply(c.label, answerFor(c.topic))}
                    className={`min-h-[36px] rounded-full border border-line-strong bg-white px-3.5 text-[13px] font-semibold text-navy transition-colors hover:border-navy hover:bg-cloud ${ring}`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <form onSubmit={onSubmit} className="flex items-center gap-2">
                <label htmlFor={inputId} className="sr-only">
                  {chat.inputLabel}
                </label>
                <input
                  ref={inputRef}
                  id={inputId}
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  maxLength={300}
                  autoComplete="off"
                  placeholder={chat.inputPlaceholder}
                  className="min-h-[48px] min-w-0 flex-1 rounded-lg border border-line-strong bg-white px-3.5 text-base text-navy placeholder:text-slate focus:border-navy focus:outline-2 focus:outline-offset-0 focus:outline-navy"
                />
                <button
                  type="submit"
                  aria-label={chat.send}
                  className={`grid h-12 w-12 flex-none place-items-center rounded-lg bg-green text-navy transition-colors hover:bg-green-dark ${ring}`}
                >
                  <Send className="h-5 w-5" aria-hidden="true" />
                </button>
              </form>
            </div>
          </div>
        </>
      )}
    </>
  );
}
