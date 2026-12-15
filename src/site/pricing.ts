// Every price on the site's Your AI Team page renders from pricing.json, so a
// figure is changed in one place only. The prerender script reads the same
// file for the page's structured data.
import raw from "./pricing.json";

type Mode = "plain" | "plus-vat";
const MODE = raw.vatMode as Mode;

const gbp = (n: number) => `£${n.toLocaleString("en-GB")}`;

// "plain" is the only mode in use (ALC Limited is not VAT registered). The
// "plus-vat" branch is kept so a future registration is a one-line switch,
// after Linda's and Akala's checks.
function money(n: number, unit?: string) {
  const base = gbp(n) + (unit ? ` ${unit}` : "");
  if (MODE === "plus-vat") return `${base} + VAT (${gbp(Math.round(n * 1.2))}${unit ? ` ${unit}` : ""} including VAT)`;
  return base;
}

const fullSpecialists = raw.parts.specialist * raw.parts.fullSpecialistCount;
const coreUsual = raw.parts.paBase + raw.parts.brain + 2 * raw.parts.specialist;
const fullUsual = raw.parts.paBase + raw.parts.brain + fullSpecialists;

export const priceCheckOk =
  coreUsual === raw.expected.coreUsual &&
  fullUsual === raw.expected.fullUsual &&
  coreUsual - raw.core.build === raw.expected.coreSave &&
  fullUsual - raw.full.build === raw.expected.fullSave;

if (!priceCheckOk) {
  // Fails loudly in development and in the build check rather than showing a wrong sum.
  throw new Error("pricing.json no longer adds up to the approved Norton figures");
}

export const P = {
  pa: { build: money(raw.pa.build), support: money(raw.pa.support, "a month"), level: raw.pa.level },
  core: {
    usual: money(coreUsual),
    build: money(raw.core.build),
    save: money(coreUsual - raw.core.build),
    support: money(raw.core.support, "a month"),
    level: raw.core.level,
  },
  full: {
    usual: money(fullUsual),
    build: money(raw.full.build),
    save: money(fullUsual - raw.full.build),
    support: money(raw.full.support, "a month"),
    level: raw.full.level,
  },
  parts: {
    paBase: money(raw.parts.paBase),
    brain: money(raw.parts.brain),
    specialist: money(raw.parts.specialist),
    fullSpecialists: money(fullSpecialists),
  },
  addon: {
    agent: money(raw.addon.agent, "per agent"),
    agentBare: money(raw.addon.agent),
    brain: money(raw.addon.brain),
    language: money(raw.addon.language, "per agent that writes"),
    connection: money(raw.addon.connection, "per custom setup"),
    phone: money(raw.addon.phone, "per language"),
  },
  academy: `usually ${gbp(raw.academyMonthly)} a month`,
};
