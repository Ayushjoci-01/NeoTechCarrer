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
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  Flame,
  Heart,
  MapPin,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import { CompanyAvatar } from "../components/CompanyAvatar";
import { FeedbackModal } from "../components/FeedbackModal";
import { SupportModal } from "../components/SupportModal";
import { useApp } from "../context/AppContext";
import { INDIAN_STATES, QUALIFICATION_OPTIONS } from "../data/onboardingData";
import { formatDeadlineDate, getDaysLeftInfo, isWithinLast24Hours, normalizeExternalUrl, shareJobLink } from "../lib/url";
import type { AccentTone, Job } from "../types";

const JOB_SECTIONS = ["All", "Latest (24h)", "Full-time", "Part-time", "Internship", "Job Portal", "Government Job"] as const;

function matchesQualification(job: Job, targetQual: string): boolean {
  if (!targetQual || targetQual === "All" || targetQual === "Any Graduate") return true;
  const tq = targetQual.trim().toLowerCase();
  if (tq === "government job" && (job.jobCategory || "Job Portal") === "Government Job") {
    return true;
  }
  const list =
    job.qualifications && job.qualifications.length > 0
      ? job.qualifications
      : (job.qualification || "Any Graduate").split(",").map((s) => s.trim());
  return list.some((q) => {
    const jq = q.toLowerCase();
    return jq === "any graduate" || jq === tq;
  });
}

function matchesGovernmentState(job: Job, selectedState: string): boolean {
  if (!selectedState || selectedState === "All" || selectedState === "All India") return true;
  if ((job.jobCategory || "Job Portal") !== "Government Job") return true;
  const jobState = (job.governmentState || "All India").trim().toLowerCase();
  const target = selectedState.trim().toLowerCase();
  return jobState === "all india" || jobState === target || job.location.toLowerCase().includes(target);
}

const ACCENT_GLOW: Record<AccentTone, string> = {
  purple: "from-[#8B5CF6]/35 via-[#171535]/95 to-[#0B1124]/98",
  cyan: "from-[#22D3EE]/30 via-[#0E1E32]/95 to-[#081222]/98",
  pink: "from-[#EC4899]/30 via-[#24132F]/95 to-[#0B1124]/98",
  blue: "from-[#3B82F6]/32 via-[#101C36]/95 to-[#081022]/98",
};

interface DraggableJobCardProps {
  job: Job;
  isTop: boolean;
  depth: number;
  isSaved: boolean;
  onSwipe: (dir: "left" | "right") => void;
  onOpenDetails: () => void;
  onToggleSave: () => void;
  onShare: () => void;
}

