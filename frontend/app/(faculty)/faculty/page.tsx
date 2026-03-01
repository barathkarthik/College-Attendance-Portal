"use client";

import { useEffect, useState } from "react";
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

export default function FacultyDashboardPage() {
  const [subjects, setSubjects] = useState<FacultyAttendanceSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await fetchFacultyAttendanceSummary();
        if (mounted) setSubjects(res.data);
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Failed to load");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-gray-500">Loading dashboard...</p>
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

  const totalStudents = subjects.reduce((s, x) => s + x.totalStudents, 0);
  const totalBelow75 = subjects.reduce((s, x) => s + x.below75Count, 0);
  const overallAvg =
    subjects.length > 0
      ? +(subjects.reduce((s, x) => s + x.averageAttendance, 0) / subjects.length).toFixed(1)
      : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          Faculty Dashboard
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Attendance overview for your assigned subjects.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-400">My Subjects</p>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E50914]/10">
              <BookOpen className="h-4 w-4 text-[#E50914]" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">{subjects.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-400">Avg Attendance</p>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E50914]/10">
              <TrendingUp className="h-4 w-4 text-[#E50914]" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">{overallAvg}%</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-400">Below 75%</p>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50">
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-red-600">{totalBelow75}</p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-sm font-semibold text-gray-900">Subject-wise Attendance</h2>
        </div>
        {subjects.length === 0 ? (
          <div className="p-12 text-center text-sm text-gray-500">
            No subjects assigned.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/80 text-xs font-medium uppercase text-gray-500">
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
                    className="border-b border-gray-100 last:border-0 hover:bg-gray-50/50"
                  >
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {sub.subjectName}
                    </td>
                    <td className="px-6 py-4 text-gray-600">{sub.semesterName}</td>
                    <td className="px-6 py-4 text-right text-gray-700">
                      {sub.totalStudents}
                    </td>
                    <td className="px-6 py-4 text-right text-gray-700">
                      {sub.averageAttendance}%
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span
                        className={`inline-flex min-w-[28px] items-center justify-center rounded-full px-2 py-0.5 text-xs font-medium ${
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
    </div>
  );
}
