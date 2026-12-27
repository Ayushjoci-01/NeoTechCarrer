import { Router } from "express";
import { supabaseAdmin } from "../config.js";
import { ensureSupabase, requireAuth } from "../middleware/auth.js";
import { cleanString, computeMatchScore, isUuid } from "../lib/validate.js";

const router = Router();
router.use(ensureSupabase, requireAuth);

// POST /api/swipes — record left (skip) or right (like & auto-apply)
router.post("/swipes", async (req, res) => {
  const jobId = req.body?.job_id;
  const direction = req.body?.direction;
  const note = cleanString(req.body?.note || "", 600);

  if (!isUuid(jobId)) {
    return res.status(400).json({ error: "Valid job_id is required." });
  }
  if (direction !== "left" && direction !== "right") {
    return res.status(400).json({ error: "direction must be 'left' or 'right'." });
  }

  try {
    const [jobRes, profileRes] = await Promise.all([
      supabaseAdmin
        .from("jobs")
        .select("*")
        .eq("id", jobId)
        .eq("status", "active")
        .maybeSingle(),
      supabaseAdmin
        .from("profiles")
        .select("*")
        .eq("id", req.user.id)
        .maybeSingle(),
    ]);

    if (jobRes.error) throw jobRes.error;
    if (!jobRes.data) {
      return res.status(404).json({ error: "Job is no longer active or not found." });
    }

    const { data: swipe, error: swipeErr } = await supabaseAdmin
      .from("swipes")
      .upsert(
        {
          user_id: req.user.id,
          job_id: jobId,
          direction,
        },
        { onConflict: "user_id,job_id" }
      )
      .select("*")
      .single();

    if (swipeErr) throw swipeErr;

    let application = null;
    if (direction === "right") {
      const matchScore = computeMatchScore(profileRes.data || {}, jobRes.data);
      const { data: app, error: appErr } = await supabaseAdmin
        .from("applications")
        .upsert(
          {
            user_id: req.user.id,
            job_id: jobId,
            status: "applied",
            match_score: matchScore,
            note,
          },
          { onConflict: "user_id,job_id" }
        )
        .select("*")
        .single();

      if (appErr) throw appErr;
      application = app;
    }

    return res.status(201).json({
      swipe,
      application,
      applied: direction === "right",
    });
  } catch (err) {
    console.error("[POST /api/swipes]", err);
    return res.status(500).json({ error: "Failed to record swipe." });
  }
});

// POST /api/swipes/undo — undo the user's most recent swipe (removes application if it was a right swipe)
router.post("/swipes/undo", async (req, res) => {
  try {
    const { data: lastSwipe, error: fetchErr } = await supabaseAdmin
      .from("swipes")
      .select("*")
      .eq("user_id", req.user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (fetchErr) throw fetchErr;
    if (!lastSwipe) {
      return res.status(404).json({ error: "Nothing to undo." });
    }

    await supabaseAdmin.from("swipes").delete().eq("id", lastSwipe.id).eq("user_id", req.user.id);

    if (lastSwipe.direction === "right") {
      await supabaseAdmin
        .from("applications")
        .delete()
        .eq("user_id", req.user.id)
        .eq("job_id", lastSwipe.job_id);
    }

    const { data: job } = await supabaseAdmin
      .from("jobs")
      .select("*")
      .eq("id", lastSwipe.job_id)
      .maybeSingle();

    return res.json({ undone: lastSwipe, job });
  } catch (err) {
    console.error("[POST /api/swipes/undo]", err);
    return res.status(500).json({ error: "Failed to undo swipe." });
  }
});

// GET /api/applications/me — list all jobs the user liked/applied to
router.get("/applications/me", async (req, res) => {
  try {
    const { data: applications, error } = await supabaseAdmin
      .from("applications")
      .select(
        `
        id,
        status,
        match_score,
        note,
        applied_at,
        updated_at,
        job:jobs (
          id,
          title,
          company,
          location,
          work_mode,
          job_type,
          experience_level,
          salary_min,
          salary_max,
          currency,
          summary,
          description,
          requirements,
          skills,
          accent_color,
          status
        )
      `
      )
      .eq("user_id", req.user.id)
      .order("applied_at", { ascending: false });

    if (error) throw error;

    return res.json({ applications: applications || [] });
  } catch (err) {
    console.error("[GET /api/applications/me]", err);
    return res.status(500).json({ error: "Failed to load applications." });
  }
});

// DELETE /api/applications/:id — withdraw an application
router.delete("/applications/:id", async (req, res) => {
  if (!isUuid(req.params.id)) {
    return res.status(400).json({ error: "Invalid application ID." });
  }
  try {
    const { data: existing, error: fetchErr } = await supabaseAdmin
      .from("applications")
      .select("id, user_id, job_id")
      .eq("id", req.params.id)
      .maybeSingle();

    if (fetchErr) throw fetchErr;
    if (!existing || existing.user_id !== req.user.id) {
      return res.status(404).json({ error: "Application not found." });
    }

    await supabaseAdmin.from("applications").delete().eq("id", existing.id);
    await supabaseAdmin
      .from("swipes")
      .delete()
      .eq("user_id", req.user.id)
      .eq("job_id", existing.job_id);

    return res.json({ withdrawn: true, id: existing.id });
  } catch (err) {
    console.error("[DELETE /api/applications/:id]", err);
    return res.status(500).json({ error: "Failed to withdraw application." });
  }
});

export default router;
