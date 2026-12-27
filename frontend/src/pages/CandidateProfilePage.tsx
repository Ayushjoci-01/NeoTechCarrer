import React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Github, GraduationCap, Heart, Linkedin, MapPin, Sparkles } from "lucide-react";
import { useApp } from "../context/AppContext";

export function CandidateProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { candidates, shortlistedCandidateIds, swipeCandidate } = useApp();

  const candidate = candidates.find((c) => c.id === id);
  if (!candidate) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center">
        <h1 className="text-2xl font-bold">Candidate not found</h1>
        <Link to="/candidates" className="gradient-bg mt-6 inline-block rounded-full px-6 py-3 text-sm font-semibold">
          Back to Candidates
        </Link>
      </div>
    );
  }

  const isShortlisted = shortlistedCandidateIds.includes(candidate.id);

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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-6 border-b border-white/10">
          <div className="flex items-center gap-4">
            <div className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br ${candidate.avatarGradient} text-2xl font-extrabold text-white shadow-xl`}>
              {candidate.avatarInitials}
            </div>
            <div>
              <div className="flex flex-wrap gap-2 mb-1.5">
                <span className="rounded-full border border-[#EC4899]/40 bg-[#EC4899]/15 px-3 py-0.5 text-xs font-bold text-pink-200">
                  <Sparkles className="inline h-3 w-3 mr-1" />
                  {candidate.matchPercentage}% Fit
                </span>
                <span className="rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/12 px-3 py-0.5 text-xs font-medium text-cyan-200">
                  {candidate.availability}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold">{candidate.name}</h1>
              <p className="text-slate-300">{candidate.headline}</p>
            </div>
          </div>

          <button
            type="button"
            disabled={isShortlisted}
            onClick={() => swipeCandidate(candidate.id, "right")}
            className="gradient-bg neon-glow-pink inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            <Heart className={`h-4 w-4 ${isShortlisted ? "fill-current" : ""}`} />
            {isShortlisted ? "Shortlisted" : "Shortlist Candidate"}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-6">
          <div className="rounded-2xl bg-white/5 border border-white/8 p-4">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">Location</div>
            <div className="mt-1 text-sm font-semibold flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#22D3EE]" /> {candidate.location}
            </div>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/8 p-4">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">Expected Salary</div>
            <div className="mt-1 text-sm font-semibold text-cyan-200">{candidate.expectedSalary}</div>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/8 p-4">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">Experience</div>
            <div className="mt-1 text-sm font-semibold">{candidate.experienceYears} years</div>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-bold mb-2">Bio</h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-300">{candidate.bio}</p>
          </div>

          <div>
            <h2 className="text-lg font-bold mb-2">Education &amp; Experience</h2>
            <p className="text-sm text-slate-300 flex items-center gap-2 mb-1.5">
              <GraduationCap className="h-4 w-4 text-[#8B5CF6]" /> {candidate.education}
            </p>
            <p className="text-sm text-slate-300">{candidate.experience}</p>
          </div>

          <div>
            <h2 className="text-lg font-bold mb-3">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {candidate.skills.map((s) => (
                <span key={s} className="rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/12 px-3.5 py-1.5 text-xs font-medium text-cyan-200">
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-bold mb-3">Featured Projects</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {candidate.projects.map((p) => (
                <div key={p.title} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="font-bold text-white">{p.title}</div>
                  <div className="text-xs text-[#22D3EE] mt-0.5">{p.tech}</div>
                  <div className="text-xs text-slate-400 mt-2">{p.impact}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-white/10">
            <a href={candidate.portfolioUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm hover:bg-white/10">
              <ExternalLink className="h-4 w-4 text-[#22D3EE]" /> Portfolio
            </a>
            <a href={candidate.linkedinUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm hover:bg-white/10">
              <Linkedin className="h-4 w-4 text-[#8B5CF6]" /> LinkedIn
            </a>
            <a href={candidate.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm hover:bg-white/10">
              <Github className="h-4 w-4 text-[#EC4899]" /> GitHub
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
