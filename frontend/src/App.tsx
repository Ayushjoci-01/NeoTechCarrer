import React, { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext";
import { Layout } from "./components/Layout";
import { HomePage } from "./pages/HomePage";

const ExploreJobsPage = lazy(() =>
  import("./pages/ExploreJobsPage").then((m) => ({ default: m.ExploreJobsPage }))
);
const JobDetailsPage = lazy(() =>
  import("./pages/JobDetailsPage").then((m) => ({ default: m.JobDetailsPage }))
);
const AuthPage = lazy(() =>
  import("./pages/AuthPage").then((m) => ({ default: m.AuthPage }))
);
const OnboardingPage = lazy(() =>
  import("./pages/OnboardingPage").then((m) => ({ default: m.OnboardingPage }))
);
const ProfilePage = lazy(() =>
  import("./pages/ProfilePage").then((m) => ({ default: m.ProfilePage }))
);
const AdminNoticesPage = lazy(() =>
  import("./pages/AdminNoticesPage").then((m) => ({ default: m.AdminNoticesPage }))
);
const AdminFeedbackPage = lazy(() =>
  import("./pages/AdminFeedbackPage").then((m) => ({ default: m.AdminFeedbackPage }))
);
const AdminMessagesPage = lazy(() =>
  import("./pages/AdminMessagesPage").then((m) => ({ default: m.AdminMessagesPage }))
);
const AdminDailyTestPage = lazy(() =>
  import("./pages/AdminDailyTestPage").then((m) => ({ default: m.AdminDailyTestPage }))
);
const DailyTestPage = lazy(() =>
  import("./pages/DailyTestPage").then((m) => ({ default: m.DailyTestPage }))
);
const RecruiterDashboardPage = lazy(() =>
  import("./pages/RecruiterDashboardPage").then((m) => ({ default: m.RecruiterDashboardPage }))
);
const JobSeekerDashboardPage = lazy(() =>
  import("./pages/JobSeekerDashboardPage").then((m) => ({ default: m.JobSeekerDashboardPage }))
);
const SavedJobsPage = lazy(() =>
  import("./pages/SavedJobsPage").then((m) => ({ default: m.SavedJobsPage }))
);
const AboutPage = lazy(() =>
  import("./pages/AboutPage").then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import("./pages/ContactPage").then((m) => ({ default: m.ContactPage }))
);
const IndustryNewsPage = lazy(() =>
  import("./pages/IndustryNewsPage").then((m) => ({ default: m.IndustryNewsPage }))
);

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

function RouteFallback() {
  return (
    <div className="flex min-h-[50svh] items-center justify-center text-sm text-slate-400">
      Loading…
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);

  return (
    <Suspense fallback={<RouteFallback />}>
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
          <Route
            path="/admin/daily-test"
            element={
              <RecruiterRoute>
                <AdminDailyTestPage />
              </RecruiterRoute>
            }
          />
          <Route path="/dashboard/recruiter" element={<Navigate to="/admin" replace />} />
          <Route path="/dashboard/seeker" element={<AuthRoute requireProfile><JobSeekerDashboardPage /></AuthRoute>} />
          <Route path="/saved" element={<AuthRoute requireProfile><SavedJobsPage /></AuthRoute>} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/news" element={<IndustryNewsPage />} />
          <Route path="/daily-test" element={<AuthRoute><DailyTestPage /></AuthRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Layout>
          <AnimatedRoutes />
        </Layout>
      </AppProvider>
    </BrowserRouter>
  );
}
