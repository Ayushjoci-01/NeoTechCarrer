import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  DollarSign,
  Globe,
  MapPin,
  Plus,
  Search,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { normalizeExternalUrl } from "../lib/url";
import {
  ALL_JOB_TITLES,
  ALL_SKILLS,
  INDIAN_STATES,
  JOB_TYPE_OPTIONS,
  ONBOARDING_COPY,
  PAY_PERIOD_OPTIONS,
  QUALIFICATION_OPTIONS,
} from "../data/onboardingData";
import type { AppLanguage, PayPeriod, SeekerPreferences } from "../types";

const TOTAL_STEPS = 6;

export function OnboardingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEditMode = searchParams.get("edit") === "1";
  const { user, isRecruiter, seekerPreferencesMap, saveSeekerPreferences } = useApp();

  const existingPrefs = user?.preferences || (user?.id ? seekerPreferencesMap[user.id] : undefined);

  const [step, setStep] = useState(1);
  const [language, setLanguage] = useState<AppLanguage>(existingPrefs?.language || "en");
  const [stateName, setStateName] = useState(existingPrefs?.state || "All India");
  const [city, setCity] = useState(existingPrefs?.city || "");
  const [postcode, setPostcode] = useState(existingPrefs?.postcode || "");
  const [minSalary, setMinSalary] = useState(existingPrefs?.minSalary || "");
  const [payPeriod, setPayPeriod] = useState<PayPeriod>(existingPrefs?.payPeriod || "per_month");
  const [jobTypes, setJobTypes] = useState<string[]>(existingPrefs?.jobTypes || []);
  const [jobTitles, setJobTitles] = useState<string[]>(existingPrefs?.jobTitles || []);
  const [skills, setSkills] = useState<string[]>(existingPrefs?.skills || []);
  const [fullName, setFullName] = useState(existingPrefs?.fullName || user?.name || "");
  const [phone, setPhone] = useState(existingPrefs?.phone || "");
  const [headline, setHeadline] = useState(existingPrefs?.headline || "");
  const [experienceYears, setExperienceYears] = useState(existingPrefs?.experienceYears || "0");
  const [qualification, setQualification] = useState(existingPrefs?.qualification || "B.Tech / B.E.");
  const [education, setEducation] = useState(existingPrefs?.education || "");
  const [portfolioUrl, setPortfolioUrl] = useState(existingPrefs?.portfolioUrl || "");
  const [bio, setBio] = useState(existingPrefs?.bio || "");

  const [titleQuery, setTitleQuery] = useState("");
  const [customTitle, setCustomTitle] = useState("");
  const [skillQuery, setSkillQuery] = useState("");
  const [customSkill, setCustomSkill] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isRecruiter) {
      navigate("/admin", { replace: true });
      return;
    }
    if (user?.onboardingCompleted && !isEditMode) {
      navigate("/jobs", { replace: true });
    }
  }, [isRecruiter, user?.onboardingCompleted, isEditMode, navigate]);

  const hasPrefilledName = useRef(Boolean(existingPrefs?.fullName || user?.name));

  useEffect(() => {
    if (!hasPrefilledName.current && user?.name) {
      hasPrefilledName.current = true;
      setFullName(user.name);
    }
  }, [user?.name]);

  const t = ONBOARDING_COPY[language];

  const filteredTitles = useMemo(() => {
    const q = titleQuery.trim().toLowerCase();
    if (!q) return ALL_JOB_TITLES;
    return ALL_JOB_TITLES.filter((title) => title.toLowerCase().includes(q));
  }, [titleQuery]);

  const filteredSkills = useMemo(() => {
    const q = skillQuery.trim().toLowerCase();
    if (!q) return ALL_SKILLS;
    return ALL_SKILLS.filter((skill) => skill.toLowerCase().includes(q));
  }, [skillQuery]);

  const toggleItem = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
    setList((prev) => (prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]));
  };

  const addCustomTitle = () => {
    const clean = customTitle.trim();
    if (!clean) return;
    if (!jobTitles.some((j) => j.toLowerCase() === clean.toLowerCase())) {
      setJobTitles((prev) => [...prev, clean]);
    }
    setCustomTitle("");
  };

  const addCustomSkill = () => {
    const clean = customSkill.trim();
    if (!clean) return;
    if (!skills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setSkills((prev) => [...prev, clean]);
    }
    setCustomSkill("");
  };

  const handleNext = () => {
    setError("");
    if (step === 2 && (!city.trim() || !postcode.trim())) {
      setError(t.errLocation);
      return;
    }
    if (step === 3 && (!minSalary.trim() || Number(minSalary) <= 0)) {
      setError(t.errSalary);
      return;
    }
    if (step === 4 && jobTypes.length === 0) {
      setError(t.errJobType);
      return;
    }
    if (step === 5 && jobTitles.length === 0) {
      setError(t.errJobTitle);
      return;
    }
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  };

  const handleFinish = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError("");

    const cleanName = fullName.trim();
    const cleanPhone = phone.replace(/\D/g, "");
    const cleanHeadline = headline.trim() || jobTitles[0] || "Job Seeker";
    const finalSkills =
      customSkill.trim() && !skills.includes(customSkill.trim())
        ? [...skills, customSkill.trim()]
        : skills;

    if (!cleanName || !cleanPhone) {
      setError(t.errSkillsProfile);
      return;
    }
    if (cleanName.length < 2 || !/[A-Za-z\u0900-\u097F]/.test(cleanName)) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!/^\d{10}$/.test(cleanPhone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setSaving(true);
    try {
      const payload: SeekerPreferences = {
        language,
        state: stateName,
        city: city.trim(),
        postcode: postcode.trim(),
        minSalary: minSalary.trim(),
        payPeriod,
        jobTypes,
        jobTitles,
        skills: finalSkills,
        fullName: cleanName,
        phone: cleanPhone,
        headline: cleanHeadline,
        experienceYears: experienceYears.trim() || "0",
        qualification,
        education: education.trim(),
        bio: bio.trim(),
        portfolioUrl: normalizeExternalUrl(portfolioUrl) || portfolioUrl.trim(),
      };
      await saveSeekerPreferences(payload);
      navigate("/jobs", { replace: true });
    } finally {
      setSaving(false);
    }
  };

  const progressPct = Math.round((step / TOTAL_STEPS) * 100);

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 pt-6 pb-14">
      {/* Progress & Top Banner */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span className="font-semibold text-[#22D3EE]">
            {t.stepOf} {step} / {TOTAL_STEPS}
          </span>
          {step >= 2 && (
            <span className="hidden sm:inline text-slate-300">{t.prefBanner}</span>
          )}
          <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-0.5">
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                language === "en" ? "bg-[#8B5CF6] text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage("hi")}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                language === "hi" ? "bg-[#EC4899] text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              हिन्दी
            </button>
          </div>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="h-full rounded-full gradient-bg"
          />
        </div>
      </div>

      <div className="glass rounded-3xl p-6 sm:p-8">
        <AnimatePresence mode="wait">
          {/* STEP 1: Greetings & Language Selection (English / Hindi only) */}
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.25 }}
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/12 px-3.5 py-1 text-xs font-semibold text-cyan-200">
                <Sparkles className="h-3.5 w-3.5" /> {t.greetingBadge}
              </span>

              <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {t.greetingTitle}
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
                {t.greetingSub}
              </p>

              <div className="mt-7">
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                  <Globe className="h-4 w-4 text-[#8B5CF6]" /> {t.chooseLangLabel}
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <button
                    type="button"
                    onClick={() => setLanguage("en")}
                    className={`flex items-center justify-between rounded-2xl border p-5 text-left transition ${
                      language === "en"
                        ? "border-[#22D3EE]/70 bg-[#22D3EE]/15 neon-glow-cyan"
                        : "border-white/12 bg-white/5 hover:bg-white/8"
                    }`}
                  >
                    <div>
                      <div className="text-lg font-bold text-white">{t.langEnglish}</div>
                      <div className="text-xs text-slate-400 mt-0.5">English Interface</div>
                    </div>
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full border ${
                        language === "en"
                          ? "border-[#22D3EE] bg-[#22D3EE] text-[#080B16]"
                          : "border-white/25"
                      }`}
                    >
                      {language === "en" && <Check className="h-4 w-4 stroke-[3]" />}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLanguage("hi")}
                    className={`flex items-center justify-between rounded-2xl border p-5 text-left transition ${
                      language === "hi"
                        ? "border-[#EC4899]/70 bg-[#EC4899]/15 neon-glow-pink"
                        : "border-white/12 bg-white/5 hover:bg-white/8"
                    }`}
                  >
                    <div>
                      <div className="text-lg font-bold text-white">{t.langHindi}</div>
                      <div className="text-xs text-slate-400 mt-0.5">हिन्दी भाषा में देखें</div>
                    </div>
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full border ${
                        language === "hi"
                          ? "border-[#EC4899] bg-[#EC4899] text-white"
                          : "border-white/25"
                      }`}
                    >
                      {language === "hi" && <Check className="h-4 w-4 stroke-[3]" />}
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 2: Location (City & Postcode) */}
          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.25 }}
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8B5CF6]/35 bg-[#8B5CF6]/15 px-3 py-1 text-xs font-semibold text-purple-200">
                <MapPin className="h-3.5 w-3.5 text-[#22D3EE]" /> {t.prefBanner}
              </span>
              <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-tight">{t.locationTitle}</h1>
              <p className="mt-2 text-sm text-slate-300">{t.locationSub}</p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    {language === "hi" ? "राज्य / क्षेत्र (सरकारी और स्थानीय नौकरियों के लिए)" : "State / Region (for State Govt & Local Jobs)"}
                  </label>
                  <select
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full rounded-xl border border-white/12 bg-[#0F1426] px-4 py-3 text-sm text-white focus:border-[#22D3EE]/60 focus:outline-none"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.cityLabel}</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={t.cityPlaceholder}
                    className="w-full rounded-xl border border-white/12 bg-[#080B16]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#22D3EE]/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.postcodeLabel}</label>
                  <input
                    type="text"
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value)}
                    placeholder={t.postcodePlaceholder}
                    className="w-full rounded-xl border border-white/12 bg-[#080B16]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#22D3EE]/60 focus:outline-none"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 3: Minimum Base Salary & Pay Period */}
          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.25 }}
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/12 px-3 py-1 text-xs font-semibold text-cyan-200">
                <DollarSign className="h-3.5 w-3.5" /> {t.prefBanner}
              </span>
              <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-tight">{t.salaryTitle}</h1>
              <p className="mt-2 text-sm text-slate-300">{t.salarySub}</p>

              <div className="mt-6 space-y-5">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    {t.minSalaryLabel}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={minSalary}
                    onChange={(e) => setMinSalary(e.target.value)}
                    placeholder={t.minSalaryPlaceholder}
                    className="w-full rounded-xl border border-white/12 bg-[#080B16]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#22D3EE]/60 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2">
                    {t.payPeriodLabel}
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {PAY_PERIOD_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPayPeriod(opt.id)}
                        className={`rounded-xl border py-3 px-2 text-xs sm:text-sm font-semibold transition ${
                          payPeriod === opt.id
                            ? "border-[#22D3EE]/70 bg-[#22D3EE]/18 text-cyan-100"
                            : "border-white/12 bg-white/5 text-slate-300 hover:bg-white/8"
                        }`}
                      >
                        {opt[language]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 4: Job Type (All 8 options) */}
          {step === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.25 }}
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EC4899]/35 bg-[#EC4899]/12 px-3 py-1 text-xs font-semibold text-pink-200">
                <Briefcase className="h-3.5 w-3.5" /> {t.prefBanner}
              </span>
              <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-tight">{t.jobTypeTitle}</h1>
              <p className="mt-2 text-sm text-slate-300">{t.jobTypeSub}</p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {JOB_TYPE_OPTIONS.map((opt) => {
                  const selected = jobTypes.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleItem(jobTypes, setJobTypes, opt.id)}
                      className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left text-sm font-medium transition ${
                        selected
                          ? "border-[#8B5CF6]/70 bg-[#8B5CF6]/20 text-white shadow-[0_0_20px_rgba(139,92,246,0.22)]"
                          : "border-white/12 bg-white/5 text-slate-300 hover:bg-white/8"
                      }`}
                    >
                      <span>{opt[language]}</span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                          selected
                            ? "border-[#8B5CF6] bg-[#8B5CF6] text-white"
                            : "border-white/25"
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 5: Job Titles */}
          {step === 5 && (
            <motion.div
              key="step-5"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.25 }}
            >
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{t.jobTitleTitle}</h1>
              <p className="mt-2 text-sm text-slate-300">{t.jobTitleSub}</p>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={titleQuery}
                    onChange={(e) => setTitleQuery(e.target.value)}
                    placeholder={t.searchTitlePlaceholder}
                    className="w-full rounded-xl border border-white/12 bg-[#080B16]/80 pl-10 pr-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#22D3EE]/60 focus:outline-none"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustomTitle();
                      }
                    }}
                    placeholder={t.customTitlePlaceholder}
                    className="flex-1 rounded-xl border border-white/12 bg-[#080B16]/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#22D3EE]/60 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addCustomTitle}
                    className="rounded-xl border border-white/15 bg-white/8 px-3.5 text-xs font-semibold hover:bg-white/15"
                  >
                    <Plus className="inline h-3.5 w-3.5" /> {t.addBtn}
                  </button>
                </div>
              </div>

              {jobTitles.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {jobTitles.map((title) => (
                    <span
                      key={title}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/45 bg-[#22D3EE]/15 px-3 py-1 text-xs font-semibold text-cyan-100"
                    >
                      {title}
                      <button type="button" onClick={() => toggleItem(jobTitles, setJobTitles, title)}>
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-4 max-h-60 overflow-y-auto pr-1 flex flex-wrap gap-2">
                {filteredTitles.map((title) => {
                  const selected = jobTitles.includes(title);
                  return (
                    <button
                      key={title}
                      type="button"
                      onClick={() => toggleItem(jobTitles, setJobTitles, title)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                        selected
                          ? "border-[#8B5CF6]/70 bg-[#8B5CF6]/25 text-white"
                          : "border-white/12 bg-white/5 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      {selected ? "✓ " : "+ "}
                      {title}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 6: Skills & Profile Setup */}
          {step === 6 && (
            <motion.form
              id="onboarding-profile-form"
              noValidate
              onSubmit={handleFinish}
              key="step-6"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/12 px-3 py-1 text-xs font-semibold text-cyan-200">
                  <UserCheck className="h-3.5 w-3.5" /> {t.profileSectionLabel}
                </span>
                <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">{t.skillsProfileTitle}</h1>
                <p className="mt-1.5 text-sm text-slate-300">{t.skillsProfileSub}</p>
              </div>

              {/* Skills Section */}
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-2">{t.skillsLabel}</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                  <input
                    type="text"
                    value={skillQuery}
                    onChange={(e) => setSkillQuery(e.target.value)}
                    placeholder="Filter skills…"
                    className="rounded-xl border border-white/12 bg-[#080B16]/80 px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#22D3EE]/60 focus:outline-none"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customSkill}
                      onChange={(e) => setCustomSkill(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addCustomSkill();
                        }
                      }}
                      placeholder={t.customSkillPlaceholder}
                      className="flex-1 rounded-xl border border-white/12 bg-[#080B16]/80 px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#22D3EE]/60 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={addCustomSkill}
                      className="rounded-xl border border-white/15 bg-white/8 px-3 text-xs font-semibold hover:bg-white/15"
                    >
                      {t.addBtn}
                    </button>
                  </div>
                </div>

                {skills.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {skills.map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1 rounded-full border border-[#EC4899]/45 bg-[#EC4899]/18 px-2.5 py-1 text-xs font-semibold text-pink-100"
                      >
                        {s}
                        <button type="button" onClick={() => toggleItem(skills, setSkills, s)}>
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="max-h-36 overflow-y-auto flex flex-wrap gap-1.5 pr-1">
                  {filteredSkills.map((skill) => {
                    const selected = skills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleItem(skills, setSkills, skill)}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                          selected
                            ? "border-[#8B5CF6]/70 bg-[#8B5CF6]/25 text-white"
                            : "border-white/12 bg-white/5 text-slate-300 hover:bg-white/10"
                        }`}
                      >
                        {selected ? "✓ " : "+ "}
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Profile Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-white/10">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">{t.fullNameLabel}</label>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-white/12 bg-[#080B16]/80 px-3.5 py-2.5 text-sm text-white focus:border-[#22D3EE]/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">{t.phoneLabel}</label>
                  <input
                    required
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-white/12 bg-[#080B16]/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#22D3EE]/60 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300 mb-1">{t.headlineLabel}</label>
                  <input
                    required
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder={t.headlinePlaceholder}
                    className="w-full rounded-xl border border-white/12 bg-[#080B16]/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#22D3EE]/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">{t.qualificationLabel}</label>
                  <select
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    className="w-full rounded-xl border border-white/12 bg-[#0F1426] px-3.5 py-2.5 text-sm text-white focus:border-[#22D3EE]/60 focus:outline-none"
                  >
                    {QUALIFICATION_OPTIONS.map((q) => (
                      <option key={q.id} value={q.id}>
                        {q[language]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">{t.expLabel}</label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="w-full rounded-xl border border-white/12 bg-[#080B16]/80 px-3.5 py-2.5 text-sm text-white focus:border-[#22D3EE]/60 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300 mb-1">{t.educationLabel}</label>
                  <input
                    type="text"
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    placeholder={t.educationPlaceholder}
                    className="w-full rounded-xl border border-white/12 bg-[#080B16]/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#22D3EE]/60 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300 mb-1">{t.portfolioLabel}</label>
                  <input
                    type="text"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/..."
                    className="w-full rounded-xl border border-white/12 bg-[#080B16]/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#22D3EE]/60 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300 mb-1">{t.bioLabel}</label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder={t.bioPlaceholder}
                    className="w-full rounded-xl border border-white/12 bg-[#080B16]/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#22D3EE]/60 focus:outline-none"
                  />
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {error && (
          <div className="mt-5 rounded-xl border border-rose-400/35 bg-rose-500/12 px-4 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}

        {/* Navigation Footer */}
        <div className="mt-7 flex items-center justify-between gap-3 pt-5 border-t border-white/10">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setError("");
                setStep((s) => Math.max(1, s - 1));
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10 transition"
            >
              <ArrowLeft className="h-4 w-4" /> {t.backBtn}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/jobs")}
              className="text-xs text-slate-400 hover:text-white transition"
            >
              {t.skipBtn}
            </button>
          )}

          {step < TOTAL_STEPS ? (
            <button
              type="button"
              onClick={handleNext}
              className="gradient-bg neon-glow-purple inline-flex items-center gap-2 rounded-full px-7 py-2.5 text-sm font-semibold text-white hover:opacity-95 transition"
            >
              {t.nextBtn} <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleFinish()}
              disabled={saving}
              className="gradient-bg neon-glow-purple inline-flex items-center gap-2 rounded-full px-7 py-2.5 text-sm font-semibold text-white disabled:opacity-60 transition"
            >
              {saving ? t.savingBtn : t.finishBtn} <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
