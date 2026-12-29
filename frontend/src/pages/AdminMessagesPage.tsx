import React from "react";
import { Mail, Trash2 } from "lucide-react";
import { AdminNavTabs } from "../components/AdminNavTabs";
import { useApp } from "../context/AppContext";

export function AdminMessagesPage() {
  const { contactMessages, deleteContactMessage } = useApp();

  return (
    <div className="mx-auto max-w-6xl px-5 pt-6 pb-12">
      {/* Header */}
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EC4899]/15 border border-[#EC4899]/35 px-3 py-1 text-xs font-semibold text-pink-200 mb-2">
          Admin Panel
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight">Contact Messages</h1>
        <p className="text-sm text-slate-400 mt-1">
          Messages submitted from the Contact Us page appear here in real time.
        </p>
      </div>

      <AdminNavTabs />

      {contactMessages.length === 0 ? (
        <div className="glass rounded-3xl p-10 text-center text-slate-400">
          <Mail className="h-9 w-9 mx-auto mb-3 text-[#22D3EE]" />
          <p className="text-sm">No contact messages yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {contactMessages.map((msg) => (
            <div
              key={msg.id}
              className="glass rounded-2xl p-5 border border-white/10 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-white truncate">{msg.name}</div>
                    <a
                      href={`mailto:${msg.email}`}
                      className="text-xs text-[#22D3EE] hover:underline truncate block"
                    >
                      {msg.email}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteContactMessage(msg.id)}
                    aria-label="Delete message"
                    className="shrink-0 rounded-full border border-rose-400/25 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20 transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <p className="mt-3 text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
                  {msg.message}
                </p>
              </div>

              <div className="pt-3 border-t border-white/10 text-[11px] text-slate-400 flex justify-between">
                <span>Contact Us</span>
                <span>{new Date(msg.createdAt).toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
