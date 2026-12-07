// Final page copy: Cee, with Mark's review applied by Eva, Quinn PASS.
// Source: /home/claude/work/final-page-copy.md, put in word for word.
// Placeholders in square brackets stay exactly as written until Ade confirms them.
//
// Exception: the chat wording (chat.greeting, chat.chips, chat.topics,
// chat.fallback) is Winston's, built from this copy; Quinn's fixes applied by Eva.
//
// Demo page for /moses. Every word on the page lives in this file, so copy can
// be swapped without touching the layout in MosesDemo.tsx. Keep the shape of
// each object the same when swapping text in.

export const BOOK_URL = "https://ajyle.ai/book";

export const meta = {
  // Also used in scripts/prerender-pages.mjs (keep the two in step)
  title: "Beginners' AI Bootcamp for Small Business Owners | Ajyle AI",
  description:
    "A two-day live online AI bootcamp for beginners running a small business. Get AI drafting your own emails and proposals, and check every word yourself.",
};

export const banner =
  "Demo page built live by Ajyle AI's team. Dates, details and images are examples only.";

// The text link under both "Book your seat" buttons swaps by date (UK time).
export const notSureLink = {
  // The taster link shows up to and including this date
  tasterUntil: "2027-01-14",
  taster: {
    text: "Not sure yet? Come to the free 60-minute taster on Thursday 14 January.",
    href: "#taster-demo",
  },
  call: {
    text: "Not sure it's the right step? Book a free 30-minute AI Consultation Call.",
    href: BOOK_URL,
  },
};

export const hero = {
  eyebrow: "Two-day live online bootcamp for AI beginners",
  h1: "From Tried It to Using It",
  subline: "Drafts that sound like you, on your real work. You check every word.",
  supporting: "Two live days getting AI to help with your real work, like replying to emails and tidying up call notes.",
  // Shown as a strip; the layout splits it at " | "
  details: "Thursday 28 and Friday 29 January 2027 | 10:00 to 15:00 UK time | 20 seats",
  button: "Book your seat",
};

export const problem = {
  h2: "You've had a go. It didn't fit.",
  paragraphs: [
    "You asked ChatGPT, or something like it, to help with an email. What came back sounded nothing like you, so you rewrote it yourself and stopped opening it.",
    "Meanwhile the replies and follow-ups keep piling up. What's been missing is the brief: telling AI who you're writing to and how you'd actually say it. Then knowing how far to trust what comes back.",
  ],
};

export const days = {
  h2: "Two days, built around your business",
  items: [
    {
      label: "Day 1",
      title: "First wins, safely",
      body: "A real draft from your own business in the first hour. Then the brief that gets a usable answer, how to spot when AI gets something wrong, and what's safe to put in and what stays out.",
    },
    {
      label: "Day 2",
      title: "Make it repeatable",
      body: "Turn messy notes into a clean document, set up a reusable assistant for a task you do every week, and map one workflow on a single page, marking the points where you make the call. Then a clinic for whichever task you're stuck on, and your 30-day plan.",
    },
  ],
};

export const leaveWith = {
  h2: "What you'll be able to do by Friday afternoon",
  items: [
    "Write clear instructions that get AI drafting your own emails, posts and proposals",
    "Turn messy notes or a voice memo into a clean summary or action list",
    "Check what AI gives you, spot when it's wrong and fix it before anything goes out",
    "Know what's safe to put into an AI tool and what to keep out",
    "Set up a reusable AI assistant for a task you do every week",
    "Follow a 30-day plan built around three tasks from your own business",
  ],
};

export const howItWorks = {
  h2: "You check everything. Help is in the room.",
  paragraphs: [
    "Everything runs on your own business, live. Ade Shokoya leads both days and checks each build as you go. That's why there are 20 seats.",
    "AI gets things wrong sometimes. So checking its work is something you practise on day 1, and nothing it writes goes anywhere until you've read it.",
  ],
};

export const included = {
  h2: "What's included",
  items: [
    "Two live days, 10:00 to 15:00 UK time",
    "Pre-work before day 1, 30 minutes at most",
    "A 45 to 60-minute follow-up clinic about two weeks later",
    "Replays for 30 days",
    "A one-page prompt card",
  ],
  priceLabel: "Price",
  price: "[PRICE]",
};

export const fit = {
  h2: "Is this for you?",
  forTitle: "It's for you if:",
  forItems: [
    "You run a small business on your own, or with a team of up to 10",
    "You've tried ChatGPT or a similar tool and the answers didn't fit",
    "You want it working on real tasks this month, with you checking what goes out",
  ],
  notTitle: "It's not for you if:",
  notItems: [
    "You want AI making decisions or sending things with nobody checking",
    "You're after a technical course on how AI works under the bonnet",
    "You can't join most of both days live",
  ],
};

export const guarantee = {
  h2: "[GUARANTEE HEADING]",
  body: "[GUARANTEE]",
};

export const faq = {
  h2: "Questions",
  items: [
    {
      q: "I've barely used AI. Is this too advanced?",
      a: "No. It's built for people who've had a go and want to use it on their own work. No technical background needed.",
    },
    {
      q: "Which AI tool do I need?",
      a: "[TOOL REQUIREMENTS]",
    },
    {
      q: "What if I miss part of a day?",
      a: "You'll have the replays for 30 days to catch up. The live help only happens on the day, so join live if you can.",
    },
    {
      q: "Is it safe to put my business information into AI?",
      a: "It depends on the information, and it's covered on day 1. You'll leave knowing what's fine to put into an AI tool and what to keep out.",
    },
    {
      q: "I'm not sure this is the right next step for me.",
      a: "Book a free 30-minute AI Consultation Call for straight advice on where AI could help your business, and whether these two days fit.",
    },
  ],
  button: "Book a free call",
  buttonHref: BOOK_URL,
};

