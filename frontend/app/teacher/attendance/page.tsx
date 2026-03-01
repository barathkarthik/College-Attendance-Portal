"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  fetchTeacherSubjects,
  fetchTeacherAttendance,
  updateAttendance,
} from "@/lib/api";
import type { TeacherSubject, TeacherAttendance } from "@/lib/api";

function TeacherAttendanceContent() {
  const searchParams = useSearchParams();
  const initialSubjectId = searchParams.get("subjectId");
  const [subjects, setSubjects] = useState<TeacherSubject[]>([]);
  const [attendance, setAttendance] = useState<TeacherAttendance[]>([]);
  const [subjectId, setSubjectId] = useState<number | null>(
    initialSubjectId ? Number(initialSubjectId) : null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({
    totalConducted: 0,
    totalAttended: 0,
  });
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
      setAttendance([]);
      return;
    }
    let mounted = true;
    setLoading(true);
    const load = async () => {
      try {
        const res = await fetchTeacherAttendance(subjectId);
        if (mounted) setAttendance(res?.data ?? []);
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Failed to load attendance");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
  }, [subjectId]);

  const selectedSubject = subjects.find((s) => s.subject_id === subjectId);

  const startEdit = (row: TeacherAttendance) => {
    setEditingId(row.attendance_id);
    setEditForm({
      totalConducted: row.total_conducted,
      totalAttended: row.total_attended,
    });
    setSubmitError(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const handleSave = async () => {
    if (!subjectId || saving) return;
    const row = attendance.find((a) => a.attendance_id === editingId);
    if (!row) return;
    setSubmitError(null);
    setSaving(true);
    try {
      await updateAttendance({
        studentId: row.student_id,
        subjectId,
        batchId: row.batch_id,
        totalConducted: editForm.totalConducted,
        totalAttended: editForm.totalAttended,
      });
      setAttendance((prev) =>
        prev.map((a) =>
          a.attendance_id === editingId
            ? {
                ...a,
                total_conducted: editForm.totalConducted,
                total_attended: editForm.totalAttended,
                total_missed: editForm.totalConducted - editForm.totalAttended,
                attendance_percentage:
                  editForm.totalConducted === 0
                    ? 0
                    : Math.round(
                        (editForm.totalAttended / editForm.totalConducted) * 10000
                      ) / 100,
                status_color:
                  editForm.totalConducted === 0
                    ? "unknown"
                    : (editForm.totalAttended / editForm.totalConducted) * 100 <= 79
                    ? "red"
                    : (editForm.totalAttended / editForm.totalConducted) * 100 === 80
                    ? "yellow"
                    : "green",
              }
            : a
        )
      );
      setEditingId(null);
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
          Attendance Management
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          View and update attendance for your subjects.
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
            <p className="text-sm text-gray-500">Loading attendance...</p>
          ) : attendance.length === 0 ? (
            <p className="text-sm text-gray-500">No attendance records for this subject.</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                      Student
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">
                      Conducted
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">
                      Attended
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">
                      %
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">
                      Status
                    </th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {attendance.map((row) => (
                    <tr key={row.attendance_id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {row.student_name}
                      </td>
                      {editingId === row.attendance_id ? (
                        <>
                          <td className="px-4 py-3 text-right">
                            <input
                              type="number"
                              min={0}
                              value={editForm.totalConducted}
                              onChange={(e) =>
                                setEditForm((f) => ({
                                  ...f,
                                  totalConducted: parseInt(e.target.value, 10) || 0,
                                }))
                              }
                              className="w-20 rounded border border-gray-300 px-2 py-1 text-right text-sm"
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <input
                              type="number"
                              min={0}
                              max={editForm.totalConducted}
                              value={editForm.totalAttended}
                              onChange={(e) =>
                                setEditForm((f) => ({
                                  ...f,
                                  totalAttended: parseInt(e.target.value, 10) || 0,
                                }))
                              }
                              className="w-20 rounded border border-gray-300 px-2 py-1 text-right text-sm"
                            />
                          </td>
                          <td className="px-4 py-3 text-right text-sm text-gray-500">
                            —
                          </td>
                          <td className="px-4 py-3 text-right text-sm text-gray-500">
                            —
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={handleSave}
                              disabled={saving}
                              className="rounded bg-[#E50914] px-3 py-1 text-xs font-medium text-white hover:bg-[#c40812] disabled:opacity-50"
                            >
                              {saving ? "Saving..." : "Save"}
                            </button>
                            <button
                              type="button"
                              onClick={cancelEdit}
                              disabled={saving}
                              className="ml-2 rounded border border-gray-300 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-4 py-3 text-right text-sm text-gray-900">
                            {row.total_conducted}
                          </td>
                          <td className="px-4 py-3 text-right text-sm text-gray-900">
                            {row.total_attended}
                          </td>
                          <td className="px-4 py-3 text-right text-sm text-gray-900">
                            {row.attendance_percentage}%
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span
                              className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                                row.status_color === "green"
                                  ? "bg-green-100 text-green-800"
                                  : row.status_color === "yellow"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : row.status_color === "red"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {row.status_color}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => startEdit(row)}
                              className="rounded bg-[#E50914]/10 px-3 py-1 text-xs font-medium text-[#E50914] hover:bg-[#E50914]/20"
                            >
                              Edit
                            </button>
                          </td>
                        </>
                      )}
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

export default function TeacherAttendancePage() {
  return (
    <Suspense fallback={<div className="flex min-h-[40vh] items-center justify-center"><p className="text-sm text-gray-500">Loading...</p></div>}>
      <TeacherAttendanceContent />
    </Suspense>
  );
}
