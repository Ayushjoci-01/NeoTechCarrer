import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  KeyRound,
  Lock,
  Maximize2,
  Share2,
  ShieldAlert,
  Trophy,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import type { DailyTestConfig, DailyTestQuestion, DailyTestScore } from "../types";

const WHATSAPP_GROUP_URL = "https://chat.whatsapp.com/GRDEJj4B7hQGLf1O50sRwk";
const TEST_PROGRESS_KEY = "neotech_daily_test_progress_v2";

export function DailyTestPage() {
  const [searchParams] = useSearchParams();
  const { user, seekerPreferencesMap, dailyTests, dailyTestScores, submitDailyTestScore, notify } = useApp();

  const publishedTests = dailyTests.filter((t) => t.published && (t.questions?.length ?? 0) > 0);
  const [selectedTestId, setSelectedTestId] = useState<string | null>(() => searchParams.get("test"));
  const activeTest: DailyTestConfig | null =
    publishedTests.find((t) => t.id === selectedTestId) ?? null;

  const profileName =
    user?.preferences?.fullName ||
    (user?.id ? seekerPreferencesMap[user.id]?.fullName : undefined) ||
    user?.name ||
    "";

  const [pinInput, setPinInput] = useState("");
  const [studentName, setStudentName] = useState(profileName);
  const [studentEmail, setStudentEmail] = useState(user?.email || "");
  const [pinError, setPinError] = useState("");

  const [stage, setStage] = useState<"list" | "gate" | "instructions" | "testing" | "result">("list");

  // Open shared ?test=<id> link directly on the PIN gate once tests load
  useEffect(() => {
    const paramId = searchParams.get("test");
    if (paramId && stage === "list" && publishedTests.some((t) => t.id === paramId)) {
      setSelectedTestId(paramId);
      setStage("gate");
    }
  }, [searchParams, stage, publishedTests]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [cheatWarning, setCheatWarning] = useState("");
  const [lastResult, setLastResult] = useState<DailyTestScore | null>(null);

  useEffect(() => {
    if (profileName && !studentName) setStudentName(profileName);
    if (user?.email && !studentEmail) setStudentEmail(user.email);
  }, [profileName, user?.email, studentName, studentEmail]);

  useEffect(() => {
    if (stage === "testing") {
      document.body.classList.add("exam-active");
    } else {
      document.body.classList.remove("exam-active");
    }
    return () => {
      document.body.classList.remove("exam-active");
    };
  }, [stage]);

  const getAttemptForTest = (test: DailyTestConfig) =>
    dailyTestScores.find(
      (s) =>
        (s.testId === test.id || (!s.testId && s.testCode === test.testCode)) &&
        ((user?.id && s.userId === user.id) ||
          (user?.email && s.userEmail.toLowerCase() === user.email.toLowerCase()))
    );

  const existingAttempt = activeTest ? getAttemptForTest(activeTest) : undefined;
  const questions = (activeTest?.questions ?? []).slice(0, 10);

  const finishTest = useCallback(() => {
    if (!activeTest) return;
    const activeQuestions = activeTest.questions.slice(0, 10);
    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;

    for (const q of activeQuestions) {
      const chosen = answers[q.id];
      if (chosen === undefined) unansweredCount++;
      else if (chosen === q.correctIndex) correctCount++;
      else wrongCount++;
    }

    const total = activeQuestions.length;
    const score = correctCount - wrongCount;
    const percentage = total > 0 ? Math.max(0, Math.round((score / total) * 100)) : 0;

    const result = submitDailyTestScore({
      userId: user?.id,
      userName: studentName.trim() || "Student",
      userEmail: (user?.email || studentEmail).trim().toLowerCase(),
      testId: activeTest.id,
      testTitle: activeTest.title,
      score,
      correctCount,
      wrongCount,
      unansweredCount,
      total,
      percentage,
      timeTakenSec: elapsedSec,
      tabSwitches,
      testCode: activeTest.testCode,
    });

    setLastResult(result);
    setStage("result");
    try {
      localStorage.removeItem(TEST_PROGRESS_KEY);
    } catch {}
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }, [activeTest, answers, submitDailyTestScore, user?.id, user?.email, studentName, studentEmail, elapsedSec, tabSwitches]);

  // Auto-save student answers & progress
  useEffect(() => {
    if (stage !== "testing" || !activeTest) return;
    try {
      localStorage.setItem(
        TEST_PROGRESS_KEY,
        JSON.stringify({
          testId: activeTest.id,
          answers,
          currentIdx,
          elapsedSec,
        })
      );
    } catch {}
  }, [stage, activeTest, answers, currentIdx, elapsedSec]);

  useEffect(() => {
    if (stage !== "testing") return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [stage]);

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
      if (e.key === "F12") e.preventDefault();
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
    } catch {}
  };

  const openTestGate = (test: DailyTestConfig) => {
    setSelectedTestId(test.id);
    setPinInput("");
    setPinError("");
    setStage("gate");
  };

  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    setPinError("");

    if (!activeTest) return;
    if (existingAttempt) {
      setPinError("You have already completed this test. Only 1 attempt is allowed per account.");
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
    if (pinInput.trim() !== activeTest.testCode) {
      setPinError("Invalid 6-digit Test Code. Join the WhatsApp group to get the PIN.");
      return;
    }

    setStage("instructions");
  };

  const confirmAndStartExam = async () => {
    if (!activeTest) return;
    let restoredAnswers: Record<string, number> = {};
    let restoredIdx = 0;
    let restoredSec = 0;
    try {
      const raw = localStorage.getItem(TEST_PROGRESS_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as {
          testId?: string;
          answers?: Record<string, number>;
          currentIdx?: number;
          elapsedSec?: number;
        };
        if (saved.testId === activeTest.id) {
          restoredAnswers = saved.answers || {};
          restoredIdx = saved.currentIdx || 0;
          restoredSec = saved.elapsedSec || 0;
        }
      }
    } catch {}

    setAnswers(restoredAnswers);
    setCurrentIdx(Math.min(restoredIdx, Math.max(0, questions.length - 1)));
    setElapsedSec(restoredSec);
    setTabSwitches(0);
    setCheatWarning("");
    await requestFullScreen();
    setStage("testing");
    notify("Daily Test started in Full Screen mode. Answers auto-save!", "info");
  };

  const shareCurrentQuestion = async (q: DailyTestQuestion, idx: number) => {
    const text = `Daily Test Q${idx + 1}: ${q.question}\nA) ${q.options[0]}\nB) ${q.options[1]}\nC) ${q.options[2]}\nD) ${q.options[3]}\n\nJoin Daily Test: ${window.location.origin}/daily-test`;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: `Daily Test Question ${idx + 1}`, text });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      notify(`Question ${idx + 1} copied to share!`, "success");
    } catch {}
  };

  const shareQuiz = async (test: DailyTestConfig) => {
    const url = `${window.location.origin}/daily-test?test=${encodeURIComponent(test.id)}`;
    const text = `📝 ${test.title}\n${test.description || ""}\n👉 Take the quiz: ${url}\n💬 Join WhatsApp for PIN: ${WHATSAPP_GROUP_URL}`;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: test.title, text, url });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      notify(`Quiz link for "${test.title}" copied to clipboard!`, "success");
    } catch {}
  };

  const currentQuestion = questions[currentIdx];

  return (
    <div className="mx-auto max-w-6xl px-5 pt-6 pb-14">
      {/* STEP 1: Available Tests (Title & Description visible first) + Live Leaderboard */}
      {stage === "list" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/12 px-3 py-1 text-xs font-semibold text-cyan-200 mb-2">
                <ClipboardList className="h-3.5 w-3.5" /> Daily Assessments
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight text-white">Daily Tests</h1>
              <p className="mt-1 text-sm text-slate-300">
                Choose a test below to view details, enter the 6-digit PIN, and compete on the leaderboard (+1 Correct · -1 Wrong).
              </p>
            </div>

            {/* WhatsApp Link */}
            <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-emerald-200">Need today’s 6-Digit Test PIN?</div>
                <div className="text-[11px] text-slate-300 mt-0.5">
                  Join our official WhatsApp group to get the daily test code.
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

            {publishedTests.length === 0 ? (
              <div className="glass rounded-3xl p-8 text-center text-slate-400">
                No tests published yet. Check back soon!
              </div>
            ) : (
              <div className="space-y-4">
                {publishedTests.map((t) => {
                  const attempt = getAttemptForTest(t);
                  return (
                    <div
                      key={t.id}
                      className="glass rounded-3xl p-5 sm:p-6 border border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-2.5 py-0.5 text-[11px] font-semibold text-purple-200">
                            {Math.min(10, t.questions.length)} MCQs · +1 / -1
                          </span>
                          {attempt && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                              <CheckCircle2 className="h-3 w-3" /> Completed ({attempt.score}/{attempt.total})
                            </span>
                          )}
                        </div>
                        <h2 className="text-lg sm:text-xl font-extrabold text-white">{t.title}</h2>
                        <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
                          {t.description || `${Math.min(10, t.questions.length)} MCQs · Enter 6-digit PIN to start.`}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => shareQuiz(t)}
                          aria-label={`Share ${t.title}`}
                          title="Share Quiz"
                          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:border-[#22D3EE]/50 hover:text-[#22D3EE] transition"
                        >
                          <Share2 className="h-3.5 w-3.5" /> Share
                        </button>
                        <button
                          type="button"
                          onClick={() => openTestGate(t)}
                          className="gradient-bg neon-glow-purple inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:opacity-95 transition"
                        >
                          {attempt ? "View Result" : "Enter PIN & Start"} <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Live Leaderboard */}
          <div className="lg:col-span-5 glass rounded-3xl p-6 border border-white/10">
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
                No scores yet. Be the first to complete a Daily Test!
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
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
                        <div className="text-[11px] text-slate-400 truncate">
                          {entry.testTitle || "Daily Test"} · {entry.timeTakenSec}s
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-sm font-extrabold text-[#22D3EE]">
                        {entry.score}/{entry.total}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {entry.correctCount !== undefined
                          ? `${entry.correctCount}✓ · ${entry.wrongCount ?? 0}✕`
                          : `${entry.percentage}%`}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 2: 6-Digit PIN Gate for Selected Test */}
      {stage === "gate" && activeTest && (
        <div className="mx-auto max-w-lg glass rounded-3xl p-6 sm:p-8 border border-white/15">
          <div className="flex items-center justify-between gap-3 mb-4">
            <button
              type="button"
              onClick={() => setStage("list")}
              className="text-xs font-semibold text-slate-400 hover:text-white"
            >
              ← Back to All Tests
            </button>
            <button
              type="button"
              onClick={() => shareQuiz(activeTest)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/40 bg-[#22D3EE]/12 px-3 py-1 text-xs font-semibold text-cyan-200 hover:bg-[#22D3EE]/20 transition"
            >
              <Share2 className="h-3.5 w-3.5" /> Share Quiz
            </button>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/12 px-3 py-1 text-xs font-semibold text-cyan-200 mb-3 block w-fit">
            <KeyRound className="h-3.5 w-3.5" /> 6-Digit PIN Required
          </span>

          <h2 className="text-2xl font-extrabold text-white">{activeTest.title}</h2>
          <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">{activeTest.description}</p>

          {existingAttempt ? (
            <div className="mt-6 rounded-2xl border border-emerald-400/40 bg-emerald-500/12 p-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-200">
                <CheckCircle2 className="h-4 w-4" /> Already Attempted (1 Attempt per Account)
              </div>
              <p className="text-xs text-slate-300">
                You completed this test as <strong>{existingAttempt.userName}</strong>.
              </p>
              <div className="pt-2 flex flex-wrap gap-3 text-xs font-semibold">
                <span className="text-[#22D3EE]">Score: {existingAttempt.score}/{existingAttempt.total}</span>
                <span className="text-emerald-300">Correct: {existingAttempt.correctCount ?? 0}</span>
                <span className="text-rose-300">Wrong: {existingAttempt.wrongCount ?? 0}</span>
                <span className="text-purple-200">Time: {existingAttempt.timeTakenSec}s</span>
              </div>
            </div>
          ) : (
            <form onSubmit={handleVerifyPin} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Full Name (Editable) *
                  </label>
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
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Account Email (1 Attempt) *
                  </label>
                  <input
                    required
                    readOnly={Boolean(user?.email)}
                    type="email"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    className="w-full rounded-xl border border-white/12 bg-[#080B16]/60 px-3.5 py-2.5 text-sm text-slate-300 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Enter 6-Digit Test PIN *
                </label>
                <input
                  required
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="6-digit PIN"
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
                className="gradient-bg neon-glow-purple inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold text-white"
              >
                <Lock className="h-4 w-4" /> Continue to Instructions ({questions.length} MCQs)
              </button>
            </form>
          )}
        </div>
      )}

      {/* STEP 3: Instructions & Full Screen Confirmation */}
      {stage === "instructions" && activeTest && (
        <div className="mx-auto max-w-2xl glass rounded-3xl p-6 sm:p-8 border border-[#22D3EE]/35 space-y-5">
          <div className="flex items-center gap-2.5">
            <Maximize2 className="h-6 w-6 text-[#22D3EE]" />
            <div>
              <h2 className="text-2xl font-extrabold text-white">{activeTest.title} — Instructions</h2>
              <p className="text-xs text-slate-400">
                Candidate: <strong className="text-white">{studentName}</strong> ({studentEmail})
              </p>
            </div>
          </div>

          <ul className="space-y-2.5 text-sm text-slate-200 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <li>• Total Questions: <strong>{questions.length} MCQs</strong> (shown 1 by 1).</li>
            <li>• Marking Scheme: <strong className="text-emerald-300">+1 mark</strong> for each right answer, <strong className="text-rose-300">-1 mark</strong> for each wrong answer, <strong>0</strong> if skipped.</li>
            <li>• Only <strong>1 attempt</strong> is allowed per account for this test.</li>
            <li>• The navigation bar will hide and <strong>Full Screen</strong> mode will activate when you click OK.</li>
            <li>• Copy, paste, right-click, and tab switching are blocked/monitored.</li>
            <li>• Leaderboard ranks by highest score and <strong>least time taken</strong>.</li>
          </ul>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStage("gate")}
              className="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-300 hover:bg-white/10"
            >
              Back &amp; Edit Name
            </button>
            <button
              type="button"
              onClick={confirmAndStartExam}
              className="gradient-bg neon-glow-purple inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold text-white hover:opacity-95"
            >
              <Maximize2 className="h-4 w-4" /> OK, Enter Full Screen &amp; Start Exam
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: Active Fullscreen Anti-Cheat Test */}
      {stage === "testing" && currentQuestion && (
        <div
          className="fixed inset-0 z-[100] bg-[#080B16] overflow-y-auto p-4 sm:p-8 select-none"
          onCopy={(e) => e.preventDefault()}
          onCut={(e) => e.preventDefault()}
          onPaste={(e) => e.preventDefault()}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div className="mx-auto max-w-3xl">
            <div className="glass rounded-2xl p-4 mb-5 flex flex-wrap items-center justify-between gap-3 border border-white/15">
              <div>
                <div className="text-xs text-[#22D3EE] font-bold uppercase tracking-wider">
                  {activeTest?.title}
                </div>
                <div className="text-sm font-semibold text-white">
                  Question {currentIdx + 1} of {questions.length}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/12 px-2.5 py-1.5 font-semibold text-emerald-200">
                  <Check className="h-3.5 w-3.5" /> Auto-saved
                </span>
                <button
                  type="button"
                  onClick={() => shareCurrentQuestion(currentQuestion, currentIdx)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#22D3EE]/40 bg-[#22D3EE]/12 px-3 py-1.5 font-semibold text-cyan-200 hover:bg-[#22D3EE]/20"
                >
                  <Share2 className="h-3.5 w-3.5" /> Share Q{currentIdx + 1}
                </button>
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

      {/* STEP 5: Result & Answer Key */}
      {stage === "result" && lastResult && (
        <div className="space-y-7">
          <div className="glass rounded-3xl p-7 sm:p-9 text-center border border-emerald-400/35">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300">
              <Award className="h-8 w-8" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Test Completed!</h2>
            <p className="mt-1 text-sm text-slate-300">
              Great job, <strong>{lastResult.userName}</strong>! Your score is saved to your Profile &amp; Leaderboard.
            </p>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <div className="text-[11px] uppercase text-slate-400">Net Score (+1/-1)</div>
                <div className="mt-1 text-2xl font-extrabold text-[#22D3EE]">
                  {lastResult.score}/{lastResult.total}
                </div>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <div className="text-[11px] uppercase text-slate-400">Correct (+1)</div>
                <div className="mt-1 text-2xl font-extrabold text-emerald-300">
                  {lastResult.correctCount ?? 0}
                </div>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <div className="text-[11px] uppercase text-slate-400">Wrong (-1)</div>
                <div className="mt-1 text-2xl font-extrabold text-rose-300">
                  {lastResult.wrongCount ?? 0}
                </div>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <div className="text-[11px] uppercase text-slate-400">Time Taken</div>
                <div className="mt-1 text-2xl font-extrabold text-purple-200">
                  {lastResult.timeTakenSec}s
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStage("list")}
              className="mt-6 rounded-full border border-white/15 bg-white/5 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              Back to All Tests &amp; Leaderboard
            </button>
          </div>

          <div className="glass rounded-3xl p-6 sm:p-8 border border-white/10 space-y-4">
            <h3 className="text-xl font-bold text-white">Answer Key Review</h3>
            <div className="space-y-3">
              {questions.map((q, idx) => {
                const chosen = answers[q.id];
                const isRight = chosen === q.correctIndex;
                const isSkipped = chosen === undefined;
                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border p-4 ${
                      isRight
                        ? "border-emerald-400/35 bg-emerald-500/8"
                        : isSkipped
                          ? "border-white/12 bg-white/[0.03]"
                          : "border-rose-400/35 bg-rose-500/8"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-white">
                        {idx + 1}. {q.question}
                      </p>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          isRight
                            ? "bg-emerald-500/20 text-emerald-200"
                            : isSkipped
                              ? "bg-white/10 text-slate-300"
                              : "bg-rose-500/20 text-rose-200"
                        }`}
                      >
                        {isRight ? "+1" : isSkipped ? "0" : "-1"}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                      <span className="text-emerald-300 font-semibold">
                        Correct Answer: {String.fromCharCode(65 + q.correctIndex)}. {q.options[q.correctIndex]}
                      </span>
                      {!isRight && !isSkipped && (
                        <span className="text-rose-300">
                          Your Answer: {String.fromCharCode(65 + chosen)}. {q.options[chosen]}
                        </span>
                      )}
                      {isSkipped && <span className="text-slate-400">Skipped</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
