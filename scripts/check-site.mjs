// Runs after the build. Fails the build if a rule the team agreed would be
// broken on the live site. Each check prints what it looked at.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const fail = [];
const ok = (m) => console.log(`check ok: ${m}`);

// 1. Every route in App.tsx is served as a real file (there is no catch-all
//    rewrite, so a missing file would be a 404).
const app = readFileSync(join("src", "App.tsx"), "utf8");
const routes = [...app.matchAll(/<Route path="(\/[^"*]*)" element={<(?!Navigate)/g)].map((m) => m[1]);
for (const r of routes) {
  const file = r === "/" ? join("dist", "index.html") : join("dist", r.slice(1), "index.html");
  if (!existsSync(file)) fail.push(`route ${r} has no prerendered file (${file})`);
}
if (!existsSync(join("dist", "404.html"))) fail.push("dist/404.html is missing");
ok(`${routes.length} routes have a file: ${routes.join(", ")}`);

// 2. "Terms apply" must resolve: the guarantee link target exists on /terms.
const kit = readFileSync(join("src", "site", "kit.tsx"), "utf8");
const terms = readFileSync(join("src", "site", "TermsPage.tsx"), "utf8");
const href = (kit.match(/termsHref: "([^"]+)"/) || [])[1];
if (href !== "/terms#guarantee") fail.push(`guarantee link points to ${href}, expected /terms#guarantee`);
if (!/id="guarantee"/.test(terms)) fail.push('TermsPage has no id="guarantee"');
if (!routes.includes("/terms")) fail.push("/terms is not routed");
ok("Terms apply resolves to /terms#guarantee");

// 3. Line 1 of the guarantee never appears without line 2: the wording lives
//    only in kit.tsx, inside one component.
const siteFiles = readdirSync(join("src", "site")).filter((f) => f.endsWith(".tsx"));
for (const f of siteFiles) {
  if (f === "kit.tsx") continue;
  const s = readFileSync(join("src", "site", f), "utf8");
  if (s.includes("a working PA within 3 working days, or a free month")) fail.push(`${f} types guarantee line 1 outside GuaranteeBlock`);
}
ok("guarantee wording appears only in GuaranteeBlock");

// 4. No VAT wording anywhere a visitor or crawler sees it (ALC Limited is not VAT registered).
const visible = [
  ...siteFiles.map((f) => join("src", "site", f)),
  join("src", "pages", "PrivacyPolicy.tsx"),
  join("scripts", "prerender-pages.mjs"),
  "index.html",
];
for (const f of visible) {
  const s = readFileSync(f, "utf8");
  if (/\bVAT\b/.test(s)) fail.push(`${f} mentions VAT`);
}
ok("no VAT wording in pages or meta");

// 5. No em dashes in anything a visitor sees, and no internal markers rendered.
for (const f of [...visible, join("src", "site", "pricing.ts")]) {
  const s = readFileSync(f, "utf8");
  if (s.includes("—")) fail.push(`${f} contains an em dash`);
  // Markers may sit in code comments only, never in JSX text or strings.
  const code = s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/^\s*\/\/.*$/gm, "");
  if (/\[(CHECK|PENDING|Module|MASTER|LINK)\b/.test(code)) fail.push(`${f} has an internal [marker] outside a comment`);
}
ok("no em dashes and no internal markers");

// 6. Every pound figure a visitor can see comes from pricing.json or the
//    approved list (scripts/approved-prices.json). The Your AI Team prices
//    render from pricing.json, so the figures it can produce are allowed;
//    anything typed into a page, a meta description or a static page must
//    match a figure on one of the two lists. (Quinn, 15 Dec 2026)
{
  const pr = JSON.parse(readFileSync(join("src", "site", "pricing.json"), "utf8"));
  const allowed = new Set(JSON.parse(readFileSync(join("scripts", "approved-prices.json"), "utf8")).approved.map((a) => a.value));
  const fromPricing = [
    pr.pa.build, pr.pa.support, pr.core.build, pr.core.support, pr.full.build, pr.full.support,
    pr.parts.paBase, pr.parts.brain, pr.parts.specialist, pr.parts.specialist * pr.parts.fullSpecialistCount,
    ...Object.values(pr.addon), pr.academyMonthly,
    pr.expected.coreUsual, pr.expected.coreSave, pr.expected.fullUsual, pr.expected.fullSave,
  ];
  fromPricing.forEach((v) => allowed.add(v));
  const walk = (dir) =>
    readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)]));
  const scanned = [
    ...walk(join("src")).filter((f) => /\.(tsx?|json)$/.test(f) && !f.endsWith("pricing.json")),
    join("scripts", "prerender-pages.mjs"),
    ...walk("dist").filter((f) => f.endsWith(".html")),
  ];
  const bad = [];
  for (const f of scanned) {
    const s = readFileSync(f, "utf8");
    for (const m of s.matchAll(/£\s?(\d[\d,]*)(?:\.\d+)?/g)) {
      const v = Number(m[1].replace(/,/g, ""));
      if (!allowed.has(v)) bad.push(`${f}: £${m[1]}`);
    }
  }
  if (bad.length) fail.push(`pound figures not in pricing.json or approved-prices.json:\n  ${[...new Set(bad)].join("\n  ")}`);
  ok(`every pound figure in ${scanned.length} files is in pricing.json or the approved list`);
}

if (fail.length) {
  console.error("\nSite checks failed:\n- " + fail.join("\n- "));
  process.exit(1);
}
