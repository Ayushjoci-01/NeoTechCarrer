import React, { useEffect, useState } from "react";
import { PartyPopper, Sparkles, X } from "lucide-react";

function isNewYear2027Window(now = new Date()): boolean {
  if (
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("previewNewYear") === "1"
  ) {
    return true;
  }
  const year = now.getFullYear();
  const month = now.getMonth(); // 0 = January, 11 = December
  const day = now.getDate();
  // Active on New Year's Eve (Dec 31, 2026) and Jan 1–7, 2027
  if (year === 2026 && month === 11 && day === 31) return true;
  return year === 2027 && month === 0 && day >= 1 && day <= 7;
}

const MESSAGES = [
  "🎉 Happy New Year 2027 from NeoTech Career Opportunities! Wishing you new breakthroughs, dream jobs & career success in 2027 ✨",
  "🚀 Welcome 2027 — Swipe into your next big opportunity across Tech, Business, Internships & Government Jobs!",
  "🌟 Happy New Year 2027! May this year bring you the perfect role and unstoppable growth.",
];

export function NewYearBanner() {
  const [visible, setVisible] = useState<boolean>(() => isNewYear2027Window());
  const [dismissed, setDismissed] = useState(false);

  // Automatically reveal at midnight when 2027-01-01 arrives
  useEffect(() => {
    const check = () => setVisible(isNewYear2027Window());
    check();
    const id = window.setInterval(check, 30 * 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!visible || dismissed) return null;

  const track = [...MESSAGES, ...MESSAGES];

  return (
    <div
      className="relative z-50 w-full overflow-hidden border-b border-amber-400/35 bg-gradient-to-r from-[#1D113A] via-[#2B124C] to-[#0B2239] text-white shadow-[0_6px_28px_rgba(251,191,36,0.18)]"
      role="region"
      aria-label="Happy New Year 2027"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2 sm:px-5">
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-400 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-950 shadow">
          <PartyPopper className="h-3.5 w-3.5" />
          2027
        </span>

        <div className="ticker-wrap relative flex-1 overflow-hidden">
          <div className="animate-ticker-ltr items-center gap-10 px-2">
            {track.map((msg, i) => (
              <span
                key={i}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-xs sm:text-sm font-semibold text-amber-100"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                <span>{msg}</span>
              </span>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss New Year banner"
          className="shrink-0 rounded-full p-1 text-amber-200/80 hover:bg-white/10 hover:text-white transition"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
