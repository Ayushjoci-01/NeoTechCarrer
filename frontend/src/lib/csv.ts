import * as XLSX from "xlsx";
import { daysFromNowIso, normalizeExternalUrl } from "./url";
import type { AccentTone, EmploymentType, Job, JobCategory, WorkMode } from "../types";

export type ParsedCsvJob = Omit<Job, "id" | "postedAt" | "applicants" | "matchPercentage">;

function splitCsvRow(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseJobsRows(rows: string[][]): ParsedCsvJob[] {
  const nonEmptyRows = rows
    .map((row) => row.map((cell) => String(cell ?? "").trim()))
    .filter((row) => row.some((cell) => cell.length > 0));

  if (nonEmptyRows.length < 2) return [];

  const headers = nonEmptyRows[0].map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ""));
  const out: ParsedCsvJob[] = [];
  const seenKeys = new Set<string>();

  for (let i = 1; i < nonEmptyRows.length; i++) {
    const cols = nonEmptyRows[i];
    const get = (keys: string[]) => {
      for (const k of keys) {
        const idx = headers.indexOf(k.toLowerCase());
        if (idx !== -1 && cols[idx] !== undefined) return cols[idx].trim();
      }
      return "";
    };

    const title = get(["jobrole", "title", "role"]);
    const company = get(["companyname", "company", "organization"]);
    if (!title || !company) continue;

    const rawCat = get(["jobcategory", "category", "section"]).toLowerCase();
    const jobCategory: JobCategory = rawCat.includes("gov") ? "Government Job" : "Job Portal";
    const governmentState =
      get(["governmentstate", "govtstate", "state"]) ||
      (jobCategory === "Government Job" ? "All India" : "");
    const rawTrending = get(["istrending", "trending"]).toLowerCase();
    const isTrending = rawTrending === "true" || rawTrending === "yes" || rawTrending === "1";

    const rawType = get(["employmenttype", "type"]).toLowerCase();
    let employmentType: EmploymentType = "Full-time";
    if (rawType.includes("part")) employmentType = "Part-time";
    else if (rawType.includes("intern")) employmentType = "Internship";
    else if (rawType.includes("contract")) employmentType = "Contract";

    const rawMode = get(["workmodel", "workmode", "mode"]).toLowerCase();
    let workMode: WorkMode = "Remote";
    if (rawMode.includes("hybrid")) workMode = "Hybrid";
    else if (rawMode.includes("site")) workMode = "On-site";

    const rawDaysStr = get(["deadlinedays", "daysleft"]);
    const daysVal = rawDaysStr === "" ? NaN : Number(rawDaysStr);
    const rawDeadline = get(["deadlinedate", "deadline"]);
    const deadlineDate = rawDeadline
      ? rawDeadline
      : daysFromNowIso(Number.isFinite(daysVal) ? daysVal : 15);

    const requiredSkill = get(["requiredskill", "primaryskill"]);
    const masterSkill = get(["masterskill", "coreskill"]);
    const skillsRaw = get(["otherrequiredskills", "skills", "skill"]);
    const skills = Array.from(
      new Set(
        [requiredSkill, masterSkill, ...skillsRaw.split(/[;|]/).flatMap((s) => s.split(","))]
          .map((s) => s.trim())
          .filter(Boolean)
      )
    );

    const parts = company.split(/\s+/);
    const logoInitials =
      parts.length > 1
        ? (parts[0][0] + parts[1][0]).toUpperCase()
        : company.slice(0, 2).toUpperCase();

    const description =
      get(["description", "jobdescription", "desc"]) ||
      `${title} opportunity at ${company}. Apply directly using the official recruitment link.`;

    const accents: AccentTone[] = ["purple", "cyan", "pink", "blue"];

    const rawQual = get(["qualifications", "qualification", "degree", "eligibility"]) || "Any Graduate";
    const qualifications = Array.from(
      new Set(
        rawQual
          .split(/[;|,]/)
          .map((q) => q.trim())
          .filter(Boolean)
      )
    );
    const qualification = qualifications[0] || "Any Graduate";

    const rawLoc = get(["joblocations", "locations", "joblocation", "location", "city"]) || "Remote";
    const locations = Array.from(
      new Set(
        rawLoc
          .split(/[;|,]/)
          .map((l) => l.trim())
          .filter(Boolean)
      )
    );
    const locationStr = locations.length > 0 ? locations.join(", ") : "Remote";
    const dedupeKey = `${company.toLowerCase().replace(/\s+/g, " ")}::${title.toLowerCase().replace(/\s+/g, " ")}::${locationStr.toLowerCase().replace(/\s+/g, " ")}`;
    if (seenKeys.has(dedupeKey)) continue;
    seenKeys.add(dedupeKey);

    out.push({
      title,
      company,
      logoInitials,
      companyImageUrl: normalizeExternalUrl(get(["companyimageurl", "imageurl", "logo"])) || undefined,
      location: locationStr,
      locations: locations.length > 0 ? locations : ["Remote"],
      officeLocation: get(["officelocation", "office"]) || undefined,
      workMode,
      jobCategory,
      governmentState: governmentState || undefined,
      isTrending,
      employmentType,
      jobType: get(["jobtype"]) || employmentType,
      qualification,
      qualifications: qualifications.length > 0 ? qualifications : [qualification],
      requisitionId: get(["jobrequisitionid", "requisitionid", "reqid"]) || undefined,
      requiredSkill: requiredSkill || undefined,
      masterSkill: masterSkill || undefined,
      language: get(["language", "languages"]) || "English",
      workShift: get(["workshift", "shift"]) || "Day Shift",
      salaryRange: get(["salaryrange", "salary", "stipend"]) || "Competitive",
      experience: get(["experience", "exp"]) || "0–3 yrs",
      deadlineDate,
      skills: skills.length > 0 ? skills : ["Communication"],
      shortDescription: get(["shortdescription", "summary"]) || description.slice(0, 140),
      description,
      responsibilities: ["Collaborate with team members", "Deliver on role goals"],
      requirements: ["Matches qualification and listed skills"],
      benefits: ["Growth & Learning"],
      accent: accents[i % accents.length],
      applyUrl: normalizeExternalUrl(get(["applyurl", "link", "recruitmentlink"])) || undefined,
      status: "active",
    });
  }

  return out;
}

