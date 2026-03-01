"use client";

import { useEffect, useState } from "react";
import {
  Users,
  AlertTriangle,
  IndianRupee,
  FileEdit,
  Calendar,
  BookOpen,
} from "lucide-react";
import { fetchAdminDashboardStats } from "@/lib/api";

interface DashboardStats {
  totalStudents: number;
  attendanceDefaulters: number;
  pendingFees: number;
  reExamRegistrations: number;
  currentAcademicYear: string;
  currentSemester: string;
}

const statCards = [
  {
    key: "totalStudents" as const,
    label: "Total Students",
    icon: Users,
    href: "/admin",
  },
  {
    key: "attendanceDefaulters" as const,
    label: "Attendance Defaulters",
    icon: AlertTriangle,
    href: "/admin/attendance",
  },
  {
    key: "pendingFees" as const,
    label: "Pending Fees",
    icon: IndianRupee,
    href: "/admin",
  },
  {
    key: "reExamRegistrations" as const,
    label: "Re-Exam Registrations",
    icon: FileEdit,
    href: "/admin/reexam",
  },
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const result = await fetchAdminDashboardStats();
      if (mounted && result?.data) {
        setStats(result.data);
      }
      if (mounted) setLoading(false);
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-gray-500">Loading analytics...</p>
      </div>
    );
  }

  const data = stats ?? {
    totalStudents: 0,
    attendanceDefaulters: 0,
    pendingFees: 0,
    reExamRegistrations: 0,
    currentAcademicYear: "—",
    currentSemester: "—",
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900 lg:text-3xl">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Overview of academic management metrics.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(({ key, label, icon: Icon }) => (
          <div
            key={key}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-gray-400">{label}</p>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E50914]/10">
                <Icon className="h-4 w-4 text-[#E50914]" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-semibold text-gray-900">
              {data[key]}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E50914]/10">
              <Calendar className="h-5 w-5 text-[#E50914]" />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-400">
                Current Academic Year
              </p>
              <p className="text-lg font-semibold text-gray-900">
                {data.currentAcademicYear}
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E50914]/10">
              <BookOpen className="h-5 w-5 text-[#E50914]" />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-400">
                Current Semester
              </p>
              <p className="text-lg font-semibold text-gray-900">
                {data.currentSemester}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
