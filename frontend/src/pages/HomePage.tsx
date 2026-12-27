import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Heart,
  MapPin,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { TiltCard } from "../components/TiltCard";
import { CompanyAvatar } from "../components/CompanyAvatar";
import { useApp } from "../context/AppContext";
import { getDaysLeftInfo } from "../lib/url";

const TWO_DAYS_MS = 2 * 24 * 60 * 60 * 1000;
const CYCLE_MS = 3200;

interface HeroShowcaseJob {
  id: string;
  domain: string;
  title: string;
  company: string;
  logoInitials: string;
  location: string;
  workMode: string;
  salaryRange: string;
  employmentType: string;
  shortDescription: string;
  skills: string[];
  matchPercentage: number;
  badgeColor: string;
}

const RAW_TRENDING_SHOWCASE: HeroShowcaseJob[] = [
  {
    id: "raw-fe",
    domain: "Frontend",
    title: "Senior React Engineer",
    company: "Nebula Labs",
    logoInitials: "NL",
    location: "Bengaluru",
    workMode: "Hybrid",
    salaryRange: "₹28L – ₹42L / yr",
    employmentType: "Full-time",
    shortDescription:
      "Build ultra-smooth 3D SaaS interfaces and scalable design systems using React, TypeScript, and Framer Motion.",
    skills: ["React", "TypeScript", "Tailwind", "Three.js"],
    matchPercentage: 97,
    badgeColor: "border-[#8B5CF6]/45 bg-[#8B5CF6]/18 text-purple-200",
  },
  {
    id: "raw-ai",
    domain: "AI & ML",
    title: "Applied AI Engineer",
    company: "Aether Studio",
    logoInitials: "AS",
    location: "Remote",
    workMode: "Remote",
    salaryRange: "₹32L – ₹48L / yr",
    employmentType: "Full-time",
    shortDescription:
      "Design RAG pipelines, autonomous agents, and production LLM workflows powering next-gen software.",
    skills: ["Python", "PyTorch", "LLMs", "Vector DB"],
    matchPercentage: 95,
    badgeColor: "border-[#22D3EE]/45 bg-[#22D3EE]/16 text-cyan-200",
  },
  {
    id: "raw-design",
    domain: "UI/UX Design",
    title: "Lead Product Designer",
    company: "Prism Digital",
    logoInitials: "PD",
    location: "Mumbai",
    workMode: "Hybrid",
    salaryRange: "₹22L – ₹34L / yr",
    employmentType: "Full-time",
    shortDescription:
      "Craft dark-mode glassmorphic apps, tactile micro-interactions, and expressive brand design systems.",
    skills: ["Figma", "Prototyping", "Motion", "Design Systems"],
    matchPercentage: 93,
    badgeColor: "border-[#EC4899]/45 bg-[#EC4899]/18 text-pink-200",
  },
  {
    id: "raw-be",
    domain: "Backend",
    title: "Node.js API Architect",
    company: "PulseGrid",
    logoInitials: "PG",
    location: "Remote",
    workMode: "Remote",
    salaryRange: "₹26L – ₹40L / yr",
    employmentType: "Full-time",
    shortDescription:
      "Architect low-latency microservices, real-time queues, and secure Postgres schemas at scale.",
    skills: ["Node.js", "PostgreSQL", "Redis", "Docker"],
    matchPercentage: 94,
    badgeColor: "border-blue-400/45 bg-blue-500/18 text-blue-200",
  },
  {
    id: "raw-data",
    domain: "Data Science",
    title: "Senior Data Scientist",
    company: "QuantWave",
    logoInitials: "QW",
    location: "Hyderabad",
    workMode: "Hybrid",
    salaryRange: "₹24L – ₹38L / yr",
    employmentType: "Full-time",
    shortDescription:
      "Turn billions of product events into predictive models, smart recommendations, and clear business impact.",
    skills: ["Python", "SQL", "XGBoost", "Tableau"],
    matchPercentage: 91,
    badgeColor: "border-emerald-400/45 bg-emerald-500/18 text-emerald-200",
  },
  {
    id: "raw-sec",
    domain: "Cybersecurity",
    title: "Cloud Security Engineer",
    company: "ShieldCore",
    logoInitials: "SC",
    location: "Pune",
    workMode: "Remote",
    salaryRange: "₹25L – ₹36L / yr",
    employmentType: "Full-time",
    shortDescription:
      "Harden cloud infrastructure, run zero-trust audits, and automate threat detection across multi-cloud apps.",
    skills: ["AWS", "IAM", "SIEM", "Pentesting"],
    matchPercentage: 89,
    badgeColor: "border-amber-400/45 bg-amber-500/18 text-amber-200",
  },
  {
    id: "raw-mobile",
    domain: "Mobile Dev",
    title: "React Native Engineer",
    company: "NovaPulse",
    logoInitials: "NP",
    location: "Delhi NCR",
    workMode: "Hybrid",
    salaryRange: "₹18L – ₹28L / yr",
    employmentType: "Full-time",
    shortDescription:
      "Ship silky 60fps iOS & Android apps with gesture navigation, offline sync, and instant push notifications.",
    skills: ["React Native", "TypeScript", "Reanimated", "Firebase"],
    matchPercentage: 92,
    badgeColor: "border-[#EC4899]/45 bg-[#EC4899]/18 text-pink-200",
  },
  {
    id: "raw-cloud",
    domain: "Cloud & DevOps",
    title: "Site Reliability Engineer",
    company: "Stratos Cloud",
    logoInitials: "ST",
    location: "Remote",
    workMode: "Remote",
    salaryRange: "₹22L – ₹35L / yr",
    employmentType: "Contract",
    shortDescription:
      "Automate zero-downtime Kubernetes rollouts, Terraform stacks, and full-stack observability dashboards.",
    skills: ["Kubernetes", "Terraform", "CI/CD", "GCP"],
    matchPercentage: 90,
    badgeColor: "border-[#22D3EE]/45 bg-[#22D3EE]/16 text-cyan-200",
  },
  {
    id: "raw-mkt",
    domain: "Digital Marketing",
    title: "Growth Marketing Lead",
    company: "SparkReach",
    logoInitials: "SR",
    location: "Mumbai",
    workMode: "Remote",
    salaryRange: "₹14L – ₹22L / yr",
    employmentType: "Full-time",
    shortDescription:
      "Scale organic & paid acquisition funnels with data-driven SEO, content engines, and conversion experiments.",
    skills: ["SEO", "Performance Ads", "GA4", "Content"],
    matchPercentage: 88,
    badgeColor: "border-[#8B5CF6]/45 bg-[#8B5CF6]/18 text-purple-200",
  },
];

