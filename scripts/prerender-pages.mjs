// Writes a static copy of dist/index.html for pages that need their own
// <head> (title, description, canonical, social preview tags). The React app
// still loads and runs on top, so behaviour is identical. Without this, a
// single-page app serves the home page tags to link-preview crawlers.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const ORIGIN = "https://www.ajyle.ai";

// Prices for structured data come from the same file the page renders from.
const PR = JSON.parse(readFileSync(join("src", "site", "pricing.json"), "utf8"));

const ORG_REF = { "@id": `${ORIGIN}/#organization` };
const ORG = {
  "@type": "ProfessionalService",
  "@id": `${ORIGIN}/#organization`,
  name: "Ajyle AI",
  legalName: "ALC Limited",
  url: `${ORIGIN}/`,
  logo: `${ORIGIN}/icon-512.png`,
};
const crumbs = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${ORIGIN}${path}` })),
});
const offer = (name, build, support, url) => ({
  "@type": "Offer",
  name,
  url,
  priceCurrency: "GBP",
  price: String(build),
  priceSpecification: [
    { "@type": "PriceSpecification", name: "Package price", price: String(build), priceCurrency: "GBP" },
    {
      "@type": "UnitPriceSpecification",
      name: "Monthly support after the first 30 days",
      price: String(support),
      priceCurrency: "GBP",
      unitCode: "MON",
    },
  ],
});

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const PAGES = [
  {
    route: "hidden-cost",
    // Same calculator as /reclaimyourtime, which is the main version for search
    canonical: `${ORIGIN}/reclaimyourtime`,
    title: "Hidden Cost Audit | What Is Manual Work Costing You?",
    description:
      "Answer seven quick questions and get one number: what manual work costs your business each year. Free, private, and nothing is saved.",
    ogTitle: "Hidden Cost Audit: what is manual work costing your business?",
    image: `${ORIGIN}/hidden-cost/og-image.png`,
    imageAlt: "Hidden Cost Audit from Ajyle AI. Seven quick questions, then your number.",
    noscript:
      "The Hidden Cost Audit needs JavaScript to calculate your number. Please turn it on, or visit ajyle.ai to get in touch.",
  },
  {
    route: "pace",
    title: "How PACE Works | Ajyle AI",
    description:
      "PACE brings AI into your business one process at a time: Prepare, Act, Check, Embed. Guardrails first, and numbers to show it worked.",
    ogTitle: "How PACE Works: one process at a time, with the guardrails set first",
    image: `${ORIGIN}/og-image.png`,
    imageAlt: "Ajyle AI. AI you can stand behind.",
    noscript: "This page needs JavaScript. Please turn it on, or visit ajyle.ai/lets-talk to get in touch.",
    siteFonts: true,
  },
  {
    route: "about",
    title: "About Ajyle AI | Ade Shokoya",
    description:
      "Ajyle AI is led by Ade Shokoya, who has spent over 20 years in change management. Since 2024, all of that work has been on AI.",
    ogTitle: "About Ajyle AI: you know your business, we bring what's worked elsewhere",
    image: `${ORIGIN}/og-image.png`,
    imageAlt: "Ajyle AI. AI you can stand behind.",
    noscript: "This page needs JavaScript. Please turn it on, or visit ajyle.ai/lets-talk to get in touch.",
    siteFonts: true,
  },
  {
    route: "lets-talk",
    title: "Contact Us | Ajyle AI",
    description:
      "Book a free 30-minute call, or send a message. Tell us the problem in your own words and get a straight answer on whether we can help.",
    ogTitle: "Contact Ajyle AI: book a free 30-minute call or send a message",
    image: `${ORIGIN}/og-image.png`,
    imageAlt: "Ajyle AI. AI you can stand behind.",
    noscript: "This page needs JavaScript. Please turn it on to book a call or send a message.",
    siteFonts: true,
  },
  {
    route: "training",
    title: "AI Training for Teams | Ajyle AI",
    description:
      "Half-day or full-day AI workshops shaped around your team's tools, workflows and AI policy, with a check-in 30 days later. From £1,200.",
    ogTitle: "AI Training for Teams, shaped around your tools and AI policy",
    image: `${ORIGIN}/og-image.png`,
    imageAlt: "Ajyle AI. AI you can stand behind.",
    noscript: "This page needs JavaScript. Please turn it on, or visit ajyle.ai/lets-talk to get in touch.",
    siteFonts: true,
  },
  {
    route: "reclaimyourtime",
    title: "What Is Manual Work Costing You? | Ajyle AI",
    description:
      "Answer seven quick questions about your week and see what manual work costs your business each year. Free, and no signup needed to see your number.",
    ogTitle: "Reclaim Your Time: what is manual work costing your business?",
    image: `${ORIGIN}/reclaimyourtime/og-image.png`,
    imageAlt: "Reclaim Your Time from Ajyle AI. Seven quick questions, then your number.",
    noscript:
      "This calculator needs JavaScript to work out your number. Please turn it on, or visit ajyle.ai to get in touch.",
  },
  {
    route: "your-ai-team",
    title: "Your AI Team: weekly admin off your plate | Ajyle AI",
    description:
      "Hand off proposals, follow-ups and the inbox to an AI team that drafts in your voice. See every package, part by part, then book a free call.",
    ogTitle: "Your AI Team: hand off the weekly admin, keep the final say",
    ogDescription:
      "Three packages, each shown part by part with its price. Built in your own accounts, in your voice, waiting for your yes.",
    image: `${ORIGIN}/your-ai-team/og-image.png`,
    imageAlt: "Your AI Team by Ajyle AI: Your PA, Your Core Team and Your Full Team",
    noscript: "This page needs JavaScript. Please turn it on, or book a free call at ajyle.ai/book.",
    siteFonts: true,
    extraLd: () => {
      const url = `${ORIGIN}/your-ai-team`;
      return [
        {
          "@type": "Service",
          "@id": `${url}#service`,
          name: "Your AI Team",
          description:
            "Your AI team set up in your accounts and your name, drafting in your voice, with 30 days' support and a strategy call at day 30.",
          provider: ORG_REF,
          areaServed: { "@type": "Country", name: "United Kingdom" },
          url,
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: "Your AI Team packages",
            itemListElement: [
              offer("Your PA", PR.pa.build, PR.pa.support, `${url}#your-pa`),
              offer("Your Core Team", PR.core.build, PR.core.support, `${url}#your-core-team`),
              offer("Your Full Team", PR.full.build, PR.full.support, `${url}#your-full-team`),
            ],
          },
        },
        crumbs([["Home", "/"], ["Your AI Team", "/your-ai-team"]]),
      ];
    },
  },
  {
    route: "terms",
    title: "Terms | Ajyle AI",
    description:
      "What our Your AI Team guarantee covers, when it starts and what happens if we miss it, in plain words. Given by ALC Limited, trading as Ajyle AI.",
    ogTitle: "Terms | Ajyle AI",
    image: `${ORIGIN}/og-home.png`,
    imageAlt:
      "Ajyle AI: Hand off the weekly work. Stay the person in charge. A founder relaxes in an armchair as drafts arrive on their phone for a yes.",
    noscript: "This page needs JavaScript. Please turn it on to read our terms.",
    siteFonts: true,
    extraLd: () => [crumbs([["Home", "/"], ["Terms", "/terms"]])],
  },
  {
    route: "privacy-policy",
    title: "Privacy Policy | Ajyle AI",
    description:
      "How Ajyle AI collects, uses and protects your personal data, and the rights you have under UK GDPR.",
    ogTitle: "Privacy Policy | Ajyle AI",
    image: `${ORIGIN}/og-image.png`,
    imageAlt: "Ajyle AI. AI you can stand behind.",
    noscript: "This page needs JavaScript. Please turn it on to read our privacy policy.",
    siteFonts: true,
  },
];

