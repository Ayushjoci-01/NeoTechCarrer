import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Briefcase, Eye, EyeOff, Lock, ShieldCheck, Users } from "lucide-react";
import { BrandLogo } from "../components/BrandLogo";
import { useApp } from "../context/AppContext";
import { isRecruiterEmail } from "../lib/firebase";
import type { UserSession } from "../types";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

function readableFirebaseError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes("auth/operation-not-allowed")) {
    return "Enable Google / Email sign-in in Firebase Console → Authentication → Sign-in method.";
  }
  if (msg.includes("auth/popup-closed-by-user")) {
    return "Google sign-in popup was closed before finishing.";
  }
  if (msg.includes("auth/invalid-credential") || msg.includes("auth/wrong-password") || msg.includes("auth/user-not-found")) {
    return "Incorrect email or password, or no Email/Password account exists yet. Click 'Continue with Google' above, 'Create Account (Sign Up)', or 'Reset Password'.";
  }
  if (msg.includes("auth/too-many-requests")) {
    return "Too many failed attempts. Please wait a moment, reset your password, or click 'Continue with Google'.";
  }
  if (msg.includes("auth/email-already-in-use")) {
    return "An account with this email already exists. Try signing in instead.";
  }
  if (msg.includes("auth/unauthorized-domain")) {
    return "Add localhost to Firebase Console → Authentication → Settings → Authorized domains.";
  }
  return msg.replace("Firebase: ", "").trim() || "Authentication failed.";
}

