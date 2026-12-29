import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Bookmark,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  Heart,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";

interface TourScene {
  id: number;
  title: string;
  subtitle: string;
  durationSec: number;
  badge: string;
}

const SCENES: TourScene[] = [
  {
    id: 0,
    badge: "Step 1 · 0:00",
    title: "Sign In & 1-Time Profile Setup",
    subtitle: "Choose English or Hindi, select your State, Qualification (B.Tech, BBA, MBA, etc.), and skills once.",
    durationSec: 4,
  },
  {
    id: 1,
    badge: "Step 2 · 0:04",
    title: "Swipe Through Matched Jobs",
    subtitle: "See roles tailored to your stream & state — swipe Right (♥) to Apply, Left (✕) to Pass, Bookmark, or Share.",
    durationSec: 4,
  },
  {
    id: 2,
    badge: "Step 3 · 0:08",
    title: "Direct Official Apply & Tracker",
    subtitle: "Loving a job redirects you straight to the official recruitment link and saves it in My Applications.",
    durationSec: 4,
  },
  {
    id: 3,
    badge: "Step 4 · 0:12",
    title: "Live Notice Board & Deadlines",
    subtitle: "Catch important announcements in the floating Notice Board — expired jobs auto-remove when deadlines end.",
    durationSec: 4,
  },
];

const TOTAL_SECONDS = SCENES.reduce((sum, s) => sum + s.durationSec, 0);

