import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  Check,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Flame,
  GraduationCap,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { AdminNavTabs } from "../components/AdminNavTabs";
import { CompanyAvatar } from "../components/CompanyAvatar";
import { useApp } from "../context/AppContext";
import { ALL_SKILLS, INDIAN_STATES, QUALIFICATION_OPTIONS } from "../data/onboardingData";
import { downloadSampleExcel, parseJobsFile, SAMPLE_JOBS_CSV, type ParsedCsvJob } from "../lib/csv";
import { daysFromNowIso, getDaysLeftInfo, normalizeExternalUrl } from "../lib/url";
import type { AccentTone, EmploymentType, Job, JobCategory, WorkMode } from "../types";

const ADMIN_SECTIONS = ["All", "Job Portal", "Government Job", "Internship", "Full-time", "Part-time"] as const;
const JOB_DRAFT_KEY = "neotech_admin_create_job_draft_v1";

interface JobFormDraft {
  title: string;
  company: string;
  companyImageUrl: string;
  locationsList: string[];
  locationInput: string;
  officeLocation: string;
  workMode: WorkMode;
  jobCategory: JobCategory;
  governmentState: string;
  isTrending: boolean;
  employmentType: EmploymentType;
  jobType: string;
  selectedQualifications: string[];
  requisitionId: string;
  salaryRange: string;
  experience: string;
  language: string;
  workShift: string;
  deadlineDate: string;
  requiredSkill: string;
  masterSkill: string;
  skills: string[];
  skillInput: string;
  shortDescription: string;
  description: string;
  applyUrl: string;
  accent: AccentTone;
}

