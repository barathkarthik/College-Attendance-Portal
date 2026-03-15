"use client";

import { useEffect, useState } from "react";
import {
  fetchAnalytics,
  fetchSemesters,
  downloadExport,
  type AnalyticsData,
  type Semester,
} from "@/lib/api";
import { Download } from "lucide-react";
import { useToast } from "@/components/toast";

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-gray-200 ${className}`} />;
}

const ACCENT = "#E50914";

// Simple SVG pie chart
function PieChart({
  data,
  labels,
  colors,
}: {
  data: number[];
  labels: string[];
  colors: string[];
}) {
  const total = data.reduce((a, b) => a + b, 0);
  if (total === 0) {
    return (
      <div className="flex h-[220px] items-center justify-center text-sm text-gray-500">
        No data
      </div>
    );
  }
  let cumulative = 0;
  const segments = data.map((v, i) => {
    const pct = v / total;
    const start = cumulative;
    cumulative += pct;
    const angle1 = start * 360;
    const angle2 = cumulative * 360;
    const largeArc = pct > 0.5 ? 1 : 0;
    const x1 = 100 + 80 * Math.cos(((angle1 - 90) * Math.PI) / 180);
    const y1 = 100 + 80 * Math.sin(((angle1 - 90) * Math.PI) / 180);
    const x2 = 100 + 80 * Math.cos(((angle2 - 90) * Math.PI) / 180);
    const y2 = 100 + 80 * Math.sin(((angle2 - 90) * Math.PI) / 180);
    const d = `M 100 100 L ${x1} ${y1} A 80 80 0 ${largeArc} 1 ${x2} ${y2} Z`;
    return { d, color: colors[i] ?? "#ccc", label: labels[i], value: v };
  });
  return (
    <div className="flex flex-col items-center gap-4">
      <svg viewBox="0 0 200 200" className="h-[200px] w-[200px] shrink-0">
        {segments.map((s, i) => (
          <path key={i} d={s.d} fill={s.color} />
        ))}
      </svg>
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1">
        {segments.map((s, i) => (
          <span key={i} className="flex items-center gap-1.5 text-xs text-gray-600">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-sm"
              style={{ backgroundColor: s.color }}
            />
            {s.label}: {s.value}
          </span>
        ))}
      </div>
    </div>
  );
}

// Simple bar chart
function BarChart({
  data,
  labels,
  color,
}: {
  data: number[];
  labels: string[];
  color: string;
}) {
  const max = Math.max(...data, 1);
  return (
    <div className="flex flex-col gap-2">
      {data.map((v, i) => (
        <div key={i} className="flex items-center gap-3">
          <span className="w-20 shrink-0 text-xs font-medium text-gray-600">
            {labels[i]}
          </span>
          <div className="flex-1 overflow-hidden rounded bg-gray-100">
            <div
              className="h-7 rounded transition-[width]"
              style={{
                width: `${(v / max) * 100}%`,
                backgroundColor: color,
              }}
            />
          </div>
          <span className="w-8 shrink-0 text-right text-xs font-medium text-gray-700">
            {v}
          </span>
        </div>
      ))}
      {data.every((d) => d === 0) && (
        <p className="py-4 text-center text-sm text-gray-500">No data</p>
      )}
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const toast = useToast();
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [semesterId, setSemesterId] = useState<number | "">("");
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const loadSemesters = async () => {
      try {
        const res = await fetchSemesters();
        if (mounted && res.data.length > 0) {
          setSemesters(res.data);
          setSemesterId(res.data[0].id);
        }
      } catch {
        if (mounted) setError("Failed to load semesters");
      }
    };
    loadSemesters();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!semesterId || typeof semesterId !== "number") {
      setLoading(false);
      setData(null);
      return;
    }
    let mounted = true;
    setLoading(true);
    setError(null);
    const load = async () => {
      try {
        const res = await fetchAnalytics(semesterId);
        if (mounted) {
          setData(res.data);
        }
      } catch (e) {
        if (mounted) {
          setError(e instanceof Error ? e.message : "Failed to load analytics");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [semesterId]);

  const handleExport = async (
    type: "attendance" | "fees" | "results" | "reexam"
  ) => {
    setExporting(type);
    try {
      await downloadExport(
        type,
        typeof semesterId === "number" ? semesterId : undefined
      );
      toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} export downloaded.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Export failed");
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="min-w-0">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Analytics</h1>
          <p className="mt-0.5 text-sm text-gray-500">
            Semester-wise attendance, fees, results, and re-exam insights
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-600">
            Semester:
          </label>
          <select
            value={semesterId}
            onChange={(e) =>
              setSemesterId(e.target.value ? Number(e.target.value) : "")
            }
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
          >
            {semesters.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-lg border border-gray-200 bg-white p-5">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="mt-3 h-8 w-16" />
              </div>
            ))}
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {[1, 2].map((i) => (
              <div key={i} className="rounded-lg border border-gray-200 bg-white p-6">
                <Skeleton className="h-4 w-40" />
                <div className="mt-4 flex justify-center">
                  <Skeleton className="h-48 w-48 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && data && (
        <div className="space-y-8">
          {/* Export buttons */}
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-gray-900">
              Export CSV
            </h2>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { key: "attendance", label: "Attendance" },
                  { key: "fees", label: "Fees" },
                  { key: "results", label: "Results" },
                  { key: "reexam", label: "ReExam" },
                ] as const
              ).map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => handleExport(key)}
                  disabled={!!exporting}
                  className="inline-flex items-center gap-2 rounded-md border border-[#E50914] bg-white px-3 py-2 text-sm font-medium text-[#E50914] hover:bg-[#E50914]/5 disabled:opacity-60"
                >
                  <Download className="h-4 w-4" />
                  {exporting === key ? "Exporting…" : `Export ${label}`}
                </button>
              ))}
            </div>
          </div>

          {/* Attendance */}
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="mb-4 text-sm font-semibold text-gray-900">
              Attendance Distribution
            </h2>
            <PieChart
              data={[
                data.attendance.below75,
                data.attendance.between75and85,
                data.attendance.above85,
              ]}
              labels={["< 75%", "75–85%", "> 85%"]}
              colors={["#DC2626", "#F59E0B", "#059669"]}
            />
          </div>

          {/* Fees */}
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="mb-4 text-sm font-semibold text-gray-900">
              Fee Summary
            </h2>
            <BarChart
              data={[data.fees.paid, data.fees.pending]}
              labels={["Paid", "Pending"]}
              color={ACCENT}
            />
          </div>

          {/* Re-exam */}
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="mb-2 text-sm font-semibold text-gray-900">
              Re-Exam Registrations
            </h2>
            <p className="text-2xl font-semibold text-[#E50914]">
              {data.reExam.registrations}
            </p>
          </div>

          {/* Results */}
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="mb-2 text-sm font-semibold text-gray-900">
              Result Performance
            </h2>
            <p className="mb-4 text-sm text-gray-500">
              Pass: {data.results.pass} · Fail: {data.results.fail}
            </p>
            <h3 className="mb-3 text-xs font-medium text-gray-600">
              Grade Distribution
            </h3>
            <BarChart
              data={[
                data.results.gradeDistribution.O ?? 0,
                data.results.gradeDistribution["A+"] ?? 0,
                data.results.gradeDistribution.A ?? 0,
                data.results.gradeDistribution["B+"] ?? 0,
                data.results.gradeDistribution.B ?? 0,
                data.results.gradeDistribution.C ?? 0,
                data.results.gradeDistribution.P ?? 0,
                data.results.gradeDistribution.F ?? 0,
              ]}
              labels={["O", "A+", "A", "B+", "B", "C", "P", "F"]}
              color={ACCENT}
            />
          </div>
        </div>
      )}

      {!loading && !data && semesterId && (
        <p className="text-sm text-gray-500">No analytics data for this semester.</p>
      )}
    </div>
  );
}