export function parseJobsCsv(csvText: string): ParsedCsvJob[] {
  const lines = csvText
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];
  return parseJobsRows(lines.map(splitCsvRow));
}

export async function parseJobsFile(file: File): Promise<ParsedCsvJob[]> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "array" });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) return [];
    const sheet = workbook.Sheets[firstSheetName];
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      raw: false,
      defval: "",
    });
    return parseJobsRows(rows.map((r) => (Array.isArray(r) ? r.map((c) => String(c ?? "")) : [])));
  }

  const text = await file.text();
  return parseJobsCsv(text);
}

export function downloadSampleExcel(): void {
  const rows = SAMPLE_JOBS_CSV.split("\n").map(splitCsvRow);
  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Jobs");
  XLSX.writeFile(workbook, "neotech-jobs-template.xlsx");
}

export const SAMPLE_JOBS_CSV = `companyName,jobRole,companyImageUrl,jobCategory,jobLocation,officeLocation,workModel,employmentType,jobType,experience,qualification,jobRequisitionId,requiredSkill,masterSkill,otherRequiredSkills,language,workShift,salary,deadlineDays,applyUrl,shortDescription,description
"Nebula Labs","Software Engineer (React & Node)","","Job Portal","Bengaluru","Indiranagar, Bengaluru","Hybrid","Full-time","Permanent","1–3 yrs","B.Tech / B.E.","REQ-NT-101","React","TypeScript","Node.js;SQL;Tailwind CSS","English","Day Shift","₹18L – ₹28L / yr",15,"https://www.linkedin.com/jobs/","Build scalable React and Node.js products.","Full-stack engineering role for B.Tech / B.E. graduates."
"Apex Growth","Business Development Associate","","Job Portal","Mumbai","BKC, Mumbai","Hybrid","Full-time","Permanent","0–2 yrs","BBA","REQ-NT-102","Sales","Communication","CRM;Excel;Negotiation","English / Hindi","Day Shift","₹6L – ₹9L / yr",20,"https://www.linkedin.com/jobs/","Lead B2B client acquisition and partnerships.","Business role tailored for BBA graduates."
"Vanguard Tech","Operations & Product Manager","","Job Portal","Delhi NCR","CyberHub, Gurugram","Hybrid","Full-time","Permanent","2–4 yrs","MBA","REQ-NT-103","Product Management","Operations","Strategy;Excel;Analytics","English","Day Shift","₹16L – ₹24L / yr",12,"https://www.linkedin.com/jobs/","Own business operations and product launches.","Management opportunity for MBA graduates."
"NIC Digital India","Junior Software Intern","","Government Job","New Delhi","CGO Complex, New Delhi","On-site","Internship","Internship","Fresher","B.Tech / B.E.","GOV-NIC-04","Java","SQL","Linux;Networking","English / Hindi","Day Shift","₹25K / mo",10,"https://www.ncs.gov.in/","Government e-governance technology internship.","Official internship opportunity under Digital India."`;
