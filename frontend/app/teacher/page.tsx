"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, ClipboardCheck, Award } from "lucide-react";
import { fetchTeacherSubjects, fetchSemesters } from "@/lib/api";
import type { TeacherSubject } from "@/lib/api";

export default function TeacherDashboardPage() {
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
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900 lg:text-3xl">
          Teacher Dashboard
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Overview of your assigned subjects and quick actions.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <select
          value={semesterId ?? ""}
          onChange={(e) => setSemesterId(e.target.value ? Number(e.target.value) : undefined)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
        >
          <option value="">All semesters</option>
          {semesters.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/teacher/subjects"
          className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-400">My Subjects</p>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E50914]/10">
              <BookOpen className="h-4 w-4 text-[#E50914]" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">{subjects.length}</p>
          <p className="mt-1 text-xs text-gray-500">View all subjects</p>
        </Link>
        <Link
          href="/teacher/attendance"
          className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-400">Attendance</p>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E50914]/10">
              <ClipboardCheck className="h-4 w-4 text-[#E50914]" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">Manage</p>
          <p className="mt-1 text-xs text-gray-500">Mark and update attendance</p>
        </Link>
        <Link
          href="/teacher/results"
          className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-400">Results</p>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E50914]/10">
              <Award className="h-4 w-4 text-[#E50914]" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">Manage</p>
          <p className="mt-1 text-xs text-gray-500">Enter and update marks</p>
        </Link>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-medium text-gray-900">Assigned Subjects</h2>
        <p className="mt-1 text-sm text-gray-500">Subjects you teach this semester.</p>
        {subjects.length === 0 ? (
          <p className="mt-4 text-sm text-gray-500">No subjects assigned.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {subjects.map((s) => (
              <li
                key={s.subject_id}
                className="flex items-center justify-between rounded-lg border border-gray-100 p-3 hover:bg-gray-50"
              >
                <div>
                  <p className="font-medium text-gray-900">{s.subject_name}</p>
                  <p className="text-xs text-gray-500">
                    {s.subject_code} &middot; {s.credits} credits &middot; {s.year_label}
                  </p>
                </div>
                <div className="flex gap-2">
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
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
