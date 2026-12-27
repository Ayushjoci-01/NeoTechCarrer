import { Router } from "express";
import { supabaseAdmin } from "../config.js";
import { ensureSupabase, requireAdmin, requireAuth } from "../middleware/auth.js";
import { isUuid, isValidApplicationStatus, validateJobPayload } from "../lib/validate.js";

const router = Router();
router.use(ensureSupabase, requireAuth, requireAdmin);

// GET /api/admin/overview — dashboard KPIs
router.get("/overview", async (_req, res) => {
  try {
    const [jobsRes, appsRes, profilesRes] = await Promise.all([
      supabaseAdmin.from("jobs").select("id, status"),
      supabaseAdmin.from("applications").select("id, status"),
      supabaseAdmin.from("profiles").select("id", { count: "exact", head: true }),
    ]);

    if (jobsRes.error) throw jobsRes.error;
    if (appsRes.error) throw appsRes.error;

    const jobs = jobsRes.data || [];
    const apps = appsRes.data || [];

    return res.json({
      stats: {
        total_jobs: jobs.length,
        active_jobs: jobs.filter((j) => j.status === "active").length,
        total_applications: apps.length,
        shortlisted: apps.filter((a) => a.status === "shortlisted" || a.status === "interview").length,
        hired: apps.filter((a) => a.status === "hired").length,
        candidates: profilesRes.count || 0,
      },
    });
  } catch (err) {
    console.error("[GET /api/admin/overview]", err);
    return res.status(500).json({ error: "Failed to load admin overview." });
  }
});

// GET /api/admin/jobs — list all jobs with applicant counts
router.get("/jobs", async (_req, res) => {
  try {
    const [jobsRes, appsRes] = await Promise.all([
      supabaseAdmin.from("jobs").select("*").order("created_at", { ascending: false }),
      supabaseAdmin.from("applications").select("job_id, status"),
    ]);

    if (jobsRes.error) throw jobsRes.error;
    if (appsRes.error) throw appsRes.error;

    const countMap = new Map();
    for (const app of appsRes.data || []) {
      countMap.set(app.job_id, (countMap.get(app.job_id) || 0) + 1);
    }

    const jobs = (jobsRes.data || []).map((job) => ({
      ...job,
      applicant_count: countMap.get(job.id) || 0,
    }));

    return res.json({ jobs });
  } catch (err) {
    console.error("[GET /api/admin/jobs]", err);
    return res.status(500).json({ error: "Failed to load jobs." });
  }
});

// POST /api/admin/jobs — create a new job posting with full job description
router.post("/jobs", async (req, res) => {
  const { errors, data } = validateJobPayload(req.body, { partial: false });
  if (errors.length > 0) {
    return res.status(400).json({ error: errors[0], errors });
  }

  try {
    const { data: job, error } = await supabaseAdmin
      .from("jobs")
      .insert({
        ...data,
        created_by: req.user.id,
      })
      .select("*")
      .single();

    if (error) throw error;
    return res.status(201).json({ job: { ...job, applicant_count: 0 } });
  } catch (err) {
    console.error("[POST /api/admin/jobs]", err);
    return res.status(500).json({ error: "Failed to create job." });
  }
});

// PUT /api/admin/jobs/:id — edit job posting
router.put("/jobs/:id", async (req, res) => {
  if (!isUuid(req.params.id)) {
    return res.status(400).json({ error: "Invalid job ID." });
  }

  const { errors, data } = validateJobPayload(req.body, { partial: true });
  if (errors.length > 0) {
    return res.status(400).json({ error: errors[0], errors });
  }

  try {
    const { data: job, error } = await supabaseAdmin
      .from("jobs")
      .update(data)
      .eq("id", req.params.id)
      .select("*")
      .maybeSingle();

    if (error) throw error;
    if (!job) return res.status(404).json({ error: "Job not found." });

    return res.json({ job });
  } catch (err) {
    console.error("[PUT /api/admin/jobs/:id]", err);
    return res.status(500).json({ error: "Failed to update job." });
  }
});

// DELETE /api/admin/jobs/:id — delete job posting
router.delete("/jobs/:id", async (req, res) => {
  if (!isUuid(req.params.id)) {
    return res.status(400).json({ error: "Invalid job ID." });
  }

  try {
    const { error } = await supabaseAdmin.from("jobs").delete().eq("id", req.params.id);
    if (error) throw error;
    return res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    console.error("[DELETE /api/admin/jobs/:id]", err);
    return res.status(500).json({ error: "Failed to delete job." });
  }
});

// GET /api/admin/applications — list all applications (optional ?job_id= filter)
router.get("/applications", async (req, res) => {
  try {
    let query = supabaseAdmin
      .from("applications")
      .select(
        `
        id,
        status,
        match_score,
        note,
        applied_at,
        updated_at,
        job:jobs (id, title, company, location, work_mode),
        candidate:profiles (
          id, full_name, email, avatar_url, headline, phone, location,
          experience_years, experience_level, skills, bio, resume_url,
          portfolio_url, linkedin_url, github_url
        )
      `
      )
      .order("applied_at", { ascending: false });

    if (req.query.job_id && isUuid(req.query.job_id)) {
      query = query.eq("job_id", req.query.job_id);
    }

    const { data: applications, error } = await query;
    if (error) throw error;

    return res.json({ applications: applications || [] });
  } catch (err) {
    console.error("[GET /api/admin/applications]", err);
    return res.status(500).json({ error: "Failed to load applications." });
  }
});

// PATCH /api/admin/applications/:id — update applicant status
router.patch("/applications/:id", async (req, res) => {
  if (!isUuid(req.params.id)) {
    return res.status(400).json({ error: "Invalid application ID." });
  }
  const status = req.body?.status;
  if (!isValidApplicationStatus(status)) {
    return res.status(400).json({ error: "Invalid application status." });
  }

  try {
    const { data: application, error } = await supabaseAdmin
      .from("applications")
      .update({ status })
      .eq("id", req.params.id)
      .select("*")
      .maybeSingle();

    if (error) throw error;
    if (!application) return res.status(404).json({ error: "Application not found." });

    return res.json({ application });
  } catch (err) {
    console.error("[PATCH /api/admin/applications/:id]", err);
    return res.status(500).json({ error: "Failed to update application status." });
  }
});

export default router;
