import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Flame,
  MapPin,
  Phone,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { normalizeExternalUrl } from "../lib/url";

export function JobSeekerDashboardPage() {
  const { jobs, appliedJobIds, savedJobIds, passedJobIds, user, seekerPreferencesMap, withdrawApplication } = useApp();
  const prefs = user?.preferences || (user?.id ? seekerPreferencesMap[user.id] : undefined);
  const appliedJobs = jobs.filter((j) => appliedJobIds.includes(j.id));
  const savedJobs = jobs.filter((j) => savedJobIds.includes(j.id));
  const avgMatch =
    appliedJobs.length > 0
      ? Math.round(appliedJobs.reduce((sum, j) => sum + (j.matchPercentage || 0), 0) / appliedJobs.length)
      : 0;

  return (
    <div className="mx-auto max-w-6xl px-5 pt-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#22D3EE]/15 border border-[#22D3EE]/35 px-3 py-1 text-xs font-semibold text-cyan-200 mb-2">
            Job Seeker Hub
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {user ? `Welcome, ${user.name}` : "Your Career Dashboard"}
          </h1>
          <p className="text-sm text-slate-400 mt-1">Track your right-swiped applications and saved roles.</p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link to="/profile" className="rounded-full border border-white/15 bg-white/5 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition">
            <SlidersHorizontal className="h-4 w-4 text-[#22D3EE]" /> My Profile
          </Link>
          <Link to="/jobs" className="gradient-bg inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white">
            <Flame className="h-4 w-4" /> Continue Swiping
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="glass rounded-2xl p-5">
          <div className="text-xs uppercase tracking-wider text-slate-400">Applied</div>
          <div className="mt-1 text-3xl font-extrabold text-[#22D3EE]">{appliedJobs.length}</div>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="text-xs uppercase tracking-wider text-slate-400">Saved</div>
          <div className="mt-1 text-3xl font-extrabold text-[#EC4899]">{savedJobs.length}</div>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="text-xs uppercase tracking-wider text-slate-400">Passed</div>
          <div className="mt-1 text-3xl font-extrabold text-slate-300">{passedJobIds.length}</div>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="text-xs uppercase tracking-wider text-slate-400">Avg Match</div>
          <div className="mt-1 text-3xl font-extrabold text-[#8B5CF6]">{avgMatch}%</div>
        </div>
      </div>

      {/* Profile Section inside Job Seeker Dashboard */}
      <div className="glass rounded-3xl p-6 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl gradient-bg text-lg font-extrabold text-white shadow-lg">
              {(prefs?.fullName || user?.name || "U").slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-white">{prefs?.fullName || user?.name}</h2>
                <span className="rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/12 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-200">
                  {prefs?.language === "hi" ? "हिन्दी" : "English"}
                </span>
                {prefs?.qualification && (
                  <span className="rounded-full border border-[#8B5CF6]/35 bg-[#8B5CF6]/15 px-2.5 py-0.5 text-[11px] font-semibold text-purple-200">
                    {prefs.qualification}
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-300">
                {prefs?.headline || "Complete your profile to highlight your skills"}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                {prefs?.city && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#EC4899]" /> {prefs.city}
                    {prefs.postcode ? ` (${prefs.postcode})` : ""}
                  </span>
                )}
                {prefs?.phone && (
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-[#8B5CF6]" /> {prefs.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/onboarding?edit=1"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 transition"
            >
              <Edit3 className="h-3.5 w-3.5 text-[#22D3EE]" /> Edit Profile
            </Link>
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-4 py-2 text-xs font-semibold text-purple-100 hover:bg-[#8B5CF6]/25 transition"
            >
              Full Profile <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {prefs?.skills && prefs.skills.length > 0 && (
          <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap gap-1.5">
            {prefs.skills.slice(0, 10).map((s) => (
              <span
                key={s}
                className="rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/15 px-2.5 py-0.5 text-[11px] font-medium text-purple-200"
              >
                {s}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">Applied Jobs ({appliedJobs.length})</h2>
        <span className="inline-flex items-center gap-1.5 text-xs text-cyan-200">
          <span className="h-2 w-2 rounded-full bg-[#22D3EE] animate-pulse" /> Real-time Sync
        </span>
      </div>
      {appliedJobs.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center text-sm text-slate-400 mb-10">
          You haven’t applied yet. Swipe right on any role in{" "}
          <Link to="/jobs" className="text-[#22D3EE] font-semibold hover:underline">Explore Jobs</Link>!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          {appliedJobs.map((job) => (
            <div key={job.id} className="glass rounded-2xl p-5 flex items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-200 mb-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Applied
                </span>
                <h3 className="font-bold text-lg">{job.title}</h3>
                <p className="text-xs text-slate-400">{job.company} · {job.salaryRange}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {normalizeExternalUrl(job.applyUrl) && (
                  <a
                    href={normalizeExternalUrl(job.applyUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-[#22D3EE]/40 bg-[#22D3EE]/12 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-[#22D3EE]/22 inline-flex items-center gap-1"
                  >
                    Apply Link <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <Link to={`/jobs/${job.id}`} className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold hover:bg-white/10 inline-flex items-center gap-1">
                  View <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => withdrawApplication(job.id)}
                  aria-label={`Withdraw ${job.title}`}
                  title="Withdraw application"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-rose-400/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 transition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">Saved Jobs ({savedJobs.length})</h2>
        <Link to="/saved" className="text-sm font-semibold text-[#EC4899] hover:underline inline-flex items-center gap-1">
          <Bookmark className="h-4 w-4" /> Manage Saved
        </Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {savedJobs.slice(0, 3).map((job) => (
          <Link key={job.id} to={`/jobs/${job.id}`} className="glass rounded-2xl p-5 hover:border-[#8B5CF6]/45 transition">
            <div className="font-bold">{job.title}</div>
            <div className="text-xs text-slate-400 mt-1">{job.company}</div>
            <div className="text-xs text-cyan-200 font-semibold mt-2">{job.salaryRange}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
