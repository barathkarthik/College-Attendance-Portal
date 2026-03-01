"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  fetchTeacherSubjects,
  fetchTeacherResults,
  updateResult,
} from "@/lib/api";
import type { TeacherSubject, TeacherResult } from "@/lib/api";

const COMPONENT_MAX: Record<string, number> = {
  term_end: 100,
  ica: 50,
};

function TeacherResultsContent() {
  const searchParams = useSearchParams();
  const initialSubjectId = searchParams.get("subjectId");
  const [subjects, setSubjects] = useState<TeacherSubject[]>([]);
  const [results, setResults] = useState<TeacherResult[]>([]);
  const [subjectId, setSubjectId] = useState<number | null>(
    initialSubjectId ? Number(initialSubjectId) : null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editMarks, setEditMarks] = useState(0);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await fetchTeacherSubjects();
        if (mounted) setSubjects(res?.data ?? []);
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Failed to load subjects");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!subjectId) {
      setResults([]);
      return;
    }
    let mounted = true;
    setLoading(true);
    const load = async () => {
      try {
        const res = await fetchTeacherResults(subjectId);
        if (mounted) setResults(res?.data ?? []);
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Failed to load results");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
  }, [subjectId]);

  const selectedSubject = subjects.find((s) => s.subject_id === subjectId);

  const groupedByStudent = results.reduce<
    Record<string, { student_name: string; tee?: TeacherResult; ica?: TeacherResult }>
  >((acc, r) => {
    if (!acc[r.student_id]) {
      acc[r.student_id] = { student_name: r.student_name };
    }
    if (r.component_name === "term_end") acc[r.student_id].tee = r;
    else if (r.component_name === "ica") acc[r.student_id].ica = r;
    return acc;
  }, {});

  const startEdit = (row: TeacherResult) => {
    setEditingKey(`${row.student_id}-${row.component_id}`);
    setEditMarks(row.marks_obtained);
    setSubmitError(null);
  };

  const cancelEdit = () => {
    setEditingKey(null);
  };

  const handleSave = async (row: TeacherResult) => {
    if (!subjectId || saving) return;
    const maxMarks = COMPONENT_MAX[row.component_name] ?? row.maximum_marks;
    setSubmitError(null);
    setSaving(true);
    try {
      await updateResult({
        studentId: row.student_id,
        subjectId,
        componentId: row.component_id,
        marksObtained: editMarks,
        maximumMarks: maxMarks,
      });
      setResults((prev) =>
        prev.map((r) =>
          r.student_id === row.student_id && r.component_id === row.component_id
            ? { ...r, marks_obtained: editMarks }
            : r
        )
      );
      setEditingKey(null);
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading && subjects.length === 0) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          Results Management
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          View and update marks for your subjects.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Subject</label>
        <select
          value={subjectId ?? ""}
          onChange={(e) =>
            setSubjectId(e.target.value ? Number(e.target.value) : null)
          }
          className="mt-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
        >
          <option value="">Select subject</option>
          {subjects.map((s) => (
            <option key={s.subject_id} value={s.subject_id}>
              {s.subject_name}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {subjectId && selectedSubject && (
        <>
          {submitError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {submitError}
            </div>
          )}
          {loading ? (
            <p className="text-sm text-gray-500">Loading results...</p>
          ) : Object.keys(groupedByStudent).length === 0 ? (
            <p className="text-sm text-gray-500">No results for this subject.</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                      Student
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">
                      ICA
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">
                      TEE
                    </th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {Object.entries(groupedByStudent).map(([sid, data]) => (
                    <tr key={sid} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {data.student_name}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {data.ica ? (
                          editingKey === `${sid}-${data.ica.component_id}` ? (
                            <span className="flex items-center justify-end gap-1">
                              <input
                                type="number"
                                min={0}
                                max={50}
                                value={editMarks}
                                onChange={(e) =>
                                  setEditMarks(
                                    Math.min(
                                      50,
                                      Math.max(0, parseInt(e.target.value, 10) || 0)
                                    )
                                  )
                                }
                                className="w-16 rounded border border-gray-300 px-2 py-1 text-right text-sm"
                              />
                              <span className="text-xs text-gray-400">/50</span>
                              <button
                                type="button"
                                onClick={() => handleSave(data.ica!)}
                                disabled={saving}
                                className="ml-1 rounded bg-[#E50914] px-2 py-0.5 text-xs text-white hover:bg-[#c40812] disabled:opacity-50"
                              >
                                {saving ? "Saving..." : "Save"}
                              </button>
                              <button
                                type="button"
                                onClick={cancelEdit}
                                disabled={saving}
                                className="rounded border border-gray-300 px-2 py-0.5 text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                              >
                                Cancel
                              </button>
                            </span>
                          ) : (
                            <span>
                              {data.ica.marks_obtained}
                              <span className="text-gray-400">/50</span>
                              <button
                                type="button"
                                onClick={() => startEdit(data.ica!)}
                                className="ml-2 text-xs text-[#E50914] hover:underline"
                              >
                                Edit
                              </button>
                            </span>
                          )
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {data.tee ? (
                          editingKey === `${sid}-${data.tee.component_id}` ? (
                            <span className="flex items-center justify-end gap-1">
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={editMarks}
                                onChange={(e) =>
                                  setEditMarks(
                                    Math.min(
                                      100,
                                      Math.max(0, parseInt(e.target.value, 10) || 0)
                                    )
                                  )
                                }
                                className="w-16 rounded border border-gray-300 px-2 py-1 text-right text-sm"
                              />
                              <span className="text-xs text-gray-400">/100</span>
                              <button
                                type="button"
                                onClick={() => handleSave(data.tee!)}
                                disabled={saving}
                                className="ml-1 rounded bg-[#E50914] px-2 py-0.5 text-xs text-white hover:bg-[#c40812] disabled:opacity-50"
                              >
                                {saving ? "Saving..." : "Save"}
                              </button>
                              <button
                                type="button"
                                onClick={cancelEdit}
                                className="rounded border border-gray-300 px-2 py-0.5 text-xs text-gray-700 hover:bg-gray-50"
                              >
                                Cancel
                              </button>
                            </span>
                          ) : (
                            <span>
                              {data.tee.marks_obtained}
                              <span className="text-gray-400">/100</span>
                              <button
                                type="button"
                                onClick={() => startEdit(data.tee!)}
                                className="ml-2 text-xs text-[#E50914] hover:underline"
                              >
                                Edit
                              </button>
                            </span>
                          )
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3"></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function TeacherResultsPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[40vh] items-center justify-center"><p className="text-sm text-gray-500">Loading...</p></div>}>
      <TeacherResultsContent />
    </Suspense>
  );
}
