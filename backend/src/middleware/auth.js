import { ADMIN_EMAILS, isSupabaseConfigured, supabaseAdmin } from "../config.js";

export function ensureSupabase(req, res, next) {
  if (!isSupabaseConfigured || !supabaseAdmin) {
    return res.status(503).json({
      error: "Supabase is not configured yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to backend/.env.",
      code: "SUPABASE_NOT_CONFIGURED",
    });
  }
  return next();
}

/**
 * Verifies Supabase Auth Bearer JWT on the server via `auth.getUser(token)`.
 * Authorization uses server-verified `app_metadata.role` (never `user_metadata`),
 * plus optional `ADMIN_EMAILS` env allowlist and DB `profiles.role`.
 */
export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";

  if (!token) {
    return res.status(401).json({ error: "Missing Bearer access token." });
  }

  try {
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data?.user) {
      return res.status(401).json({ error: "Invalid or expired session token." });
    }

    const user = data.user;
    const email = (user.email || "").toLowerCase();
    const appRole = user.app_metadata?.role === "admin" ? "admin" : null;

    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("role, profile_completed, full_name, avatar_url")
      .eq("id", user.id)
      .maybeSingle();

    const isAdmin =
      appRole === "admin" ||
      profile?.role === "admin" ||
      (email && ADMIN_EMAILS.has(email));

    req.user = {
      id: user.id,
      email: user.email || "",
      role: isAdmin ? "admin" : "candidate",
      user_metadata: user.user_metadata || {},
      profile_completed: Boolean(profile?.profile_completed),
    };

    return next();
  } catch (err) {
    console.error("[auth] token verification failed:", err);
    return res.status(500).json({ error: "Authentication check failed." });
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required." });
  }
  return next();
}
