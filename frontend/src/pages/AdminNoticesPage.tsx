import React, { useState } from "react";
import { CheckCircle2, ExternalLink, Megaphone, Pencil, Plus, Trash2, X } from "lucide-react";
import { AdminNavTabs } from "../components/AdminNavTabs";
import { useApp } from "../context/AppContext";
import { normalizeExternalUrl } from "../lib/url";
import type { Notice } from "../types";

export function AdminNoticesPage() {
  const { notices, createNotice, createNotices, updateNotice, deleteNotice } = useApp();

  const [editingNoticeId, setEditingNoticeId] = useState<string | null>(null);
  const [noticeDrafts, setNoticeDrafts] = useState<
    { title: string; message: string; tag: Notice["tag"]; link: string }[]
  >([{ title: "", message: "", tag: "Important", link: "" }]);
  const [successBanner, setSuccessBanner] = useState("");

  const updateDraft = (
    idx: number,
    field: "title" | "message" | "tag" | "link",
    value: string
  ) => {
    setNoticeDrafts((prev) =>
      prev.map((d, i) => (i === idx ? { ...d, [field]: value } : d))
    );
  };

  const addNoticeDraftRow = () => {
    setNoticeDrafts((prev) => [
      ...prev,
      { title: "", message: "", tag: "Important", link: "" },
    ]);
  };

  const removeNoticeDraftRow = (idx: number) => {
    setNoticeDrafts((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const startEditNotice = (n: Notice) => {
    setEditingNoticeId(n.id);
    setNoticeDrafts([
      {
        title: n.title,
        message: n.message,
        tag: n.tag,
        link: n.link || "",
      },
    ]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEditNotice = () => {
    setEditingNoticeId(null);
    setNoticeDrafts([{ title: "", message: "", tag: "Important", link: "" }]);
  };

  const handlePublishNotice = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingNoticeId) {
      const first = noticeDrafts[0];
      if (!first || !first.title.trim() || !first.message.trim()) return;
      const payload = {
        title: first.title.trim(),
        message: first.message.trim(),
        tag: first.tag,
        link: normalizeExternalUrl(first.link) || undefined,
      };
      updateNotice(editingNoticeId, payload);
      setSuccessBanner(`Notice "${payload.title}" updated!`);
      setEditingNoticeId(null);
      setNoticeDrafts([{ title: "", message: "", tag: "Important", link: "" }]);
      return;
    }

    const validItems = noticeDrafts
      .filter((d) => d.title.trim() && d.message.trim())
      .map((d) => ({
        title: d.title.trim(),
        message: d.message.trim(),
        tag: d.tag,
        link: normalizeExternalUrl(d.link) || undefined,
      }));

    if (validItems.length === 0) return;

    if (validItems.length === 1) {
      createNotice(validItems[0]);
      setSuccessBanner(`Notice "${validItems[0].title}" is now live on the floating ticker!`);
    } else {
      createNotices(validItems);
      setSuccessBanner(`${validItems.length} notices published to the floating ticker!`);
    }

    setNoticeDrafts([{ title: "", message: "", tag: "Important", link: "" }]);
  };

  return (
    <div className="mx-auto max-w-5xl px-5 pt-6 pb-12">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EC4899]/15 border border-[#EC4899]/35 px-3 py-1 text-xs font-semibold text-pink-200 mb-2">
          Admin Panel
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight">Notice Board</h1>
        <p className="text-sm text-slate-400 mt-1">
          Publish, edit, or remove announcements shown in the floating ticker below the header.
        </p>
      </div>

      <AdminNavTabs />

      {successBanner && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/45 bg-emerald-500/15 px-5 py-3.5 text-sm font-semibold text-emerald-100 shadow-lg">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
            <span>{successBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessBanner("")}
            aria-label="Dismiss notification"
            className="rounded-full p-1 text-emerald-200 hover:bg-emerald-500/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Create / Edit Notices Form */}
      <div className="glass rounded-3xl p-5 sm:p-7 mb-8 border border-[#EC4899]/25">
        <div className="flex items-center gap-3 mb-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EC4899]/15 border border-[#EC4899]/35 text-[#EC4899]">
            <Megaphone className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">
              {editingNoticeId ? "Edit Notice" : "Add One or Multiple Notices"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              All published notices float left-to-right right under the navbar.
            </p>
          </div>
        </div>

        <form onSubmit={handlePublishNotice} className="space-y-3">
          {noticeDrafts.map((draft, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 grid grid-cols-1 sm:grid-cols-4 gap-3"
            >
              {!editingNoticeId && noticeDrafts.length > 1 && (
                <div className="sm:col-span-4 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-semibold text-pink-200">Notice #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeNoticeDraftRow(idx)}
                    className="text-rose-300 hover:text-rose-200"
                  >
                    Remove
                  </button>
                </div>
              )}
              <input
                required
                type="text"
                value={draft.title}
                onChange={(e) => updateDraft(idx, "title", e.target.value)}
                placeholder="Notice title (e.g. Campus Drive Open)"
                className="sm:col-span-2 rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#EC4899]/60 focus:outline-none"
              />
              <select
                value={draft.tag}
                onChange={(e) => updateDraft(idx, "tag", e.target.value as Notice["tag"])}
                className="rounded-xl border border-white/12 bg-[#0F1426] px-3 py-2.5 text-sm text-white"
              >
                <option value="Important">Important</option>
                <option value="Update">Update</option>
                <option value="Deadline">Deadline</option>
                <option value="Event">Event</option>
              </select>
              <input
                type="text"
                value={draft.link}
                onChange={(e) => updateDraft(idx, "link", e.target.value)}
                placeholder="Optional link (https://...)"
                className="rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#EC4899]/60 focus:outline-none"
              />
              <textarea
                required
                rows={2}
                value={draft.message}
                onChange={(e) => updateDraft(idx, "message", e.target.value)}
                placeholder="Write the notice details to show on the front screen…"
                className="sm:col-span-4 rounded-xl border border-white/12 bg-[#080B16]/85 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#EC4899]/60 focus:outline-none"
              />
            </div>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
            {!editingNoticeId ? (
              <button
                type="button"
                onClick={addNoticeDraftRow}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#22D3EE]/40 bg-[#22D3EE]/10 px-4 py-2.5 text-xs font-semibold text-cyan-200 hover:bg-[#22D3EE]/20 transition"
              >
                <Plus className="h-3.5 w-3.5" /> Add Another Notice
              </button>
            ) : (
              <button
                type="button"
                onClick={cancelEditNotice}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10 transition"
              >
                Cancel Edit
              </button>
            )}

            <button
              type="submit"
              className="gradient-bg neon-glow-pink rounded-xl px-6 py-2.5 text-sm font-semibold text-white hover:opacity-95 transition"
            >
              {editingNoticeId
                ? "Save Notice"
                : noticeDrafts.length > 1
                  ? `Publish All (${noticeDrafts.length}) Notices`
                  : "+ Publish Notice"}
            </button>
          </div>
        </form>
      </div>

      {/* Published Notices List */}
      <h2 className="text-xl font-bold mb-4">Published Notices ({notices.length})</h2>
      {notices.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-sm text-slate-400">
          No notices published yet. Add one above to display it below the header.
        </div>
      ) : (
        <div className="space-y-3">
          {notices.map((n) => {
            const safeLink = normalizeExternalUrl(n.link);
            return (
              <div
                key={n.id}
                className="glass rounded-2xl px-5 py-4 flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="rounded-full border border-[#EC4899]/40 bg-[#EC4899]/18 px-2.5 py-0.5 text-[10px] font-bold text-pink-200">
                      {n.tag}
                    </span>
                    <span className="text-base font-bold text-white">{n.title}</span>
                    <span className="text-[11px] text-slate-500">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300">{n.message}</p>
                  {safeLink && (
                    <a
                      href={safeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#22D3EE] hover:underline"
                    >
                      {safeLink} <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEditNotice(n)}
                    aria-label={`Edit notice ${n.title}`}
                    className="inline-flex items-center gap-1 rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-3 py-1.5 text-xs font-semibold text-purple-200 hover:bg-[#8B5CF6]/25"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteNotice(n.id)}
                    aria-label={`Delete notice ${n.title}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-rose-400/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
