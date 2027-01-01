import React, { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  KeyRound,
  Pencil,
  Plus,
  RefreshCw,
  Send,
  Share2,
  Trash2,
  Trophy,
} from "lucide-react";
import { AdminNavTabs } from "../components/AdminNavTabs";
import { useApp } from "../context/AppContext";
import type { DailyTestConfig, DailyTestQuestion } from "../types";

const WHATSAPP_GROUP_URL = "https://chat.whatsapp.com/GRDEJj4B7hQGLf1O50sRwk";
const ADMIN_TEST_DRAFT_KEY = "neotech_admin_daily_test_draft_v2";
const MAX_DAILY_QUESTIONS = 10;

interface AdminTestDraft {
  editingId: string | null;
  title: string;
  description: string;
  testCode: string;
  questions: DailyTestQuestion[];
}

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
  const {
    dailyTests,
    dailyTestScores,
    saveDailyTest,
    deleteDailyTest,
    clearDailyTestScores,
    notify,
  } = useApp();

  const [editingId, setEditingId] = useState<string | null>(() => {
    try {
      const raw = localStorage.getItem(ADMIN_TEST_DRAFT_KEY);
      if (raw) return (JSON.parse(raw) as Partial<AdminTestDraft>).editingId ?? null;
    } catch {}
    return null;
  });
  const [title, setTitle] = useState(() => {
    try {
      const raw = localStorage.getItem(ADMIN_TEST_DRAFT_KEY);
      if (raw) return (JSON.parse(raw) as Partial<AdminTestDraft>).title || "";
    } catch {}
    return "Daily Aptitude & Tech Challenge";
  });
  const [description, setDescription] = useState(() => {
    try {
      const raw = localStorage.getItem(ADMIN_TEST_DRAFT_KEY);
      if (raw) return (JSON.parse(raw) as Partial<AdminTestDraft>).description || "";
    } catch {}
    return "10 curated MCQs (+1 correct, -1 wrong). Join the WhatsApp group for today's 6-digit PIN.";
  });
  const [testCode, setTestCode] = useState(() => {
    try {
      const raw = localStorage.getItem(ADMIN_TEST_DRAFT_KEY);
      if (raw) return (JSON.parse(raw) as Partial<AdminTestDraft>).testCode || generateSixDigitPin();
    } catch {}
    return generateSixDigitPin();
  });
  const [questions, setQuestions] = useState<DailyTestQuestion[]>(() => {
    try {
      const raw = localStorage.getItem(ADMIN_TEST_DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AdminTestDraft>;
        if (parsed.questions?.length) return parsed.questions;
      }
    } catch {}
    return [emptyQuestion()];
  });
  const [activeQIdx, setActiveQIdx] = useState(0);
  const [copiedPin, setCopiedPin] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState("");

  // Auto-save draft whenever title, description, PIN, or questions change
  useEffect(() => {
    try {
      const draft: AdminTestDraft = { editingId, title, description, testCode, questions };
      localStorage.setItem(ADMIN_TEST_DRAFT_KEY, JSON.stringify(draft));
      setDraftSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    } catch {
      // ignore storage errors
    }
  }, [editingId, title, description, testCode, questions]);

  const startNewTest = () => {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setTestCode(generateSixDigitPin());
    setQuestions([emptyQuestion()]);
    setActiveQIdx(0);
    notify("Started a new test draft", "info");
  };

  const loadTestForEdit = (test: DailyTestConfig) => {
    setEditingId(test.id);
    setTitle(test.title);
    setDescription(test.description || "");
    setTestCode(test.testCode);
    setQuestions(test.questions?.length ? test.questions : [emptyQuestion()]);
    setActiveQIdx(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
    notify(`Editing "${test.title}"`, "info");
  };

  const handleCopyPin = async () => {
    try {
      await navigator.clipboard.writeText(testCode);
      setCopiedPin(true);
      window.setTimeout(() => setCopiedPin(false), 2000);
    } catch {}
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
    setQuestions((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((_, i) => i !== idx);
      setActiveQIdx((curr) => Math.min(curr, next.length - 1));
      return next;
    });
  };

  const shareQuestion = async (q: DailyTestQuestion, idx: number) => {
    const text = `Daily Test Q${idx + 1}: ${q.question}\nA) ${q.options[0]}\nB) ${q.options[1]}\nC) ${q.options[2]}\nD) ${q.options[3]}\n\nTake today's test at: ${window.location.origin}/daily-test`;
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
      notify(`Question ${idx + 1} copied to clipboard!`, "success");
    } catch {}
  };

  const shareQuiz = async (test: DailyTestConfig) => {
    const url = `${window.location.origin}/daily-test?test=${encodeURIComponent(test.id)}`;
    const text = `📝 ${test.title}\n${test.description || ""}\n🔑 6-Digit Test PIN: ${test.testCode}\n👉 Join Test: ${url}`;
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
      notify(`Quiz link & PIN for "${test.title}" copied to clipboard!`, "success");
    } catch {}
  };

  const handlePublish = (publishNow: boolean) => {
    const cleanPin = testCode.replace(/\D/g, "").slice(0, 6);
    if (cleanPin.length !== 6) {
      notify("Test Code must be an exact 6-digit PIN.", "error");
      return;
    }
    if (!title.trim()) {
      notify("Please enter a Test Title.", "error");
      return;
    }

    const validQuestions = questions
      .slice(0, MAX_DAILY_QUESTIONS)
      .map((q) => ({
        ...q,
        question: q.question.trim(),
        options: q.options.map((o) => o.trim()) as [string, string, string, string],
        explanation: q.explanation?.trim() || undefined,
      }))
      .filter((q) => q.question && q.options.every((o) => o.length > 0));

    if (validQuestions.length === 0) {
      notify("Please add at least 1 complete MCQ question with all 4 options.", "error");
      return;
    }

    const id = editingId || `test-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const existing = dailyTests.find((t) => t.id === id);
    const nowIso = new Date().toISOString();

    saveDailyTest({
      id,
      title: title.trim(),
      description:
        description.trim() ||
        `${validQuestions.length} MCQs (+1 correct, -1 wrong). Enter the 6-digit PIN to start.`,
      testCode: cleanPin,
      questions: validQuestions,
      published: publishNow,
      createdAt: existing?.createdAt || nowIso,
      updatedAt: nowIso,
    });

    try {
      localStorage.removeItem(ADMIN_TEST_DRAFT_KEY);
    } catch {}
    setEditingId(null);
    setTitle("");
    setDescription("");
    setTestCode(generateSixDigitPin());
    setQuestions([emptyQuestion()]);
    setActiveQIdx(0);
  };

  return (
    <div className="mx-auto max-w-6xl px-5 pt-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EC4899]/15 border border-[#EC4899]/35 px-3 py-1 text-xs font-semibold text-pink-200 mb-2">
            Admin Panel
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">Manage Daily Tests</h1>
          <p className="text-sm text-slate-400 mt-1">
            Create multiple tests with Title, Description, 6-digit PIN, and up to 10 MCQs. Edit or delete anytime.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={startNewTest}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition"
          >
            <Plus className="h-3.5 w-3.5 text-[#22D3EE]" /> New Test
          </button>
          <a
            href={WHATSAPP_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-500/15 px-5 py-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 transition shrink-0"
          >
            Share PIN in WhatsApp Group <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <AdminNavTabs />

      {/* Create / Edit Test Card */}
      <div className="glass rounded-3xl p-6 mb-7 border border-[#22D3EE]/25 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <KeyRound className="h-4 w-4 text-[#22D3EE]" />
            {editingId ? "Edit Existing Test" : "Create New Daily Test"}
          </div>
          {draftSavedAt && (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
              <Check className="h-3 w-3" /> Auto-saved {draftSavedAt}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Test Title *</label>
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
              6-Digit PIN (Change Daily) *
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

          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Test Description (Visible to students before entering PIN) *
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe topics, syllabus, or instructions shown on the test card..."
              className="w-full rounded-xl border border-white/12 bg-[#080B16]/85 px-4 py-2.5 text-sm text-white focus:border-[#22D3EE]/60 focus:outline-none resize-none"
            />
          </div>
        </div>
      </div>

      {/* MCQ Questions Builder (1 by 1) */}
      <div className="space-y-4 mb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold">
              Question {activeQIdx + 1} of {questions.length} (Max {MAX_DAILY_QUESTIONS})
            </h2>
            <span className="rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-2.5 py-0.5 text-[11px] font-semibold text-purple-200">
              +1 Correct · -1 Wrong
            </span>
          </div>
          <button
            type="button"
            disabled={questions.length >= MAX_DAILY_QUESTIONS}
            onClick={() => {
              if (questions.length >= MAX_DAILY_QUESTIONS) return;
              const nextIdx = questions.length;
              setQuestions((prev) => [...prev, emptyQuestion()]);
              setActiveQIdx(nextIdx);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/40 bg-[#22D3EE]/12 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-[#22D3EE]/20 disabled:opacity-45 transition"
          >
            <Plus className="h-3.5 w-3.5" /> Add Question ({questions.length}/{MAX_DAILY_QUESTIONS})
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {questions.map((q, idx) => (
            <button
              key={q.id}
              type="button"
              onClick={() => setActiveQIdx(idx)}
              className={`h-8 min-w-8 rounded-full px-2.5 text-xs font-bold border transition ${
                idx === activeQIdx
                  ? "gradient-bg border-transparent text-white shadow"
                  : q.question.trim()
                    ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
                    : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              Q{idx + 1}
            </button>
          ))}
        </div>

        {questions[activeQIdx] && (() => {
          const q = questions[activeQIdx];
          const qIdx = activeQIdx;
          return (
            <div key={q.id} className="glass rounded-2xl p-5 border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#22D3EE]">
                  Question {qIdx + 1}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => shareQuestion(q, qIdx)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-3 py-1 text-xs font-semibold text-cyan-200 hover:bg-[#22D3EE]/20"
                  >
                    <Share2 className="h-3 w-3" /> Share
                  </button>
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

              <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/8 p-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-bold text-emerald-200">Select Correct Answer:</span>
                <div className="flex flex-wrap items-center gap-2">
                  {([0, 1, 2, 3] as const).map((optIdx) => {
                    const active = q.correctIndex === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => updateCorrectIndex(qIdx, optIdx)}
                        className={`rounded-full px-3.5 py-1 text-xs font-bold border transition ${
                          active
                            ? "border-emerald-400 bg-emerald-500 text-slate-950 shadow"
                            : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
                        }`}
                      >
                        Option {String.fromCharCode(65 + optIdx)} {active ? "✓" : ""}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                <button
                  type="button"
                  disabled={qIdx === 0}
                  onClick={() => setActiveQIdx((i) => Math.max(0, i - 1))}
                  className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-40"
                >
                  ← Previous
                </button>
                <p className="text-[11px] font-semibold text-emerald-300">
                  Correct Answer: Option {String.fromCharCode(65 + q.correctIndex)}
                </p>
                <button
                  type="button"
                  disabled={qIdx >= questions.length - 1 && questions.length >= MAX_DAILY_QUESTIONS}
                  onClick={() => {
                    if (qIdx < questions.length - 1) {
                      setActiveQIdx(qIdx + 1);
                    } else if (questions.length < MAX_DAILY_QUESTIONS) {
                      const nextIdx = questions.length;
                      setQuestions((prev) => [...prev, emptyQuestion()]);
                      setActiveQIdx(nextIdx);
                    }
                  }}
                  className="rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/12 px-4 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-[#22D3EE]/20 disabled:opacity-40 transition"
                >
                  {qIdx < questions.length - 1
                    ? "Next →"
                    : questions.length < MAX_DAILY_QUESTIONS
                      ? `Next (Add Q${questions.length + 1}) →`
                      : "Next →"}
                </button>
              </div>
            </div>
          );
        })()}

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
            <Send className="h-4 w-4" /> {editingId ? "Update & Publish Test" : "Publish Test"}
          </button>
        </div>
      </div>

      {/* Created Tests List (Edit / Delete) */}
      <div className="mb-8">
        <h2 className="text-xl font-bold mb-4">All Created Tests ({dailyTests.length})</h2>
        {dailyTests.length === 0 ? (
          <div className="glass rounded-2xl p-6 text-sm text-slate-400">
            No tests created yet. Fill in the form above and click Publish Test.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dailyTests.map((t) => (
              <div
                key={t.id}
                className="glass rounded-2xl p-5 border border-white/10 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-white">{t.title}</h3>
                      <p className="text-xs text-slate-300 mt-1 line-clamp-2">{t.description}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                        t.published
                          ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-200"
                          : "border-amber-400/45 bg-amber-500/15 text-amber-200"
                      }`}
                    >
                      {t.published ? "Live" : "Draft"}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-400">
                    <span className="text-cyan-200 font-semibold">PIN: {t.testCode}</span>
                    <span>· {t.questions?.length ?? 0} MCQs</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => shareQuiz(t)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/12 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-[#22D3EE]/20"
                  >
                    <Share2 className="h-3.5 w-3.5" /> Share Quiz
                  </button>
                  <button
                    type="button"
                    onClick={() => loadTestForEdit(t)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-3.5 py-1.5 text-xs font-semibold text-purple-200 hover:bg-[#8B5CF6]/25"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteDailyTest(t.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-400/30 bg-rose-500/10 px-3.5 py-1.5 text-xs text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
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
                  <th className="py-2.5 pr-3">Test</th>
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
                    <td className="py-3 pr-3 text-xs text-slate-300">
                      {entry.testTitle || "Daily Test"}
                    </td>
                    <td className="py-3 pr-3 font-bold text-cyan-200">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        {entry.score}/{entry.total}
                        {entry.correctCount !== undefined && (
                          <span className="text-xs font-normal text-slate-400">
                            ({entry.correctCount}✓ / {entry.wrongCount ?? 0}✕)
                          </span>
                        )}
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
