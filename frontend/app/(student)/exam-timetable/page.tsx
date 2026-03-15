"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FileText, Clock, MapPin, Info } from "lucide-react";
import {
  fetchExamTimetable,
  fetchSemesters,
  type ExamTimetableItem,
  type Semester,
} from "@/lib/api";

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-gray-200 ${className}`} />;
}

const examTypeBadge: Record<string, { label: string; cls: string }> = {
  mid_term_1: { label: "Mid Term 1", cls: "bg-blue-50 text-blue-700 border-blue-200" },
  mid_term_2: { label: "Mid Term 2", cls: "bg-purple-50 text-purple-700 border-purple-200" },
  term_end:   { label: "Term End", cls: "bg-red-50 text-red-700 border-red-200" },
  re_exam:    { label: "Re-Exam", cls: "bg-amber-50 text-amber-700 border-amber-200" },
};

export default function ExamTimetablePage() {
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [semesterId, setSemesterId] = useState<number | "">("");
  const [data, setData] = useState<ExamTimetableItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSemesters()
      .then((r) => {
        setSemesters(r.data);
        if (r.data.length > 0) setSemesterId(r.data[0].id);
        else setLoading(false);
      })
      .catch(() => { setError("Failed to load semesters"); setLoading(false); });
  }, []);

  useEffect(() => {
    if (!semesterId) return;
    let mounted = true;
    setLoading(true);
    setError(null);
    fetchExamTimetable(typeof semesterId === "number" ? semesterId : undefined)
      .then((r) => { if (mounted) setData(r.data); })
      .catch((e) => { if (mounted) setError(e instanceof Error ? e.message : "Failed to load"); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [semesterId]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-4xl space-y-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[13px] text-gray-400">Home <span className="mx-1.5 text-gray-300">/</span> Exam Timetable</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900">Exam Timetable</h1>
          <p className="mt-1 text-sm text-gray-500">Scheduled exams and dates for the selected semester.</p>
        </div>
        <select
          value={semesterId}
          onChange={(e) => setSemesterId(e.target.value ? Number(e.target.value) : "")}
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
        >
          {semesters.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="rounded-xl border border-gray-200 bg-white p-5">
              <Skeleton className="h-4 w-48 mb-2" />
              <Skeleton className="h-3 w-32" />
            </div>
          ))}
        </div>
      ) : data.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
          <FileText className="mx-auto h-12 w-12 text-gray-200 mb-3" />
          <p className="text-sm font-medium text-gray-500">No exam schedule for this semester.</p>
          <p className="mt-1 text-xs text-gray-400">Exam schedules will appear here once published.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {data.map((item) => {
            const badge = examTypeBadge[item.examType] ?? { label: item.examType, cls: "bg-gray-50 text-gray-700 border-gray-200" };
            const examDate = new Date(item.examDate);
            const isUpcoming = examDate >= new Date();
            return (
              <div
                key={item.examId}
                className={`rounded-xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md ${isUpcoming ? "border-gray-200" : "border-gray-100 opacity-70"}`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="text-sm font-semibold text-gray-900">{item.subjectName}</h3>
                      <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badge.cls}`}>
                        {badge.label}
                      </span>
                      {!isUpcoming && (
                        <span className="text-[11px] text-gray-400">Completed</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400">{item.subjectCode}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-gray-900">
                      {examDate.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
                    </p>
                    <div className="mt-1 flex items-center justify-end gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {item.startTime} · {item.durationMinutes} min
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {item.venue}
                      </span>
                    </div>
                  </div>
                </div>
                {item.instructions && (
                  <div className="mt-3 flex items-start gap-2 rounded-lg bg-blue-50/60 px-3 py-2 text-xs text-blue-700">
                    <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>{item.instructions}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