export function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { loginWithGoogle, loginWithEmail, signupWithEmail, sendResetEmail } = useApp();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [role, setRole] = useState<"seeker" | "recruiter">(
    searchParams.get("role") === "recruiter" ? "recruiter" : "seeker"
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const fromPath = (location.state as { from?: string } | null)?.from || "";
  const redirectTarget = (session: UserSession) => {
    if (session.role === "recruiter") return "/admin";
    if (session.onboardingCompleted) return fromPath || "/jobs";
    return "/onboarding";
  };

  useEffect(() => {
    if (searchParams.get("role") === "recruiter") {
      setRole("recruiter");
    }
  }, [searchParams]);

  const handleGoogle = async () => {
    setError("");
    setBusy(true);
    try {
      const session = await loginWithGoogle(role);
      navigate(redirectTarget(session), { replace: true });
    } catch (err) {
      setError(readableFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfoMsg("");

    const cleanName = name.trim();
    const nameRegex = /^[A-Za-z\u0900-\u097F][A-Za-z\u0900-\u097F\s.'-]{1,}$/;
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;

    if (mode === "signup" && !nameRegex.test(cleanName)) {
      setError("Please enter a valid full name (letters only, at least 2 characters).");
      return;
    }
    if (!gmailRegex.test(email.trim())) {
      setError("Please enter a valid @gmail.com email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (role === "recruiter" && !isRecruiterEmail(email)) {
      setError("Recruiter access is restricted to the authorized recruiter email.");
      return;
    }

    setBusy(true);
    try {
      const session =
        mode === "signup"
          ? await signupWithEmail(name, email, password, role)
          : await loginWithEmail(email, password, role);
      navigate(redirectTarget(session), { replace: true });
    } catch (err) {
      setError(readableFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100svh-160px)] max-w-md items-center px-5 py-10">
      <div className="glass w-full rounded-3xl p-7 sm:p-8">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <BrandLogo size={42} withText={false} />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            {mode === "login" ? "Welcome Back" : "Join NeoTech Career Opportunities"}
          </h1>
          <p className="mt-1 text-sm text-slate-400">Connecting Talent with Opportunity.</p>
        </div>

        {/* Sign In / Sign Up Switcher */}
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-white/5 p-1.5 mb-5 border border-white/10">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`rounded-xl py-2.5 text-sm font-semibold transition ${mode === "login"
              ? "gradient-bg text-white shadow-lg"
              : "text-slate-400 hover:text-white"
              }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError("");
            }}
            className={`rounded-xl py-2.5 text-sm font-semibold transition ${mode === "signup"
              ? "gradient-bg text-white shadow-lg"
              : "text-slate-400 hover:text-white"
              }`}
          >
            Sign Up
          </button>
        </div>

        {/* Gated-route notice */}
        {fromPath && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#8B5CF6]/35 bg-[#8B5CF6]/12 px-3.5 py-2.5 text-xs text-purple-100">
            <Lock className="h-4 w-4 shrink-0 text-[#8B5CF6]" />
            <span>Please sign in or create a free account to access jobs and saved opportunities.</span>
          </div>
        )}

        {/* Role Selector — shown only when visiting ?role=recruiter for authorized admin job posting */}
        {searchParams.get("role") === "recruiter" && (
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white/5 p-1.5 mb-5 border border-white/8">
            <button
              type="button"
              onClick={() => setRole("seeker")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition ${role === "seeker" ? "bg-[#8B5CF6] text-white shadow-lg" : "text-slate-400 hover:text-white"
                }`}
            >
              <Briefcase className="h-3.5 w-3.5" /> Job Seeker
            </button>
            <button
              type="button"
              onClick={() => setRole("recruiter")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition ${role === "recruiter" ? "bg-[#EC4899] text-white shadow-lg" : "text-slate-400 hover:text-white"
                }`}
            >
              <Users className="h-3.5 w-3.5" /> Admin
            </button>
          </div>
        )}

        {/* Recruiter restriction notice */}
        {role === "recruiter" && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#EC4899]/35 bg-[#EC4899]/10 px-3.5 py-2.5 text-xs text-pink-100">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#EC4899]" />
            <span>Authorized recruiter access only. Sign in with your recruiter credentials.</span>
          </div>
        )}

        {/* Google Sign-In */}
        <button
          type="button"
          disabled={busy}
          onClick={handleGoogle}
          className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-white py-3 text-sm font-semibold text-slate-900 shadow-lg hover:bg-slate-100 disabled:opacity-60 transition"
        >
          <GoogleIcon />
          <span>{busy ? "Signing in with Google…" : "Continue with Google"}</span>
        </button>

        <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-widest text-slate-500">
          <span className="h-px flex-1 bg-white/10" />
          or with email
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ayush Sharma"
                className="w-full rounded-xl border border-white/12 bg-[#080B16]/75 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#22D3EE]/60 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="yourname@gmail.com"
              className="w-full rounded-xl border border-white/12 bg-[#080B16]/75 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#22D3EE]/60 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-slate-300">Password</label>
              {mode === "login" && (
                <button
                  type="button"
                  onClick={async () => {
                    setError("");
                    setInfoMsg("");
                    const cleanEmail = email.trim().toLowerCase();
                    if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(cleanEmail)) {
                      setError("Enter your @gmail.com address above first, then click Forgot password.");
                      return;
                    }
                    try {
                      await sendResetEmail(cleanEmail);
                      setInfoMsg(`Password reset link sent to ${cleanEmail}. Check your inbox or spam folder.`);
                    } catch (e) {
                      setError(readableFirebaseError(e));
                    }
                  }}
                  className="text-[11px] font-medium text-[#22D3EE] hover:underline"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-white/12 bg-[#080B16]/75 px-3.5 py-2.5 pr-11 text-sm text-white placeholder:text-slate-500 focus:border-[#22D3EE]/60 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                title={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white transition"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {infoMsg && (
            <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/12 px-3.5 py-2.5 text-xs text-emerald-200">
              {infoMsg}
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-400/35 bg-rose-500/12 px-3.5 py-2.5 text-xs text-rose-200 space-y-2">
              <div>{error}</div>
              {mode === "login" && email.includes("@") && (
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("signup");
                      setError("");
                      setInfoMsg("");
                    }}
                    className="font-semibold text-[#22D3EE] hover:underline"
                  >
                    Create Account (Sign Up) →
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      setError("");
                      setInfoMsg("");
                      try {
                        const cleanEmail = email.trim().toLowerCase();
                        await sendResetEmail(cleanEmail);
                        setInfoMsg(`Password reset link sent to ${cleanEmail}. Check your inbox or spam folder.`);
                      } catch (e) {
                        setError(readableFirebaseError(e));
                      }
                    }}
                    className="font-semibold text-purple-200 hover:underline"
                  >
                    Reset Password
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="gradient-bg neon-glow-purple w-full rounded-full py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {busy ? "Please wait…" : mode === "login" ? "Sign In" : "Create Free Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          {mode === "login" ? "New to NeoTech? " : "Already have an account? "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setError("");
            }}
            className="font-semibold text-[#22D3EE] hover:underline"
          >
            {mode === "login" ? "Create an account" : "Sign in"}
          </button>
        </p>
      </div>
    </div>
  );
}
