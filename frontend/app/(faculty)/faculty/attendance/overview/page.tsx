"use client";

import { Suspense, useEffect, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Filter, Loader2 } from "lucide-react";
import {
  fetchFacultySubjects,
  fetchFacultyAttendanceDetails,
  type FacultySubject,
  type FacultyAttendanceDetail,
} from "@/lib/api";

function StatusBadge({ color }: { color: string }) {
  const styles: Record<string, string> = {
    red: "bg-red-50 text-red-600 border-red-200",
    yellow: "bg-amber-50 text-amber-600 border-amber-200",
    green: "bg-emerald-50 text-emerald-600 border-emerald-200",
  };
  const labels: Record<string, string> = {
    red: "Critical",
    yellow: "Warning",
    green: "Good",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        styles[color] ?? styles.green
      }`}
    >
      {labels[color] ?? color}
    </span>
  );
}

function AttendanceOverviewContent() {
  const searchParams = useSearchParams();
  const preSelectedSubjectId = searchParams.get("subjectId");

  const [subjects, setSubjects] = useState<FacultySubject[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("");
  const [students, setStudents] = useState<FacultyAttendanceDetail[]>([]);
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterBelow75, setFilterBelow75] = useState(false);

  useEffect(() => {
    fetchFacultySubjects()
      .then((res) => {
        setSubjects(res.data);
        if (preSelectedSubjectId) {
          setSelectedSubjectId(preSelectedSubjectId);
        }
      })
      .catch(() => setError("Failed to load subjects"))
      .finally(() => setLoadingSubjects(false));
  }, [preSelectedSubjectId]);

  useEffect(() => {
    if (!selectedSubjectId) {
      setStudents([]);
      return;
    }
    setLoadingStudents(true);
    setError(null);
    fetchFacultyAttendanceDetails(Number(selectedSubjectId))
      .then((res) => setStudents(res.data))
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Failed to load")
      )
      .finally(() => setLoadingStudents(false));
  }, [selectedSubjectId]);

  const filtered = useMemo(() => {
    if (!filterBelow75) return students;
    return students.filter((s) => s.attendancePercentage < 75);
  }, [students, filterBelow75]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          Attendance Overview
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Per-student attendance breakdown by subject.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-700">
              Subject
            </label>
            {loadingSubjects ? (
              <div className="h-10 animate-pulse rounded-lg bg-gray-100" />
            ) : (
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              >
                <option value="">Select a subject</option>
                {subjects.map((s) => (
                  <option key={s.subjectId} value={s.subjectId}>
                    {s.subjectName} — {s.semesterName}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => setFilterBelow75((v) => !v)}
              className={`flex h-10 items-center gap-2 rounded-lg border px-4 text-xs font-medium transition-colors ${
                filterBelow75
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Filter className="h-3.5 w-3.5" />
              {filterBelow75 ? "Showing Below 75%" : "Filter Below 75%"}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loadingStudents && (
        <div className="flex items-center justify-center py-12">
          <p className="text-sm text-gray-400">Loading students...</p>
        </div>
      )}

      {!loadingStudents && selectedSubjectId && (
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 px-6 py-4">
            <h2 className="text-sm font-semibold text-gray-900">
              Students ({filtered.length}
              {filterBelow75 ? ` of ${students.length}` : ""})
            </h2>
          </div>
          {filtered.length === 0 ? (
            <div className="p-12 text-center text-sm text-gray-500">
              {filterBelow75
                ? "No students below 75% attendance."
                : "No attendance records found."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50/80 text-xs font-medium uppercase text-gray-500">
                    <th className="px-6 py-3">Student</th>
                    <th className="px-6 py-3">ID</th>
                    <th className="px-6 py-3 text-right">Conducted</th>
                    <th className="px-6 py-3 text-right">Attended</th>
                    <th className="px-6 py-3 text-right">%</th>
                    <th className="px-6 py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s) => (
                    <tr
                      key={s.studentId}
                      className="border-b border-gray-100 last:border-0 hover:bg-gray-50/50"
                    >
                      <td className="px-6 py-3 font-medium text-gray-900">
                        {s.studentName}
                      </td>
                      <td className="px-6 py-3 text-gray-500">{s.studentId}</td>
                      <td className="px-6 py-3 text-right text-gray-700">
                        {s.totalConducted}
                      </td>
                      <td className="px-6 py-3 text-right text-gray-700">
                        {s.totalAttended}
                      </td>
                      <td className="px-6 py-3 text-right font-medium text-gray-900">
                        {s.attendancePercentage}%
                      </td>
                      <td className="px-6 py-3 text-center">
                        <StatusBadge color={s.statusColor} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AttendanceOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
        </div>
      }
    >
      <AttendanceOverviewContent />
    </Suspense>
  );
}
