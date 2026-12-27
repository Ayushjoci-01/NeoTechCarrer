import React from "react";
import { Link } from "react-router-dom";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer className="relative z-10 mt-16 border-t border-white/8 bg-[#080B16]/70 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <BrandLogo size={32} />
            <p className="mt-3 text-sm text-slate-400">
              Connecting Talent with Opportunity. —{" "}
              <span className="text-slate-200 font-medium">NeoTech Career Opportunities</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400">
            <Link to="/" className="hover:text-white transition">Home</Link>
            <Link to="/jobs" className="hover:text-white transition">Find Jobs</Link>
            <Link to="/saved" className="hover:text-white transition">Saved Jobs</Link>
            <Link to="/dashboard/seeker" className="hover:text-white transition">My Applications</Link>
            <Link to="/about" className="hover:text-white transition">About</Link>
            <Link to="/contact" className="hover:text-white transition">Contact</Link>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>© 2026 NeoTech Career Opportunities. All rights reserved.</span>
          <span>Find Jobs · Swipe Right · Apply Directly</span>
        </div>
      </div>
    </footer>
  );
}
