"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ClipboardCheck,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import {
  fetchAttendance,
  fetchSemesters,
  type AttendanceItem,
  type Semester,
} from "@/lib/api";

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-gray-200 ${className}`} />;
}

function statusBadge(color: string) {
  const map: Record<string, { label: string; cls: string; Icon: typeof CheckCircle2 }> = {
    green: { label: "Healthy", cls: "bg-emerald-50 text-emerald-600", Icon: CheckCircle2 },
    yellow: { label: "Caution", cls: "bg-amber-50 text-amber-600", Icon: AlertTriangle },
    red: { label: "At Risk", cls: "bg-red-50 text-red-600", Icon: AlertTriangle },
  };
  return map[color] ?? { label: "—", cls: "bg-gray-50 text-gray-500", Icon: ClipboardCheck };
}

export default function AttendancePage() {
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [semesterId, setSemesterId] = useState<number | "">("");
  const [data, setData] = useState<AttendanceItem[]>([]);
  const [overall, setOverall] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSemesters()
      .then((r) => {
        setSemesters(r.data);
        if (r.data.length > 0) {
          setSemesterId(r.data[0].id);
        } else {
          setLoading(false);
        }
      })
      .catch(() => {
        setError("Failed to load semesters");
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!semesterId) return;
    let mounted = true;
    setLoading(true);
    setError(null);
    fetchAttendance(typeof semesterId === "number" ? semesterId : undefined)
      .then((r) => {
        if (!mounted) return;
        setData(r.data);
        setOverall(r.overallPercentage);
      })
      .catch((e) => {
        if (mounted) setError(e instanceof Error ? e.message : "Failed to load attendance");
      })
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
          <p className="text-[13px] text-gray-400">
            Home <span className="mx-1.5 text-gray-300">/</span> Attendance
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900">
            Attendance
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Subject-wise attendance for the selected semester.
          </p>
        </div>
        <select
          value={semesterId}
          onChange={(e) => setSemesterId(e.target.value ? Number(e.target.value) : "")}
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
        >
          {semesters.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="mt-3 h-8 w-20" />
          </div>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="rounded-xl border border-gray-200 bg-white p-5">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="mt-3 h-3 w-full" />
              <Skeleton className="mt-2 h-3 w-32" />
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Overall card */}
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-400">Overall Attendance</p>
            <p className="mt-1 text-3xl font-semibold text-gray-900">{overall}%</p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-gray-200">
              <div
                className={`h-full rounded-full transition-all ${
                  overall >= 85 ? "bg-emerald-500" : overall >= 75 ? "bg-amber-500" : "bg-red-500"
                }`}
                style={{ width: `${Math.min(overall, 100)}%` }}
              />
            </div>
          </div>

          {data.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
              No attendance data for this semester.
            </div>
          ) : (
            <div className="space-y-3">
              {data.map((item) => {
                const badge = statusBadge(item.statusColor);
                const Icon = badge.Icon;
                return (
                  <div
                    key={item.subjectId}
                    className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-gray-900 truncate">
                            {item.subjectName}
                          </h3>
                          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${badge.cls}`}>
                            <Icon className="h-3 w-3" />
                            {badge.label}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                          {item.totalAttended}/{item.totalConducted} lectures
                          {item.canMissCount != null && item.canMissCount > 0
                            ? ` · Can miss ${item.canMissCount} more`
                            : ""}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-semibold text-gray-900">
                          {item.attendancePercentage}%
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                      <div
                        className={`h-full rounded-full ${
                          item.attendancePercentage >= 85
                            ? "bg-emerald-500"
                            : item.attendancePercentage >= 75
                            ? "bg-amber-500"
                            : "bg-red-500"
                        }`}
                        style={{ width: `${Math.min(item.attendancePercentage, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </motion.div>
  );
}