function DraggableJobCard({
  job,
  isTop,
  depth,
  isSaved,
  onSwipe,
  onOpenDetails,
  onToggleSave,
  onShare,
}: DraggableJobCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-260, 0, 260], [-16, 0, 16]);
  const rotateY = useTransform(x, [-260, 0, 260], [-14, 0, 14]);
  const applyOpacity = useTransform(x, [24, 115], [0, 1]);
  const passOpacity = useTransform(x, [-115, -24], [1, 0]);
  const upOpacity = useTransform(y, [-110, -28], [1, 0]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y < -110 && Math.abs(info.offset.x) < 90) {
      onOpenDetails();
      return;
    }
    if (info.offset.x > 110 || info.velocity.x > 520) {
      onSwipe("right");
    } else if (info.offset.x < -110 || info.velocity.x < -520) {
      onSwipe("left");
    }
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
        rotate: x.get() >= 0 ? 22 : -22,
        transition: { duration: 0.28 },
      }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      drag={isTop}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.85}
      onDragEnd={isTop ? handleDragEnd : undefined}
      whileDrag={{ cursor: "grabbing" }}
      className={`absolute inset-0 flex flex-col overflow-hidden rounded-[28px] border bg-gradient-to-br ${ACCENT_GLOW[job.accent]} p-5 sm:p-6 backdrop-blur-2xl select-none touch-none ${
        isTop && job.isTrending
          ? "border-orange-400/70 shadow-[0_0_55px_rgba(249,115,22,0.42),0_32px_90px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,210,140,0.28)]"
          : "border-white/15 shadow-[0_32px_90px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.18)]"
      } ${isTop ? "cursor-grab" : ""}`}
    >
      {/* Dynamic drag stamps */}
      {isTop && (
        <>
          <motion.div
            style={{ opacity: applyOpacity }}
            className="pointer-events-none absolute top-7 left-5 z-30 -rotate-12 rounded-xl border-2 border-[#22D3EE] bg-[#082433]/85 px-4 py-1.5 text-lg font-extrabold tracking-widest uppercase text-[#22D3EE] neon-glow-cyan"
          >
            Apply
          </motion.div>
          <motion.div
            style={{ opacity: passOpacity }}
            className="pointer-events-none absolute top-7 right-5 z-30 rotate-12 rounded-xl border-2 border-rose-400 bg-rose-950/85 px-4 py-1.5 text-lg font-extrabold tracking-widest uppercase text-rose-300"
          >
            Pass
          </motion.div>
          <motion.div
            style={{ opacity: upOpacity }}
            className="pointer-events-none absolute top-5 left-1/2 -translate-x-1/2 z-30 rounded-full border border-[#8B5CF6] bg-[#1D123D]/90 px-4 py-1 text-xs font-bold tracking-wider uppercase text-purple-200"
          >
            ↑ View Full Details
          </motion.div>
        </>
      )}

      {/* Top row */}
      <div className="flex items-start justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <CompanyAvatar
            name={job.company}
            initials={job.logoInitials}
            imageUrl={job.companyImageUrl}
            className="h-11 w-11 sm:h-13 sm:w-13 rounded-2xl text-sm sm:text-base"
          />
          <div className="min-w-0">
            <div className="text-sm font-bold text-white truncate">{job.company}</div>
            <div className="flex flex-wrap items-center gap-1 text-[11px] sm:text-xs text-slate-400">
              <Clock className="h-3 w-3 shrink-0" />
              <span className="truncate max-w-[140px] sm:max-w-none">
                {getDaysLeftInfo(job.deadlineDate).label}
                {formatDeadlineDate(job.deadlineDate) ? ` (${formatDeadlineDate(job.deadlineDate)})` : ""}
              </span>
              <span>·</span>
              <span className={job.jobCategory === "Government Job" ? "text-amber-300 font-semibold" : "text-cyan-300"}>
                {job.jobCategory === "Government Job" && job.governmentState
                  ? `Govt · ${job.governmentState}`
                  : job.jobCategory || "Job Portal"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
          {isWithinLast24Hours(job.createdAt) && (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-emerald-200">
              NEW · 24h
            </span>
          )}
          {job.isTrending && (
            <span className="inline-flex items-center gap-1 rounded-full border border-orange-400/50 bg-orange-500/15 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-orange-200 shadow-[0_0_16px_rgba(249,115,22,0.35)]">
              <motion.span
                aria-hidden="true"
                animate={{
                  scale: [1, 1.25, 0.96, 1.2, 1],
                  rotate: [-5, 5, -3, 4, -5],
                }}
                transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
                className="inline-flex"
              >
                <Flame className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-orange-400 fill-orange-500/60" />
              </motion.span>
              Trending
            </span>
          )}
          <span className="rounded-full border border-[#22D3EE]/40 bg-[#22D3EE]/15 px-2.5 py-0.5 text-[11px] sm:text-xs font-bold text-cyan-200">
            {job.matchPercentage}% Match
          </span>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onToggleSave}
            aria-label={isSaved ? "Remove from saved" : "Save job"}
            className={`inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border transition ${
              isSaved
                ? "border-[#EC4899]/60 bg-[#EC4899]/25 text-pink-200"
                : "border-white/15 bg-white/5 text-slate-300 hover:text-white"
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${isSaved ? "fill-current" : ""}`} />
          </button>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onShare}
            aria-label="Share job"
            title="Share job"
            className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 hover:border-[#22D3EE]/50 hover:text-[#22D3EE] transition"
          >
            <Share2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </button>
        </div>
      </div>

      {/* Main body — scrollable when job has lots of details so footer is never hidden */}
      <div className="flex-1 min-h-0 overflow-y-auto py-3 pr-1 flex flex-col justify-center">
        {job.qualification && (
          <div className="mb-2">
            <span className="inline-flex max-w-full truncate rounded-full border border-[#EC4899]/35 bg-[#EC4899]/15 px-2.5 py-0.5 text-[11px] font-semibold text-pink-200">
              {job.qualification}
            </span>
          </div>
        )}

        <h2 className="text-xl sm:text-[1.65rem] font-extrabold leading-tight tracking-tight text-white line-clamp-2">
          {job.title}
        </h2>

        <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-300">
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#22D3EE]" />
            <span className="line-clamp-1">{job.location}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 shrink-0">
            <Briefcase className="h-3.5 w-3.5 text-[#8B5CF6]" /> {job.workMode} · {job.employmentType}
          </span>
        </div>

        <div className="mt-2.5 inline-flex flex-wrap items-center gap-1.5 self-start rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs sm:text-sm font-bold text-cyan-100">
          <span>{job.salaryRange}</span>
          <span className="text-xs font-medium text-slate-400">· {job.experience}</span>
        </div>

        <p className="mt-3 text-xs sm:text-sm leading-relaxed text-slate-300 line-clamp-3">
          {job.shortDescription}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {job.skills.slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/15 px-2.5 py-0.5 text-[11px] font-medium text-purple-200"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Card footer — always pinned and visible */}
      <div className="shrink-0 flex items-center justify-between gap-2 pt-3 border-t border-white/10 text-xs">
        <span className="inline-flex items-center gap-1.5 text-slate-400">
          <Heart className="h-3.5 w-3.5 text-[#22D3EE]" />
          <span className="hidden xs:inline">Tap ♥ or swipe right</span>
          <span className="xs:hidden">Swipe → apply</span>
        </span>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onOpenDetails}
          className="inline-flex items-center gap-1 font-semibold text-[#22D3EE] hover:underline shrink-0"
        >
          Job Details <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.article>
  );
}

