import { Router } from "express";
import { supabaseAdmin } from "../config.js";
import { ensureSupabase, requireAuth } from "../middleware/auth.js";
import { validateProfilePayload } from "../lib/validate.js";

const router = Router();
router.use(ensureSupabase, requireAuth);

// GET /api/profile — fetch current user's profile
router.get("/", async (req, res) => {
  try {
    let { data: profile, error } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .eq("id", req.user.id)
      .maybeSingle();

    if (error) throw error;

    if (!profile) {
      const insertRow = {
        id: req.user.id,
        email: req.user.email,
        full_name:
          req.user.user_metadata?.full_name ||
          req.user.user_metadata?.name ||
          "",
        avatar_url:
          req.user.user_metadata?.avatar_url ||
          req.user.user_metadata?.picture ||
          "",
        role: req.user.role,
      };
      const created = await supabaseAdmin
        .from("profiles")
        .upsert(insertRow, { onConflict: "id" })
        .select("*")
        .single();
      if (created.error) throw created.error;
      profile = created.data;
    }

    return res.json({
      profile: {
        ...profile,
        // Effective role reflects app_metadata / ADMIN_EMAILS allowlist too
        role: req.user.role,
      },
    });
  } catch (err) {
    console.error("[GET /api/profile]", err);
    return res.status(500).json({ error: "Failed to load profile." });
  }
});

// PUT /api/profile — create or update essential candidate profile info
router.put("/", async (req, res) => {
  const { errors, data } = validateProfilePayload(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ error: errors[0], errors });
  }

  try {
    // Only allow safe fields — never let client overwrite `role`
    const payload = {
      id: req.user.id,
      email: req.user.email,
      avatar_url:
        req.user.user_metadata?.avatar_url ||
        req.user.user_metadata?.picture ||
        "",
      ...data,
    };

    // Preserve existing avatar_url if already set
    const existing = await supabaseAdmin
      .from("profiles")
      .select("avatar_url")
      .eq("id", req.user.id)
      .maybeSingle();

    if (existing.data?.avatar_url) {
      payload.avatar_url = existing.data.avatar_url;
    }

    const { data: profile, error } = await supabaseAdmin
      .from("profiles")
      .upsert(payload, { onConflict: "id" })
      .select("*")
      .single();

    if (error) throw error;

    return res.json({
      profile: {
        ...profile,
        role: req.user.role,
      },
    });
  } catch (err) {
    console.error("[PUT /api/profile]", err);
    return res.status(500).json({ error: "Failed to save profile." });
  }
});

export default router;
