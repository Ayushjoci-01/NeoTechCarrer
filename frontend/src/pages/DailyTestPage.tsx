import React, { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  KeyRound,
  Lock,
  Maximize2,
  ShieldAlert,
  Trophy,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import type { DailyTestScore } from "../types";

const WHATSAPP_GROUP_URL = "https://chat.whatsapp.com/GRDEJj4B7hQGLf1O50sRwk";

export function DailyTestPage() {
  const { user, dailyTestConfig, dailyTestScores, submitDailyTestScore, notify } = useApp();

  const [pinInput, setPinInput] = useState("");
  const [studentName, setStudentName] = useState(user?.name || "");
  const [studentEmail, setStudentEmail] = useState(user?.email || "");
  const [pinError, setPinError] = useState("");

  const [stage, setStage] = useState<"gate" | "testing" | "result">("gate");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [cheatWarning, setCheatWarning] = useState("");
  const [lastResult, setLastResult] = useState<DailyTestScore | null>(null);

  useEffect(() => {
    if (user?.name && !studentName) setStudentName(user.name);
    if (user?.email && !studentEmail) setStudentEmail(user.email);
  }, [user?.name, user?.email, studentName, studentEmail]);

  const questions = dailyTestConfig?.questions ?? [];
  const isLive = Boolean(dailyTestConfig?.published && questions.length > 0);

  const finishTest = useCallback(() => {
    if (!dailyTestConfig) return;
    let correct = 0;
    for (const q of dailyTestConfig.questions) {
      if (answers[q.id] === q.correctIndex) correct++;
    }
    const total = dailyTestConfig.questions.length;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

    const result = submitDailyTestScore({
      userId: user?.id,
      userName: studentName.trim() || "Student",
      userEmail: studentEmail.trim().toLowerCase(),
      score: correct,
      total,
      percentage,
      timeTakenSec: elapsedSec,
      tabSwitches,
      testCode: dailyTestConfig.testCode,
    });

    setLastResult(result);
    setStage("result");
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }, [dailyTestConfig, answers, submitDailyTestScore, user?.id, studentName, studentEmail, elapsedSec, tabSwitches]);

  // Timer during active test
  useEffect(() => {
    if (stage !== "testing") return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [stage]);

  // Anti-cheating: Block copy/paste/right-click/devtools keys & detect tab/fullscreen exit
  useEffect(() => {
    if (stage !== "testing") return;

    const blockAction = (e: Event) => {
      e.preventDefault();
      setCheatWarning("Copy, paste, and right-click are disabled during the Daily Test.");
    };

    const blockKeys = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        ["c", "v", "x", "a", "u", "s", "p"].includes(e.key.toLowerCase())
      ) {
        e.preventDefault();
        setCheatWarning("Keyboard shortcuts (Copy/Paste/Print) are blocked during the test.");
      }
      if (e.key === "F12") {
        e.preventDefault();
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        setTabSwitches((c) => c + 1);
        setCheatWarning("Tab switch detected! Switching tabs is recorded on the leaderboard.");
      }
    };

    const handleFullscreenChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsFullscreen(active);
      if (!active) {
        setTabSwitches((c) => c + 1);
        setCheatWarning("Full screen exited! Click 'Enter Full Screen' to continue without penalty.");
      }
    };

    document.addEventListener("copy", blockAction);
    document.addEventListener("cut", blockAction);
    document.addEventListener("paste", blockAction);
    document.addEventListener("contextmenu", blockAction);
    document.addEventListener("keydown", blockKeys);
    document.addEventListener("visibilitychange", handleVisibility);
    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("copy", blockAction);
      document.removeEventListener("cut", blockAction);
      document.removeEventListener("paste", blockAction);
      document.removeEventListener("contextmenu", blockAction);
      document.removeEventListener("keydown", blockKeys);
      document.removeEventListener("visibilitychange", handleVisibility);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [stage]);

  const requestFullScreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      }
    } catch {
      // Browser may block fullscreen if not triggered directly
    }
  };

  const handleStartTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError("");

    if (!isLive || !dailyTestConfig) {
      setPinError("Today's Daily Test is not published yet. Check back soon!");
      return;
    }
    if (studentName.trim().length < 2) {
      setPinError("Please enter your full name.");
      return;
    }
    if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(studentEmail.trim())) {
      setPinError("Please enter a valid @gmail.com email address.");
      return;
    }
    if (pinInput.trim() !== dailyTestConfig.testCode) {
      setPinError("Invalid 6-digit Test Code. Join the WhatsApp group below to get today's PIN.");
      return;
    }

    setAnswers({});
    setCurrentIdx(0);
    setElapsedSec(0);
    setTabSwitches(0);
    setCheatWarning("");
    await requestFullScreen();
    setStage("testing");
    notify("Daily Test started in Full Screen mode. Good luck!", "info");
  };

  const currentQuestion = questions[currentIdx];

  return (
    <div className="mx-auto max-w-5xl px-5 pt-6 pb-14">
      {stage === "gate" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left: PIN Gate */}
          <div className="lg:col-span-6 glass rounded-3xl p-6 sm:p-8 border border-white/15">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/12 px-3 py-1 text-xs font-semibold text-cyan-200 mb-3">
              <KeyRound className="h-3.5 w-3.5" /> Daily Assessment
            </span>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {dailyTestConfig?.title || "Daily Career Test"}
            </h1>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed">
              Enter today’s 6-digit Test Code to unlock the MCQ test. Copy-paste is disabled and Full Screen mode is enforced for fair ranking.
            </p>

            {/* WhatsApp Link for Test Code */}
            <div className="mt-5 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-emerald-200">Need today’s 6-Digit Test Code?</div>
                <div className="text-[11px] text-slate-300 mt-0.5">
                  Join our official WhatsApp group to receive the daily PIN.
                </div>
              </div>
              <a
                href={WHATSAPP_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition"
              >
                Join WhatsApp <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <form onSubmit={handleStartTest} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2.5 text-sm text-white focus:border-[#22D3EE]/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Email (@gmail.com) *</label>
                  <input
                    required
                    type="email"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    placeholder="yourname@gmail.com"
                    className="w-full rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2.5 text-sm text-white focus:border-[#22D3EE]/60 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  6-Digit Test Code *
                </label>
                <input
                  required
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Enter 6-digit PIN"
                  className="w-full rounded-xl border border-[#22D3EE]/40 bg-[#080B16]/85 px-4 py-3 text-center text-lg font-extrabold tracking-[0.35em] text-cyan-200 placeholder:text-sm placeholder:tracking-normal placeholder:font-normal placeholder:text-slate-500 focus:outline-none"
                />
              </div>

              {pinError && (
                <div className="rounded-xl border border-rose-400/35 bg-rose-500/12 px-3.5 py-2.5 text-xs text-rose-200">
                  {pinError}
                </div>
              )}

              <button
                type="submit"
                disabled={!isLive}
                className="gradient-bg neon-glow-purple inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                <Lock className="h-4 w-4" />
                {isLive ? `Start Daily Test (${questions.length} MCQs)` : "Waiting for Admin to Publish Test"}
              </button>
            </form>
          </div>

          {/* Right: Live Leaderboard */}
          <div className="lg:col-span-6 glass rounded-3xl p-6 sm:p-8 border border-white/10">
            <div className="flex items-center justify-between gap-2 mb-5">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-400" />
                <h2 className="text-xl font-extrabold">Live Leaderboard</h2>
              </div>
              <span className="rounded-full border border-amber-400/35 bg-amber-500/12 px-3 py-0.5 text-xs font-semibold text-amber-200">
                Top Performers
              </span>
            </div>

            {dailyTestScores.length === 0 ? (
              <p className="text-sm text-slate-400 py-8 text-center">
                No scores yet. Be the first to complete today’s Daily Test!
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {dailyTestScores.map((entry, idx) => (
                  <div
                    key={entry.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${
                      idx === 0
                        ? "border-amber-400/45 bg-amber-500/10"
                        : "border-white/10 bg-white/[0.03]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                          idx === 0
                            ? "bg-amber-400 text-slate-950"
                            : idx === 1
                              ? "bg-slate-200 text-slate-950"
                              : idx === 2
                                ? "bg-amber-700 text-white"
                                : "bg-white/10 text-slate-300"
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white truncate">{entry.userName}</div>
                        <div className="text-[11px] text-slate-400">
                          {entry.timeTakenSec}s {entry.tabSwitches > 0 ? `· ${entry.tabSwitches} tab alert` : "· Clean"}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-sm font-extrabold text-[#22D3EE]">
                        {entry.score}/{entry.total}
                      </div>
                      <div className="text-[11px] text-slate-400">{entry.percentage}%</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Active Fullscreen Anti-Cheat Test */}
      {stage === "testing" && currentQuestion && (
        <div
          className="fixed inset-0 z-[100] bg-[#080B16] overflow-y-auto p-4 sm:p-8 select-none"
          onCopy={(e) => e.preventDefault()}
          onCut={(e) => e.preventDefault()}
          onPaste={(e) => e.preventDefault()}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div className="mx-auto max-w-3xl">
            {/* Top Status Bar */}
            <div className="glass rounded-2xl p-4 mb-5 flex flex-wrap items-center justify-between gap-3 border border-white/15">
              <div>
                <div className="text-xs text-[#22D3EE] font-bold uppercase tracking-wider">
                  {dailyTestConfig?.title}
                </div>
                <div className="text-sm font-semibold text-white">
                  Question {currentIdx + 1} of {questions.length}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-slate-200">
                  <Clock className="h-3.5 w-3.5 text-[#22D3EE]" /> {elapsedSec}s
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 font-semibold ${
                    tabSwitches > 0
                      ? "border-rose-400/45 bg-rose-500/15 text-rose-200"
                      : "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                  }`}
                >
                  <ShieldAlert className="h-3.5 w-3.5" /> Alerts: {tabSwitches}
                </span>
                {!isFullscreen && (
                  <button
                    type="button"
                    onClick={requestFullScreen}
                    className="inline-flex items-center gap-1 rounded-full border border-amber-400/50 bg-amber-500/20 px-3 py-1.5 font-semibold text-amber-200 hover:bg-amber-500/30"
                  >
                    <Maximize2 className="h-3.5 w-3.5" /> Enter Full Screen
                  </button>
                )}
              </div>
            </div>

            {cheatWarning && (
              <div className="mb-5 flex items-center gap-2.5 rounded-2xl border border-rose-400/45 bg-rose-500/15 px-4 py-3 text-xs sm:text-sm font-semibold text-rose-200">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{cheatWarning}</span>
              </div>
            )}

            {/* Question Card */}
            <div className="glass rounded-3xl p-6 sm:p-8 border border-white/15">
              <h2 className="text-lg sm:text-xl font-bold text-white leading-relaxed">
                {currentIdx + 1}. {currentQuestion.question}
              </h2>

              <div className="mt-6 space-y-3">
                {currentQuestion.options.map((opt, optIdx) => {
                  const selected = answers[currentQuestion.id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optIdx }))
                      }
                      className={`w-full rounded-2xl border px-4 py-3.5 text-left text-sm sm:text-base font-medium transition flex items-center gap-3 ${
                        selected
                          ? "border-[#22D3EE] bg-[#22D3EE]/15 text-white shadow-[0_0_20px_rgba(34,211,238,0.2)]"
                          : "border-white/12 bg-white/5 text-slate-200 hover:bg-white/10"
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold border ${
                          selected
                            ? "border-[#22D3EE] bg-[#22D3EE] text-slate-950"
                            : "border-white/20 text-slate-300"
                        }`}
                      >
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-white/10">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-40"
                >
                  ← Previous
                </button>

                {currentIdx < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                    className="gradient-bg rounded-full px-6 py-2.5 text-sm font-semibold text-white"
                  >
                    Next Question →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={finishTest}
                    className="gradient-bg neon-glow-purple inline-flex items-center gap-2 rounded-full px-7 py-2.5 text-sm font-semibold text-white"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Submit Test
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Result & Leaderboard */}
      {stage === "result" && lastResult && (
        <div className="space-y-7">
          <div className="glass rounded-3xl p-7 sm:p-9 text-center border border-emerald-400/35">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300">
              <Award className="h-8 w-8" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Test Completed!</h2>
            <p className="mt-1 text-sm text-slate-300">
              Great job, <strong>{lastResult.userName}</strong>! Your score is now on the live leaderboard.
            </p>

            <div className="mt-6 grid grid-cols-3 gap-3 max-w-lg mx-auto">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <div className="text-[11px] uppercase text-slate-400">Score</div>
                <div className="mt-1 text-2xl font-extrabold text-[#22D3EE]">
                  {lastResult.score}/{lastResult.total}
                </div>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <div className="text-[11px] uppercase text-slate-400">Accuracy</div>
                <div className="mt-1 text-2xl font-extrabold text-emerald-300">
                  {lastResult.percentage}%
                </div>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <div className="text-[11px] uppercase text-slate-400">Time</div>
                <div className="mt-1 text-2xl font-extrabold text-purple-200">
                  {lastResult.timeTakenSec}s
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStage("gate")}
              className="mt-6 rounded-full border border-white/15 bg-white/5 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              View Full Leaderboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