export const finalCta = {
  h2: "Bring the task you'd most like off your plate",
  body: "Two live days on it, in your own business, and a 30-day plan for what comes next. Booking closes at 17:00 UK time on Tuesday 26 January, or earlier if all 20 seats go.",
  button: "Book your seat",
};

export const footer = {
  privacy: "Privacy policy",
  copyright: "© 2026 Ajyle AI. All rights reserved.",
};

// Alt text (Winston's) for the flat on-brand SVG illustrations in public/moses/.
export const images = {
  hero: {
    src: "/moses/hero.svg",
    alt: "Illustration of a laptop showing an AI draft beside a panel of ticked checks",
  },
  work: {
    src: "/moses/work.svg",
    alt: "Illustration of scattered notes and a voice memo flowing into one neat document",
  },
  check: {
    src: "/moses/check.svg",
    alt: "Illustration of a draft being reviewed, with a tick and a shield to show it has been checked",
  },
};

export type ChatAnswer = { text: string; link?: { href: string; label: string } };

export const chat = {
  launcher: "Ask about the bootcamp",
  title: "Ask about the bootcamp",
  notice: "Demo chat: answers are pre-written, nothing you type is saved or sent.",
  greeting: "Hi. Pick a question below or type your own. I can answer from what's on this page.",
  inputLabel: "Type your question",
  inputPlaceholder: "Ask about dates, price or tools",
  send: "Send",
  close: "Close chat",
  chips: [
    { label: "When is it?", topic: "dates" },
    { label: "How much is it?", topic: "price" },
    { label: "I've barely used AI. Is that OK?", topic: "beginner" },
    { label: "What if I miss part of a day?", topic: "recordings" },
    { label: "Is it safe to put my business information into AI?", topic: "privacy" },
  ],
  // Order matters: the first topic whose keyword starts a word in the question
  // wins, so the broad date words sit last.
  topics: [
    {
      id: "price",
      keywords: ["price", "cost", "how much", "fee", "pay", "£", "include"],
      answer: {
        text: "Price: [PRICE]. It includes two live days (10:00 to 15:00 UK time), pre-work of 30 minutes at most, a 45 to 60-minute follow-up clinic about two weeks later, replays for 30 days and a one-page prompt card.",
      },
    },
    {
      id: "taster",
      keywords: ["taster", "free session", "try first", "sample"],
      answer: {
        text: "There's a free 60-minute taster on Thursday 14 January. If that date has passed, or you'd rather talk it through, book a free 30-minute AI Consultation Call.",
        link: { href: BOOK_URL, label: "Book a free call" },
      },
    },
    {
      id: "recordings",
      keywords: ["record", "replay", "miss", "catch up", "video"],
      answer: { text: "You'll have the replays for 30 days to catch up. The live help only happens on the day, so join live if you can." },
    },
    {
      id: "beginner",
      keywords: ["beginner", "experience", "new to", "never used", "barely", "advanced", "first time", "basic", "technical", "skill"],
      answer: { text: "It's built for people who've had a go and want to use it on their own work. No technical background needed." },
    },
    {
      id: "tools",
      keywords: ["tool", "chatgpt", "claude", "copilot", "gemini", "software", "laptop"],
      answer: { text: "Which AI tool you need: [TOOL REQUIREMENTS]" },
    },
    {
      id: "privacy",
      keywords: ["data", "privacy", "safe", "secure", "gdpr", "confidential", "information"],
      answer: { text: "It depends on the information, and it's covered on day 1. You'll leave knowing what's fine to put into an AI tool and what to keep out." },
    },
    {
      id: "seats",
      keywords: ["seat", "places", "spaces", "group size", "full", "who leads", "ade"],
      answer: { text: "There are 20 seats. Ade Shokoya leads both days and checks each build as you go." },
    },
    {
      id: "fit",
      keywords: ["for me", "right for", "suit", "who is it", "small business"],
      answer: {
        text: "It's for you if you run a small business on your own or with a team of up to 10, and you've tried ChatGPT or a similar tool and the answers didn't fit.",
      },
    },
    {
      id: "outcomes",
      keywords: ["learn", "leave with", "outcome", "able to", "cover", "day 1", "day 2", "day one", "day two", "save", "what will", "what do i get"],
      answer: {
        text: "By Friday afternoon you'll be able to write clear instructions that get AI drafting your own emails, posts and proposals; turn messy notes or a voice memo into a clean summary or action list; check what AI gives you, spot when it's wrong and fix it before anything goes out; know what's safe to put into an AI tool and what to keep out; set up a reusable AI assistant for a task you do every week; and follow a 30-day plan built around three tasks from your own business.",
      },
    },
    {
      id: "dates",
      keywords: ["date", "when", "january", "thursday", "friday", "schedule", "how long", "close", "deadline"],
      answer: {
        text: "Thursday 28 and Friday 29 January 2027, 10:00 to 15:00 UK time, live online. Booking closes at 17:00 UK time on Tuesday 26 January, or earlier if all 20 seats go.",
      },
    },
  ],
  fallback: {
    text: "I can only answer from what's on this page. For straight advice on where AI could help your business, book a free 30-minute AI Consultation Call.",
    link: { href: BOOK_URL, label: "Book a free call" },
  } as ChatAnswer,
};
