import React, { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  KeyRound,
  Plus,
  RefreshCw,
  Send,
  Trash2,
  Trophy,
} from "lucide-react";
import { AdminNavTabs } from "../components/AdminNavTabs";
import { useApp } from "../context/AppContext";
import type { DailyTestQuestion } from "../types";

const WHATSAPP_GROUP_URL = "https://chat.whatsapp.com/GRDEJj4B7hQGLf1O50sRwk";

function generateSixDigitPin(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function emptyQuestion(): DailyTestQuestion {
  return {
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    question: "",
    options: ["", "", "", ""],
    correctIndex: 0,
  };
}

export function AdminDailyTestPage() {
  const { dailyTestConfig, dailyTestScores, saveDailyTest, clearDailyTestScores, notify } = useApp();

  const [title, setTitle] = useState(dailyTestConfig?.title || "Daily Aptitude & Tech Challenge");
  const [testCode, setTestCode] = useState(dailyTestConfig?.testCode || generateSixDigitPin());
  const [questions, setQuestions] = useState<DailyTestQuestion[]>(
    dailyTestConfig?.questions?.length ? dailyTestConfig.questions : [emptyQuestion()]
  );
  const [published, setPublished] = useState<boolean>(dailyTestConfig?.published ?? false);
  const [copiedPin, setCopiedPin] = useState(false);

  useEffect(() => {
    if (!dailyTestConfig) return;
    setTitle(dailyTestConfig.title || "Daily Aptitude & Tech Challenge");
    setTestCode(dailyTestConfig.testCode || generateSixDigitPin());
    setQuestions(dailyTestConfig.questions?.length ? dailyTestConfig.questions : [emptyQuestion()]);
    setPublished(Boolean(dailyTestConfig.published));
  }, [dailyTestConfig]);

  const handleCopyPin = async () => {
    try {
      await navigator.clipboard.writeText(testCode);
      setCopiedPin(true);
      window.setTimeout(() => setCopiedPin(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const updateQuestionText = (idx: number, value: string) => {
    setQuestions((prev) => prev.map((q, i) => (i === idx ? { ...q, question: value } : q)));
  };

  const updateOptionText = (qIdx: number, optIdx: number, value: string) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx) return q;
        const nextOpts = [...q.options] as [string, string, string, string];
        nextOpts[optIdx] = value;
        return { ...q, options: nextOpts };
      })
    );
  };

  const updateCorrectIndex = (qIdx: number, correctIndex: number) => {
    setQuestions((prev) => prev.map((q, i) => (i === qIdx ? { ...q, correctIndex } : q)));
  };

  const removeQuestion = (idx: number) => {
    setQuestions((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const handlePublish = (publishNow: boolean) => {
    const cleanPin = testCode.replace(/\D/g, "").slice(0, 6);
    if (cleanPin.length !== 6) {
      notify("Test Code must be an exact 6-digit PIN.", "error");
      return;
    }

    const validQuestions = questions
      .map((q) => ({
        ...q,
        question: q.question.trim(),
        options: q.options.map((o) => o.trim()) as [string, string, string, string],
      }))
      .filter((q) => q.question && q.options.every((o) => o.length > 0));

    if (validQuestions.length === 0) {
      notify("Please add at least 1 complete MCQ question with all 4 options.", "error");
      return;
    }

    setTestCode(cleanPin);
    setPublished(publishNow);
    saveDailyTest({
      title: title.trim() || "Daily Aptitude & Tech Challenge",
      testCode: cleanPin,
      questions: validQuestions,
      published: publishNow,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-5 pt-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EC4899]/15 border border-[#EC4899]/35 px-3 py-1 text-xs font-semibold text-pink-200 mb-2">
            Admin Panel
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">Daily Test &amp; 6-Digit PIN</h1>
          <p className="text-sm text-slate-400 mt-1">
            Generate a new 6-digit test code daily, write 4-option MCQ questions, publish, and track the leaderboard.
          </p>
        </div>

        <a
          href={WHATSAPP_GROUP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-500/15 px-5 py-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 transition shrink-0"
        >
          Share PIN in WhatsApp Group <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <AdminNavTabs />

      {/* Daily PIN & Test Title Card */}
      <div className="glass rounded-3xl p-6 mb-7 border border-[#22D3EE]/25 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <KeyRound className="h-4 w-4 text-[#22D3EE]" />
            Daily Test Code (6-Digit PIN)
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold border ${
              published
                ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-200"
                : "border-amber-400/45 bg-amber-500/15 text-amber-200"
            }`}
          >
            {published ? "Published Live" : "Draft (Not Live)"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Test Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Daily Reasoning & Tech Quiz"
              className="w-full rounded-xl border border-white/12 bg-[#080B16]/85 px-4 py-2.5 text-sm text-white focus:border-[#22D3EE]/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              6-Digit PIN (Change Daily)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={testCode}
                onChange={(e) => setTestCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="6-digit PIN"
                className="w-36 rounded-xl border border-[#22D3EE]/40 bg-[#080B16]/85 px-4 py-2.5 text-center text-base font-extrabold tracking-[0.25em] text-cyan-200 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setTestCode(generateSixDigitPin())}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition"
              >
                <RefreshCw className="h-3.5 w-3.5 text-[#22D3EE]" /> Generate PIN
              </button>
              <button
                type="button"
                onClick={handleCopyPin}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition"
              >
                {copiedPin ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedPin ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MCQ Questions Builder */}
      <div className="space-y-4 mb-7">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold">MCQ Questions ({questions.length})</h2>
          <button
            type="button"
            onClick={() => setQuestions((prev) => [...prev, emptyQuestion()])}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/40 bg-[#22D3EE]/12 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-[#22D3EE]/20 transition"
          >
            <Plus className="h-3.5 w-3.5" /> Add Question
          </button>
        </div>

        {questions.map((q, qIdx) => (
          <div key={q.id} className="glass rounded-2xl p-5 border border-white/10 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#22D3EE]">
                Question {qIdx + 1}
              </span>
              {questions.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeQuestion(qIdx)}
                  className="inline-flex items-center gap-1 rounded-full border border-rose-400/25 bg-rose-500/10 px-3 py-1 text-xs text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3 w-3" /> Remove
                </button>
              )}
            </div>

            <input
              type="text"
              value={q.question}
              onChange={(e) => updateQuestionText(qIdx, e.target.value)}
              placeholder="Write your MCQ question here…"
              className="w-full rounded-xl border border-white/12 bg-[#080B16]/85 px-4 py-2.5 text-sm text-white focus:border-[#22D3EE]/60 focus:outline-none"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {q.options.map((opt, optIdx) => {
                const isCorrect = q.correctIndex === optIdx;
                return (
                  <div
                    key={optIdx}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
                      isCorrect
                        ? "border-emerald-400/55 bg-emerald-500/10"
                        : "border-white/12 bg-[#080B16]/75"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`correct-${q.id}`}
                      checked={isCorrect}
                      onChange={() => updateCorrectIndex(qIdx, optIdx)}
                      title="Mark as correct answer"
                      className="accent-emerald-400 cursor-pointer"
                    />
                    <span className="text-xs font-bold text-slate-400">
                      {String.fromCharCode(65 + optIdx)}.
                    </span>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => updateOptionText(qIdx, optIdx, e.target.value)}
                      placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                      className="flex-1 bg-transparent text-sm text-white focus:outline-none"
                    />
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400">
              Select the radio button next to the correct option.
            </p>
          </div>
        ))}

        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => handlePublish(false)}
            className="rounded-full border border-white/15 bg-white/5 px-6 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10 transition"
          >
            Save Draft
          </button>
          <button
            type="button"
            onClick={() => handlePublish(true)}
            className="gradient-bg neon-glow-purple inline-flex items-center gap-2 rounded-full px-7 py-2.5 text-sm font-semibold text-white hover:opacity-95 transition"
          >
            <Send className="h-4 w-4" /> Publish Daily Test
          </button>
        </div>
      </div>

      {/* Live Leaderboard */}
      <div className="glass rounded-3xl p-6 border border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-400" />
            <h2 className="text-xl font-bold">Daily Test Leaderboard ({dailyTestScores.length})</h2>
          </div>
          {dailyTestScores.length > 0 && (
            <button
              type="button"
              onClick={clearDailyTestScores}
              className="rounded-full border border-rose-400/30 bg-rose-500/10 px-4 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
            >
              Clear Leaderboard
            </button>
          )}
        </div>

        {dailyTestScores.length === 0 ? (
          <p className="text-sm text-slate-400">No submissions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase text-slate-400">
                  <th className="py-2.5 pr-3">Rank</th>
                  <th className="py-2.5 pr-3">Student</th>
                  <th className="py-2.5 pr-3">Score</th>
                  <th className="py-2.5 pr-3">Time</th>
                  <th className="py-2.5 pr-3">Tab Alerts</th>
                  <th className="py-2.5">Submitted</th>
                </tr>
              </thead>
              <tbody>
                {dailyTestScores.map((entry, idx) => (
                  <tr key={entry.id} className="border-b border-white/5">
                    <td className="py-3 pr-3 font-extrabold text-amber-300">#{idx + 1}</td>
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-white">{entry.userName}</div>
                      <div className="text-xs text-slate-400">{entry.userEmail}</div>
                    </td>
                    <td className="py-3 pr-3 font-bold text-cyan-200">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        {entry.score}/{entry.total} ({entry.percentage}%)
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-slate-300">{entry.timeTakenSec}s</td>
                    <td className="py-3 pr-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                          entry.tabSwitches > 0
                            ? "bg-rose-500/15 text-rose-300"
                            : "bg-emerald-500/15 text-emerald-300"
                        }`}
                      >
                        {entry.tabSwitches}
                      </span>
                    </td>
                    <td className="py-3 text-xs text-slate-400">
                      {new Date(entry.submittedAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
