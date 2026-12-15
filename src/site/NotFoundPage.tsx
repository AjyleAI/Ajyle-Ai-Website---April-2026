// Shown for any address the site doesn't have. Vercel serves dist/404.html with
// a 404 status (see vercel.json and scripts/prerender-pages.mjs); this is what
// the app renders on it. Wording: Cee, 14 Dec 2026.
import { useEffect } from "react";
import { Eyebrow, Page, TextLink, section, wrap } from "./ui";

export default function NotFoundPage() {
  useEffect(() => {
    let tag = document.querySelector('meta[name="robots"]');
    if (!tag) {
      tag = document.createElement("meta");
      tag.setAttribute("name", "robots");
      document.head.appendChild(tag);
    }
    const before = tag.getAttribute("content");
    tag.setAttribute("content", "noindex");
    return () => {
      if (before) tag?.setAttribute("content", before);
      else tag?.remove();
    };
  }, []);

  return (
    <Page title="Page not found | Ajyle AI" description="This page isn't on ajyle.ai. Head to the home page or see Your AI Team.">
      <section className={section} aria-labelledby="nf-h1">
        <div className={wrap}>
          <Eyebrow>404</Eyebrow>
          <h1 id="nf-h1" className="mt-4 mb-6 font-display text-[clamp(40px,4.4vw,52px)] leading-[1.08] font-semibold tracking-[-0.03em]">
            This page isn't here
          </h1>
          <p className="max-w-[46ch] text-xl leading-[1.55] text-slate">It may have moved, or the link has a typo. Here's where to go next.</p>
          <div className="mt-6 flex flex-wrap gap-8">
            <TextLink to="/">Go to the home page</TextLink>
            <TextLink to="/your-ai-team">See Your AI Team</TextLink>
          </div>
        </div>
      </section>
    </Page>
  );
}
