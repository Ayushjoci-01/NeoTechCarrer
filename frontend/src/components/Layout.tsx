import React, { Suspense, lazy, useEffect, useState } from "react";
import { Navbar } from "./Navbar";
import { NewYearBanner } from "./NewYearBanner";
import { NoticeTicker } from "./NoticeTicker";
import { Footer } from "./Footer";
import { MatchOverlay } from "./MatchOverlay";
import { Toast } from "./Toast";

const ThreeBackground = lazy(() =>
  import("./ThreeBackground").then((m) => ({ default: m.ThreeBackground }))
);

export function Layout({ children }: { children: React.ReactNode }) {
  const [enable3D, setEnable3D] = useState(false);

  useEffect(() => {
    // Skip heavy Three.js WebGL canvas on mobile or reduced-motion devices to keep main thread fast
    const isDesktop = window.innerWidth >= 768;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isDesktop || reducedMotion) return;

    const timer = window.setTimeout(() => setEnable3D(true), 800);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="relative min-h-screen flex flex-col bg-[#080B16] text-white">
      {enable3D ? (
        <Suspense fallback={null}>
          <ThreeBackground />
        </Suspense>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top_left,rgba(139,92,246,0.18),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(34,211,238,0.14),transparent_55%)]"
        />
      )}
      <NewYearBanner />
      <Navbar />
      <NoticeTicker />
      <main className="relative z-10 flex-1">{children}</main>
      <Footer />
      <MatchOverlay />
      <Toast />
    </div>
  );
}
