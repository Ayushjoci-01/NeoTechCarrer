/**
 * Normalizes a recruiter-provided URL and allows only safe http/https links.
 */
export function normalizeExternalUrl(raw?: string | null): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    return parsed.toString();
  } catch {
    return "";
  }
}

export function getHostnameLabel(raw?: string | null): string {
  const safe = normalizeExternalUrl(raw);
  if (!safe) return "";
  try {
    return new URL(safe).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export async function shareJobLink(
  job: { id: string; title: string; company: string; salaryRange?: string },
  notify: (message: string, tone?: "info" | "success" | "error") => void
): Promise<void> {
  const url = `${window.location.origin}/jobs/${job.id}`;
  const text = `${job.title} at ${job.company}${job.salaryRange ? ` (${job.salaryRange})` : ""} — Apply on NeoTech Career Opportunities`;

  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({ title: `${job.title} · ${job.company}`, text, url });
      return;
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
    }
  }

  try {
    await navigator.clipboard.writeText(`${text}\n${url}`);
    notify("Job link copied to clipboard!", "success");
  } catch {
    notify(`Share link: ${url}`, "info");
  }
}

export function daysFromNowIso(days: number): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDeadlineDate(raw?: string | null): Date | null {
  const trimmed = (raw || "").trim();
  if (!trimmed) return null;

  // YYYY-MM-DD or YYYY/MM/DD
  const isoMatch = trimmed.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return new Date(Number(y), Number(m) - 1, Number(d));
  }

  // DD-MM-YYYY or DD/MM/YYYY
  const dmyMatch = trimmed.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (dmyMatch) {
    const [, d, m, y] = dmyMatch;
    return new Date(Number(y), Number(m) - 1, Number(d));
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  parsed.setHours(0, 0, 0, 0);
  return parsed;
}

export function isWithinLast24Hours(createdAt?: string | null): boolean {
  if (!createdAt) return false;
  const ts = new Date(createdAt).getTime();
  if (Number.isNaN(ts)) return false;
  return Date.now() - ts <= 24 * 60 * 60 * 1000;
}

export function formatDeadlineDate(deadlineDate?: string | null): string {
  const target = parseDeadlineDate(deadlineDate);
  if (!target || Number.isNaN(target.getTime())) return "";
  return target.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function getDaysLeftInfo(deadlineDate?: string | null): {
  label: string;
  daysLeft: number | null;
  urgent: boolean;
  expired: boolean;
} {
  if (!deadlineDate) {
    return { label: "Open", daysLeft: null, urgent: false, expired: false };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = parseDeadlineDate(deadlineDate);
  if (!target || Number.isNaN(target.getTime())) {
    return { label: "Open", daysLeft: null, urgent: false, expired: false };
  }
  const diffDays = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) {
    return { label: "Closed", daysLeft: diffDays, urgent: false, expired: true };
  }
  if (diffDays === 0) {
    return { label: "Last day today", daysLeft: 0, urgent: true, expired: false };
  }
  if (diffDays === 1) {
    return { label: "1 day left", daysLeft: 1, urgent: true, expired: false };
  }
  return {
    label: `${diffDays} days left`,
    daysLeft: diffDays,
    urgent: diffDays <= 5,
    expired: false,
  };
}
