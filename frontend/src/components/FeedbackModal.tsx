import React, { useState } from "react";
import { createPortal } from "react-dom";
import { MessageSquareHeart, Star, X } from "lucide-react";

interface FeedbackModalProps {
  onSubmit: (rating: number, comment: string) => void;
  onIgnore: () => void;
}

const RATING_LABELS: Record<number, string> = {
  1: "Not great",
  2: "Needs work",
  3: "Okay",
  4: "Really good!",
  5: "Loved it!",
};

export function FeedbackModal({ onSubmit, onIgnore }: FeedbackModalProps) {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  const activeStar = hovered || rating;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1) {
      setError("Please tap a star rating (1–5) or click Ignore to skip.");
      return;
    }
    onSubmit(rating, comment.trim());
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
      onClick={onIgnore}
    >
      <div
        className="glass-card relative w-full max-w-md rounded-3xl border border-white/15 bg-[#0D1122] p-6 sm:p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onIgnore}
          aria-label="Ignore feedback"
          className="absolute right-4 top-4 rounded-full border border-white/10 bg-white/5 p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 text-[#22D3EE]">
            <MessageSquareHeart className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-extrabold text-white">How’s your job swipe experience?</h2>
          <p className="mt-1 text-xs text-slate-400">
            Rate us with stars and share quick feedback — or ignore if you prefer to keep swiping.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Star Selector */}
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = star <= activeStar;
                return (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHovered(star)}
                    onMouseLeave={() => setHovered(0)}
                    onClick={() => {
                      setRating(star);
                      setError("");
                    }}
                    aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                    className="p-1 transition-transform hover:scale-115 focus:outline-none"
                  >
                    <Star
                      className={`h-8 w-8 transition-colors ${
                        filled
                          ? "text-amber-400 fill-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.65)]"
                          : "text-slate-600 hover:text-slate-400"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <span className="mt-2 h-4 text-xs font-semibold text-amber-200">
              {activeStar ? RATING_LABELS[activeStar] : "Tap a star to rate"}
            </span>
          </div>

          {/* Feedback Message */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Feedback (Optional)
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What do you like or what should we improve?"
              className="w-full rounded-2xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#22D3EE]/60 focus:outline-none resize-none"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-400/35 bg-rose-500/12 px-3 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onIgnore}
              className="flex-1 rounded-full border border-white/15 bg-white/5 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white transition"
            >
              Ignore
            </button>
            <button
              type="submit"
              className="flex-1 gradient-bg neon-glow-purple rounded-full py-2.5 text-sm font-semibold text-white hover:opacity-95 transition"
            >
              Submit Feedback
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
