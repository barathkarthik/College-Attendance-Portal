"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchTeacherSubjects, fetchSemesters, type TeacherSubject } from "@/lib/api";

export default function TeacherSubjectsPage() {
  const [subjects, setSubjects] = useState<TeacherSubject[]>([]);
  const [semesters, setSemesters] = useState<{ id: number; name: string }[]>([]);
  const [semesterId, setSemesterId] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const [subsRes, semsRes] = await Promise.all([
          fetchTeacherSubjects(semesterId),
          fetchSemesters(),
        ]);
        if (mounted) {
          setSubjects(subsRes?.data ?? []);
          setSemesters(semsRes?.data ?? []);
        }
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Failed to load");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
  }, [semesterId]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-gray-500">Loading...</p>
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

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          My Subjects
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Subjects you are assigned to teach.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Semester</label>
        <select
          value={semesterId ?? ""}
          onChange={(e) => setSemesterId(e.target.value ? Number(e.target.value) : undefined)}
          className="mt-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
        >
          <option value="">All semesters</option>
          {semesters.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {subjects.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-gray-500">
          No subjects assigned.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((s) => (
            <div
              key={s.subject_id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <h3 className="font-medium text-gray-900">{s.subject_name}</h3>
              <p className="mt-1 text-sm text-gray-500">
                {s.subject_code} &middot; {s.credits} credits
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Sem {s.semester_number} &middot; {s.year_label}
              </p>
              {s.batch_names.length > 0 && (
                <p className="mt-2 text-xs text-gray-500">
                  Batches: {s.batch_names.join(", ")}
                </p>
              )}
              <div className="mt-4 flex gap-2">
                <Link
                  href={`/teacher/attendance?subjectId=${s.subject_id}`}
                  className="rounded-md bg-[#E50914]/10 px-3 py-1.5 text-xs font-medium text-[#E50914] hover:bg-[#E50914]/20"
                >
                  Attendance
                </Link>
                <Link
                  href={`/teacher/results?subjectId=${s.subject_id}`}
                  className="rounded-md bg-[#E50914]/10 px-3 py-1.5 text-xs font-medium text-[#E50914] hover:bg-[#E50914]/20"
                >
                  Results
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
