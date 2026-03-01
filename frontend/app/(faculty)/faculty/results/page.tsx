"use client";

import { useEffect, useState, useCallback } from "react";
import { Loader2 } from "lucide-react";
import {
  fetchFacultySubjects,
  fetchFacultyAttendanceDetails,
  submitFacultyIcaMarks,
  type FacultySubject,
  type FacultyAttendanceDetail,
} from "@/lib/api";

export default function FacultyResultsPage() {
  const [subjects, setSubjects] = useState<FacultySubject[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<FacultySubject | null>(null);
  const [students, setStudents] = useState<
    Array<FacultyAttendanceDetail & { ica: string }>
  >([]);
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    fetchFacultySubjects()
      .then((res) => setSubjects(res.data))
      .catch(() => setSubjects([]))
      .finally(() => setLoadingSubjects(false));
  }, []);

  const loadStudents = useCallback(async (subjectId: number) => {
    setLoadingStudents(true);
    try {
      const res = await fetchFacultyAttendanceDetails(subjectId);
      setStudents(res.data.map((s) => ({ ...s, ica: "" })));
    } catch (e) {
      setStudents([]);
      setToast({ type: "error", message: e instanceof Error ? e.message : "Failed to load students" });
    } finally {
      setLoadingStudents(false);
    }
  }, []);

  useEffect(() => {
    if (selectedSubject) {
      loadStudents(selectedSubject.subjectId);
    } else {
      setStudents([]);
    }
  }, [selectedSubject, loadStudents]);

  const updateIca = (studentId: string, value: string) => {
    if (value === "") {
      setStudents((prev) =>
        prev.map((s) => (s.studentId === studentId ? { ...s, ica: "" } : s))
      );
      return;
    }
    const parsed = parseInt(value, 10);
    if (isNaN(parsed)) return;
    const num = Math.min(50, Math.max(0, parsed));
    setStudents((prev) =>
      prev.map((s) =>
        s.studentId === studentId ? { ...s, ica: String(num) } : s
      )
    );
  };

  const handleIcaChange = (studentId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    if (v === "") {
      updateIca(studentId, "");
      return;
    }
    const parsed = parseInt(v, 10);
    if (isNaN(parsed) || parsed < 0) return;
    updateIca(studentId, String(Math.min(50, parsed)));
  };

  const validateAndSubmit = async () => {
    if (!selectedSubject || students.length === 0) return;
    const marks: Array<{ studentId: string; ica: number }> = [];
    for (const s of students) {
      const icaNum = s.ica === "" ? NaN : parseInt(s.ica, 10);
      if (isNaN(icaNum) || icaNum < 0 || icaNum > 50) {
        setToast({ type: "error", message: `Invalid ICA for ${s.studentName}. Must be 0–50.` });
        return;
      }
      marks.push({ studentId: s.studentId, ica: icaNum });
    }
    setSubmitting(true);
    setToast(null);
    try {
      const result = await submitFacultyIcaMarks({
        subjectId: selectedSubject.subjectId,
        semesterId: selectedSubject.semesterId,
        marks,
      });
      setToast({ type: "success", message: result.message });
    } catch (e) {
      setToast({
        type: "error",
        message: e instanceof Error ? e.message : "Failed to submit ICA marks",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit = selectedSubject && students.length > 0 && !submitting;
  const hasInvalidIca = students.some((s) => {
    if (s.ica === "") return true;
    const n = parseInt(s.ica, 10);
    return isNaN(n) || n < 0 || n > 50;
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          ICA Marks Entry
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Enter internal assessment marks (0–50) for your students.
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
        <label className="mb-2 block text-xs font-medium text-gray-700">
          Subject
        </label>
        {loadingSubjects ? (
          <div className="h-10 w-48 animate-pulse rounded-lg bg-gray-100" />
        ) : (
          <select
            value={selectedSubject?.subjectId ?? ""}
            onChange={(e) => {
              const id = e.target.value ? Number(e.target.value) : null;
              setSelectedSubject(
                id ? subjects.find((s) => s.subjectId === id) ?? null : null
              );
            }}
            className="h-10 w-full max-w-md rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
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

      {loadingStudents && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
        </div>
      )}

      {!loadingStudents && selectedSubject && students.length > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 px-6 py-4">
            <h2 className="text-sm font-semibold text-gray-900">
              Students ({students.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/80 text-xs font-medium uppercase text-gray-500">
                  <th className="px-6 py-3">Student ID</th>
                  <th className="px-6 py-3">Student Name</th>
                  <th className="px-6 py-3">ICA (0–50)</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr
                    key={s.studentId}
                    className="border-b border-gray-100 last:border-0 hover:bg-gray-50/50"
                  >
                    <td className="px-6 py-3 font-medium text-gray-900">
                      {s.studentId}
                    </td>
                    <td className="px-6 py-3 text-gray-700">{s.studentName}</td>
                    <td className="px-6 py-3">
                      <input
                        type="number"
                        min={0}
                        max={50}
                        value={s.ica}
                        onChange={(e) => handleIcaChange(s.studentId, e)}
                        onKeyDown={(e) => {
                          if (e.key === "-" || e.key === "e" || e.key === "E") {
                            e.preventDefault();
                          }
                        }}
                        placeholder="0–50"
                        className="h-9 w-20 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-gray-200 px-6 py-4">
            <button
              type="button"
              onClick={validateAndSubmit}
              disabled={!canSubmit || hasInvalidIca}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#E50914] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#C40812] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? "Saving..." : "Submit ICA Marks"}
            </button>
          </div>
        </div>
      )}

      {!loadingStudents && selectedSubject && students.length === 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <p className="text-sm text-gray-500">No students found for this subject.</p>
        </div>
      )}
    </div>
  );
}