export function RecruiterDashboardPage() {
  const {
    jobs,
    createJob,
    updateJob,
    deleteJob,
    notify,
  } = useApp();
  const [sectionFilter, setSectionFilter] = useState<(typeof ADMIN_SECTIONS)[number]>("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string>("");
  const [publishPopup, setPublishPopup] = useState<{ title: string; detail: string } | null>(null);

  // CSV Upload & Select state
  const csvInputRef = useRef<HTMLInputElement>(null);
  const [csvPreview, setCsvPreview] = useState<ParsedCsvJob[]>([]);
  const [selectedCsvRows, setSelectedCsvRows] = useState<number[]>([]);

  // Job Form state
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [companyImageUrl, setCompanyImageUrl] = useState("");
  const [locationsList, setLocationsList] = useState<string[]>(["Remote"]);
  const [locationInput, setLocationInput] = useState("");
  const [officeLocation, setOfficeLocation] = useState("");
  const [workMode, setWorkMode] = useState<WorkMode>("Remote");
  const [jobCategory, setJobCategory] = useState<JobCategory>("Job Portal");
  const [governmentState, setGovernmentState] = useState("All India");
  const [isTrending, setIsTrending] = useState(false);
  const [employmentType, setEmploymentType] = useState<EmploymentType>("Full-time");
  const [jobType, setJobType] = useState("Permanent");
  const [selectedQualifications, setSelectedQualifications] = useState<string[]>(["B.Tech / B.E."]);
  const [requisitionId, setRequisitionId] = useState("");
  const [salaryRange, setSalaryRange] = useState("₹12L – ₹20L / yr");
  const [experience, setExperience] = useState("0–3 yrs");
  const [language, setLanguage] = useState("English");
  const [workShift, setWorkShift] = useState("Day Shift");
  const [deadlineDate, setDeadlineDate] = useState(daysFromNowIso(15));
  const [requiredSkill, setRequiredSkill] = useState("");
  const [masterSkill, setMasterSkill] = useState("");
  const [skills, setSkills] = useState<string[]>(["React", "TypeScript"]);
  const [skillInput, setSkillInput] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [applyUrl, setApplyUrl] = useState("");
  const [accent, setAccent] = useState<AccentTone>("purple");
  const [draftSavedAt, setDraftSavedAt] = useState<string>("");

  const resetFormFields = () => {
    setTitle("");
    setCompany("");
    setCompanyImageUrl("");
    setLocationsList(["Remote"]);
    setLocationInput("");
    setOfficeLocation("");
    setWorkMode("Remote");
    setJobCategory("Job Portal");
    setGovernmentState("All India");
    setIsTrending(false);
    setEmploymentType("Full-time");
    setJobType("Permanent");
    setSelectedQualifications(["B.Tech / B.E."]);
    setRequisitionId("");
    setSalaryRange("₹12L – ₹20L / yr");
    setExperience("0–3 yrs");
    setLanguage("English");
    setWorkShift("Day Shift");
    setDeadlineDate(daysFromNowIso(15));
    setRequiredSkill("");
    setMasterSkill("");
    setSkills(["React", "TypeScript"]);
    setSkillInput("");
    setShortDescription("");
    setDescription("");
    setApplyUrl("");
    setAccent("purple");
  };

  // Auto-save Create New Job Posting draft until posted
  useEffect(() => {
    if (!showModal || editingId) return;
    try {
      const draft: JobFormDraft = {
        title,
        company,
        companyImageUrl,
        locationsList,
        locationInput,
        officeLocation,
        workMode,
        jobCategory,
        governmentState,
        isTrending,
        employmentType,
        jobType,
        selectedQualifications,
        requisitionId,
        salaryRange,
        experience,
        language,
        workShift,
        deadlineDate,
        requiredSkill,
        masterSkill,
        skills,
        skillInput,
        shortDescription,
        description,
        applyUrl,
        accent,
      };
      localStorage.setItem(JOB_DRAFT_KEY, JSON.stringify(draft));
      setDraftSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    } catch {
      // ignore storage errors
    }
  }, [
    showModal,
    editingId,
    title,
    company,
    companyImageUrl,
    locationsList,
    locationInput,
    officeLocation,
    workMode,
    jobCategory,
    governmentState,
    isTrending,
    employmentType,
    jobType,
    selectedQualifications,
    requisitionId,
    salaryRange,
    experience,
    language,
    workShift,
    deadlineDate,
    requiredSkill,
    masterSkill,
    skills,
    skillInput,
    shortDescription,
    description,
    applyUrl,
    accent,
  ]);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (sectionFilter === "All") return true;
      if (sectionFilter === "Job Portal" || sectionFilter === "Government Job") {
        return (job.jobCategory || "Job Portal") === sectionFilter;
      }
      return job.employmentType === sectionFilter;
    });
  }, [jobs, sectionFilter]);

  const openCreate = () => {
    setEditingId(null);
    try {
      const raw = localStorage.getItem(JOB_DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw) as Partial<JobFormDraft>;
        setTitle(d.title ?? "");
        setCompany(d.company ?? "");
        setCompanyImageUrl(d.companyImageUrl ?? "");
        setLocationsList(d.locationsList?.length ? d.locationsList : ["Remote"]);
        setLocationInput(d.locationInput ?? "");
        setOfficeLocation(d.officeLocation ?? "");
        setWorkMode(d.workMode ?? "Remote");
        setJobCategory(d.jobCategory ?? "Job Portal");
        setGovernmentState(d.governmentState ?? "All India");
        setIsTrending(Boolean(d.isTrending));
        setEmploymentType(d.employmentType ?? "Full-time");
        setJobType(d.jobType ?? "Permanent");
        setSelectedQualifications(d.selectedQualifications?.length ? d.selectedQualifications : ["B.Tech / B.E."]);
        setRequisitionId(d.requisitionId ?? "");
        setSalaryRange(d.salaryRange ?? "₹12L – ₹20L / yr");
        setExperience(d.experience ?? "0–3 yrs");
        setLanguage(d.language ?? "English");
        setWorkShift(d.workShift ?? "Day Shift");
        setDeadlineDate(d.deadlineDate ?? daysFromNowIso(15));
        setRequiredSkill(d.requiredSkill ?? "");
        setMasterSkill(d.masterSkill ?? "");
        setSkills(d.skills ?? ["React", "TypeScript"]);
        setSkillInput(d.skillInput ?? "");
        setShortDescription(d.shortDescription ?? "");
        setDescription(d.description ?? "");
        setApplyUrl(d.applyUrl ?? "");
        setAccent(d.accent ?? "purple");
        setShowModal(true);
        return;
      }
    } catch {
      // fallback to clean defaults
    }
    resetFormFields();
    setShowModal(true);
  };

  const clearDraft = () => {
    try {
      localStorage.removeItem(JOB_DRAFT_KEY);
    } catch {
      // ignore storage errors
    }
    resetFormFields();
    setDraftSavedAt("");
    notify("Draft cleared");
  };

  const openEdit = (job: Job) => {
    setEditingId(job.id);
    setTitle(job.title);
    setCompany(job.company);
    setCompanyImageUrl(job.companyImageUrl || "");
    const parsedLocs =
      job.locations && job.locations.length > 0
        ? job.locations
        : (job.location || "Remote")
            .split(",")
            .map((l) => l.trim())
            .filter(Boolean);
    setLocationsList(parsedLocs.length > 0 ? parsedLocs : ["Remote"]);
    setLocationInput("");
    setOfficeLocation(job.officeLocation || "");
    setWorkMode(job.workMode);
    setJobCategory(job.jobCategory || "Job Portal");
    setGovernmentState(job.governmentState || "All India");
    setIsTrending(Boolean(job.isTrending));
    setEmploymentType(job.employmentType);
    setJobType(job.jobType || job.employmentType);
    const parsedQuals =
      job.qualifications && job.qualifications.length > 0
        ? job.qualifications
        : (job.qualification || "Any Graduate")
            .split(",")
            .map((q) => q.trim())
            .filter(Boolean);
    setSelectedQualifications(parsedQuals.length > 0 ? parsedQuals : ["Any Graduate"]);
    setRequisitionId(job.requisitionId || "");
    setSalaryRange(job.salaryRange);
    setExperience(job.experience);
    setLanguage(job.language || "English");
    setWorkShift(job.workShift || "Day Shift");
    setDeadlineDate(job.deadlineDate || daysFromNowIso(15));
    setRequiredSkill(job.requiredSkill || "");
    setMasterSkill(job.masterSkill || "");
    setSkills(job.skills || []);
    setSkillInput("");
    setShortDescription(job.shortDescription || "");
    setDescription(job.description || "");
    setApplyUrl(job.applyUrl || "");
    setAccent(job.accent || "purple");
    setShowModal(true);
  };

  const addLocation = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    if (!locationsList.some((l) => l.toLowerCase() === clean.toLowerCase())) {
      setLocationsList((prev) => [...prev, clean]);
    }
    setLocationInput("");
  };

  const removeLocation = (loc: string) => {
    setLocationsList((prev) => prev.filter((l) => l !== loc));
  };

  const addSkill = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    if (!skills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setSkills((prev) => [...prev, clean]);
    }
    setSkillInput("");
  };

  const removeSkill = (skill: string) => {
    setSkills((prev) => prev.filter((s) => s !== skill));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !company.trim() || !description.trim()) return;
    const parts = company.trim().split(/\s+/);
    const logoInitials =
      parts.length > 1
        ? (parts[0][0] + parts[1][0]).toUpperCase()
        : company.slice(0, 2).toUpperCase();

    const mergedSkills = Array.from(
      new Set([requiredSkill.trim(), masterSkill.trim(), ...skills].filter(Boolean))
    );

    const quals = selectedQualifications.length > 0 ? selectedQualifications : ["Any Graduate"];
    const qualificationLabel = quals.join(", ");

    const finalLocations = Array.from(
      new Set(
        [
          ...locationsList,
          ...locationInput
            .split(/[;,]/)
            .map((l) => l.trim())
            .filter(Boolean),
        ].filter(Boolean)
      )
    );
    const locList = finalLocations.length > 0 ? finalLocations : ["Remote"];

    const payload = {
      title: title.trim(),
      company: company.trim(),
      logoInitials,
      companyImageUrl: normalizeExternalUrl(companyImageUrl) || undefined,
      location: locList.join(", "),
      locations: locList,
      officeLocation: officeLocation.trim() || undefined,
      workMode,
      jobCategory,
      governmentState: jobCategory === "Government Job" ? governmentState : undefined,
      isTrending,
      employmentType,
      jobType: jobType.trim() || employmentType,
      qualification: qualificationLabel,
      qualifications: quals,
      requisitionId: requisitionId.trim() || undefined,
      requiredSkill: requiredSkill.trim() || undefined,
      masterSkill: masterSkill.trim() || undefined,
      language: language.trim() || "English",
      workShift: workShift.trim() || "Day Shift",
      salaryRange: salaryRange.trim() || "Competitive",
      experience: experience.trim() || "0–3 yrs",
      deadlineDate: deadlineDate || undefined,
      skills: mergedSkills,
      shortDescription: shortDescription.trim() || description.trim().slice(0, 140),
      description: description.trim(),
      responsibilities: [
        "Collaborate across teams and execute deliverables",
        "Maintain high standards of quality",
      ],
      requirements: [
        `Qualification: ${qualificationLabel}`,
        "Strong command over the listed skills",
      ],
      benefits: ["Growth & Learning", "Flexible Work Environment"],
      accent,
      applyUrl: normalizeExternalUrl(applyUrl) || undefined,
      status: "active" as const,
    };

    if (editingId) {
      updateJob(editingId, payload);
      setSuccessBanner(`Job "${payload.title}" updated successfully!`);
    } else {
      createJob(payload);
      try {
        localStorage.removeItem(JOB_DRAFT_KEY);
      } catch {
        // ignore storage errors
      }
      setDraftSavedAt("");
      setSuccessBanner(`Job Publish Successful! "${payload.title}" at ${payload.company} is now live.`);
      setPublishPopup({
        title: "Job Publish Successful!",
        detail: `"${payload.title}" at ${payload.company} is now live for job seekers.`,
      });
    }

    setShowModal(false);
  };

  // Automatic Excel (.xlsx/.xls) & CSV File Upload Handler
  const handleCsvFile = async (file?: File) => {
    if (!file) return;
    try {
      const parsed = await parseJobsFile(file);
      if (parsed.length === 0) {
        notify("Could not find valid job rows. Download the sample Excel/CSV to check columns.", "error");
        return;
      }
      setCsvPreview(parsed);
      setSelectedCsvRows(parsed.map((_, idx) => idx));
      notify(`Parsed ${parsed.length} jobs from ${file.name}! Select the ones you want to publish.`, "success");
    } catch {
      notify("Failed to read file. Please upload a valid .xlsx, .xls, or .csv file.", "error");
    }
  };

  const toggleCsvRow = (idx: number) => {
    setSelectedCsvRows((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const publishSelectedCsv = () => {
    if (selectedCsvRows.length === 0) return;
    selectedCsvRows.forEach((idx) => {
      const row = csvPreview[idx];
      if (row) createJob(row);
    });
    notify(`Published ${selectedCsvRows.length} jobs from CSV!`, "success");
    setSuccessBanner(`Job Publish Successful! Published ${selectedCsvRows.length} jobs from CSV.`);
    setPublishPopup({
      title: "Job Publish Successful!",
      detail: `${selectedCsvRows.length} job${selectedCsvRows.length > 1 ? "s" : ""} from your CSV are now live for job seekers.`,
    });
    setCsvPreview([]);
    setSelectedCsvRows([]);
    if (csvInputRef.current) csvInputRef.current.value = "";
  };

  const downloadSampleCsv = () => {
    const blob = new Blob([SAMPLE_JOBS_CSV], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "neotech-jobs-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const previewDeadline = getDaysLeftInfo(deadlineDate);

  return (
    <div className="mx-auto max-w-6xl px-5 pt-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EC4899]/15 border border-[#EC4899]/35 px-3 py-1 text-xs font-semibold text-pink-200 mb-2">
            Admin Panel
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">Manage Jobs &amp; Domains</h1>
          <p className="text-sm text-slate-400 mt-1">
            Add single jobs or upload a CSV to bulk-publish across B.Tech, BBA, MBA, Government, and Internship domains.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="gradient-bg neon-glow-purple inline-flex items-center justify-center gap-1.5 rounded-full px-6 py-3 text-sm font-semibold text-white shrink-0"
        >
          <Plus className="h-4 w-4" /> Create New Job
        </button>
      </div>

      <AdminNavTabs />

      {/* Job Creation Successful Banner */}
      {successBanner && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/45 bg-emerald-500/15 px-5 py-3.5 text-sm font-semibold text-emerald-100 shadow-lg">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
            <span>{successBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessBanner("")}
            aria-label="Dismiss notification"
            className="rounded-full p-1 text-emerald-200 hover:bg-emerald-500/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        {[
          { label: "Total Jobs", val: jobs.length, color: "text-[#8B5CF6]" },
          {
            label: "Job Portal",
            val: jobs.filter((j) => (j.jobCategory || "Job Portal") === "Job Portal").length,
            color: "text-[#22D3EE]",
          },
          {
            label: "Government Jobs",
            val: jobs.filter((j) => j.jobCategory === "Government Job").length,
            color: "text-[#EC4899]",
          },
          {
            label: "Internships",
            val: jobs.filter((j) => j.employmentType === "Internship").length,
            color: "text-white",
          },
        ].map((k) => (
          <div key={k.label} className="glass rounded-2xl p-5">
            <div className="text-xs uppercase tracking-wider text-slate-400">{k.label}</div>
            <div className={`mt-1 text-3xl font-extrabold ${k.color}`}>{k.val}</div>
          </div>
        ))}
      </div>

      {/* Automatic CSV Bulk Upload Box */}
      <div className="glass rounded-3xl p-5 sm:p-6 mb-8 border border-[#22D3EE]/25">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#22D3EE]/15 border border-[#22D3EE]/35 text-[#22D3EE]">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Automatic Excel &amp; CSV Job Upload</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Upload an <code>.xlsx</code>, <code>.xls</code>, or <code>.csv</code> file to automatically parse jobs across domains, preview them, and select which ones to publish.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={downloadSampleExcel}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 transition"
            >
              <Download className="h-3.5 w-3.5 text-[#22D3EE]" /> Sample Excel
            </button>
            <button
              type="button"
              onClick={downloadSampleCsv}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 transition"
            >
              <Download className="h-3.5 w-3.5 text-[#22D3EE]" /> Sample CSV
            </button>
            <label className="gradient-bg inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold text-white hover:opacity-95 transition">
              <Upload className="h-3.5 w-3.5" /> Upload Excel / CSV
              <input
                ref={csvInputRef}
                type="file"
                accept=".xlsx,.xls,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
                className="hidden"
                onChange={(e) => handleCsvFile(e.target.files?.[0])}
              />
            </label>
          </div>
        </div>

        {/* Parsed CSV Selection Table */}
        {csvPreview.length > 0 && (
          <div className="mt-5 pt-5 border-t border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="text-xs font-semibold text-cyan-200">
                {selectedCsvRows.length} of {csvPreview.length} CSV jobs selected
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedCsvRows(
                      selectedCsvRows.length === csvPreview.length
                        ? []
                        : csvPreview.map((_, i) => i)
                    )
                  }
                  className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium hover:bg-white/10"
                >
                  {selectedCsvRows.length === csvPreview.length ? "Deselect All" : "Select All"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCsvPreview([]);
                    setSelectedCsvRows([]);
                  }}
                  className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/8"
                >
                  Clear
                </button>
                <button
                  type="button"
                  disabled={selectedCsvRows.length === 0}
                  onClick={publishSelectedCsv}
                  className="gradient-bg rounded-full px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                >
                  Publish Selected ({selectedCsvRows.length})
                </button>
              </div>
            </div>

            <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
              {csvPreview.map((row, idx) => {
                const checked = selectedCsvRows.includes(idx);
                return (
                  <label
                    key={`${row.title}-${idx}`}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-3 cursor-pointer transition ${
                      checked
                        ? "border-[#22D3EE]/50 bg-[#22D3EE]/10"
                        : "border-white/10 bg-white/5 opacity-70"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCsvRow(idx)}
                        className="h-4 w-4 accent-[#22D3EE]"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white truncate">
                          {row.title} · <span className="text-slate-300 font-medium">{row.company}</span>
                        </div>
                        <div className="text-xs text-slate-400 truncate">
                          {row.qualification} · {row.jobCategory} · {row.employmentType} · {row.salaryRange}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] font-semibold text-cyan-200">
                      {getDaysLeftInfo(row.deadlineDate).label}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Section Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {ADMIN_SECTIONS.map((sec) => (
          <button
            key={sec}
            type="button"
            onClick={() => setSectionFilter(sec)}
            className={`rounded-full px-4 py-2 text-xs font-semibold border transition ${
              sectionFilter === sec
                ? "gradient-bg border-transparent text-white shadow-lg"
                : "border-white/12 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {sec}
          </button>
        ))}
      </div>

      {/* Posted Jobs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredJobs.map((job) => {
          const daysInfo = getDaysLeftInfo(job.deadlineDate);
          return (
            <div key={job.id} className="glass rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <CompanyAvatar
                    name={job.company}
                    initials={job.logoInitials}
                    imageUrl={job.companyImageUrl}
                    className="h-12 w-12 rounded-2xl text-sm"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                          job.jobCategory === "Government Job"
                            ? "border-amber-400/45 bg-amber-500/15 text-amber-200"
                            : "border-[#22D3EE]/35 bg-[#22D3EE]/12 text-cyan-200"
                        }`}
                      >
                        {job.jobCategory || "Job Portal"}
                      </span>
                      {job.jobCategory === "Government Job" && job.governmentState && (
                        <span className="rounded-full border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-amber-100">
                          {job.governmentState}
                        </span>
                      )}
                      {job.isTrending && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-orange-400/50 bg-orange-500/15 px-2.5 py-0.5 text-[10px] font-bold text-orange-200">
                          <Flame className="h-2.5 w-2.5 text-orange-400 fill-orange-400/50" /> Trending
                        </span>
                      )}
                      <span className="rounded-full border border-[#8B5CF6]/35 bg-[#8B5CF6]/15 px-2.5 py-0.5 text-[10px] font-semibold text-purple-200">
                        {job.employmentType}
                      </span>
                      {job.qualification && (
                        <span className="rounded-full border border-[#EC4899]/35 bg-[#EC4899]/15 px-2.5 py-0.5 text-[10px] font-semibold text-pink-200 inline-flex items-center gap-1">
                          <GraduationCap className="h-2.5 w-2.5" /> {job.qualification}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold truncate">{job.title}</h3>
                    <p className="text-sm text-slate-400 truncate">
                      {job.company} · {job.location} ({job.workMode})
                    </p>
                    <p className="text-xs text-cyan-200 font-semibold mt-1">{job.salaryRange}</p>
                  </div>
                </div>

                <span
                  className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border ${
                    daysInfo.expired
                      ? "border-rose-400/40 bg-rose-500/15 text-rose-200"
                      : daysInfo.urgent
                        ? "border-amber-400/45 bg-amber-500/15 text-amber-200"
                        : "border-white/15 bg-white/5 text-slate-200"
                  }`}
                >
                  <Clock className="h-3 w-3" /> {daysInfo.label}
                </span>
              </div>

              {job.skills?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {job.skills.slice(0, 5).map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-slate-300"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-white/8">
                {job.applyUrl && normalizeExternalUrl(job.applyUrl) && (
                  <a
                    href={normalizeExternalUrl(job.applyUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-[#22D3EE]/20"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Apply Link
                  </a>
                )}
                <Link
                  to={`/jobs/${job.id}`}
                  className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold hover:bg-white/10"
                >
                  View JD
                </Link>
                <button
                  type="button"
                  onClick={() => openEdit(job)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-3 py-1.5 text-xs font-semibold text-purple-200 hover:bg-[#8B5CF6]/25"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteJob(job.id)}
                  className="inline-flex items-center gap-1 rounded-full border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full-Screen Portaled Create / Edit Job Modal (above Navbar & Footer) */}
      {showModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-[#04060D]/88 backdrop-blur-lg p-3 sm:p-6"
            onClick={() => setShowModal(false)}
          >
            <div
              className="glass w-full max-w-4xl max-h-[92svh] flex flex-col overflow-hidden rounded-3xl border border-white/15 shadow-[0_36px_110px_rgba(0,0,0,0.85)]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Sticky Modal Header */}
              <div className="flex items-center justify-between px-6 py-5 sm:px-8 border-b border-white/10 bg-[#0D1122]/90 shrink-0">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                      {editingId ? "Edit Job Posting" : "Create New Job Posting"}
                    </h2>
                    {!editingId && draftSavedAt && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                        <Check className="h-3 w-3" /> Auto-saved {draftSavedAt}
                      </span>
                    )}
                    {!editingId && (
                      <button
                        type="button"
                        onClick={clearDraft}
                        className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-slate-300 hover:bg-white/10 hover:text-white transition"
                      >
                        Clear Draft
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Fill in the 4 sections below to publish a clear, well-structured opportunity.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  aria-label="Close form"
                  className="h-9 w-9 rounded-full bg-white/10 text-slate-200 inline-flex items-center justify-center hover:bg-white/20 transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Scrollable Form Body */}
              <form
                id="admin-job-form"
                onSubmit={handleSave}
                className="flex-1 overflow-y-auto px-6 py-6 sm:px-8 space-y-6"
              >
              {/* Section 1: Basic Info & Company Logo */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[#22D3EE]">
                  1. Role &amp; Company Details
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Company Name *</label>
                    <input
                      required
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2.5 text-sm focus:border-[#22D3EE]/60 focus:outline-none"
                      placeholder="e.g. Nebula Labs or NIC India"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Job Role *</label>
                    <input
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2.5 text-sm focus:border-[#22D3EE]/60 focus:outline-none"
                      placeholder="e.g. Frontend Developer / Business Executive"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Job Requisition ID</label>
                    <input
                      value={requisitionId}
                      onChange={(e) => setRequisitionId(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2.5 text-sm focus:border-[#22D3EE]/60 focus:outline-none"
                      placeholder="e.g. REQ-NT-101"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">
                      Company Image / Logo URL (Optional)
                    </label>
                    <div className="flex items-center gap-2.5">
                      <CompanyAvatar
                        name={company || "Company"}
                        initials={(company || "NT").slice(0, 2).toUpperCase()}
                        imageUrl={companyImageUrl}
                        className="h-10 w-10 rounded-xl text-xs"
                      />
                      <input
                        type="text"
                        value={companyImageUrl}
                        onChange={(e) => setCompanyImageUrl(e.target.value)}
                        className="flex-1 rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2.5 text-sm focus:border-[#22D3EE]/60 focus:outline-none"
                        placeholder="https://example.com/logo.png"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 2: Category, Location, Work Model, Qualification & Deadline */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[#8B5CF6]">
                  2. Category, Location, Shift &amp; Application Deadline
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Job Category *</label>
                    <select
                      value={jobCategory}
                      onChange={(e) => setJobCategory(e.target.value as JobCategory)}
                      className="w-full rounded-xl border border-white/12 bg-[#0F1426] px-3 py-2.5 text-sm"
                    >
                      <option value="Job Portal">Job Portal</option>
                      <option value="Government Job">Government Job</option>
                    </select>
                  </div>
                  {jobCategory === "Government Job" && (
                    <div>
                      <label className="text-xs font-medium text-amber-200 block mb-1.5">Government State *</label>
                      <select
                        value={governmentState}
                        onChange={(e) => setGovernmentState(e.target.value)}
                        className="w-full rounded-xl border border-amber-400/35 bg-[#0F1426] px-3 py-2.5 text-sm text-white"
                      >
                        {INDIAN_STATES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Employment Type *</label>
                    <select
                      value={employmentType}
                      onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}
                      className="w-full rounded-xl border border-white/12 bg-[#0F1426] px-3 py-2.5 text-sm"
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Internship">Internship</option>
                      <option value="Contract">Contract</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Job Type</label>
                    <select
                      value={jobType}
                      onChange={(e) => setJobType(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-[#0F1426] px-3 py-2.5 text-sm"
                    >
                      <option value="Permanent">Permanent</option>
                      <option value="Freelance">Freelance</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Full-time">Full-time</option>
                      <option value="Contractual / Temporary">Contractual / Temporary</option>
                      <option value="Fresher">Fresher</option>
                      <option value="Internship">Internship</option>
                      <option value="Volunteer">Volunteer</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">
                      Qualifications / Streams * <span className="text-slate-400 font-normal">(Select one or multiple)</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {QUALIFICATION_OPTIONS.map((q) => {
                        const active = selectedQualifications.includes(q.id);
                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() =>
                              setSelectedQualifications((prev) =>
                                prev.includes(q.id)
                                  ? prev.length > 1
                                    ? prev.filter((item) => item !== q.id)
                                    : prev
                                  : [...prev, q.id]
                              )
                            }
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition ${
                              active
                                ? "border-[#EC4899]/70 bg-[#EC4899]/20 text-pink-100"
                                : "border-white/12 bg-white/5 text-slate-300 hover:bg-white/10"
                            }`}
                          >
                            {active ? "✓ " : "+ "}
                            {q.id}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Experience</label>
                    <input
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2.5 text-sm"
                      placeholder="0–3 yrs / Fresher"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Salary *</label>
                    <input
                      value={salaryRange}
                      onChange={(e) => setSalaryRange(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2.5 text-sm"
                      placeholder="₹12L – ₹20L / yr"
                    />
                  </div>

                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">
                      Job Locations * <span className="text-slate-400 font-normal">(Add one or multiple cities)</span>
                    </label>
                    <div className="flex gap-2 mb-2">
                      <input
                        value={locationInput}
                        onChange={(e) => setLocationInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addLocation(locationInput);
                          }
                        }}
                        className="flex-1 rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2 text-sm"
                        placeholder="Type city (e.g. Bengaluru, Pune, Noida) & press Enter"
                      />
                      <button
                        type="button"
                        onClick={() => addLocation(locationInput)}
                        className="rounded-xl border border-[#22D3EE]/40 bg-[#22D3EE]/15 px-3.5 text-xs font-semibold text-cyan-200 hover:bg-[#22D3EE]/25"
                      >
                        + Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {["Remote", "Pan India", "Bengaluru", "Delhi NCR", "Mumbai", "Hyderabad", "Pune", "Chennai"].map((preset) => {
                        const exists = locationsList.some((l) => l.toLowerCase() === preset.toLowerCase());
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => (exists ? removeLocation(preset) : addLocation(preset))}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-medium border transition ${
                              exists
                                ? "border-[#22D3EE]/60 bg-[#22D3EE]/20 text-cyan-100"
                                : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                            }`}
                          >
                            {exists ? "✓ " : "+ "}
                            {preset}
                          </button>
                        );
                      })}
                    </div>
                    {locationsList.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {locationsList.map((loc) => (
                          <span
                            key={loc}
                            className="inline-flex items-center gap-1 rounded-full border border-[#8B5CF6]/45 bg-[#8B5CF6]/20 px-2.5 py-1 text-xs font-medium text-purple-100"
                          >
                            {loc}
                            <button
                              type="button"
                              onClick={() => removeLocation(loc)}
                              className="hover:text-white"
                              aria-label={`Remove ${loc}`}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Office Location</label>
                    <input
                      value={officeLocation}
                      onChange={(e) => setOfficeLocation(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2.5 text-sm"
                      placeholder="e.g. Indiranagar, Bengaluru"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Work Model</label>
                    <select
                      value={workMode}
                      onChange={(e) => setWorkMode(e.target.value as WorkMode)}
                      className="w-full rounded-xl border border-white/12 bg-[#0F1426] px-3 py-2.5 text-sm"
                    >
                      <option value="Remote">Remote</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="On-site">On-site</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Language</label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-[#0F1426] px-3 py-2.5 text-sm"
                    >
                      <option value="English">English</option>
                      <option value="Hindi">Hindi</option>
                      <option value="English / Hindi">English / Hindi</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Work Shift</label>
                    <select
                      value={workShift}
                      onChange={(e) => setWorkShift(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-[#0F1426] px-3 py-2.5 text-sm"
                    >
                      <option value="Day Shift">Day Shift</option>
                      <option value="Night Shift">Night Shift</option>
                      <option value="Rotational Shift">Rotational Shift</option>
                      <option value="Flexible Hours">Flexible Hours</option>
                    </select>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-medium text-slate-300">
                        Application Deadline *
                      </label>
                      <span className="text-[11px] font-semibold text-[#22D3EE]">
                        {previewDeadline.label}
                      </span>
                    </div>
                    <input
                      type="date"
                      value={deadlineDate}
                      onChange={(e) => setDeadlineDate(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-[#080B16]/85 px-3 py-2 text-sm text-white"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] text-slate-400">Quick deadline:</span>
                  {[7, 15, 30, 45].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDeadlineDate(daysFromNowIso(d))}
                      className="rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs font-medium text-slate-200 hover:bg-white/10"
                    >
                      +{d} days
                    </button>
                  ))}
                </div>

                {/* Trending Job Radio Selection */}
                <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-orange-200 flex items-center gap-1.5">
                      <Flame className="h-3.5 w-3.5 text-orange-400" /> Trending Job Highlight
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Show an animated fire badge on the card and feature it in Trending Jobs.
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-200">
                      <input
                        type="radio"
                        name="isTrending"
                        checked={!isTrending}
                        onChange={() => setIsTrending(false)}
                        className="accent-[#8B5CF6]"
                      />
                      Regular
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-orange-200">
                      <input
                        type="radio"
                        name="isTrending"
                        checked={isTrending}
                        onChange={() => setIsTrending(true)}
                        className="accent-orange-500"
                      />
                      Trending Job 🔥
                    </label>
                  </div>
                </div>
              </div>

              {/* Section 3: Required Skill, Master Skill, Other Required Skills & Direct Apply Link */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[#EC4899]">
                  3. Skills &amp; Recruitment Link
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Required Skill</label>
                    <input
                      type="text"
                      value={requiredSkill}
                      onChange={(e) => setRequiredSkill(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2.5 text-sm"
                      placeholder="e.g. React / Sales / Financial Modeling"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Master Skill</label>
                    <input
                      type="text"
                      value={masterSkill}
                      onChange={(e) => setMasterSkill(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2.5 text-sm"
                      placeholder="e.g. TypeScript / CRM / Strategy"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">
                    Job Recruitment / Apply Now Link *
                  </label>
                  <input
                    type="text"
                    value={applyUrl}
                    onChange={(e) => setApplyUrl(e.target.value)}
                    className="w-full rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#22D3EE]/60 focus:outline-none"
                    placeholder="https://careers.company.com/apply or govt recruitment link"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">Other Required Skills</label>
                  <div className="flex gap-2 mb-2.5">
                    <input
                      type="text"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addSkill(skillInput);
                        }
                      }}
                      placeholder="Type a skill and press Add…"
                      className="flex-1 rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => addSkill(skillInput)}
                      className="rounded-xl border border-white/15 bg-white/8 px-4 text-xs font-semibold hover:bg-white/15"
                    >
                      + Add
                    </button>
                  </div>

                  {skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-2.5">
                      {skills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1 rounded-full border border-[#8B5CF6]/45 bg-[#8B5CF6]/20 px-2.5 py-1 text-xs font-medium text-purple-100"
                        >
                          {skill}
                          <button type="button" onClick={() => removeSkill(skill)}>
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5">
                    {ALL_SKILLS.filter((s) => !skills.includes(s))
                      .slice(0, 8)
                      .map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => addSkill(s)}
                          className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-slate-300 hover:bg-white/10"
                        >
                          + {s}
                        </button>
                      ))}
                  </div>
                </div>
              </div>

              {/* Section 4: Descriptions & Card Glow */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  4. Job Description &amp; Card Style
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">Short Card Summary</label>
                  <input
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    className="w-full rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2.5 text-sm"
                    placeholder="1–2 crisp sentences shown on the swipe card"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">Full Job Description *</label>
                  <textarea
                    required
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2.5 text-sm"
                    placeholder="Complete role overview, eligibility, responsibilities, and mission…"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">Card Accent Glow</label>
                  <select
                    value={accent}
                    onChange={(e) => setAccent(e.target.value as AccentTone)}
                    className="w-full rounded-xl border border-white/12 bg-[#0F1426] px-3.5 py-2.5 text-sm"
                  >
                    <option value="purple">Electric Purple</option>
                    <option value="cyan">Cyan</option>
                    <option value="pink">Pink</option>
                    <option value="blue">Blue</option>
                  </select>
                </div>
              </div>

              </form>

              {/* Sticky Modal Footer */}
              <div className="flex justify-end gap-3 px-6 py-4 sm:px-8 border-t border-white/10 bg-[#0D1122]/90 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-full border border-white/15 px-6 py-2.5 text-sm text-slate-200 hover:bg-white/8 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="admin-job-form"
                  className="gradient-bg neon-glow-purple inline-flex items-center gap-1.5 rounded-full px-7 py-2.5 text-sm font-semibold text-white"
                >
                  <Check className="h-4 w-4" /> {editingId ? "Save Changes" : "Publish Job"}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Job Publish Successful Popup */}
      {publishPopup &&
        createPortal(
          <div
            className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
            onClick={() => setPublishPopup(null)}
          >
            <div
              className="glass-card relative w-full max-w-md rounded-3xl border border-emerald-400/40 bg-[#0D1122] p-7 text-center shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setPublishPopup(null)}
                aria-label="Close popup"
                className="absolute right-4 top-4 rounded-full border border-white/10 bg-white/5 p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 border border-emerald-400/40 shadow-[0_0_30px_rgba(16,185,129,0.35)]">
                <CheckCircle2 className="h-9 w-9 text-emerald-400" />
              </div>

              <h3 className="text-xl font-extrabold text-white">{publishPopup.title}</h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">{publishPopup.detail}</p>

              <button
                type="button"
                onClick={() => setPublishPopup(null)}
                className="mt-6 w-full gradient-bg neon-glow-purple rounded-full py-2.5 text-sm font-semibold text-white hover:opacity-95 transition"
              >
                Done
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
