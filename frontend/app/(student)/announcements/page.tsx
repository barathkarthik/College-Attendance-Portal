"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Megaphone } from "lucide-react";
import { fetchNews, type NewsItem } from "@/lib/api";

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-gray-200 ${className}`} />;
}

const priorityBadge: Record<string, string> = {
  urgent: "bg-red-50 text-red-600",
  high: "bg-amber-50 text-amber-600",
  normal: "bg-gray-100 text-gray-600",
  low: "bg-gray-50 text-gray-500",
};

export default function AnnouncementsPage() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchNews()
      .then((r) => { if (mounted) setNews(r.data); })
      .catch((e) => { if (mounted) setError(e instanceof Error ? e.message : "Failed to load announcements"); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-3xl space-y-6"
    >
      <div>
        <p className="text-[13px] text-gray-400">
          Home <span className="mx-1.5 text-gray-300">/</span> Announcements
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900">
          Announcements
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Latest news and updates from the institution.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-gray-200 bg-white p-5">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="mt-3 h-3 w-full" />
              <Skeleton className="mt-2 h-3 w-32" />
            </div>
          ))}
        </div>
      ) : news.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          No announcements at this time.
        </div>
      ) : (
        <div className="space-y-3">
          {news.map((item) => (
            <div
              key={item.newsId}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E50914]/10">
                    <Megaphone className="h-4 w-4 text-[#E50914]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{item.title}</h3>
                    <p className="mt-1 text-sm text-gray-600 leading-relaxed">
                      {item.description}
                    </p>
                    <p className="mt-2 text-xs text-gray-400">
                      {item.publishedAt
                        ? new Date(item.publishedAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : new Date(item.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                    </p>
                  </div>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${priorityBadge[item.priority] ?? priorityBadge.normal}`}>
                  {item.priority}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
