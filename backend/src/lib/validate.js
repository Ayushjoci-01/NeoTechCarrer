const VALID_WORK_MODES = new Set(["Remote", "Hybrid", "On-site"]);
const VALID_JOB_TYPES = new Set(["Full-time", "Part-time", "Contract", "Internship"]);
const VALID_EXP_LEVELS = new Set(["intern", "entry", "mid", "senior", "lead"]);
const VALID_JOB_STATUSES = new Set(["active", "paused", "closed"]);
const VALID_APP_STATUSES = new Set(["applied", "shortlisted", "interview", "hired", "rejected"]);
const VALID_ACCENTS = new Set(["violet", "cyan", "magenta", "blue"]);

export function cleanString(value, maxLen = 200) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

export function cleanUrl(value) {
  const s = cleanString(value, 500);
  if (!s) return "";
  try {
    const u = new URL(s.startsWith("http") ? s : `https://${s}`);
    if (u.protocol !== "http:" && u.protocol !== "https:") return "";
    return u.toString();
  } catch {
    return "";
  }
}

export function cleanStringArray(value, maxItems = 25, maxLen = 80) {
  const arr = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [];
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    const cleaned = cleanString(String(item), maxLen);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
    if (out.length >= maxItems) break;
  }
  return out;
}

export function cleanNonNegativeInt(value, fallback = null, max = 999999999) {
  if (value === "" || value === null || value === undefined) return fallback;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.min(Math.round(n), max);
}

export function isUuid(value) {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function validateProfilePayload(body = {}) {
  const full_name = cleanString(body.full_name, 120);
  const headline = cleanString(body.headline, 160);
  const phone = cleanString(body.phone, 40);
  const location = cleanString(body.location, 120);
  const experience_years = cleanNonNegativeInt(body.experience_years, 0, 60);
  const experience_level = VALID_EXP_LEVELS.has(body.experience_level) ? body.experience_level : "mid";
  const skills = cleanStringArray(body.skills, 30, 50);
  const bio = cleanString(body.bio, 1500);
  const resume_url = body.resume_url ? cleanString(body.resume_url, 500) : "";
  const portfolio_url = cleanUrl(body.portfolio_url);
  const linkedin_url = cleanUrl(body.linkedin_url);
  const github_url = cleanUrl(body.github_url);

  const errors = [];
  if (full_name.length < 2) errors.push("Full name is required.");
  if (headline.length < 2) errors.push("Professional headline / target role is required.");
  if (location.length < 2) errors.push("Location is required.");
  if (skills.length === 0) errors.push("Add at least one skill.");

  return {
    errors,
    data: {
      full_name,
      headline,
      phone,
      location,
      experience_years,
      experience_level,
      skills,
      bio,
      resume_url,
      portfolio_url,
      linkedin_url,
      github_url,
      profile_completed: errors.length === 0,
    },
  };
}

export function validateJobPayload(body = {}, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (!partial || "title" in body) {
    data.title = cleanString(body.title, 140);
    if (data.title.length < 2) errors.push("Job title is required.");
  }
  if (!partial || "company" in body) {
    data.company = cleanString(body.company, 120);
    if (data.company.length < 2) errors.push("Company name is required.");
  }
  if (!partial || "location" in body) {
    data.location = cleanString(body.location, 120) || "Remote";
  }
  if (!partial || "work_mode" in body) {
    data.work_mode = VALID_WORK_MODES.has(body.work_mode) ? body.work_mode : "Remote";
  }
  if (!partial || "job_type" in body) {
    data.job_type = VALID_JOB_TYPES.has(body.job_type) ? body.job_type : "Full-time";
  }
  if (!partial || "experience_level" in body) {
    data.experience_level = VALID_EXP_LEVELS.has(body.experience_level) ? body.experience_level : "mid";
  }
  if (!partial || "salary_min" in body) {
    data.salary_min = cleanNonNegativeInt(body.salary_min, null);
  }
  if (!partial || "salary_max" in body) {
    data.salary_max = cleanNonNegativeInt(body.salary_max, null);
  }
  if (!partial || "currency" in body) {
    const c = cleanString(body.currency, 8).toUpperCase();
    data.currency = c || "INR";
  }
  if (!partial || "summary" in body) {
    data.summary = cleanString(body.summary, 320);
  }
  if (!partial || "description" in body) {
    data.description = cleanString(body.description, 8000);
    if (data.description.length < 20) {
      errors.push("Job description must be at least 20 characters.");
    }
  }
  if (!partial || "requirements" in body) {
    data.requirements = cleanStringArray(
      Array.isArray(body.requirements)
        ? body.requirements
        : typeof body.requirements === "string"
          ? body.requirements.split("\n")
          : [],
      20,
      240
    );
  }
  if (!partial || "skills" in body) {
    data.skills = cleanStringArray(body.skills, 20, 40);
  }
  if (!partial || "accent_color" in body) {
    data.accent_color = VALID_ACCENTS.has(body.accent_color) ? body.accent_color : "violet";
  }
  if (!partial || "status" in body) {
    data.status = VALID_JOB_STATUSES.has(body.status) ? body.status : "active";
  }

  if (
    data.salary_min !== undefined &&
    data.salary_max !== undefined &&
    data.salary_min !== null &&
    data.salary_max !== null &&
    data.salary_max < data.salary_min
  ) {
    errors.push("Maximum salary must be greater than or equal to minimum salary.");
  }

  return { errors, data };
}

export function isValidApplicationStatus(status) {
  return VALID_APP_STATUSES.has(status);
}

/**
 * Computes a clean, transparent skill + level match score (0–100)
 * between a candidate profile and a job posting.
 */
export function computeMatchScore(profile, job) {
  const userSkills = new Set((profile?.skills || []).map((s) => s.toLowerCase()));
  const jobSkills = (job?.skills || []).map((s) => s.toLowerCase());

  let skillScore = 62;
  if (jobSkills.length > 0 && userSkills.size > 0) {
    const matched = jobSkills.filter((s) => userSkills.has(s)).length;
    skillScore = Math.round((matched / jobSkills.length) * 100);
  }

  const order = ["intern", "entry", "mid", "senior", "lead"];
  const uIdx = order.indexOf(profile?.experience_level || "mid");
  const jIdx = order.indexOf(job?.experience_level || "mid");
  const diff = Math.abs(uIdx - jIdx);
  const levelBonus = diff === 0 ? 18 : diff === 1 ? 10 : 2;

  const base = Math.round(skillScore * 0.78 + levelBonus + 4);
  return Math.max(35, Math.min(99, base));
}
