"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Users,
  AlertTriangle,
  BookOpen,
  TrendingUp,
} from "lucide-react";
import {
  fetchFacultyAttendanceSummary,
  type FacultyAttendanceSummary,
} from "@/lib/api";

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-gray-200 ${className}`} />;
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

const fadeUp = {
  hidden: { y: 14, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.38, ease: [0.25, 0.1, 0.25, 1] as const } },
};

export default function FacultyDashboardPage() {
  const [subjects, setSubjects] = useState<FacultyAttendanceSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchFacultyAttendanceSummary()
      .then((res) => { if (mounted) setSubjects(res.data); })
      .catch((e) => { if (mounted) setError(e instanceof Error ? e.message : "Failed to load"); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-3 h-8 w-56" />
          <Skeleton className="mt-2 h-4 w-64" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-9 w-9 rounded-lg" />
              </div>
              <Skeleton className="mt-4 h-8 w-16" />
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-200 px-6 py-4">
            <Skeleton className="h-4 w-48" />
          </div>
          <div className="divide-y divide-gray-100">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-4 px-6 py-4">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="ml-auto h-4 w-12" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const totalBelow75 = subjects.reduce((s, x) => s + x.below75Count, 0);
  const overallAvg =
    subjects.length > 0
      ? +(subjects.reduce((s, x) => s + x.averageAttendance, 0) / subjects.length).toFixed(1)
      : 0;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={stagger}
      className="mx-auto max-w-6xl space-y-8"
    >
      {/* Header */}
      <motion.div variants={fadeUp}>
        <p className="text-[13px] text-gray-400">
          Faculty <span className="mx-1.5 text-gray-300">/</span>
          <span className="text-gray-500">Dashboard</span>
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-gray-900 lg:text-4xl">
          Faculty Dashboard
        </h1>
        <p className="mt-1.5 text-sm text-gray-500">
          Attendance overview for your assigned subjects.
        </p>
      </motion.div>

      {/* KPI Cards */}
      <motion.div variants={stagger} className="grid gap-4 sm:grid-cols-3">
        <motion.div variants={fadeUp}>
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-gray-400">My Subjects</p>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E50914]/10">
                <BookOpen className="h-4 w-4 text-[#E50914]" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-semibold text-gray-900">{subjects.length}</p>
            <p className="mt-0.5 text-xs text-gray-400">Assigned this semester</p>
          </div>
        </motion.div>

        <motion.div variants={fadeUp}>
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-gray-400">Avg Attendance</p>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E50914]/10">
                <TrendingUp className="h-4 w-4 text-[#E50914]" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-semibold text-gray-900">{overallAvg}%</p>
            <p className="mt-0.5 text-xs text-gray-400">Across all subjects</p>
          </div>
        </motion.div>

        <motion.div variants={fadeUp}>
          <div className={`rounded-xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md ${totalBelow75 > 0 ? "border-red-200" : "border-gray-200"}`}>
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-gray-400">Below 75%</p>
              <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${totalBelow75 > 0 ? "bg-red-50" : "bg-emerald-50"}`}>
                <AlertTriangle className={`h-4 w-4 ${totalBelow75 > 0 ? "text-red-500" : "text-emerald-500"}`} />
              </div>
            </div>
            <p className={`mt-3 text-2xl font-semibold ${totalBelow75 > 0 ? "text-red-600" : "text-gray-900"}`}>
              {totalBelow75}
            </p>
            <p className="mt-0.5 text-xs text-gray-400">
              {totalBelow75 === 0 ? "No defaulters" : "Students need attention"}
            </p>
          </div>
        </motion.div>
      </motion.div>

      {/* Subject table */}
      <motion.div variants={fadeUp}>
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-gray-200 px-6 py-4">
            <h2 className="text-sm font-semibold text-gray-900">Subject-wise Attendance</h2>
          </div>
          {subjects.length === 0 ? (
            <div className="flex flex-col items-center gap-3 p-12 text-center">
              <Users className="h-10 w-10 text-gray-200" />
              <p className="text-sm text-gray-500">No subjects assigned yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50/80 text-xs font-medium uppercase tracking-wide text-gray-400">
                    <th className="px-6 py-3">Subject</th>
                    <th className="px-6 py-3">Semester</th>
                    <th className="px-6 py-3 text-right">Students</th>
                    <th className="px-6 py-3 text-right">Avg %</th>
                    <th className="px-6 py-3 text-right">Below 75%</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((sub) => (
                    <tr
                      key={sub.subjectId}
                      className="border-b border-gray-100 last:border-0 transition-colors hover:bg-gray-50/60"
                    >
                      <td className="px-6 py-4 font-medium text-gray-900">{sub.subjectName}</td>
                      <td className="px-6 py-4 text-gray-500">{sub.semesterName}</td>
                      <td className="px-6 py-4 text-right text-gray-700">{sub.totalStudents}</td>
                      <td className="px-6 py-4 text-right">
                        <span className={`font-medium ${sub.averageAttendance >= 85 ? "text-emerald-600" : sub.averageAttendance >= 75 ? "text-amber-600" : "text-red-600"}`}>
                          {sub.averageAttendance}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span
                          className={`inline-flex min-w-7 items-center justify-center rounded-full px-2 py-0.5 text-xs font-medium ${
                            sub.below75Count > 0
                              ? "bg-red-50 text-red-600"
                              : "bg-emerald-50 text-emerald-600"
                          }`}
                        >
                          {sub.below75Count}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