const html = readFileSync(join("dist", "index.html"), "utf8");

for (const p of PAGES) {
  const url = `${ORIGIN}/${p.route}`;
  let out = html
    .replace(/<title>[\s\S]*?<\/title>/, "")
    .replace(/<meta name="(title|description|keywords|robots)"[^>]*>/g, "")
    .replace(/<link rel="canonical"[^>]*>/g, "")
    .replace(/<meta property="og:[^"]*"[^>]*>/g, "")
    .replace(/<meta name="twitter:[^"]*"[^>]*>/g, "")
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "")
    .replace(/\s*<!-- Homepage hero[^>]*-->\s*<link [^>]*data-home-only[^>]*>/, "");

  const webPage = {
    "@type": "WebPage",
    "@id": `${p.canonical || url}#webpage`,
    name: p.title,
    description: p.description,
    url: p.canonical || url,
    inLanguage: "en-GB",
    isPartOf: { "@type": "WebSite", "@id": `${ORIGIN}/#website`, name: "Ajyle AI", url: `${ORIGIN}/` },
    publisher: ORG_REF,
  };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [ORG, webPage, ...(p.extraLd ? p.extraLd() : [])],
  };
  const ogDesc = p.ogDescription || p.description;

  const head = `
    <title>${esc(p.title)}</title>
    <meta name="title" content="${esc(p.title)}" />
    <meta name="description" content="${esc(p.description)}" />
    <meta name="robots" content="${p.robots || "index, follow, max-image-preview:large"}" />
    <link rel="canonical" href="${p.canonical || url}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${p.canonical || url}" />
    <meta property="og:site_name" content="Ajyle AI" />
    <meta property="og:locale" content="en_GB" />
    <meta property="og:title" content="${esc(p.ogTitle)}" />
    <meta property="og:description" content="${esc(ogDesc)}" />
    <meta property="og:image" content="${p.image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(p.imageAlt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(p.ogTitle)}" />
    <meta name="twitter:description" content="${esc(ogDesc)}" />
    <meta name="twitter:image" content="${p.image}" />
    <meta name="twitter:image:alt" content="${esc(p.imageAlt)}" />
    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  `;
  out = out.replace("</head>", `${head}</head>`);
  out = out.replace('<div id="root"></div>', `<div id="root"></div>\n    <noscript><p style="font:18px/1.6 sans-serif;padding:24px;max-width:480px;margin:0 auto">${esc(p.noscript)}</p></noscript>`);

  const dir = join("dist", p.route);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), out);
  console.log(`prerendered /${p.route}`);
}

// A real "not found" page. With no catch-all rewrite in vercel.json, Vercel
// serves this file with a 404 status for any address the site doesn't have,
// and the app shows NotFoundPage on it.
{
  let out = html
    .replace(/<title>[\s\S]*?<\/title>/, "<title>Page not found | Ajyle AI</title>")
    .replace(/<meta name="(title|description|robots)"[^>]*>/g, "")
    .replace(/<link rel="canonical"[^>]*>/g, "")
    .replace(/<meta property="og:[^"]*"[^>]*>/g, "")
    .replace(/<meta name="twitter:[^"]*"[^>]*>/g, "")
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "")
    .replace(/\s*<!-- Homepage hero[^>]*-->\s*<link [^>]*data-home-only[^>]*>/, "");
  out = out.replace("</head>", `    <meta name="robots" content="noindex" />\n  </head>`);
  writeFileSync(join("dist", "404.html"), out);
  console.log("wrote /404.html (noindex)");
}
