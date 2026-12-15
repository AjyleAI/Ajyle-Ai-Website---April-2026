/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect, type ReactNode } from "react";
import { SiteNav, SiteFooter } from "./site/layout";
import HomePage from "./site/HomePage";
import PacePage from "./site/PacePage";
import AboutPage from "./site/AboutPage";
import LetsTalkPage from "./site/LetsTalkPage";
import TrainingPage from "./site/TrainingPage";
import YourAiTeamPage from "./site/YourAiTeamPage";
import TermsPage from "./site/TermsPage";
import NotFoundPage from "./site/NotFoundPage";
// Pages that use the motion library load on demand, so the main pages don't carry it.
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const ReclaimYourTime = lazy(() => import("./pages/ReclaimYourTime"));
const ReclaimYourTimeWebinar = lazy(() => import("./pages/ReclaimYourTimeWebinar"));

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      // Wait a frame so the target section has rendered after a route change.
      requestAnimationFrame(() => {
        const element = document.getElementById(decodeURIComponent(hash.slice(1)));
        if (element) {
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          element.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
        }
      });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

function Titled({ title, children }: { title: string; children: ReactNode }) {
  useEffect(() => {
    document.title = title;
  }, [title]);
  return <>{children}</>;
}

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <Suspense fallback={null}>
      <Routes>
        {/* Full-screen campaign pages: no navbar/footer */}
        <Route path="/reclaimyourtime" element={<Titled title="What Is Manual Work Costing You? | Ajyle AI"><ReclaimYourTime /></Titled>} />
        {/* Past event page (27 May 2025), retired 12 Dec 2026: sends visitors to the Hidden Cost Audit. Also redirected in vercel.json. */}
        <Route path="/reclaim-your-time-workshop" element={<Navigate to="/hidden-cost" replace />} />
        <Route path="/hidden-cost" element={<ReclaimYourTimeWebinar />} />

        {/* Main site with navbar and footer */}
        <Route
          path="*"
          element={
            <div className="flex min-h-screen flex-col bg-white">
              <SiteNav />
              <div className="flex-grow">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/pace" element={<PacePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/lets-talk" element={<LetsTalkPage />} />
                  <Route path="/training" element={<TrainingPage />} />
                  <Route path="/your-ai-team" element={<YourAiTeamPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/privacy-policy" element={<Titled title="Privacy Policy | Ajyle AI"><PrivacyPolicy /></Titled>} />
                  {/* Old addresses */}
                  <Route path="/home" element={<Navigate to="/" replace />} />
                  <Route path="/solutions" element={<Navigate to="/pace" replace />} />
                  <Route path="/contact" element={<Navigate to="/lets-talk" replace />} />
                  {/* Unknown addresses: a real "not found" page (Vercel serves it with a 404 status). */}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </div>
              <SiteFooter />
            </div>
          }
        />
      </Routes>
      </Suspense>
    </Router>
  );
}
