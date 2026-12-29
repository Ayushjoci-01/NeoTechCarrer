import React, { useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, HeartHandshake, X } from "lucide-react";

const UPI_ID = "joshiayushjoshi12@okhdfcbank";

interface SupportModalProps {
  onIgnore: () => void;
}

export function SupportModal({ onIgnore }: SupportModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/75 backdrop-blur-md p-4 overflow-y-auto"
      onClick={onIgnore}
    >
      <div
        className="glass-card relative w-full max-w-md rounded-3xl border border-white/15 bg-[#0D1122] p-6 sm:p-7 shadow-2xl my-auto text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onIgnore}
          aria-label="Ignore and continue"
          className="absolute right-4 top-4 rounded-full border border-white/10 bg-white/5 p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EC4899]/20 border border-[#EC4899]/40 text-[#EC4899]">
          <HeartHandshake className="h-6 w-6" />
        </div>

        <span className="inline-flex items-center rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/12 px-3 py-0.5 text-[11px] font-semibold text-cyan-200 mb-2">
          100% Optional · Crowdfunding Support
        </span>

        <h2 className="text-xl font-extrabold text-white">
          Help Us Improve Our Infrastructure
        </h2>

        <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-300">
          NeoTech Career Opportunities is completely free for every job seeker. If you’re enjoying
          the platform, even a small voluntary contribution helps us upgrade our servers,
          real-time database, and AI features. No pressure at all — feel free to ignore and keep
          swiping!
        </p>

        {/* QR Code */}
        <div className="mt-5 rounded-2xl border border-[#22D3EE]/30 bg-[#22D3EE]/8 p-4 flex flex-col items-center gap-3">
          <img
            src="/upi-qr.jpg"
            alt="UPI QR Code — joshiayushjoshi12@okhdfcbank"
            className="w-44 sm:w-48 rounded-2xl border border-white/20 bg-white shadow-lg object-contain"
          />

          <div className="w-full flex items-center justify-between gap-2 pt-2 border-t border-white/10 text-left">
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-cyan-200/80">UPI ID</div>
              <div className="text-xs sm:text-sm font-bold text-white truncate select-all">
                {UPI_ID}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            onClick={onIgnore}
            className="flex-1 rounded-full border border-white/15 bg-white/5 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white transition"
          >
            Ignore &amp; Continue
          </button>
          <button
            type="button"
            onClick={onIgnore}
            className="flex-1 gradient-bg neon-glow-purple rounded-full py-2.5 text-sm font-semibold text-white hover:opacity-95 transition"
          >
            Done / Thanks ♥
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
