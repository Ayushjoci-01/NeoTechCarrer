import React from "react";
import { NavLink } from "react-router-dom";
import { Briefcase, ClipboardCheck, Mail, Megaphone, MessageSquareHeart } from "lucide-react";
import { useApp } from "../context/AppContext";

export function AdminNavTabs() {
  const { jobs, notices, feedbacks, contactMessages } = useApp();

  return (
    <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-white/10 bg-white/5 p-1.5 mb-7">
      <NavLink
        to="/admin"
        end
        className={({ isActive }) =>
          `inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs sm:text-sm font-semibold transition ${
            isActive
              ? "gradient-bg text-white shadow-lg"
              : "text-slate-300 hover:text-white hover:bg-white/6"
          }`
        }
      >
        <Briefcase className="h-4 w-4" />
        <span>Jobs ({jobs.length})</span>
      </NavLink>

      <NavLink
        to="/admin/notices"
        className={({ isActive }) =>
          `inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs sm:text-sm font-semibold transition ${
            isActive
              ? "gradient-bg text-white shadow-lg"
              : "text-slate-300 hover:text-white hover:bg-white/6"
          }`
        }
      >
        <Megaphone className="h-4 w-4" />
        <span>Notice Board ({notices.length})</span>
      </NavLink>

      <NavLink
        to="/admin/feedback"
        className={({ isActive }) =>
          `inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs sm:text-sm font-semibold transition ${
            isActive
              ? "gradient-bg text-white shadow-lg"
              : "text-slate-300 hover:text-white hover:bg-white/6"
          }`
        }
      >
        <MessageSquareHeart className="h-4 w-4" />
        <span>Feedback ({feedbacks.length})</span>
      </NavLink>

      <NavLink
        to="/admin/messages"
        className={({ isActive }) =>
          `inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs sm:text-sm font-semibold transition ${
            isActive
              ? "gradient-bg text-white shadow-lg"
              : "text-slate-300 hover:text-white hover:bg-white/6"
          }`
        }
      >
        <Mail className="h-4 w-4" />
        <span>Messages ({contactMessages.length})</span>
      </NavLink>

      <NavLink
        to="/admin/daily-test"
        className={({ isActive }) =>
          `inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs sm:text-sm font-semibold transition ${
            isActive
              ? "gradient-bg text-white shadow-lg"
              : "text-slate-300 hover:text-white hover:bg-white/6"
          }`
        }
      >
        <ClipboardCheck className="h-4 w-4" />
        <span>Daily Test</span>
      </NavLink>
    </div>
  );
}
