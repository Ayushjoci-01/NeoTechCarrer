import React, { useMemo } from "react";
import { MessageSquareHeart, Star, Trash2 } from "lucide-react";
import { AdminNavTabs } from "../components/AdminNavTabs";
import { useApp } from "../context/AppContext";

export function AdminFeedbackPage() {
  const { feedbacks, deleteFeedback } = useApp();

  const stats = useMemo(() => {
    const total = feedbacks.length;
    const avg =
      total > 0
        ? (feedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / total).toFixed(1)
        : "0.0";
    const positive = feedbacks.filter((f) => f.rating >= 4).length;
    const needsWork = feedbacks.filter((f) => f.rating <= 3).length;
    return { total, avg, positive, needsWork };
  }, [feedbacks]);

  return (
    <div className="mx-auto max-w-6xl px-5 pt-6 pb-12">
      {/* Header */}
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EC4899]/15 border border-[#EC4899]/35 px-3 py-1 text-xs font-semibold text-pink-200 mb-2">
          Admin Panel
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight">User Feedback &amp; Ratings</h1>
        <p className="text-sm text-slate-400 mt-1">
          Star ratings and feedback submitted by job seekers after swiping.
        </p>
      </div>

      <AdminNavTabs />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        {[
          { label: "Total Reviews", val: stats.total, color: "text-[#8B5CF6]" },
          { label: "Average Rating", val: `${stats.avg} ★`, color: "text-amber-300" },
          { label: "Positive (4–5★)", val: stats.positive, color: "text-emerald-400" },
          { label: "Needs Work (1–3★)", val: stats.needsWork, color: "text-[#EC4899]" },
        ].map((k) => (
          <div key={k.label} className="glass rounded-2xl p-5">
            <div className="text-xs uppercase tracking-wider text-slate-400">{k.label}</div>
            <div className={`mt-1 text-3xl font-extrabold ${k.color}`}>{k.val}</div>
          </div>
        ))}
      </div>

      {/* Feedback List */}
      {feedbacks.length === 0 ? (
        <div className="glass rounded-3xl p-10 text-center text-slate-400">
          <MessageSquareHeart className="h-9 w-9 mx-auto mb-3 text-[#22D3EE]" />
          <p className="text-sm">No user feedback yet. Ratings appear here after seekers complete 5+ swipes.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {feedbacks.map((fb) => (
            <div
              key={fb.id}
              className="glass rounded-2xl p-5 border border-white/10 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-white">{fb.userName}</div>
                    <div className="text-xs text-slate-400">{fb.userEmail || "Job Seeker"}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteFeedback(fb.id)}
                    aria-label="Delete feedback"
                    className="rounded-full border border-rose-400/25 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20 transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Stars */}
                <div className="mt-3 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`h-4 w-4 ${
                        s <= fb.rating ? "text-amber-400 fill-amber-400" : "text-slate-600"
                      }`}
                    />
                  ))}
                  <span className="ml-2 text-xs font-semibold text-amber-200">{fb.rating}/5</span>
                </div>

                {fb.comment ? (
                  <p className="mt-3 text-sm text-slate-200 leading-relaxed">{fb.comment}</p>
                ) : (
                  <p className="mt-3 text-xs italic text-slate-500">No written comment provided.</p>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/10 text-[11px] text-slate-400">
                <span>After {fb.swipeCount} swipes</span>
                <span>{new Date(fb.createdAt).toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
