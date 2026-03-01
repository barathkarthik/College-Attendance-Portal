"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Check, X as XIcon, Loader2 } from "lucide-react";
import {
  fetchFacultySubjects,
  fetchFacultyAttendanceDetails,
  markFacultyAttendance,
  type FacultySubject,
  type FacultyAttendanceDetail,
} from "@/lib/api";

function MarkAttendanceContent() {
  const searchParams = useSearchParams();
  const preSelectedSubjectId = searchParams.get("subjectId");

  const [subjects, setSubjects] = useState<FacultySubject[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [students, setStudents] = useState<
    Array<FacultyAttendanceDetail & { present: boolean }>
  >([]);
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    fetchFacultySubjects()
      .then((res) => {
        setSubjects(res.data);
        if (preSelectedSubjectId) {
          setSelectedSubjectId(preSelectedSubjectId);
        }
      })
      .catch(() => setToast({ type: "error", message: "Failed to load subjects" }))
      .finally(() => setLoadingSubjects(false));
  }, [preSelectedSubjectId]);

  const loadStudents = useCallback(async (subjectId: string) => {
    if (!subjectId) return;
    setLoadingStudents(true);
    try {
      const res = await fetchFacultyAttendanceDetails(Number(subjectId));
      setStudents(res.data.map((s) => ({ ...s, present: true })));
    } catch (e) {
      setStudents([]);
      setToast({ type: "error", message: e instanceof Error ? e.message : "Failed to load students" });
    } finally {
      setLoadingStudents(false);
    }
  }, []);

  useEffect(() => {
    if (selectedSubjectId) loadStudents(selectedSubjectId);
  }, [selectedSubjectId, loadStudents]);

  const toggleAll = (present: boolean) => {
    setStudents((prev) => prev.map((s) => ({ ...s, present })));
  };

  const toggleStudent = (studentId: string) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.studentId === studentId ? { ...s, present: !s.present } : s
      )
    );
  };

  const handleSubmit = async () => {
    if (!selectedSubjectId || students.length === 0) return;
    setSubmitting(true);
    setToast(null);
    try {
      const result = await markFacultyAttendance({
        subjectId: Number(selectedSubjectId),
        date,
        records: students.map((s) => ({
          studentId: s.studentId,
          present: s.present,
        })),
      });
      setToast({ type: "success", message: result.message });
    } catch (e) {
      setToast({
        type: "error",
        message: e instanceof Error ? e.message : "Failed to mark attendance",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const presentCount = students.filter((s) => s.present).length;
  const absentCount = students.length - presentCount;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          Mark Attendance
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Select subject and date, then mark each student.
        </p>
      </div>

      {toast && (
        <div
          className={`rounded-lg border p-3 text-sm ${
            toast.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {toast.message}
        </div>
      )}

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
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-700">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
            />
          </div>
        </div>
      </div>

      {loadingStudents && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
        </div>
      )}

      {!loadingStudents && students.length > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <div className="flex items-center gap-4">
              <h2 className="text-sm font-semibold text-gray-900">
                Students ({students.length})
              </h2>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Present: {presentCount}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  Absent: {absentCount}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => toggleAll(true)}
                className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                All Present
              </button>
              <button
                type="button"
                onClick={() => toggleAll(false)}
                className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                All Absent
              </button>
            </div>
          </div>

          <ul className="divide-y divide-gray-100">
            {students.map((s) => (
              <li
                key={s.studentId}
                className="flex items-center justify-between px-6 py-3 hover:bg-gray-50/50"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {s.studentName}
                  </p>
                  <p className="text-xs text-gray-500">{s.studentId}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleStudent(s.studentId)}
                  className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition-colors ${
                    s.present
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-red-300 bg-red-50 text-red-500"
                  }`}
                >
                  {s.present ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <XIcon className="h-4 w-4" />
                  )}
                </button>
              </li>
            ))}
          </ul>

          <div className="border-t border-gray-200 px-6 py-4">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#E50914] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#C40812] transition-colors disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? "Submitting..." : "Submit Attendance"}
            </button>
          </div>
        </div>
      )}

      {!loadingStudents && selectedSubjectId && students.length === 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <p className="text-sm text-gray-500">
            No students found for this subject.
          </p>
        </div>
      )}
    </div>
  );
}

export default function MarkAttendancePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
        </div>
      }
    >
      <MarkAttendanceContent />
    </Suspense>
  );
}
