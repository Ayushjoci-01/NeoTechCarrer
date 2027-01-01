import React, { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Bookmark,
  Briefcase,
  ClipboardCheck,
  Flame,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Newspaper,
  Sun,
  User,
  X,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useApp } from "../context/AppContext";

const NAV_ITEMS = [
  { to: "/", label: "Home" },
  { to: "/jobs", label: "Find Jobs", icon: Flame },
  { to: "/saved", label: "Saved", icon: Bookmark },
  { to: "/daily-test", label: "Daily Test", icon: ClipboardCheck },
  { to: "/news", label: "Industry News", icon: Newspaper },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export function Navbar() {
  const { user, isRecruiter, savedJobIds, appliedJobIds, logout } = useApp();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try {
      return localStorage.getItem("neotech_theme") === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });
  const navigate = useNavigate();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.add("light");
      root.classList.remove("dark");
    } else {
      root.classList.remove("light");
      root.classList.add("dark");
    }
    try {
      localStorage.setItem("neotech_theme", theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"));

  const dashPath = isRecruiter ? "/admin" : "/dashboard/seeker";

  return (
    <header className="sticky top-0 z-40 pt-3 px-3 sm:px-5">
      <div className="mx-auto max-w-7xl">
        <nav className="glass flex items-center justify-between gap-2 sm:gap-4 rounded-full px-3 sm:px-4 py-2 sm:py-2.5">
          <Link to="/" onClick={() => setOpen(false)} className="min-w-0 flex-1 lg:flex-none lg:shrink-0">
            <BrandLogo size={32} />
          </Link>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                      : "text-slate-300 hover:bg-white/6 hover:text-white"
                  }`
                }
              >
                {item.label}
                {item.to === "/saved" && savedJobIds.length > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EC4899]/25 border border-[#EC4899]/40 px-1.5 text-[11px] font-bold text-pink-200">
                    {savedJobIds.length}
                  </span>
                )}
              </NavLink>
            ))}
          </div>

          {/* Right actions */}
          <div className="hidden lg:flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-amber-300 hover:bg-white/10 transition"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4 text-indigo-600" />}
            </button>
            {user ? (
              <>
                {!isRecruiter && (
                  <Link
                    to="/profile"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-sm font-medium text-white hover:bg-white/10 transition"
                  >
                    <User className="h-4 w-4 text-[#EC4899]" />
                    Profile
                  </Link>
                )}
                <Link
                  to={dashPath}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-sm font-medium text-white hover:bg-white/10 transition"
                >
                  <LayoutDashboard className="h-4 w-4 text-[#22D3EE]" />
                  {isRecruiter ? "Admin" : "My Jobs"}
                  {!isRecruiter && appliedJobIds.length > 0 && (
                    <span className="rounded-full bg-[#22D3EE]/20 px-1.5 py-0.5 text-[11px] text-cyan-200">
                      {appliedJobIds.length}
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate("/");
                  }}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 transition"
                  title="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/dashboard/seeker"
                  className="rounded-full px-3.5 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/6 transition"
                >
                  My Jobs
                </Link>
                <Link
                  to="/login"
                  className="gradient-bg neon-glow-purple inline-flex items-center gap-1.5 rounded-full px-4.5 py-2 text-sm font-semibold text-white hover:opacity-95 transition"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>

          {/* Mobile profile, theme & menu toggles */}
          <div className="lg:hidden flex items-center gap-1.5 shrink-0">
            {user && !isRecruiter && (
              <Link
                to="/profile"
                onClick={() => setOpen(false)}
                aria-label="My Profile"
                title="My Profile"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#EC4899]/40 bg-[#EC4899]/15 text-[#EC4899]"
              >
                <User className="h-4 w-4" />
              </Link>
            )}
            {user && isRecruiter && (
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                aria-label="Admin Panel"
                title="Admin Panel"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 text-[#8B5CF6]"
              >
                <LayoutDashboard className="h-4 w-4" />
              </Link>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/5 text-amber-300"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4 text-indigo-600" />}
            </button>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/5 text-white"
              aria-label="Toggle navigation"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>

        {/* Mobile menu drawer */}
        {open && (
          <div className="glass mt-2 rounded-3xl p-3 lg:hidden flex flex-col gap-1 max-h-[calc(100svh-88px)] overflow-y-auto">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition ${
                    isActive ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/6 hover:text-white"
                  }`
                }
              >
                <span>{item.label}</span>
                {item.to === "/saved" && savedJobIds.length > 0 && (
                  <span className="rounded-full bg-[#EC4899]/25 px-2 py-0.5 text-xs text-pink-200">
                    {savedJobIds.length}
                  </span>
                )}
              </NavLink>
            ))}

            <div className="my-1.5 h-px bg-white/10" />

            {!isRecruiter && (
              <Link
                to="/profile"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium text-slate-200 hover:bg-white/6"
              >
                <User className="h-4 w-4 text-[#EC4899]" /> My Profile
              </Link>
            )}
            <Link
              to="/dashboard/seeker"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium text-slate-200 hover:bg-white/6"
            >
              <Briefcase className="h-4 w-4 text-[#22D3EE]" /> My Applications
            </Link>
            {isRecruiter && (
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium text-slate-200 hover:bg-white/6"
              >
                <LayoutDashboard className="h-4 w-4 text-[#8B5CF6]" /> Admin Panel
              </Link>
            )}

            {user ? (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  logout();
                  navigate("/");
                }}
                className="mt-1 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-200"
              >
                Sign Out ({user.name})
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="gradient-bg mt-1 rounded-2xl px-4 py-3 text-center text-sm font-semibold text-white"
              >
                Login / Signup
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
