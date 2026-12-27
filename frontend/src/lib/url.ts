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

export function daysFromNowIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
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
  const target = new Date(`${deadlineDate}T00:00:00`);
  if (Number.isNaN(target.getTime())) {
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
