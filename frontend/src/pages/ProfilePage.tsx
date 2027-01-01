import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Award,
  Briefcase,
  CheckCircle2,
  DollarSign,
  Edit3,
  ExternalLink,
  Flame,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { JOB_TYPE_OPTIONS, PAY_PERIOD_OPTIONS } from "../data/onboardingData";
import { normalizeExternalUrl } from "../lib/url";

export function ProfilePage() {
  const navigate = useNavigate();
  const { user, seekerPreferencesMap, appliedJobIds, savedJobIds, dailyTestScores, deleteAccount, notify } = useApp();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const myTestScores = dailyTestScores.filter(
    (s) =>
      (user?.id && s.userId === user.id) ||
      (user?.email && s.userEmail.toLowerCase() === user.email.toLowerCase())
  );

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await deleteAccount();
      navigate("/", { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("requires-recent-login")) {
        notify("For security, please sign out and sign in again before deleting your account.", "error");
      } else {
        notify(msg || "Failed to delete account.", "error");
      }
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };
  const prefs = user?.preferences || (user?.id ? seekerPreferencesMap[user.id] : undefined);
  const lang = prefs?.language || "en";
  const isHi = lang === "hi";

  const displayName = prefs?.fullName || user?.name || "Job Seeker";
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "NT";

  const payPeriodLabel =
    PAY_PERIOD_OPTIONS.find((p) => p.id === prefs?.payPeriod)?.[lang] || "";

  const jobTypeLabels = (prefs?.jobTypes || []).map(
    (id) => JOB_TYPE_OPTIONS.find((o) => o.id === id)?.[lang] || id
  );

  const safePortfolio = normalizeExternalUrl(prefs?.portfolioUrl);

  return (
    <div className="mx-auto max-w-5xl px-5 pt-6 pb-14">
      {/* Header Card */}
      <div className="glass rounded-3xl p-6 sm:p-8 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl gradient-bg text-2xl font-extrabold text-white shadow-xl">
              {initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                {user?.onboardingCompleted ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#22D3EE]/40 bg-[#22D3EE]/15 px-3 py-0.5 text-xs font-semibold text-cyan-200">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isHi ? "प्रोफ़ाइल पूर्ण" : "Profile Complete"}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-0.5 text-xs font-semibold text-amber-200">
                    {isHi ? "प्रोफ़ाइल अधूरी है" : "Setup Incomplete"}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-xs text-slate-300">
                  <Globe className="h-3 w-3 text-[#8B5CF6]" />
                  {isHi ? "हिन्दी" : "English"}
                </span>
                {prefs?.qualification && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-2.5 py-0.5 text-xs font-semibold text-purple-200">
                    <GraduationCap className="h-3 w-3" /> {prefs.qualification}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {displayName}
              </h1>
              <p className="text-sm sm:text-base text-slate-300 mt-0.5">
                {prefs?.headline || (isHi ? "अपना प्रोफ़ाइल सेटअप पूरा करें" : "Complete your profile to personalize job matches")}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/onboarding?edit=1"
              className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition"
            >
              <Edit3 className="h-4 w-4 text-[#22D3EE]" />
              {isHi ? "प्रोफ़ाइल संपादित करें" : "Edit Profile & Preferences"}
            </Link>
            <Link
              to="/jobs"
              className="gradient-bg neon-glow-purple inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white"
            >
              <Flame className="h-4 w-4" />
              {isHi ? "जॉब्स खोजें" : "Find Jobs"}
            </Link>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-white/10">
          <div className="rounded-2xl bg-white/5 border border-white/8 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              {isHi ? "आवेदन किए" : "Applied"}
            </div>
            <div className="mt-1 text-2xl font-extrabold text-[#22D3EE]">{appliedJobIds.length}</div>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/8 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              {isHi ? "सेव किए" : "Saved"}
            </div>
            <div className="mt-1 text-2xl font-extrabold text-[#EC4899]">{savedJobIds.length}</div>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/8 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              {isHi ? "स्किल्स" : "Skills"}
            </div>
            <div className="mt-1 text-2xl font-extrabold text-[#8B5CF6]">{prefs?.skills?.length || 0}</div>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/8 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              {isHi ? "अनुभव" : "Experience"}
            </div>
            <div className="mt-1 text-2xl font-extrabold text-white">
              {prefs?.experienceYears || 0} {isHi ? "वर्ष" : "yrs"}
            </div>
          </div>
        </div>
      </div>

      {!prefs ? (
        <div className="glass rounded-3xl p-10 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-[#22D3EE] mb-3" />
          <h2 className="text-xl font-bold">No profile details saved yet</h2>
          <p className="mt-2 text-sm text-slate-400 max-w-md mx-auto">
            Fill out the quick one-time preferences &amp; profile setup so you never have to re-enter
            your details.
          </p>
          <Link
            to="/onboarding?edit=1"
            className="gradient-bg mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white"
          >
            Set Up My Profile
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Contact & Personal Details */}
          <div className="glass rounded-3xl p-6 space-y-4">
            <h2 className="text-lg font-bold">{isHi ? "व्यक्तिगत जानकारी" : "Personal & Contact Info"}</h2>

            <div className="space-y-3 text-sm text-slate-300">
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#22D3EE]" />
                <span>{user?.email || "—"}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#8B5CF6]" />
                <span>{prefs.phone || "—"}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-[#EC4899]" />
                <span>
                  {prefs.city}
                  {prefs.postcode ? ` — ${prefs.postcode}` : ""}
                </span>
              </div>
              {prefs.education && (
                <div className="flex items-center gap-2.5">
                  <GraduationCap className="h-4 w-4 text-[#22D3EE]" />
                  <span>{prefs.education}</span>
                </div>
              )}
              {safePortfolio && (
                <a
                  href={safePortfolio}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-cyan-200 hover:underline pt-1"
                >
                  <ExternalLink className="h-4 w-4" /> Portfolio / LinkedIn / Resume
                </a>
              )}
            </div>

            {prefs.bio && (
              <div className="pt-4 border-t border-white/10">
                <div className="text-xs uppercase tracking-wider text-slate-400 mb-1.5">
                  {isHi ? "परिचय (Bio)" : "Bio"}
                </div>
                <p className="text-sm leading-relaxed text-slate-300">{prefs.bio}</p>
              </div>
            )}
          </div>

          {/* Job Preferences */}
          <div className="glass rounded-3xl p-6 space-y-5">
            <h2 className="text-lg font-bold">{isHi ? "जॉब प्राथमिकताएं" : "Job Preferences"}</h2>

            <div>
              <div className="text-xs uppercase tracking-wider text-slate-400 mb-1">
                {isHi ? "न्यूनतम सैलरी" : "Minimum Base Salary"}
              </div>
              <div className="inline-flex items-center gap-1.5 text-base font-bold text-cyan-200">
                <DollarSign className="h-4 w-4" />
                ₹{Number(prefs.minSalary || 0).toLocaleString("en-IN")} · {payPeriodLabel}
              </div>
            </div>

            <div>
              <div className="text-xs uppercase tracking-wider text-slate-400 mb-2">
                {isHi ? "पसंदीदा जॉब प्रकार" : "Preferred Job Types"}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {jobTypeLabels.map((label) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1 rounded-full border border-[#8B5CF6]/35 bg-[#8B5CF6]/18 px-3 py-1 text-xs font-medium text-purple-100"
                  >
                    <Briefcase className="h-3 w-3" /> {label}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs uppercase tracking-wider text-slate-400 mb-2">
                {isHi ? "लक्षित जॉब टाइटल" : "Target Job Titles"}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {prefs.jobTitles.map((title) => (
                  <span
                    key={title}
                    className="rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/12 px-3 py-1 text-xs font-medium text-cyan-100"
                  >
                    {title}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs uppercase tracking-wider text-slate-400 mb-2">
                {isHi ? "स्किल्स" : "Skills"}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {prefs.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-[#EC4899]/35 bg-[#EC4899]/15 px-3 py-1 text-xs font-medium text-pink-100"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Daily Test Scores & Details */}
      <div className="mt-8 glass rounded-3xl p-6 sm:p-7 border border-[#22D3EE]/20">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-[#22D3EE]" />
            <h2 className="text-lg font-bold">Daily Test Scores &amp; Details</h2>
          </div>
          <Link
            to="/daily-test"
            className="rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/12 px-4 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-[#22D3EE]/20"
          >
            Open Daily Test
          </Link>
        </div>

        {myTestScores.length === 0 ? (
          <p className="text-sm text-slate-400">
            You haven’t attempted any Daily Test yet. Join via the Daily Test tab!
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {myTestScores.map((t) => (
              <div
                key={t.id}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-white">
                      {t.testTitle || "Daily Career Test"}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      PIN: {t.testCode} · {new Date(t.submittedAt).toLocaleString()}
                    </div>
                  </div>
                  <span className="rounded-full border border-[#22D3EE]/40 bg-[#22D3EE]/15 px-2.5 py-0.5 text-xs font-extrabold text-cyan-200">
                    {t.score}/{t.total}
                  </span>
                </div>
                <div className="flex flex-wrap gap-3 text-xs pt-1 border-t border-white/8">
                  <span className="text-emerald-300 font-semibold">Correct (+1): {t.correctCount ?? 0}</span>
                  <span className="text-rose-300 font-semibold">Wrong (-1): {t.wrongCount ?? 0}</span>
                  <span className="text-purple-200">Time: {t.timeTakenSec}s</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Account Section */}
      <div className="mt-8 rounded-3xl border border-rose-500/30 bg-rose-950/20 p-6 sm:p-7 backdrop-blur-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-bold text-rose-100">
                {isHi ? "अकाउंट डिलीट करें" : "Delete Account"}
              </h2>
              <p className="text-xs sm:text-sm text-rose-200/75 mt-0.5">
                {isHi
                  ? "आपकी प्रोफ़ाइल, प्राथमिकताएं और सेव की गई नौकरियां स्थायी रूप से हटा दी जाएंगी।"
                  : "Permanently remove your profile, preferences, saved jobs, and Firebase account."}
              </p>
            </div>
          </div>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-rose-400/45 bg-rose-500/15 px-5 py-2.5 text-xs sm:text-sm font-semibold text-rose-200 hover:bg-rose-500/25 transition"
            >
              <Trash2 className="h-4 w-4" />
              {isHi ? "अकाउंट डिलीट करें" : "Delete Account"}
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(false)}
                className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 transition"
              >
                {isHi ? "रद्द करें" : "Cancel"}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteAccount}
                className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-5 py-2 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-60 transition"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {deleting
                  ? isHi
                    ? "डिलीट हो रहा है…"
                    : "Deleting…"
                  : isHi
                    ? "हां, स्थायी रूप से डिलीट करें"
                    : "Confirm Permanent Delete"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