export function AppTourVideo() {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setTick((prev) => {
        const next = (prev + 1) % (TOTAL_SECONDS * 10);
        const elapsedSec = next / 10;
        let acc = 0;
        for (let i = 0; i < SCENES.length; i++) {
          acc += SCENES[i].durationSec;
          if (elapsedSec < acc) {
            setSceneIdx(i);
            break;
          }
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [playing]);

  const jumpToScene = (idx: number) => {
    let startSec = 0;
    for (let i = 0; i < idx; i++) startSec += SCENES[i].durationSec;
    setSceneIdx(idx);
    setTick(startSec * 10);
  };

  const restart = () => {
    setSceneIdx(0);
    setTick(0);
    setPlaying(true);
  };

  const currentSeconds = Math.floor(tick / 10);
  const progressPct = (tick / (TOTAL_SECONDS * 10)) * 100;
  const activeScene = SCENES[sceneIdx];

  return (
    <section id="how-it-works-tour" className="mt-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/12 px-3.5 py-1 text-xs font-semibold text-cyan-200 mb-2">
            <Play className="h-3.5 w-3.5 fill-current" /> 16-Second App Tour
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            How NeoTech Career Opportunities Works
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Watch this quick interactive walkthrough from sign-in to applying on official job portals.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 transition"
          >
            {playing ? <Pause className="h-3.5 w-3.5 text-[#22D3EE]" /> : <Play className="h-3.5 w-3.5 text-[#22D3EE]" />}
            {playing ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            onClick={restart}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Replay
          </button>
        </div>
      </div>

      <div className="glass rounded-3xl border border-white/15 overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.6)]">
        {/* Video Viewport */}
        <div className="relative bg-gradient-to-br from-[#0B1024] via-[#131130] to-[#081A2C] p-6 sm:p-10 min-h-[340px] flex flex-col justify-between overflow-hidden">
          {/* Ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#8B5CF6]/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[#22D3EE]/15 blur-3xl"
          />

          {/* Top Bar inside Video */}
          <div className="relative flex flex-wrap items-center justify-between gap-2 mb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-3 py-1 text-[11px] font-bold text-purple-200">
              <Sparkles className="h-3 w-3 text-[#22D3EE]" /> {activeScene.badge}
            </span>
            <span className="text-xs font-mono text-slate-400">
              0:{String(currentSeconds).padStart(2, "0")} / 0:{TOTAL_SECONDS}
            </span>
          </div>

          {/* Animated Scene Stage */}
          <div className="relative grid grid-cols-1 lg:grid-cols-12 items-center gap-8 my-auto">
            <div className="lg:col-span-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`text-${sceneIdx}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <h3 className="text-xl sm:text-2xl font-extrabold text-white">{activeScene.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{activeScene.subtitle}</p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="lg:col-span-7 flex justify-center">
              <AnimatePresence mode="wait">
                {sceneIdx === 0 && (
                  <motion.div
                    key="scene-0"
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0D1328]/90 p-5 shadow-2xl space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-200">
                        <UserCheck className="h-4 w-4" /> Profile Setup
                      </span>
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] text-slate-300">
                        English / हिन्दी
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <motion.div
                        animate={{ borderColor: ["rgba(255,255,255,0.12)", "rgba(34,211,238,0.65)", "rgba(255,255,255,0.12)"] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="rounded-xl border bg-white/5 px-3 py-2 text-slate-200"
                      >
                        <div className="text-[10px] text-slate-400">Qualification</div>
                        <div className="font-semibold">B.Tech / B.E.</div>
                      </motion.div>
                      <div className="rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-slate-200">
                        <div className="text-[10px] text-slate-400">State</div>
                        <div className="font-semibold">Maharashtra</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {["React", "TypeScript", "Python", "Full-time"].map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-2.5 py-0.5 text-[11px] text-purple-200"
                        >
                          ✓ {tag}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                )}

                {sceneIdx === 1 && (
                  <motion.div
                    key="scene-1"
                    initial={{ opacity: 0, x: -20, rotate: -4 }}
                    animate={{ opacity: 1, x: [0, 18, 0], rotate: [0, 4, 0] }}
                    exit={{ opacity: 0, x: 40, rotate: 8 }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                    className="w-full max-w-md rounded-2xl border border-orange-400/50 bg-gradient-to-br from-[#1C173E] to-[#0B1226] p-5 shadow-[0_0_40px_rgba(249,115,22,0.28)] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">Software Engineer · Nebula Labs</span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-orange-400/50 bg-orange-500/15 px-2 py-0.5 text-[10px] font-bold text-orange-200">
                        <Flame className="h-3 w-3 text-orange-400" /> Trending
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-3 text-[11px] text-slate-300">
                      <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3 text-[#22D3EE]" /> Bengaluru · Remote</span>
                      <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3 text-[#EC4899]" /> 12 days left</span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-white/10">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-rose-400/40 bg-rose-500/10 text-rose-300">
                        <X className="h-4 w-4" />
                      </span>
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/10 text-purple-300">
                        <Bookmark className="h-4 w-4" />
                      </span>
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/5 text-slate-300">
                        <Share2 className="h-4 w-4" />
                      </span>
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#EC4899]/70 bg-[#EC4899]/20 text-[#EC4899]">
                        <Heart className="h-4 w-4 fill-current" />
                      </span>
                    </div>
                  </motion.div>
                )}

                {sceneIdx === 2 && (
                  <motion.div
                    key="scene-2"
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    className="w-full max-w-md rounded-2xl border border-emerald-400/40 bg-[#0D1A28]/90 p-5 shadow-2xl space-y-3"
                  >
                    <div className="flex items-center gap-2.5 text-emerald-300 text-sm font-bold">
                      <CheckCircle2 className="h-5 w-5" /> Applied &amp; Redirected to Official Portal
                    </div>
                    <p className="text-xs text-slate-300">
                      Your swipe saved the job to <strong>My Applications</strong> and opened the official recruitment page in a new tab.
                    </p>
                    <div className="inline-flex items-center gap-1.5 rounded-full gradient-bg px-4 py-1.5 text-xs font-semibold text-white">
                      <ExternalLink className="h-3.5 w-3.5" /> Official Apply Link Opened
                    </div>
                  </motion.div>
                )}

                {sceneIdx === 3 && (
                  <motion.div
                    key="scene-3"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    className="w-full max-w-md rounded-2xl border border-[#22D3EE]/35 bg-[#0D1428]/90 p-5 shadow-2xl space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-bold text-cyan-200">
                        <Bell className="h-4 w-4" /> Live Notice Board
                      </span>
                      <span className="rounded-full bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 text-[10px] text-amber-200">
                        Auto-Sync
                      </span>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs text-slate-200">
                      <strong>SSC &amp; State Govt Openings:</strong> Filter by your state &amp; apply before the deadline — expired jobs remove automatically!
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Video Progress Bar */}
          <div className="relative mt-6 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full gradient-bg transition-all duration-100"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Clickable Chapter Tabs below Video */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-white/10 bg-[#090D1D]">
          {SCENES.map((sc, idx) => {
            const active = idx === sceneIdx;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => jumpToScene(idx)}
                className={`p-3.5 text-left border-b lg:border-b-0 lg:border-r last:border-r-0 border-white/10 transition ${
                  active ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"
                }`}
              >
                <div className={`text-[10px] font-bold uppercase tracking-wider ${active ? "text-[#22D3EE]" : "text-slate-400"}`}>
                  {sc.badge}
                </div>
                <div className={`mt-0.5 text-xs font-semibold truncate ${active ? "text-white" : "text-slate-300"}`}>
                  {sc.title}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
