import { Router } from "express";
import { supabaseAdmin } from "../config.js";
import { ensureSupabase, requireAuth } from "../middleware/auth.js";
import { computeMatchScore, isUuid } from "../lib/validate.js";

const router = Router();
router.use(ensureSupabase);

// GET /api/jobs — swipe feed of active jobs (excludes already-swiped when authenticated)
router.get("/", requireAuth, async (req, res) => {
  try {
    const workMode = typeof req.query.work_mode === "string" ? req.query.work_mode : "";
    const jobType = typeof req.query.job_type === "string" ? req.query.job_type : "";
    const search = typeof req.query.q === "string" ? req.query.q.trim().toLowerCase() : "";
    const includeSwiped = req.query.include_swiped === "true";

    const [profileRes, swipesRes] = await Promise.all([
      supabaseAdmin
        .from("profiles")
        .select("skills, experience_level")
        .eq("id", req.user.id)
        .maybeSingle(),
      supabaseAdmin
        .from("swipes")
        .select("job_id, direction")
        .eq("user_id", req.user.id),
    ]);

    if (swipesRes.error) throw swipesRes.error;

    const swipedIds = new Set((swipesRes.data || []).map((s) => s.job_id));
    const swipeDirMap = new Map((swipesRes.data || []).map((s) => [s.job_id, s.direction]));

    let query = supabaseAdmin
      .from("jobs")
      .select("*")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(100);

    if (workMode && ["Remote", "Hybrid", "On-site"].includes(workMode)) {
      query = query.eq("work_mode", workMode);
    }
    if (jobType && ["Full-time", "Part-time", "Contract", "Internship"].includes(jobType)) {
      query = query.eq("job_type", jobType);
    }

    const { data: jobs, error } = await query;
    if (error) throw error;

    const profile = profileRes.data || {};
    const enriched = (jobs || [])
      .filter((job) => (includeSwiped ? true : !swipedIds.has(job.id)))
      .filter((job) => {
        if (!search) return true;
        const hay = `${job.title} ${job.company} ${job.location} ${(job.skills || []).join(" ")}`.toLowerCase();
        return hay.includes(search);
      })
      .map((job) => ({
        ...job,
        match_score: computeMatchScore(profile, job),
        swiped_direction: swipeDirMap.get(job.id) || null,
      }))
      .sort((a, b) => b.match_score - a.match_score);

    return res.json({
      jobs: enriched,
      stats: {
        total_swiped: swipedIds.size,
        total_liked: (swipesRes.data || []).filter((s) => s.direction === "right").length,
      },
    });
  } catch (err) {
    console.error("[GET /api/jobs]", err);
    return res.status(500).json({ error: "Failed to load job feed." });
  }
});

// GET /api/jobs/:id — single active job details
router.get("/:id", requireAuth, async (req, res) => {
  if (!isUuid(req.params.id)) {
    return res.status(400).json({ error: "Invalid job ID." });
  }
  try {
    const { data: job, error } = await supabaseAdmin
      .from("jobs")
      .select("*")
      .eq("id", req.params.id)
      .maybeSingle();

    if (error) throw error;
    if (!job || (job.status !== "active" && req.user.role !== "admin")) {
      return res.status(404).json({ error: "Job not found." });
    }

    return res.json({ job });
  } catch (err) {
    console.error("[GET /api/jobs/:id]", err);
    return res.status(500).json({ error: "Failed to load job." });
  }
});

export default router;
