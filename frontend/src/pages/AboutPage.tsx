import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Sparkles, Zap } from "lucide-react";

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 pt-8 pb-12">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#8B5CF6]/15 border border-[#8B5CF6]/35 px-3.5 py-1 text-xs font-semibold text-purple-200 mb-4">
          <Sparkles className="h-3.5 w-3.5 text-[#22D3EE]" /> About NeoTech Career Opportunities
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          Connecting Talent with <span className="gradient-text">Opportunity.</span>
        </h1>
        <p className="mt-4 text-base text-slate-300 leading-relaxed">
          NeoTech Career Opportunities is a dedicated job discovery platform designed purely to help
          job seekers find the right roles faster—no clutter, just curated opportunities and direct
          apply links.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
        {[
          { icon: Zap, title: "Swipe-First Job Search", desc: "Browse and apply to roles in seconds with smooth 3D touch and keyboard gestures.", color: "text-[#22D3EE]" },
          { icon: Sparkles, title: "Smart Match Scores", desc: "Surface the opportunities that best align with your skills and experience level.", color: "text-[#8B5CF6]" },
          { icon: ShieldCheck, title: "Direct Official Links", desc: "Every listing links straight to the company’s official hiring page or job platform.", color: "text-[#EC4899]" },
        ].map((item) => (
          <div key={item.title} className="glass rounded-3xl p-6">
            <item.icon className={`h-7 w-7 ${item.color} mb-4`} />
            <h2 className="text-lg font-bold">{item.title}</h2>
            <p className="mt-2 text-sm text-slate-400 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="glass rounded-3xl p-8 text-center">
        <h2 className="text-2xl font-bold">Ready to make your next move?</h2>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/jobs" className="gradient-bg inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white">
            Explore Jobs <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/contact" className="rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold hover:bg-white/10">
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
