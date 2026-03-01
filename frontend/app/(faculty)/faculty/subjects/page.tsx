"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, ClipboardCheck, BarChart3 } from "lucide-react";
import { fetchFacultySubjects, type FacultySubject } from "@/lib/api";

export default function FacultySubjectsPage() {
  const [subjects, setSubjects] = useState<FacultySubject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await fetchFacultySubjects();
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
        <p className="text-sm text-gray-500">Loading subjects...</p>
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
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          My Subjects
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Subjects assigned to you for the current academic session.
        </p>
      </div>

      {subjects.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <BookOpen className="mx-auto h-10 w-10 text-gray-300" />
          <p className="mt-3 text-sm text-gray-500">No subjects assigned.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((sub) => (
            <div
              key={sub.subjectId}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-900">
                  {sub.subjectName}
                </h3>
                <p className="mt-0.5 text-xs text-gray-500">{sub.semesterName}</p>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/faculty/attendance?subjectId=${sub.subjectId}`}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#E50914] px-3 py-2 text-xs font-medium text-white hover:bg-[#C40812] transition-colors"
                >
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Mark Attendance
                </Link>
                <Link
                  href={`/faculty/attendance/overview?subjectId=${sub.subjectId}`}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <BarChart3 className="h-3.5 w-3.5" />
                  View Attendance
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
