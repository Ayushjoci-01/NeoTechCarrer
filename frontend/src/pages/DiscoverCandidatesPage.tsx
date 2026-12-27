import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from "framer-motion";
import {
  ArrowUpRight,
  GraduationCap,
  Heart,
  Linkedin,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import type { Candidate } from "../types";

function DraggableCandidateCard({
  candidate,
  isTop,
  depth,
  onSwipe,
  onOpenProfile,
}: {
  candidate: Candidate;
  isTop: boolean;
  depth: number;
  onSwipe: (dir: "left" | "right") => void;
  onOpenProfile: () => void;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-260, 0, 260], [-15, 0, 15]);
  const rotateY = useTransform(x, [-260, 0, 260], [-12, 0, 12]);
  const shortlistOpacity = useTransform(x, [24, 115], [0, 1]);
  const rejectOpacity = useTransform(x, [-115, -24], [1, 0]);
  const upOpacity = useTransform(y, [-110, -28], [1, 0]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y < -110 && Math.abs(info.offset.x) < 90) {
      onOpenProfile();
      return;
    }
    if (info.offset.x > 110 || info.velocity.x > 520) onSwipe("right");
    else if (info.offset.x < -110 || info.velocity.x < -520) onSwipe("left");
  };

  return (
    <motion.article
      style={
        isTop
          ? { x, y, rotate, rotateY, transformPerspective: 1100, zIndex: 20 }
          : { zIndex: 20 - depth, pointerEvents: "none" }
      }
      initial={{ scale: 0.92, opacity: 0, y: 24 }}
      animate={{
        scale: isTop ? 1 : 1 - depth * 0.048,
        y: isTop ? 0 : depth * 16,
        opacity: isTop ? 1 : Math.max(0.35, 1 - depth * 0.3),
      }}
      exit={{
        x: x.get() >= 0 ? 420 : -420,
        opacity: 0,
        rotate: x.get() >= 0 ? 20 : -20,
        transition: { duration: 0.28 },
      }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      drag={isTop}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.85}
      onDragEnd={isTop ? handleDragEnd : undefined}
      whileDrag={{ cursor: "grabbing" }}
      className={`glass absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[28px] border border-white/15 bg-gradient-to-br from-[#1B1638]/95 via-[#0E1328]/96 to-[#08192A]/98 p-6 select-none touch-none ${
        isTop ? "cursor-grab" : ""
      }`}
    >
      {isTop && (
        <>
          <motion.div
            style={{ opacity: shortlistOpacity }}
            className="pointer-events-none absolute top-7 left-5 z-30 -rotate-12 rounded-xl border-2 border-[#EC4899] bg-[#2c0c20]/90 px-4 py-1.5 text-lg font-extrabold tracking-widest uppercase text-pink-200 neon-glow-pink"
          >
            Shortlist
          </motion.div>
          <motion.div
            style={{ opacity: rejectOpacity }}
            className="pointer-events-none absolute top-7 right-5 z-30 rotate-12 rounded-xl border-2 border-rose-400 bg-rose-950/90 px-4 py-1.5 text-lg font-extrabold tracking-widest uppercase text-rose-200"
          >
            Reject
          </motion.div>
          <motion.div
            style={{ opacity: upOpacity }}
            className="pointer-events-none absolute top-5 left-1/2 -translate-x-1/2 z-30 rounded-full border border-[#22D3EE] bg-[#082534]/90 px-4 py-1 text-xs font-bold tracking-wider uppercase text-cyan-200"
          >
            ↑ Full Profile
          </motion.div>
        </>
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div
            className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${candidate.avatarGradient} text-xl font-extrabold text-white shadow-xl`}
          >
            {candidate.avatarInitials}
          </div>
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-white">{candidate.name}</h2>
            <p className="text-xs text-[#22D3EE] font-medium">{candidate.availability}</p>
          </div>
        </div>

        <span className="rounded-full border border-[#EC4899]/40 bg-[#EC4899]/15 px-3 py-1 text-xs font-bold text-pink-200">
          {candidate.matchPercentage}% Fit
        </span>
      </div>

      <div className="my-auto py-4">
        <p className="text-base font-semibold text-white">{candidate.headline}</p>

        <div className="mt-2.5 flex flex-col gap-1.5 text-xs sm:text-sm text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#22D3EE]" /> {candidate.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <GraduationCap className="h-3.5 w-3.5 text-[#8B5CF6]" /> {candidate.education}
          </span>
        </div>

        <div className="mt-3 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-sm font-semibold text-cyan-100">
          Expected: {candidate.expectedSalary}
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-300 line-clamp-3">{candidate.bio}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {candidate.skills.map((skill) => (
            <span
              key={skill}
              className="rounded-full border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-2.5 py-1 text-xs font-medium text-cyan-200"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-3.5 border-t border-white/10 text-xs">
        <a
          href={candidate.linkedinUrl}
          target="_blank"
          rel="noreferrer"
          onPointerDown={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1.5 text-slate-300 hover:text-[#22D3EE]"
        >
          <Linkedin className="h-3.5 w-3.5" /> LinkedIn
        </a>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onOpenProfile}
          className="inline-flex items-center gap-1 font-semibold text-pink-200 hover:underline"
        >
          Complete Profile <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.article>
  );
}

export function DiscoverCandidatesPage() {
  const navigate = useNavigate();
  const {
    candidates,
    shortlistedCandidateIds,
    rejectedCandidateIds,
    candidateHistory,
    swipeCandidate,
    undoCandidateSwipe,
    resetCandidateDeck,
  } = useApp();

  const [query, setQuery] = useState("");

  const deck = useMemo(() => {
    const q = query.trim().toLowerCase();
    return candidates
      .filter((c) => !shortlistedCandidateIds.includes(c.id) && !rejectedCandidateIds.includes(c.id))
      .filter((c) => {
        if (!q) return true;
        return `${c.name} ${c.headline} ${c.skills.join(" ")}`.toLowerCase().includes(q);
      });
  }, [candidates, shortlistedCandidateIds, rejectedCandidateIds, query]);

  const topCandidate = deck[0] ?? null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!topCandidate || ["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === "ArrowRight") swipeCandidate(topCandidate.id, "right");
      if (e.key === "ArrowLeft") swipeCandidate(topCandidate.id, "left");
      if (e.key === "ArrowUp") navigate(`/candidates/${topCandidate.id}`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [topCandidate, swipeCandidate, navigate]);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EC4899]/15 border border-[#EC4899]/35 px-3 py-1 text-xs font-semibold text-pink-200 mb-2">
            <UserCheck className="h-3.5 w-3.5" /> Recruiter Mode
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Discover Candidates</h1>
        </div>

        <div className="relative min-w-[230px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by skill or role…"
            className="w-full rounded-full border border-white/12 bg-[#0F1426]/80 pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#EC4899]/60 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-col items-center">
        <div className="flex items-center gap-3 mb-4 text-xs">
          <span className="rounded-full border border-[#EC4899]/35 bg-[#EC4899]/12 px-3 py-1 font-semibold text-pink-200">
            {shortlistedCandidateIds.length} Shortlisted
          </span>
          <span className="rounded-full border border-white/12 bg-white/5 px-3 py-1 text-slate-300">
            {deck.length} Profiles Left
          </span>
        </div>

        <div className="relative h-[500px] sm:h-[520px] w-full max-w-[440px]">
          {deck.length === 0 ? (
            <div className="glass flex h-full flex-col items-center justify-center rounded-[28px] p-8 text-center">
              <Sparkles className="h-10 w-10 text-[#EC4899] mb-3" />
              <h2 className="text-xl font-bold">All candidates reviewed</h2>
              <p className="mt-2 text-sm text-slate-400">
                Refresh the deck to review talent again or check your Recruiter Dashboard.
              </p>
              <button
                type="button"
                onClick={resetCandidateDeck}
                className="gradient-bg mt-6 rounded-full px-5 py-2.5 text-sm font-semibold text-white"
              >
                Refresh Talent Deck
              </button>
            </div>
          ) : (
            <AnimatePresence>
              {deck
                .slice(0, 3)
                .reverse()
                .map((candidate, idx, arr) => {
                  const isTop = idx === arr.length - 1;
                  const depth = arr.length - 1 - idx;
                  return (
                    <DraggableCandidateCard
                      key={candidate.id}
                      candidate={candidate}
                      isTop={isTop}
                      depth={depth}
                      onSwipe={(dir) => swipeCandidate(candidate.id, dir)}
                      onOpenProfile={() => navigate(`/candidates/${candidate.id}`)}
                    />
                  );
                })}
            </AnimatePresence>
          )}
        </div>

        <div className="mt-8 flex items-center justify-center gap-5">
          <button
            type="button"
            disabled={candidateHistory.length === 0}
            onClick={undoCandidateSwipe}
            aria-label="Undo last swipe"
            className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-amber-300/35 bg-amber-400/10 text-amber-200 hover:scale-105 disabled:opacity-35 transition"
          >
            <RotateCcw className="h-5 w-5" />
          </button>

          <button
            type="button"
            disabled={!topCandidate}
            onClick={() => topCandidate && swipeCandidate(topCandidate.id, "left")}
            aria-label="Reject candidate"
            className="inline-flex h-16 w-16 items-center justify-center rounded-full border-2 border-rose-400/50 bg-rose-500/12 text-rose-300 hover:scale-108 disabled:opacity-35 transition"
          >
            <X className="h-8 w-8" />
          </button>

          <button
            type="button"
            disabled={!topCandidate}
            onClick={() => topCandidate && swipeCandidate(topCandidate.id, "right")}
            aria-label="Shortlist candidate"
            className="inline-flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#EC4899]/70 bg-[#EC4899]/18 text-pink-200 neon-glow-pink hover:scale-108 disabled:opacity-35 transition"
          >
            <Heart className="h-8 w-8 fill-current" />
          </button>
        </div>

        <p className="mt-4 text-xs text-slate-400 text-center">
          Drag or use keys: <strong className="text-slate-200">← Reject</strong> ·{" "}
          <strong className="text-slate-200">→ Shortlist</strong> ·{" "}
          <strong className="text-slate-200">↑ Full Profile</strong>
        </p>
      </div>
    </div>
  );
}
