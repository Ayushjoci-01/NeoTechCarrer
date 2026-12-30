import React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Bookmark, Briefcase, CheckCircle2, Clock, ExternalLink, MapPin, Share2, Sparkles } from "lucide-react";
import { CompanyAvatar } from "../components/CompanyAvatar";
import { useApp } from "../context/AppContext";
import { formatDeadlineDate, getDaysLeftInfo, getHostnameLabel, normalizeExternalUrl, shareJobLink } from "../lib/url";

export function JobDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { jobs, appliedJobIds, savedJobIds, swipeJob, toggleSaveJob, notify } = useApp();

  const job = jobs.find((j) => j.id === id);
  if (!job) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center">
        <h1 className="text-2xl font-bold">Job not found</h1>
        <Link to="/jobs" className="gradient-bg mt-6 inline-block rounded-full px-6 py-3 text-sm font-semibold">
          Back to Explore Jobs
        </Link>
      </div>
    );
  }

  const isApplied = appliedJobIds.includes(job.id);
  const isSaved = savedJobIds.includes(job.id);
  const safeApplyUrl = normalizeExternalUrl(job.applyUrl);
  const applyHost = getHostnameLabel(job.applyUrl);

  return (
    <div className="mx-auto max-w-4xl px-5 pt-6 pb-12">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-5 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div className="glass rounded-3xl p-6 sm:p-9">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5 pb-6 border-b border-white/10">
          <div className="flex items-start gap-4">
            <CompanyAvatar
              name={job.company}
              initials={job.logoInitials}
              imageUrl={job.companyImageUrl}
              className="h-16 w-16 rounded-2xl text-xl"
            />
            <div>
              <div className="flex flex-wrap gap-2 mb-2">
                <span className="rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/12 px-3 py-0.5 text-xs font-bold text-cyan-200">
                  <Sparkles className="inline h-3 w-3 mr-1" />
                  {job.matchPercentage}% Match
                </span>
                <span className="rounded-full border border-[#8B5CF6]/35 bg-[#8B5CF6]/15 px-3 py-0.5 text-xs font-medium text-purple-200">
                  {job.employmentType}
                </span>
                <span className="rounded-full border border-amber-400/35 bg-amber-500/12 px-3 py-0.5 text-xs font-medium text-amber-200">
                  {job.jobCategory || "Job Portal"}
                </span>
                {job.qualification && (
                  <span className="rounded-full border border-[#EC4899]/35 bg-[#EC4899]/15 px-3 py-0.5 text-xs font-medium text-pink-200">
                    {job.qualification}
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{job.title}</h1>
              <p className="mt-1 text-base text-slate-300">{job.company}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            <button
              type="button"
              onClick={() => shareJobLink(job, notify)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white hover:border-[#22D3EE]/50 hover:text-[#22D3EE] transition"
            >
              <Share2 className="h-4 w-4" />
              Share
            </button>
            <button
              type="button"
              onClick={() => toggleSaveJob(job.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-sm font-semibold transition ${
                isSaved
                  ? "border-[#EC4899]/60 bg-[#EC4899]/20 text-pink-200"
                  : "border-white/15 bg-white/5 text-white hover:bg-white/10"
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
              {isSaved ? "Saved" : "Save"}
            </button>
            {safeApplyUrl ? (
              <a
                href={safeApplyUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  if (!isApplied) swipeJob(job.id, "right");
                }}
                className="gradient-bg neon-glow-purple inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white hover:opacity-95 transition"
              >
                <ExternalLink className="h-4 w-4" />
                {isApplied ? "Open Apply Link" : "Apply Now"}
              </a>
            ) : (
              <button
                type="button"
                disabled={isApplied}
                onClick={() => swipeJob(job.id, "right")}
                className="gradient-bg neon-glow-purple inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60 transition"
              >
                <CheckCircle2 className="h-4 w-4" />
                {isApplied ? "Applied" : "Apply Now"}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-6">
          <div className="rounded-2xl bg-white/5 border border-white/8 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">Job Location</div>
            <div className="mt-1 text-sm font-semibold flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#22D3EE]" /> {job.location}
            </div>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/8 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">Salary</div>
            <div className="mt-1 text-sm font-semibold text-cyan-200">{job.salaryRange}</div>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/8 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">Experience</div>
            <div className="mt-1 text-sm font-semibold flex items-center gap-1.5">
              <Briefcase className="h-3.5 w-3.5 text-[#8B5CF6]" /> {job.experience}
            </div>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/8 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">Application Deadline</div>
            <div className="mt-1 text-sm font-semibold flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#EC4899]" />
              <span>
                {getDaysLeftInfo(job.deadlineDate).label}
                {formatDeadlineDate(job.deadlineDate) ? ` · ${formatDeadlineDate(job.deadlineDate)}` : ""}
              </span>
            </div>
          </div>
          {job.officeLocation && (
            <div className="rounded-2xl bg-white/5 border border-white/8 p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">Office Location</div>
              <div className="mt-1 text-sm font-semibold text-slate-200">{job.officeLocation}</div>
            </div>
          )}
          <div className="rounded-2xl bg-white/5 border border-white/8 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">Work Model &amp; Shift</div>
            <div className="mt-1 text-sm font-semibold text-slate-200">
              {job.workMode} · {job.workShift || "Day Shift"}
            </div>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/8 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">Language</div>
            <div className="mt-1 text-sm font-semibold text-slate-200">{job.language || "English"}</div>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/8 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              {job.requisitionId ? "Requisition ID" : "Job Type"}
            </div>
            <div className="mt-1 text-sm font-semibold text-slate-200">
              {job.requisitionId || job.jobType || job.employmentType}
            </div>
          </div>
        </div>

        {safeApplyUrl && (
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#22D3EE]/30 bg-[#22D3EE]/8 p-4">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                Official Recruitment Link
              </div>
              <div className="break-all text-xs sm:text-sm text-slate-200 mt-0.5">{applyHost} · {safeApplyUrl}</div>
            </div>
            <a
              href={safeApplyUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                if (!isApplied) swipeJob(job.id, "right");
              }}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#22D3EE]/50 bg-[#22D3EE]/15 px-4 py-2 text-xs font-semibold text-cyan-100 hover:bg-[#22D3EE]/25 transition"
            >
              Go to Platform <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        )}

        <div className="space-y-7">
          <div>
            <h2 className="text-lg font-bold mb-2">About the Role</h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-300 whitespace-pre-line">
              {job.description}
            </p>
          </div>

          {job.responsibilities.length > 0 && (
            <div>
              <h2 className="text-lg font-bold mb-3">Key Responsibilities</h2>
              <ul className="space-y-2.5">
                {job.responsibilities.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <CheckCircle2 className="h-4 w-4 text-[#22D3EE] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {job.requirements.length > 0 && (
            <div>
              <h2 className="text-lg font-bold mb-3">Requirements</h2>
              <ul className="space-y-2.5">
                {job.requirements.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <CheckCircle2 className="h-4 w-4 text-[#8B5CF6] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h2 className="text-lg font-bold mb-3">Skills Required</h2>
            <div className="flex flex-wrap gap-2">
              {job.skills.map((s) => (
                <span key={s} className="rounded-full border border-[#8B5CF6]/35 bg-[#8B5CF6]/15 px-3.5 py-1.5 text-xs font-medium text-purple-200">
                  {s}
                </span>
              ))}
            </div>
          </div>

          {job.benefits.length > 0 && (
            <div>
              <h2 className="text-lg font-bold mb-3">Perks &amp; Benefits</h2>
              <div className="flex flex-wrap gap-2">
                {job.benefits.map((b) => (
                  <span key={b} className="rounded-full border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-3.5 py-1.5 text-xs font-medium text-cyan-200">
                    {b}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
