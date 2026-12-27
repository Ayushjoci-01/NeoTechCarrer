import express from "express";
import cors from "cors";
import helmet from "helmet";
import { FRONTEND_ORIGIN, isSupabaseConfigured, PORT } from "./config.js";
import profileRoutes from "./routes/profile.js";
import jobsRoutes from "./routes/jobs.js";
import swipesRoutes from "./routes/swipes.js";
import adminRoutes from "./routes/admin.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || FRONTEND_ORIGIN.includes(origin) || FRONTEND_ORIGIN.includes("*")) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "neotech-careers-backend",
    supabaseConfigured: isSupabaseConfigured,
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use("/api/profile", profileRoutes);
app.use("/api/jobs", jobsRoutes);
app.use("/api", swipesRoutes);
app.use("/api/admin", adminRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error("[server error]", err.message || err);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
  });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`\n  NeoTech Careers API running on http://localhost:${PORT}`);
    console.log(`  Supabase connected: ${isSupabaseConfigured ? "YES" : "NO (configure backend/.env)"}\n`);
  });
}

export default app;
