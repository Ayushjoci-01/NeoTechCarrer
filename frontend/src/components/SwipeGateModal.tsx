import React, { useState } from "react";
import { createPortal } from "react-dom";
import {
  Brain,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  Upload,
  X,
} from "lucide-react";
import { REASONING_QUESTIONS, type ReasoningQuestion } from "../data/reasoningQuestions";
import type { PaymentReceipt } from "../types";

export const UPI_ID = "joshiayushjoshi12@okhdfcbank";
export const SWIPE_PRO_FEE = 100;

interface SwipeGateModalProps {
  mode: "reasoning" | "payment";
  swipeNumber: number;
  question: ReasoningQuestion;
  onClose: () => void;
  onReasoningSolved: () => void;
  onPaymentSubmitted: (receipt: PaymentReceipt) => void;
  onChangeQuestion: (next: ReasoningQuestion) => void;
}

export function SwipeGateModal({
  mode,
  swipeNumber,
  question,
  onClose,
  onReasoningSolved,
  onPaymentSubmitted,
  onChangeQuestion,
}: SwipeGateModalProps) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [reasoningError, setReasoningError] = useState("");

  // Payment form state
  const [copied, setCopied] = useState(false);
  const [utrNumber, setUtrNumber] = useState("");
  const [payerName, setPayerName] = useState("");
  const [receiptName, setReceiptName] = useState("");
  const [paymentError, setPaymentError] = useState("");

  const handleOptionClick = (idx: number) => {
    setSelectedOption(idx);
    if (idx === question.correctIndex) {
      setReasoningError("");
      onReasoningSolved();
    } else {
      setReasoningError("Not quite right! Try another option to unlock this swipe.");
    }
  };

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleNextQuestion = () => {
    const others = REASONING_QUESTIONS.filter((q) => q.id !== question.id);
    const next = others[Math.floor(Math.random() * others.length)] || REASONING_QUESTIONS[0];
    setSelectedOption(null);
    setReasoningError("");
    onChangeQuestion(next);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError("");
    if (utrNumber.trim().length < 6) {
      setPaymentError("Please enter a valid UPI Transaction / UTR ID (at least 6 characters).");
      return;
    }
    if (payerName.trim().length < 2) {
      setPaymentError("Please enter your name or UPI handle used for payment.");
      return;
    }
    if (!receiptName) {
      setPaymentError("Please upload your payment receipt screenshot or PDF.");
      return;
    }

    onPaymentSubmitted({
      utrNumber: utrNumber.trim(),
      payerName: payerName.trim(),
      upiId: UPI_ID,
      amount: SWIPE_PRO_FEE,
      receiptName,
      submittedAt: new Date().toISOString(),
    });
  };

  const upiDeepLink = `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(
    "NeoTech Careers"
  )}&am=${SWIPE_PRO_FEE}&cu=INR&tn=${encodeURIComponent("Unlimited Job Swipes")}`;

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="glass-card relative w-full max-w-lg rounded-3xl border border-white/15 bg-[#0D1122] p-6 sm:p-7 shadow-2xl my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-full border border-white/10 bg-white/5 p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition"
        >
          <X className="h-4 w-4" />
        </button>

        {mode === "reasoning" ? (
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/40 bg-[#22D3EE]/15 px-3 py-1 text-xs font-semibold text-cyan-200 mb-3">
              <Brain className="h-3.5 w-3.5" /> Unlock Right Swipe #{swipeNumber} (Reasoning · {swipeNumber}/30)
            </span>

            <h2 className="text-xl font-extrabold text-white">Answer to Unlock Next Job</h2>
            <p className="mt-1 text-xs text-slate-400">
              Your first 10 right swipes were free. Solve this reasoning question to unlock the next job!
            </p>

            <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-sm sm:text-base font-semibold text-white leading-relaxed">
                {question.question}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {question.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isWrong = isSelected && idx !== question.correctIndex;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleOptionClick(idx)}
                    className={`rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition ${
                      isWrong
                        ? "border-rose-400/60 bg-rose-500/15 text-rose-200"
                        : "border-white/12 bg-white/5 text-slate-100 hover:border-[#22D3EE]/60 hover:bg-[#22D3EE]/10"
                    }`}
                  >
                    <span className="mr-2 text-xs text-slate-400">{String.fromCharCode(65 + idx)}.</span>
                    {opt}
                  </button>
                );
              })}
            </div>

            {reasoningError && (
              <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-rose-400/35 bg-rose-500/12 px-3.5 py-2.5 text-xs text-rose-200">
                <span>{reasoningError}</span>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="shrink-0 font-semibold text-[#22D3EE] hover:underline"
                >
                  New Question
                </button>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handlePaymentSubmit} className="space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EC4899]/40 bg-[#EC4899]/15 px-3 py-1 text-xs font-semibold text-pink-200">
              <CreditCard className="h-3.5 w-3.5" /> 30+ Right Swipes Used · Unlock 50 Swipes
            </span>

            <div>
              <h2 className="text-xl font-extrabold text-white">Pay ₹{SWIPE_PRO_FEE} for 50 Swipes</h2>
              <p className="mt-1 text-xs text-slate-400">
                Send ₹{SWIPE_PRO_FEE} to the UPI ID below and submit your payment receipt to unlock 50 more right swipes.
              </p>
            </div>

            {/* UPI Details Card */}
            <div className="rounded-2xl border border-[#22D3EE]/35 bg-[#22D3EE]/10 p-4 space-y-3">
              <div className="flex flex-col items-center">
                <img
                  src="/upi-qr.jpg"
                  alt="UPI QR Code — Ayush Joshi (joshiayushjoshi12@okhdfcbank)"
                  className="w-48 sm:w-52 rounded-2xl border border-white/20 bg-white shadow-lg object-contain"
                />
                <span className="mt-2 text-[11px] text-cyan-100/80">
                  Scan QR with Google Pay, PhonePe, Paytm, or any UPI app
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-cyan-200/80">Official UPI ID</div>
                  <div className="text-sm sm:text-base font-bold text-white select-all">{UPI_ID}</div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy UPI"}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
                <span className="font-semibold text-white">Amount: ₹{SWIPE_PRO_FEE}</span>
                <a
                  href={upiDeepLink}
                  className="inline-flex items-center gap-1 font-semibold text-[#22D3EE] hover:underline"
                >
                  Open UPI App <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Transaction / UTR Number *
                </label>
                <input
                  required
                  type="text"
                  value={utrNumber}
                  onChange={(e) => setUtrNumber(e.target.value)}
                  placeholder="e.g. 436198273612"
                  className="w-full rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#22D3EE]/60 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Your Name / Payer UPI *
                </label>
                <input
                  required
                  type="text"
                  value={payerName}
                  onChange={(e) => setPayerName(e.target.value)}
                  placeholder="e.g. Rahul / rahul@okaxis"
                  className="w-full rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#22D3EE]/60 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Upload Payment Receipt (Screenshot / PDF) *
              </label>
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-white/20 bg-white/[0.03] px-4 py-3 text-xs text-slate-300 hover:border-[#22D3EE]/50 transition">
                <span className="inline-flex items-center gap-2 truncate">
                  {receiptName ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span className="text-emerald-200 font-semibold truncate">{receiptName}</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 text-[#22D3EE] shrink-0" />
                      <span>Click to select payment screenshot or PDF</span>
                    </>
                  )}
                </span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setReceiptName(file.name);
                  }}
                />
              </label>
            </div>

            {paymentError && (
              <div className="rounded-xl border border-rose-400/35 bg-rose-500/12 px-3.5 py-2.5 text-xs text-rose-200">
                {paymentError}
              </div>
            )}

            <button
              type="submit"
              className="gradient-bg neon-glow-purple w-full rounded-full py-3 text-sm font-semibold text-white hover:opacity-95 transition"
            >
              Submit Receipt &amp; Unlock 50 Swipes
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
