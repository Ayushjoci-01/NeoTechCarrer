import React from "react";
import { ExternalLink, Megaphone } from "lucide-react";
import { useApp } from "../context/AppContext";
import { normalizeExternalUrl } from "../lib/url";

export function NoticeTicker() {
  const { notices } = useApp();

  if (notices.length === 0) return null;

  // Duplicate items so the left-to-right floating loop is completely seamless
  const trackItems = [...notices, ...notices];

  return (
    <div className="relative z-30 mx-auto w-full max-w-7xl px-3 sm:px-5 pt-2.5">
      <div
        className="glass ticker-wrap relative flex items-center overflow-hidden rounded-full border border-[#EC4899]/35 bg-[#0D1122]/85 py-2 shadow-[0_10px_30px_rgba(236,72,153,0.12)]"
        role="region"
        aria-label="Live Notice Board"
      >
        {/* Fixed Left Label */}
        <div className="relative z-10 flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#8B5CF6] px-3.5 py-1 ml-1.5 text-[11px] font-bold uppercase tracking-wider text-white shadow-md">
          <Megaphone className="h-3.5 w-3.5" />
          <span>Notice</span>
        </div>

        {/* Left-to-Right Floating Marquee Track */}
        <div className="relative flex-1 overflow-hidden mask-fade-x">
          <div className="animate-ticker-ltr items-center gap-8 px-4">
            {trackItems.map((n, idx) => {
              const safeLink = normalizeExternalUrl(n.link);
              return (
                <div
                  key={`${n.id}-${idx}`}
                  className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-xs sm:text-sm"
                >
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      n.tag === "Deadline"
                        ? "border-amber-400/45 bg-amber-500/15 text-amber-200"
                        : n.tag === "Important"
                          ? "border-[#EC4899]/45 bg-[#EC4899]/20 text-pink-200"
                          : "border-[#22D3EE]/40 bg-[#22D3EE]/15 text-cyan-200"
                    }`}
                  >
                    {n.tag}
                  </span>
                  <span className="font-bold text-white">{n.title}:</span>
                  <span className="text-slate-300">{n.message}</span>
                  {safeLink && (
                    <a
                      href={safeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#22D3EE] hover:underline"
                    >
                      Open <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <span className="text-white/20 pl-3" aria-hidden="true">
                    •
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
