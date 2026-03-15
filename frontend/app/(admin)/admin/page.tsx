"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Users,
  AlertTriangle,
  IndianRupee,
  FileEdit,
  Calendar,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { fetchAdminDashboardStats } from "@/lib/api";

interface DashboardStats {
  totalStudents: number;
  attendanceDefaulters: number;
  pendingFees: number;
  reExamRegistrations: number;
  currentAcademicYear: string;
  currentSemester: string;
}

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-gray-200 ${className}`} />;
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

const fadeUp = {
  hidden: { y: 14, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.38, ease: [0.25, 0.1, 0.25, 1] as const } },
};

const statCards = [
  {
    key: "totalStudents" as const,
    label: "Total Students",
    icon: Users,
    href: "/admin",
    accent: "bg-blue-50",
    iconColor: "text-blue-500",
  },
  {
    key: "attendanceDefaulters" as const,
    label: "Attendance Defaulters",
    icon: AlertTriangle,
    href: "/admin/attendance",
    accent: "bg-amber-50",
    iconColor: "text-amber-500",
  },
  {
    key: "pendingFees" as const,
    label: "Students w/ Pending Fees",
    icon: IndianRupee,
    href: "/admin/fees",
    accent: "bg-[#E50914]/10",
    iconColor: "text-[#E50914]",
  },
  {
    key: "reExamRegistrations" as const,
    label: "Re-Exam Registrations",
    icon: FileEdit,
    href: "/admin/reexam",
    accent: "bg-purple-50",
    iconColor: "text-purple-500",
  },
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetchAdminDashboardStats().then((result) => {
      if (mounted && result?.data) setStats(result.data);
      if (mounted) setLoading(false);
    });
    return () => { mounted = false; };
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-3 h-8 w-56" />
          <Skeleton className="mt-2 h-4 w-64" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-9 w-9 rounded-lg" />
              </div>
              <Skeleton className="mt-4 h-8 w-16" />
              <Skeleton className="mt-2 h-3 w-20" />
            </div>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2].map((i) => (
            <div key={i} className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <div>
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="mt-2 h-5 w-20" />
                </div>
              </div>
            </div>
          ))}
        </div>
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
    <motion.div
      initial="hidden"
      animate="visible"
      variants={stagger}
      className="mx-auto max-w-6xl space-y-8"
    >
      {/* Header */}
      <motion.div variants={fadeUp}>
        <p className="text-[13px] text-gray-400">
          Admin <span className="mx-1.5 text-gray-300">/</span>
          <span className="text-gray-500">Dashboard</span>
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-gray-900 lg:text-4xl">
          Admin Dashboard
        </h1>
        <p className="mt-1.5 text-sm text-gray-500">
          Overview of academic management metrics.
        </p>
      </motion.div>

      {/* KPI Cards */}
      <motion.div variants={stagger} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(({ key, label, icon: Icon, href, accent, iconColor }) => (
          <motion.div key={key} variants={fadeUp}>
            <Link href={href} className="group block">
              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-gray-400">{label}</p>
                  <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${accent}`}>
                    <Icon className={`h-4 w-4 ${iconColor}`} />
                  </div>
                </div>
                <p className="mt-3 text-2xl font-semibold text-gray-900">{data[key]}</p>
                <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-gray-400 transition-colors group-hover:text-[#E50914]">
                  View details <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* Academic context */}
      <motion.div variants={stagger} className="grid gap-4 sm:grid-cols-2">
        <motion.div variants={fadeUp}>
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E50914]/10">
                <Calendar className="h-5 w-5 text-[#E50914]" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400">Current Academic Year</p>
                <p className="mt-0.5 text-lg font-semibold text-gray-900">{data.currentAcademicYear}</p>
              </div>
            </div>
          </div>
        </motion.div>
        <motion.div variants={fadeUp}>
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E50914]/10">
                <BookOpen className="h-5 w-5 text-[#E50914]" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400">Current Semester</p>
                <p className="mt-0.5 text-lg font-semibold text-gray-900">{data.currentSemester}</p>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