function AnimatedCounter({ value, suffix }: { value: number; suffix: string }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    setDisplay(0);
    if (value <= 0) return;

    let frame = 0;
    const total = 36;
    const id = window.setInterval(() => {
      frame += 1;
      const progress = 1 - Math.pow(1 - frame / total, 3);
      setDisplay(Math.round(value * progress));
      if (frame >= total) window.clearInterval(id);
    }, 24);
    return () => window.clearInterval(id);
  }, [value]);

  return (
    <span>
      {display}
      {suffix}
    </span>
  );
}

export function HomePage() {
  const navigate = useNavigate();
  const { jobs, appliedJobIds, savedJobIds } = useApp();
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Show admin-published jobs when available; otherwise show rough sample cards so visitors see how job cards look
  const isSamplePreview = useMemo(() => jobs.filter((j) => j.status !== "closed").length === 0, [jobs]);

  const trendingJobs = useMemo(() => {
    const active = jobs.filter((j) => j.status !== "closed");
    if (active.length === 0) {
      return RAW_TRENDING_SHOWCASE.slice(0, 4).map((s) => ({
        id: s.id,
        title: s.title,
        company: s.company,
        logoInitials: s.logoInitials,
        companyImageUrl: undefined,
        location: s.location,
        workMode: s.workMode as "Remote" | "Hybrid" | "On-site",
        jobCategory: "Job Portal" as const,
        employmentType: s.employmentType as "Full-time" | "Part-time" | "Internship" | "Contract",
        qualification: s.domain,
        salaryRange: s.salaryRange,
        experience: "1–3 yrs",
        deadlineDate: undefined,
        skills: s.skills,
        shortDescription: s.shortDescription,
        description: s.shortDescription,
        responsibilities: [],
        requirements: [],
        benefits: [],
        accent: "purple" as const,
        postedAt: "Sample Preview",
        applicants: 0,
        matchPercentage: s.matchPercentage,
        status: "active" as const,
      }));
    }
    const period = Math.floor(Date.now() / TWO_DAYS_MS);
    const offset = period % active.length;
    return [...active.slice(offset), ...active.slice(0, offset)];
  }, [jobs]);

  useEffect(() => {
    if (trendingJobs.length <= 1 || isPaused) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % trendingJobs.length);
    }, CYCLE_MS);
    return () => window.clearInterval(id);
  }, [trendingJobs.length, isPaused]);

  const currentJob = trendingJobs[activeIdx % Math.max(1, trendingJobs.length)] ?? null;

  const liveStats = useMemo(() => {
    const activeJobs = jobs.filter((j) => j.status !== "closed");
    const uniqueCompanies = new Set(
      activeJobs.map((j) => j.company.trim().toLowerCase()).filter(Boolean)
    );
    const avgMatch =
      activeJobs.length > 0
        ? Math.round(
            activeJobs.reduce((sum, j) => sum + (j.matchPercentage || 0), 0) /
              activeJobs.length
          )
        : 0;

    return [
      { label: "Job Opportunities", value: activeJobs.length, suffix: "" },
      { label: "Companies", value: uniqueCompanies.size, suffix: "" },
      { label: "Applied Jobs", value: appliedJobIds.length, suffix: "" },
      { label: "Matching Accuracy", value: avgMatch, suffix: "%" },
    ];
  }, [jobs, appliedJobIds]);

  return (
    <div className="mx-auto max-w-7xl px-5 pt-10 pb-12 sm:pt-14">
      {/* Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-8 min-h-[calc(100svh-180px)]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 text-center lg:text-left"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/35 bg-[#8B5CF6]/12 px-4 py-1.5 text-xs font-semibold tracking-wider uppercase text-purple-200 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-[#22D3EE]" />
            Connecting Talent with Opportunity.
          </div>

          <h1 className="mt-6 text-4xl sm:text-5xl xl:text-[3.7rem] font-extrabold leading-[1.06] tracking-tight text-white">
            NeoTech Career Opportunities —{" "}
            <span className="gradient-text">Find Your Dream Job.</span>
          </h1>

          <p className="mt-5 max-w-xl mx-auto lg:mx-0 text-base sm:text-lg leading-relaxed text-slate-300">
            A modern platform built purely for finding jobs. Swipe through curated roles, save
            your favorites, and apply directly on the official hiring platform.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
            <Link
              to="/jobs"
              className="gradient-bg neon-glow-purple w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm sm:text-base font-semibold text-white hover:scale-[1.02] transition"
            >
              <Flame className="h-4 w-4" />
              Find Jobs
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/saved"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-7 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-white/10 hover:border-[#EC4899]/50 transition backdrop-blur-md"
            >
              <Bookmark className="h-4 w-4 text-[#EC4899]" />
              Saved Jobs{savedJobIds.length > 0 ? ` (${savedJobIds.length})` : ""}
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#22D3EE]" /> 3D Swipe Job Discovery
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#EC4899]" /> Direct Official Apply Links
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#8B5CF6]" /> Save &amp; Track Applications
            </span>
          </div>
        </motion.div>

        {/* Floating 3D Trending Multi-Domain Job Card Stack */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="lg:col-span-6 relative flex flex-col items-center justify-center py-6"
        >
          {/* Floating pill row above card — animated Fire Trending + 2-day badge */}
          <div className="mb-4 flex w-full max-w-[405px] items-center justify-between gap-2 px-1 z-20">
            <div className="animate-float-delayed glass-soft inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[11px] sm:text-xs font-medium text-amber-100 border border-orange-400/40 shadow-[0_0_24px_rgba(251,146,60,0.25)]">
              <motion.span
                aria-hidden="true"
                animate={{
                  scale: [1, 1.24, 0.96, 1.18, 1],
                  rotate: [0, -7, 6, -4, 0],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 1.5,
                  ease: "easeInOut",
                }}
                className="inline-flex text-orange-400 drop-shadow-[0_0_8px_rgba(251,146,60,0.85)]"
              >
                <Flame className="h-4 w-4 fill-orange-500/60 text-amber-300" />
              </motion.span>
              <span className="tabular-nums">
                {isSamplePreview ? "Sample Preview" : "Trending"} ·{" "}
                {currentJob ? `${currentJob.matchPercentage}% AI Match` : "Fresh Jobs"}
              </span>
            </div>

            <div className="animate-float glass-soft inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] sm:text-xs font-medium text-pink-100 border border-[#EC4899]/35 shadow-xl">
              <Zap className="h-3.5 w-3.5 text-[#EC4899]" />
              <span>New Every 2 Days</span>
            </div>
          </div>

          <TiltCard className="relative w-full max-w-[405px] h-[380px]" maxTilt={11}>
            {trendingJobs.length === 0 ? (
              <div className="glass flex h-full flex-col items-center justify-center rounded-3xl border border-white/15 p-8 text-center">
                <Sparkles className="h-10 w-10 text-[#22D3EE] mb-3" />
                <h2 className="text-xl font-bold text-white">No Jobs Published Yet</h2>
                <p className="mt-2 text-sm text-slate-400 max-w-xs">
                  Only jobs added by the Admin appear here. Check back soon for new openings!
                </p>
                <Link
                  to="/jobs"
                  className="gradient-bg mt-6 inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Open Find Jobs <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
            <AnimatePresence initial={false} mode="popLayout">
              {(trendingJobs.length >= 3 ? [2, 1, 0] : trendingJobs.length === 2 ? [1, 0] : [0]).map((depth) => {
                const jobIdx = (activeIdx + depth) % trendingJobs.length;
                const job = trendingJobs[jobIdx];
                if (!job) return null;
                const isFront = depth === 0;
                const exitDir = activeIdx % 2 === 0 ? 1 : -1;

                return (
                  <motion.div
                    key={job.id}
                    initial={
                      isFront
                        ? { scale: 0.94, y: 20, rotate: -3, opacity: 0.72 }
                        : { scale: 0.86, y: 34, rotate: 4, opacity: 0 }
                    }
                    animate={{
                      scale: 1 - depth * 0.055,
                      y: depth * 18,
                      x: depth === 0 ? 0 : depth === 1 ? 10 : -12,
                      rotate: depth === 0 ? 0 : depth === 1 ? 3.5 : -4.5,
                      opacity: depth === 0 ? 1 : depth === 1 ? 0.62 : 0.34,
                    }}
                    exit={{
                      x: exitDir * 290,
                      y: -26,
                      rotate: exitDir * 18,
                      scale: 0.92,
                      opacity: 0,
                      transition: { duration: 0.42, ease: [0.32, 0.72, 0, 1] },
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 240,
                      damping: 22,
                      mass: 0.9,
                    }}
                    style={{
                      zIndex: 30 - depth,
                      transformPerspective: 1200,
                      pointerEvents: isFront ? "auto" : "none",
                    }}
                    className={`absolute inset-0 overflow-hidden rounded-3xl border p-6 shadow-[0_30px_90px_rgba(0,0,0,0.68),0_0_55px_rgba(139,92,246,0.22)] backdrop-blur-2xl ${
                      isFront
                        ? "border-white/20 bg-gradient-to-br from-[#1C173E]/95 via-[#0E1327]/96 to-[#081B2E]/96"
                        : "border-white/10 bg-[#12162D]/90"
                    }`}
                  >
                    {/* Animated diagonal light sheen sweeping across front card */}
                    {isFront && (
                      <motion.div
                        aria-hidden="true"
                        initial={{ x: "-130%", opacity: 0 }}
                        animate={{ x: "180%", opacity: [0, 0.35, 0] }}
                        transition={{ duration: 1.15, delay: 0.15, ease: "easeInOut" }}
                        className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                      />
                    )}

                    {/* Card inner ambient glow */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-20 -right-20 h-44 w-44 rounded-full bg-gradient-to-br from-[#8B5CF6]/30 via-[#EC4899]/20 to-[#22D3EE]/25 blur-3xl"
                    />

                    <div className="relative flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <CompanyAvatar
                          name={job.company}
                          initials={job.logoInitials}
                          imageUrl={job.companyImageUrl}
                          className="h-12 w-12 rounded-2xl text-base"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-white">{job.company}</div>
                          <div className="truncate text-xs text-slate-400">
                            {job.workMode} · {job.location}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-[#EC4899]/45 bg-[#EC4899]/18 px-3 py-1 text-[11px] font-bold text-pink-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
                        {job.qualification || job.jobCategory || "Job Portal"}
                      </span>
                    </div>

                    <h2 className="relative mt-5 text-2xl font-bold tracking-tight text-white line-clamp-2">
                      {job.title}
                    </h2>
                    <p className="relative mt-1 text-sm font-semibold text-[#22D3EE]">
                      {job.salaryRange} · {job.employmentType} · {getDaysLeftInfo(job.deadlineDate).label}
                    </p>
                    <p className="relative mt-3 text-sm leading-relaxed text-slate-300 line-clamp-3">
                      {job.shortDescription}
                    </p>

                    <div className="relative mt-4 flex flex-wrap gap-1.5">
                      {job.skills.slice(0, 4).map((s, si) => (
                        <motion.span
                          key={s}
                          initial={isFront ? { opacity: 0, y: 8, scale: 0.92 } : false}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ delay: 0.1 + si * 0.05, type: "spring", stiffness: 300, damping: 20 }}
                          className="rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/15 px-2.5 py-1 text-[11px] font-medium text-purple-200"
                        >
                          {s}
                        </motion.span>
                      ))}
                    </div>

                    <div className="relative mt-6 flex items-center justify-between pt-4 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => setActiveIdx((prev) => (prev + 1) % trendingJobs.length)}
                        aria-label="Next trending job"
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-rose-400/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 hover:scale-105 transition"
                      >
                        <X className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate("/saved")}
                        aria-label="Save job"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#EC4899]/40 bg-[#EC4899]/10 text-pink-300 hover:bg-[#EC4899]/20 hover:scale-105 transition"
                      >
                        <Bookmark className="h-4 w-4" />
                      </button>
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                        <MapPin className="h-3.5 w-3.5" /> {job.matchPercentage}% Match
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate("/jobs")}
                        aria-label="Find and apply to job"
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#22D3EE]/60 bg-[#22D3EE]/15 text-[#22D3EE] neon-glow-cyan hover:scale-110 transition"
                      >
                        <Heart className="h-5 w-5 fill-[#22D3EE]/30" />
                      </button>
                    </div>

                    {/* Animated auto-cycle progress bar */}
                    {isFront && !isPaused && trendingJobs.length > 1 && (
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/5 overflow-hidden">
                        <motion.div
                          key={`bar-${activeIdx}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: CYCLE_MS / 1000, ease: "linear" }}
                          style={{ transformOrigin: "left" }}
                          className="h-full w-full gradient-bg"
                        />
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
            )}
          </TiltCard>

          {/* Trending Domain Dots & Controls — cleanly spaced below deck */}
          {trendingJobs.length > 1 && (
            <div className="mt-12 flex items-center gap-3 z-20">
              <button
                type="button"
                aria-label="Previous trending job"
                onClick={() => setActiveIdx((prev) => (prev - 1 + trendingJobs.length) % trendingJobs.length)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white hover:scale-105 transition"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-1.5">
                {trendingJobs.map((job, idx) => (
                  <button
                    key={job.id}
                    type="button"
                    aria-label={`Show ${job.title} job`}
                    onClick={() => setActiveIdx(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === activeIdx
                        ? "w-7 gradient-bg shadow-[0_0_10px_rgba(236,72,153,0.5)]"
                        : "w-2 bg-white/25 hover:bg-white/45"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                aria-label="Next trending job"
                onClick={() => setActiveIdx((prev) => (prev + 1) % trendingJobs.length)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white hover:scale-105 transition"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </motion.div>
      </section>

      {/* Animated Live Stats (start at 0, update automatically with real data) */}
      <section className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {liveStats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.5 }}
            className="glass rounded-2xl p-6 text-center"
          >
            <div className="text-3xl sm:text-4xl font-extrabold tracking-tight gradient-text">
              <AnimatedCounter value={stat.value} suffix={stat.suffix} />
            </div>
            <div className="mt-1.5 text-xs sm:text-sm text-slate-400">{stat.label}</div>
          </motion.div>
        ))}
      </section>

      {/* Job-Seeker Feature Cards */}
      <section className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass rounded-3xl p-8 flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 px-3 py-1 text-xs font-semibold text-purple-200">
              Swipe Discovery
            </span>
            <h3 className="mt-4 text-2xl font-bold">Swipe Right to Apply Directly</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Filter by role, remote mode, or skills. Drag left to skip, right to apply, or swipe up
              to inspect the full job description and official recruitment link.
            </p>
          </div>
          <Link
            to="/jobs"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#22D3EE] hover:gap-3 transition-all"
          >
            Start Finding Jobs <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="glass rounded-3xl p-8 flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EC4899]/15 border border-[#EC4899]/30 px-3 py-1 text-xs font-semibold text-pink-200">
              Personal Tracker
            </span>
            <h3 className="mt-4 text-2xl font-bold">Save &amp; Track Every Opportunity</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Bookmark interesting roles for later and keep track of every job you’ve applied to
              from one clean personal dashboard.
            </p>
          </div>
          <Link
            to="/dashboard/seeker"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#EC4899] hover:gap-3 transition-all"
          >
            View My Applications <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
