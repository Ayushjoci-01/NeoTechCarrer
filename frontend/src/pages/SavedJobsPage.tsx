import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Bookmark, CheckCircle2, Clock, ExternalLink, MapPin, Share2, Trash2 } from "lucide-react";
import { CompanyAvatar } from "../components/CompanyAvatar";
import { useApp } from "../context/AppContext";
import { formatDeadlineDate, getDaysLeftInfo, normalizeExternalUrl, shareJobLink } from "../lib/url";

export function SavedJobsPage() {
  const { jobs, savedJobIds, appliedJobIds, toggleSaveJob, swipeJob, notify } = useApp();
  const savedJobs = jobs.filter((j) => savedJobIds.includes(j.id) && !appliedJobIds.includes(j.id));

  return (
    <div className="mx-auto max-w-6xl px-5 pt-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EC4899]/15 border border-[#EC4899]/35 px-3 py-1 text-xs font-semibold text-pink-200 mb-2">
            <Bookmark className="h-3.5 w-3.5" /> Shortlist
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">Saved Jobs</h1>
          <p className="text-sm text-slate-400 mt-1">Roles you bookmarked while swiping.</p>
        </div>
        <Link to="/jobs" className="gradient-bg rounded-full px-5 py-2.5 text-sm font-semibold text-white">
          Explore More Jobs
        </Link>
      </div>

      {savedJobs.length === 0 ? (
        <div className="glass rounded-3xl p-12 text-center">
          <Bookmark className="mx-auto h-10 w-10 text-[#EC4899] mb-3" />
          <h2 className="text-xl font-bold">No saved jobs yet</h2>
          <p className="mt-2 text-sm text-slate-400">
            Tap the heart or bookmark icon on any card to save it here.
          </p>
          <Link to="/jobs" className="gradient-bg mt-6 inline-block rounded-full px-6 py-2.5 text-sm font-semibold">
            Start Swiping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {savedJobs.map((job) => {
            const isApplied = appliedJobIds.includes(job.id);
            return (
              <div key={job.id} className="glass rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <CompanyAvatar
                      name={job.company}
                      initials={job.logoInitials}
                      imageUrl={job.companyImageUrl}
                      className="h-11 w-11 rounded-xl text-sm"
                    />
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] text-slate-200 inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 text-[#EC4899]" />
                        {getDaysLeftInfo(job.deadlineDate).label}
                        {formatDeadlineDate(job.deadlineDate) ? ` (${formatDeadlineDate(job.deadlineDate)})` : ""}
                      </span>
                      <span className="rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/12 px-2.5 py-0.5 text-xs font-bold text-cyan-200">
                        {job.matchPercentage}% Match
                      </span>
                    </div>
                  </div>
                  <h2 className="mt-4 text-lg font-bold leading-snug">{job.title}</h2>
                  <p className="text-sm text-slate-400">{job.company}</p>
                  <p className="mt-2 text-xs text-slate-300 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#22D3EE]" /> {job.location} · {job.workMode}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-cyan-200">{job.salaryRange}</p>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-white/10">
                  {normalizeExternalUrl(job.applyUrl) ? (
                    <a
                      href={normalizeExternalUrl(job.applyUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        if (!isApplied) swipeJob(job.id, "right");
                      }}
                      className="gradient-bg flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold text-white hover:opacity-95 transition"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      {isApplied ? "Open Link" : "Apply Now"}
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled={isApplied}
                      onClick={() => swipeJob(job.id, "right")}
                      className="gradient-bg flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold text-white disabled:opacity-55"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {isApplied ? "Applied" : "Apply"}
                    </button>
                  )}
                  <Link
                    to={`/jobs/${job.id}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 hover:bg-white/10"
                    title="View details"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => shareJobLink(job, notify)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 hover:border-[#22D3EE]/50 hover:text-[#22D3EE]"
                    title="Share job"
                  >
                    <Share2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSaveJob(job.id)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-rose-400/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                    title="Remove"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