export function ExploreJobsPage() {
  const navigate = useNavigate();
  const {
    user,
    isRecruiter,
    seekerPreferencesMap,
    jobs,
    appliedJobIds,
    passedJobIds,
    savedJobIds,
    jobHistory,
    feedbackPromptDismissed,
    swipeJob,
    undoJobSwipe,
    resetJobDeck,
    toggleSaveJob,
    submitFeedback,
    dismissFeedbackPrompt,
    notify,
  } = useApp();

  const seekerQual =
    user?.preferences?.qualification ||
    (user?.id ? seekerPreferencesMap[user.id]?.qualification : undefined) ||
    "All";
  const seekerState =
    user?.preferences?.state ||
    (user?.id ? seekerPreferencesMap[user.id]?.state : undefined) ||
    "All";

  const [query, setQuery] = useState("");
  const [workMode, setWorkMode] = useState("All");
  const [sectionFilter, setSectionFilter] = useState<(typeof JOB_SECTIONS)[number]>("All");
  const [qualFilter, setQualFilter] = useState<string>(seekerQual);
  const [stateFilter, setStateFilter] = useState<string>(seekerState);
  const [sessionSwipes, setSessionSwipes] = useState(0);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);

  useEffect(() => {
    if (seekerQual && seekerQual !== "All") {
      setQualFilter(seekerQual);
    }
  }, [seekerQual]);

  useEffect(() => {
    if (seekerState && seekerState !== "All") {
      setStateFilter(seekerState);
    }
  }, [seekerState]);

  const attemptSwipe = (job: Job, dir: "left" | "right") => {
    swipeJob(job.id, dir);
    const nextSwipes = sessionSwipes + 1;
    setSessionSwipes(nextSwipes);
    if (!isRecruiter && !feedbackPromptDismissed && nextSwipes === 5) {
      window.setTimeout(() => setShowFeedbackModal(true), 350);
    }
    if (!isRecruiter && nextSwipes === 10) {
      try {
        if (!localStorage.getItem("neotech_support_prompt_seen")) {
          window.setTimeout(() => setShowSupportModal(true), 350);
        }
      } catch {
        window.setTimeout(() => setShowSupportModal(true), 350);
      }
    }
    if (dir === "right") {
      const safeUrl = normalizeExternalUrl(job.applyUrl);
      if (safeUrl) {
        window.open(safeUrl, "_blank", "noopener,noreferrer");
      }
    }
  };

  const deck = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs
      .filter((j) => j.status !== "closed")
      .filter((j) => !appliedJobIds.includes(j.id) && !passedJobIds.includes(j.id))
      .filter((j) => (workMode === "All" ? true : j.workMode === workMode))
      .filter((j) => matchesQualification(j, qualFilter))
      .filter((j) => matchesGovernmentState(j, stateFilter))
      .filter((j) => {
        if (sectionFilter === "All") return true;
        if (sectionFilter === "Latest (24h)") {
          return isWithinLast24Hours(j.createdAt);
        }
        if (sectionFilter === "Job Portal" || sectionFilter === "Government Job") {
          return (j.jobCategory || "Job Portal") === sectionFilter;
        }
        return j.employmentType === sectionFilter;
      })
      .filter((j) => {
        if (!q) return true;
        return `${j.title} ${j.company} ${j.location} ${j.governmentState || ""} ${j.qualification || ""} ${j.skills.join(" ")}`
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => {
        const aRecent = isWithinLast24Hours(a.createdAt) ? 1 : 0;
        const bRecent = isWithinLast24Hours(b.createdAt) ? 1 : 0;
        if (aRecent !== bRecent) return bRecent - aRecent;
        return (b.createdAt || "").localeCompare(a.createdAt || "");
      });
  }, [jobs, appliedJobIds, passedJobIds, workMode, qualFilter, stateFilter, sectionFilter, query]);

  const topJob = deck[0] ?? null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!topJob || ["INPUT", "TEXTAREA", "SELECT"].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }
      if (e.key === "ArrowRight") attemptSwipe(topJob, "right");
      if (e.key === "ArrowLeft") attemptSwipe(topJob, "left");
      if (e.key === "ArrowUp") navigate(`/jobs/${topJob.id}`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [topJob, swipeJob, navigate]);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 pb-12">
      {/* Header & Search */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#8B5CF6]/15 border border-[#8B5CF6]/35 px-3 py-1 text-xs font-semibold text-purple-200 mb-2">
            <Sparkles className="h-3.5 w-3.5 text-[#22D3EE]" /> Tinder-Style Job Discovery
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Explore Jobs</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-none min-w-[210px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search role, skill, company…"
              className="w-full rounded-full border border-white/12 bg-[#0F1426]/80 pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#22D3EE]/60 focus:outline-none"
            />
          </div>

          <select
            value={qualFilter}
            onChange={(e) => setQualFilter(e.target.value)}
            aria-label="Filter by qualification domain"
            className="rounded-full border border-[#EC4899]/35 bg-[#0F1426]/90 px-3.5 py-2 text-sm text-white focus:border-[#EC4899]/60 focus:outline-none"
          >
            <option value="All">All Qualifications</option>
            {QUALIFICATION_OPTIONS.map((q) => (
              <option key={q.id} value={q.id}>
                {q.id}
              </option>
            ))}
          </select>

          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            aria-label="Filter by state for government jobs"
            className="rounded-full border border-amber-400/35 bg-[#0F1426]/90 px-3.5 py-2 text-sm text-white focus:border-amber-400/60 focus:outline-none"
          >
            <option value="All">All States</option>
            {INDIAN_STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            value={workMode}
            onChange={(e) => setWorkMode(e.target.value)}
            className="rounded-full border border-white/12 bg-[#0F1426]/85 px-3.5 py-2 text-sm text-white focus:border-[#8B5CF6]/60 focus:outline-none"
          >
            <option value="All">All Modes</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="On-site">On-site</option>
          </select>
        </div>
      </div>

      {/* Category & Job Type Pills (Full-time, Part-time, Internship, Job Portal, Government Job) */}
      <div className="flex flex-wrap justify-center gap-2 mb-5">
        {JOB_SECTIONS.map((sec) => (
          <button
            key={sec}
            type="button"
            onClick={() => setSectionFilter(sec)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition ${
              sectionFilter === sec
                ? "gradient-bg border-transparent text-white shadow-lg"
                : "border-white/12 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {sec}
          </button>
        ))}
      </div>

      {/* Main Centered Swipe Area */}
      <div className="flex flex-col items-center">
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-4 text-xs">
          <span className="rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/12 px-3 py-1 font-semibold text-cyan-200">
            {appliedJobIds.length} Applied
          </span>
          <span className="rounded-full border border-[#EC4899]/35 bg-[#EC4899]/12 px-3 py-1 font-semibold text-pink-200">
            {savedJobIds.length} Saved
          </span>
          <span className="rounded-full border border-white/12 bg-white/5 px-3 py-1 text-slate-300">
            {deck.length} Remaining
          </span>
        </div>

        <div className="relative h-[530px] sm:h-[550px] w-full max-w-[440px]">
          {/* Animated outer fire aura when top card is marked Trending */}
          {topJob?.isTrending && (
            <div aria-hidden="true" className="pointer-events-none absolute -inset-4 z-0">
              <motion.div
                animate={{
                  opacity: [0.55, 0.92, 0.65, 0.95, 0.55],
                  scale: [0.99, 1.025, 1.0, 1.03, 0.99],
                }}
                transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
                className="absolute inset-0 rounded-[38px] bg-gradient-to-t from-red-600/45 via-orange-500/35 to-amber-400/30 blur-2xl"
              />
              <motion.div
                animate={{
                  opacity: [0.4, 0.85, 0.5],
                  y: [0, -6, 0],
                }}
                transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
                className="absolute -inset-1 rounded-[34px] border border-orange-400/45 shadow-[0_0_40px_rgba(249,115,22,0.5)]"
              />
              {[0, 1, 2, 3, 4, 5].map((ember) => (
                <motion.span
                  key={ember}
                  animate={{
                    y: [0, -34 - ember * 6],
                    x: [0, ember % 2 === 0 ? 10 : -10],
                    opacity: [0, 0.95, 0],
                    scale: [0.6, 1.25, 0.3],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 1.5 + ember * 0.22,
                    delay: ember * 0.25,
                    ease: "easeOut",
                  }}
                  style={{
                    left: `${12 + ember * 15}%`,
                    top: ember % 2 === 0 ? "6%" : "88%",
                  }}
                  className="absolute h-2 w-2 rounded-full bg-gradient-to-t from-orange-500 to-amber-300 shadow-[0_0_10px_rgba(251,146,60,0.9)]"
                />
              ))}
            </div>
          )}
          {deck.length === 0 ? (
            <div className="glass flex h-full flex-col items-center justify-center rounded-[28px] p-8 text-center">
              <Sparkles className="h-10 w-10 text-[#22D3EE] mb-3" />
              <h2 className="text-xl font-bold">You’re all caught up!</h2>
              <p className="mt-2 text-sm text-slate-400 max-w-xs">
                No more jobs match your current filters. Reset skipped jobs or adjust your search.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                {jobHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={undoJobSwipe}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium hover:bg-white/10"
                  >
                    <RotateCcw className="h-4 w-4" /> Undo Last
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setWorkMode("All");
                    setSectionFilter("All");
                    setQualFilter("All");
                    resetJobDeck();
                  }}
                  className="gradient-bg rounded-full px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Refresh Deck
                </button>
              </div>
            </div>
          ) : (
            <AnimatePresence>
              {deck
                .slice(0, 3)
                .reverse()
                .map((job, idx, arr) => {
                  const isTop = idx === arr.length - 1;
                  const depth = arr.length - 1 - idx;
                  return (
                    <DraggableJobCard
                      key={job.id}
                      job={job}
                      isTop={isTop}
                      depth={depth}
                      isSaved={savedJobIds.includes(job.id)}
                      onSwipe={(dir) => attemptSwipe(job, dir)}
                      onOpenDetails={() => navigate(`/jobs/${job.id}`)}
                      onToggleSave={() => toggleSaveJob(job.id)}
                      onShare={() => shareJobLink(job, notify)}
                    />
                  );
                })}
            </AnimatePresence>
          )}
        </div>

        {/* Action buttons */}
        <div className="mt-8 flex items-center justify-center gap-4 sm:gap-5">
          <button
            type="button"
            disabled={jobHistory.length === 0}
            onClick={undoJobSwipe}
            aria-label="Undo last swipe"
            className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-amber-300/35 bg-amber-400/10 text-amber-200 hover:scale-105 disabled:opacity-35 transition"
          >
            <RotateCcw className="h-5 w-5" />
          </button>

          <button
            type="button"
            disabled={!topJob}
            onClick={() => topJob && attemptSwipe(topJob, "left")}
            aria-label="Skip job"
            className="inline-flex h-16 w-16 items-center justify-center rounded-full border-2 border-rose-400/50 bg-rose-500/12 text-rose-300 hover:scale-108 hover:bg-rose-500/20 disabled:opacity-35 transition"
          >
            <X className="h-8 w-8" />
          </button>

          <button
            type="button"
            disabled={!topJob}
            onClick={() => topJob && toggleSaveJob(topJob.id)}
            aria-label="Save job for later"
            title="Save for later"
            className={`inline-flex h-13 w-13 items-center justify-center rounded-full border transition hover:scale-108 disabled:opacity-35 ${
              topJob && savedJobIds.includes(topJob.id)
                ? "border-[#8B5CF6]/70 bg-[#8B5CF6]/25 text-purple-200 neon-glow-purple"
                : "border-[#8B5CF6]/40 bg-[#8B5CF6]/10 text-purple-300"
            }`}
          >
            <Bookmark className={`h-6 w-6 ${topJob && savedJobIds.includes(topJob.id) ? "fill-current" : ""}`} />
          </button>

          <button
            type="button"
            disabled={!topJob}
            onClick={() => topJob && attemptSwipe(topJob, "right")}
            aria-label="Love and apply to job"
            title="Love & Apply (redirects to job)"
            className="inline-flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#EC4899]/75 bg-[#EC4899]/18 text-[#EC4899] neon-glow-pink hover:scale-108 hover:bg-[#EC4899]/28 disabled:opacity-35 transition"
          >
            <Heart className="h-8 w-8 fill-[#EC4899]/30" />
          </button>
        </div>

        <p className="mt-4 text-xs text-slate-400 text-center">
          Drag or use keys: <strong className="text-slate-200">← Pass</strong> ·{" "}
          <strong className="text-slate-200">→ Apply</strong> ·{" "}
          <strong className="text-slate-200">↑ Job Details</strong>
        </p>
      </div>

      {showFeedbackModal && (
        <FeedbackModal
          onSubmit={(rating, comment) => {
            submitFeedback(rating, comment, sessionSwipes);
            setShowFeedbackModal(false);
          }}
          onIgnore={() => {
            dismissFeedbackPrompt();
            setShowFeedbackModal(false);
          }}
        />
      )}

      {showSupportModal && (
        <SupportModal
          onIgnore={() => {
            try {
              localStorage.setItem("neotech_support_prompt_seen", "1");
            } catch {
              // ignore storage errors
            }
            setShowSupportModal(false);
          }}
        />
      )}
    </div>
  );
}
