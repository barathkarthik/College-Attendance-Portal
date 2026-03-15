"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Megaphone, Plus, X, Loader2, CheckCircle2 } from "lucide-react";
import { fetchNews, createNews, type NewsItem } from "@/lib/api";

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-gray-200 ${className}`} />;
}

const priorityDot: Record<string, string> = {
  urgent: "bg-red-500", high: "bg-amber-500", normal: "bg-blue-500", low: "bg-gray-400",
};

const CATEGORIES = ["general", "academic", "exam", "fee", "event", "placement"];
const PRIORITIES = ["normal", "high", "urgent", "low"];

export default function FacultyAnnouncementsPage() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", category: "general", priority: "normal" });

  const load = () => {
    setLoading(true);
    fetchNews()
      .then((r) => setNews(r.data))
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) return;
    setSubmitting(true);
    try {
      await createNews(form);
      setSuccess(true);
      setForm({ title: "", description: "", category: "general", priority: "normal" });
      setShowForm(false);
      load();
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to post announcement");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[13px] text-gray-400">Faculty <span className="mx-1.5 text-gray-300">/</span> Announcements</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900">Announcements</h1>
          <p className="mt-1 text-sm text-gray-500">Post and manage institutional announcements.</p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 rounded-lg bg-[#E50914] px-4 py-2 text-sm font-medium text-white hover:bg-[#c50812] transition-colors"
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? "Cancel" : "New Announcement"}
        </button>
      </div>

      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Announcement posted successfully.
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <h2 className="mb-4 text-sm font-semibold text-gray-900">New Announcement</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Title *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                required
                placeholder="Announcement title..."
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Description *</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                required
                rows={4}
                placeholder="Announcement details..."
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914] resize-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none"
                >
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Priority</label>
                <select
                  value={form.priority}
                  onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none"
                >
                  {PRIORITIES.map((p) => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 transition-colors">
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 rounded-md bg-[#E50914] px-4 py-2 text-sm font-medium text-white hover:bg-[#c50812] disabled:opacity-60 transition-colors"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Post Announcement
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-gray-200 bg-white p-5">
              <Skeleton className="h-4 w-64 mb-2" />
              <Skeleton className="h-3 w-full mb-1" />
              <Skeleton className="h-3 w-3/4" />
            </div>
          ))}
        </div>
      ) : news.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
          <Megaphone className="mx-auto h-10 w-10 text-gray-200 mb-3" />
          <p className="text-sm text-gray-500">No announcements yet. Create your first one above.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {news.map((item) => (
            <div key={item.newsId} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${priorityDot[item.priority] ?? priorityDot.normal}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-semibold text-gray-900">{item.title}</h3>
                    <span className="text-[11px] rounded-full bg-gray-100 px-2 py-0.5 text-gray-500 capitalize">{item.category}</span>
                    <span className={`text-[11px] rounded-full px-2 py-0.5 capitalize ${item.priority === 'urgent' ? 'bg-red-50 text-red-600' : item.priority === 'high' ? 'bg-amber-50 text-amber-600' : 'bg-gray-50 text-gray-500'}`}>{item.priority}</span>
                  </div>
                  <p className="mt-1 text-xs text-gray-500 line-clamp-2">{item.description}</p>
                  <p className="mt-2 text-[11px] text-gray-400">
                    {new Date(item.publishedAt ?? item.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
