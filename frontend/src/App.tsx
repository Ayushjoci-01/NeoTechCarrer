import React, { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AppProvider, useApp } from "./context/AppContext";
import { Layout } from "./components/Layout";
import { LoadingScreen } from "./components/LoadingScreen";
import { HomePage } from "./pages/HomePage";
import { ExploreJobsPage } from "./pages/ExploreJobsPage";
import { JobDetailsPage } from "./pages/JobDetailsPage";
import { AuthPage } from "./pages/AuthPage";
import { OnboardingPage } from "./pages/OnboardingPage";
import { ProfilePage } from "./pages/ProfilePage";
import { AdminNoticesPage } from "./pages/AdminNoticesPage";
import { AdminFeedbackPage } from "./pages/AdminFeedbackPage";
import { AdminMessagesPage } from "./pages/AdminMessagesPage";
import { RecruiterDashboardPage } from "./pages/RecruiterDashboardPage";
import { JobSeekerDashboardPage } from "./pages/JobSeekerDashboardPage";
import { SavedJobsPage } from "./pages/SavedJobsPage";
import { AboutPage } from "./pages/AboutPage";
import { ContactPage } from "./pages/ContactPage";
import { IndustryNewsPage } from "./pages/IndustryNewsPage";

function RecruiterRoute({ children }: { children: React.ReactNode }) {
  const { user, isRecruiter, authReady, logout } = useApp();
  if (!authReady) {
    return (
      <div className="flex min-h-[60svh] items-center justify-center text-sm text-slate-400">
        Checking admin access…
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login?role=recruiter" state={{ from: "/admin" }} replace />;
  }
  if (!isRecruiter) {
    return (
      <div className="mx-auto flex min-h-[65svh] max-w-md items-center px-5 py-12">
        <div className="glass w-full rounded-3xl p-8 text-center">
          <h1 className="text-2xl font-extrabold text-white">Admin Access Denied</h1>
          <p className="mt-2 text-sm text-slate-400">
            This <code className="text-pink-300">/admin</code> panel is restricted to the authorized
            administrator account only.
          </p>
          <p className="mt-2 text-xs text-slate-500">Signed in as: {user.email}</p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => logout()}
              className="gradient-bg rounded-full py-2.5 text-sm font-semibold text-white"
            >
              Sign Out &amp; Switch Account
            </button>
            <a
              href="/"
              className="rounded-full border border-white/15 bg-white/5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10 transition"
            >
              Back to Home
            </a>
          </div>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}

function AuthRoute({
  children,
  requireProfile = false,
}: {
  children: React.ReactNode;
  requireProfile?: boolean;
}) {
  const { user, authReady, seekerPreferencesMap } = useApp();
  const location = useLocation();
  if (!authReady) {
    return (
      <div className="flex min-h-[60svh] items-center justify-center text-sm text-slate-400">
        Loading…
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  const hasProfile =
    user.role === "recruiter" ||
    Boolean(user.onboardingCompleted || user.preferences || seekerPreferencesMap[user.id]);
  if (requireProfile && !hasProfile) {
    return <Navigate to="/onboarding" state={{ from: location.pathname }} replace />;
  }
  return <>{children}</>;
}

function AnimatedRoutes() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/jobs" element={<AuthRoute requireProfile><ExploreJobsPage /></AuthRoute>} />
          <Route path="/jobs/:id" element={<AuthRoute requireProfile><JobDetailsPage /></AuthRoute>} />
          <Route path="/candidates" element={<Navigate to="/jobs" replace />} />
          <Route path="/candidates/:id" element={<Navigate to="/jobs" replace />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/onboarding" element={<AuthRoute><OnboardingPage /></AuthRoute>} />
          <Route path="/profile" element={<AuthRoute><ProfilePage /></AuthRoute>} />
          <Route
            path="/admin"
            element={
              <RecruiterRoute>
                <RecruiterDashboardPage />
              </RecruiterRoute>
            }
          />
          <Route
            path="/admin/notices"
            element={
              <RecruiterRoute>
                <AdminNoticesPage />
              </RecruiterRoute>
            }
          />
          <Route
            path="/admin/feedback"
            element={
              <RecruiterRoute>
                <AdminFeedbackPage />
              </RecruiterRoute>
            }
          />
          <Route
            path="/admin/messages"
            element={
              <RecruiterRoute>
                <AdminMessagesPage />
              </RecruiterRoute>
            }
          />
          <Route path="/dashboard/recruiter" element={<Navigate to="/admin" replace />} />
          <Route path="/dashboard/seeker" element={<AuthRoute requireProfile><JobSeekerDashboardPage /></AuthRoute>} />
          <Route path="/saved" element={<AuthRoute requireProfile><SavedJobsPage /></AuthRoute>} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/news" element={<IndustryNewsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const t = window.setTimeout(() => setBooting(false), 650);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <BrowserRouter>
      <AppProvider>
        <AnimatePresence>{booting && <LoadingScreen />}</AnimatePresence>
        <Layout>
          <AnimatedRoutes />
        </Layout>
      </AppProvider>
    </BrowserRouter>
  );
}
