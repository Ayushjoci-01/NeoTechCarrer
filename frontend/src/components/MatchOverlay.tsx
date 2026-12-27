import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X, ArrowRight, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { normalizeExternalUrl } from "../lib/url";

export function MatchOverlay() {
  const { activeMatch, dismissMatch } = useApp();
  const navigate = useNavigate();

  return (
    <AnimatePresence>
      {activeMatch && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={dismissMatch}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#04060D]/80 backdrop-blur-lg p-5"
        >
          <motion.div
            initial={{ scale: 0.82, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 12, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
            className="glass relative w-full max-w-md rounded-3xl p-8 text-center overflow-hidden border border-[#22D3EE]/35"
          >
            <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-52 w-52 rounded-full bg-gradient-to-tr from-[#8B5CF6]/45 via-[#EC4899]/40 to-[#22D3EE]/45 blur-3xl" />

            <button
              type="button"
              onClick={dismissMatch}
              aria-label="Close match dialog"
              className="absolute top-4 right-4 h-9 w-9 rounded-full bg-white/8 hover:bg-white/15 inline-flex items-center justify-center text-slate-300"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl gradient-bg neon-glow-purple text-2xl font-extrabold text-white shadow-2xl">
              {activeMatch.initials}
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#22D3EE]/15 border border-[#22D3EE]/35 px-3 py-1 text-xs font-semibold text-cyan-200 mb-3">
              <Sparkles className="h-3.5 w-3.5" />
              {activeMatch.matchPercentage}% AI Match
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight gradient-text">
              {activeMatch.type === "job" ? "It’s a Career Match!" : "Mutual Interest!"}
            </h2>
            <p className="mt-2 text-lg font-semibold text-white">{activeMatch.title}</p>
            <p className="text-sm text-slate-400">{activeMatch.subtitle}</p>

            <p className="mt-4 text-xs text-slate-300/80">
              {activeMatch.type === "job"
                ? "Your application has been added to your Job Seeker Dashboard."
                : "This candidate has been shortlisted in your Recruiter Dashboard."}
            </p>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={dismissMatch}
                className="flex-1 rounded-full border border-white/15 bg-white/5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition"
              >
                Keep Swiping
              </button>
              {activeMatch.type === "job" && normalizeExternalUrl(activeMatch.applyUrl) ? (
                <a
                  href={normalizeExternalUrl(activeMatch.applyUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={dismissMatch}
                  className="gradient-bg flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-3 text-sm font-semibold text-white hover:opacity-95 transition"
                >
                  Apply Now <ExternalLink className="h-4 w-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const target =
                      activeMatch.type === "job"
                        ? `/jobs/${activeMatch.id}`
                        : `/candidates/${activeMatch.id}`;
                    dismissMatch();
                    navigate(target);
                  }}
                  className="gradient-bg flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-3 text-sm font-semibold text-white hover:opacity-95 transition"
                >
                  View Details <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
