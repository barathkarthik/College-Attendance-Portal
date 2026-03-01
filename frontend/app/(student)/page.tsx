"use client";

import Link from "next/link";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  TrendingUp,
  Percent,
  IndianRupee,
  ArrowUpRight,
  ArrowRight,
  Megaphone,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import {
  fetchFees,
  fetchAttendance,
  fetchProfile,
  fetchNews,
  type AttendanceItem,
  type NewsItem,
} from "@/lib/api";

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};

const fadeUp = {
  hidden: { y: 16, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] as const },
  },
};

function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded bg-gray-200 ${className}`}
    />
  );
}

function attendanceStatus(pct: number) {
  if (pct >= 85) return { label: "Healthy", color: "text-emerald-600", bg: "bg-emerald-50", stroke: "#10b981", bar: "bg-emerald-500" };
  if (pct >= 75) return { label: "Caution", color: "text-amber-600", bg: "bg-amber-50", stroke: "#f59e0b", bar: "bg-amber-500" };
  return { label: "At Risk", color: "text-red-600", bg: "bg-red-50", stroke: "#ef4444", bar: "bg-red-500" };
}

function missableLectures(total: number, attended: number) {
  const required = Math.ceil(total * 0.75);
  const canMiss = attended - required;
  return canMiss > 0 ? canMiss : 0;
}

function cgpaStatus(cgpa: number) {
  if (cgpa >= 9) return { label: "Excellent", color: "text-emerald-600", bg: "bg-emerald-50" };
  if (cgpa >= 8) return { label: "Good", color: "text-emerald-600", bg: "bg-emerald-50" };
  if (cgpa >= 7) return { label: "Satisfactory", color: "text-amber-600", bg: "bg-amber-50" };
  return { label: "Needs Attention", color: "text-red-600", bg: "bg-red-50" };
}

function CircularGauge({ percent, stroke, size = 64 }: { percent: number; stroke: string; size?: number }) {
  const strokeWidth = 5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const progress = useMotionValue(0);
  const dashOffset = useTransform(progress, (v) => circumference - (v / 100) * circumference);

  const textRef = useRef<SVGTextElement>(null);

  useEffect(() => {
    const controls = animate(progress, percent, {
      duration: 1.2,
      ease: [0.25, 0.1, 0.25, 1],
      onUpdate: (v) => {
        if (textRef.current) textRef.current.textContent = `${Math.round(v)}%`;
      },
    });
    return () => controls.stop();
  }, [percent, progress]);

  return (
    <svg width={size} height={size} className="shrink-0">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#e5e7eb"
        strokeWidth={strokeWidth}
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        style={{ strokeDashoffset: dashOffset }}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text
        ref={textRef}
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="central"
        className="fill-gray-900 text-[13px] font-semibold"
      >
        0%
      </text>
    </svg>
  );
}

export default function HomePage() {
  const { role, isLoading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [attendanceData, setAttendanceData] = useState<{
    items: AttendanceItem[];
    overallPercent: number;
    totalLectures: number;
    totalAttended: number;
  }>({ items: [], overallPercent: 0, totalLectures: 0, totalAttended: 0 });

  const [cgpa, setCgpa] = useState<number>(0);
  const [announcement, setAnnouncement] = useState<NewsItem | null>(null);

  const [fees, setFees] = useState<{
    pending: boolean;
    amount: number;
    dueDate: string;
  }>({ pending: false, amount: 0, dueDate: "" });

  useEffect(() => {
    if (authLoading) return;
    if (role !== "student") {
      setLoading(false);
      return;
    }
    let mounted = true;

    const load = async () => {
      try {
        const [attendanceRes, profileRes, feesRes, newsRes] = await Promise.allSettled([
          fetchAttendance(),
          fetchProfile(),
          fetchFees(),
          fetchNews(),
        ]);

        if (!mounted) return;

        if (attendanceRes.status === "fulfilled") {
          const { data, overallPercentage } = attendanceRes.value;
          const totalLectures = data.reduce((s, a) => s + a.totalConducted, 0);
          const totalAttended = data.reduce((s, a) => s + a.totalAttended, 0);
          setAttendanceData({
            items: data,
            overallPercent: overallPercentage,
            totalLectures,
            totalAttended,
          });
        }

        if (profileRes.status === "fulfilled") {
          setCgpa(profileRes.value.data.cgpa ?? 0);
        }

        if (feesRes.status === "fulfilled") {
          const pendingFees = feesRes.value.data.filter(
            (f) => f.status === "pending" || f.status === "overdue"
          );
          const totalPending = pendingFees.reduce((s, f) => s + f.amount, 0);
          const nextDue = pendingFees.sort(
            (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
          )[0];
          setFees({
            pending: totalPending > 0,
            amount: totalPending,
            dueDate: nextDue
              ? new Date(nextDue.dueDate).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })
              : "",
          });
        }

        if (newsRes.status === "fulfilled" && newsRes.value.data.length > 0) {
          setAnnouncement(newsRes.value.data[0]);
        }
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Failed to load dashboard");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => { mounted = false; };
  }, [role, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <Skeleton className="h-4 w-40" />
          <Skeleton className="mt-3 h-9 w-64" />
          <Skeleton className="mt-2 h-4 w-56" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-gray-200 bg-white p-5">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="mt-4 h-7 w-16" />
              <Skeleton className="mt-2 h-3 w-24" />
            </div>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="rounded-xl border border-gray-200 bg-white p-5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="mt-4 h-16 w-full" />
              <Skeleton className="mt-3 h-3 w-40" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl">
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  const attPercent = attendanceData.overallPercent;
  const attStatus = attendanceStatus(attPercent);
  const canMiss = missableLectures(attendanceData.totalLectures, attendanceData.totalAttended);
  const cgpaStat = cgpaStatus(cgpa);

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
          Home <span className="mx-1.5 text-gray-300">/</span>
          <span className="text-gray-500">Dashboard</span>
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-gray-900 lg:text-4xl">
          Student Dashboard
        </h1>
        <p className="mt-1.5 text-sm text-gray-500">
          Welcome back. Here&apos;s your academic overview.
        </p>
      </motion.div>

      {/* KPI Strip */}
      <motion.div variants={stagger} className="grid gap-4 sm:grid-cols-3">
        <motion.div variants={fadeUp} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-400">Attendance</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E50914]/10">
              <Percent className="h-4 w-4 text-[#E50914]" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">{attPercent}%</p>
          <p className="mt-0.5 text-xs text-gray-400">Overall this semester</p>
        </motion.div>

        <motion.div variants={fadeUp} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-400">Current CGPA</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E50914]/10">
              <TrendingUp className="h-4 w-4 text-[#E50914]" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">{cgpa > 0 ? cgpa : "—"}</p>
          <p className="mt-0.5 text-xs text-gray-400">
            {cgpa > 0 ? cgpaStat.label : "No results yet"}
          </p>
        </motion.div>

        <motion.div variants={fadeUp} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-400">Pending Fees</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E50914]/10">
              <IndianRupee className="h-4 w-4 text-[#E50914]" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">&#x20B9;{fees.amount.toLocaleString("en-IN")}</p>
          <p className="mt-0.5 text-xs text-gray-400">
            {fees.dueDate ? `Due ${fees.dueDate}` : "No pending fees"}
          </p>
        </motion.div>
      </motion.div>

      {/* Academic Overview */}
      <motion.div variants={fadeUp}>
        <h2 className="mb-4 text-lg font-semibold tracking-tight text-gray-900">
          Academic Overview
        </h2>

        <motion.div variants={stagger} className="grid gap-4 sm:grid-cols-2">
          {/* Attendance Card */}
          <motion.div variants={fadeUp}>
            <Link href="/attendance" className="group block">
              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-900">Attendance</h3>
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${attStatus.bg} ${attStatus.color}`}>
                    {attStatus.label}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-4">
                  <CircularGauge percent={attPercent} stroke={attStatus.stroke} />
                  <div>
                    <p className="text-xs text-gray-400">{attendanceData.totalAttended}/{attendanceData.totalLectures} lectures</p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {canMiss > 0
                        ? `Can miss ${canMiss} more lecture${canMiss !== 1 ? "s" : ""}`
                        : "Attend all upcoming lectures"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                  <motion.div
                    className={`h-full rounded-full ${attStatus.bar}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${attPercent}%` }}
                    transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1] }}
                  />
                </div>
              </div>
            </Link>
          </motion.div>

          {/* Academic Standing */}
          <motion.div variants={fadeUp}>
            <Link href="/results" className="group block">
              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-900">Academic Standing</h3>
                  {cgpa > 0 && (
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${cgpaStat.bg} ${cgpaStat.color}`}>
                      {cgpaStat.label}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-end gap-3">
                  <span className="text-3xl font-semibold tracking-tight text-gray-900">
                    {cgpa > 0 ? cgpa : "—"}
                  </span>
                  {cgpa > 0 && (
                    <span className="mb-1 flex items-center gap-0.5 text-xs font-medium text-emerald-600">
                      <ArrowUpRight className="h-3 w-3" />
                      CGPA
                    </span>
                  )}
                </div>

                <p className="mt-3 text-xs text-gray-500">
                  {cgpa > 0 ? "View detailed results" : "No results published yet"}
                </p>
              </div>
            </Link>
          </motion.div>

          {/* Fees Status */}
          <motion.div variants={fadeUp}>
            <div className={`rounded-xl border bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md ${fees.pending ? "border-[#E50914]/30" : "border-gray-200"}`}>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-900">Fees Status</h3>
                {fees.pending ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-medium text-red-600">
                    <AlertTriangle className="h-3 w-3" />
                    Pending
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-600">
                    <CheckCircle2 className="h-3 w-3" />
                    Paid
                  </span>
                )}
              </div>

              {fees.pending ? (
                <>
                  <p className="mt-4 text-3xl font-semibold tracking-tight text-gray-900">
                    &#x20B9;{fees.amount.toLocaleString("en-IN")}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Due by {fees.dueDate}
                  </p>
                  <Link
                    href="/fees"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#E50914] px-4 py-2 text-xs font-medium text-[#E50914] transition-colors duration-150 hover:bg-[#E50914] hover:text-white"
                  >
                    Pay Now
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </>
              ) : (
                <>
                  <p className="mt-4 text-sm text-gray-500">
                    All fees have been paid for the current semester.
                  </p>
                  <Link href="/fees" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-gray-700">
                    View history <ArrowRight className="h-3 w-3" />
                  </Link>
                </>
              )}
            </div>
          </motion.div>

          {/* Latest Announcement */}
          <motion.div variants={fadeUp}>
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-900">Latest Announcement</h3>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E50914]/10">
                  <Megaphone className="h-4 w-4 text-[#E50914]" />
                </div>
              </div>

              {announcement ? (
                <>
                  <p className="mt-4 text-sm font-medium leading-snug text-gray-800">
                    {announcement.title}
                  </p>
                  <p className="mt-1.5 text-xs text-gray-400">
                    {announcement.publishedAt
                      ? new Date(announcement.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                      : new Date(announcement.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </>
              ) : (
                <p className="mt-4 text-sm text-gray-500">No announcements yet.</p>
              )}

              <Link
                href="/announcements"
                className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#E50914] hover:underline"
              >
                View all announcements
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
