"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Award, Download, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import {
  fetchResults,
  fetchSemesters,
  getAccessToken,
  type ResultSubject,
  type Semester,
} from "@/lib/api";

const API_BASE =
  typeof window !== "undefined"
    ? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000"
    : "";

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-gray-200 ${className}`} />;
}

const gradeColors: Record<string, string> = {
  O: "bg-emerald-100 text-emerald-700",
  "A+": "bg-emerald-50 text-emerald-600",
  A: "bg-green-50 text-green-600",
  "B+": "bg-blue-50 text-blue-600",
  B: "bg-sky-50 text-sky-600",
  C: "bg-amber-50 text-amber-600",
  P: "bg-yellow-50 text-yellow-700",
  F: "bg-red-50 text-red-600",
};

function statusIcon(status: string) {
  if (status === "PASS") return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
  if (status === "DETENTION") return <AlertTriangle className="h-4 w-4 text-amber-500" />;
  return <XCircle className="h-4 w-4 text-red-500" />;
}

export default function ResultsPage() {
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [semesterId, setSemesterId] = useState<number | "">("");
  const [subjects, setSubjects] = useState<ResultSubject[]>([]);
  const [gpa, setGpa] = useState(0);
  const [totalCredits, setTotalCredits] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSemesters()
      .then((r) => {
        setSemesters(r.data);
        if (r.data.length > 0) setSemesterId(r.data[0].id);
      })
      .catch(() => setError("Failed to load semesters"));
  }, []);

  useEffect(() => {
    if (!semesterId) return;
    let mounted = true;
    setLoading(true);
    setError(null);
    fetchResults(typeof semesterId === "number" ? semesterId : undefined)
      .then((r) => {
        if (!mounted) return;
        setSubjects(r.data);
        setGpa(r.gpa);
        setTotalCredits(r.totalCredits);
      })
      .catch((e) => {
        if (mounted) setError(e instanceof Error ? e.message : "Failed to load results");
      })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [semesterId]);

  const downloadPdf = () => {
    const token = getAccessToken();
    if (!token || !semesterId) return;
    const url = `${API_BASE}/api/v1/results/pdf?semesterId=${semesterId}`;
    const a = document.createElement("a");
    a.href = `${url}&token=${encodeURIComponent(token)}`;
    a.target = "_blank";
    a.click();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-4xl space-y-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[13px] text-gray-400">
            Home <span className="mx-1.5 text-gray-300">/</span> Results
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900">
            Results
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Subject-wise marks, grades, and GPA for the selected semester.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={semesterId}
            onChange={(e) => setSemesterId(e.target.value ? Number(e.target.value) : "")}
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
          >
            {semesters.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          {subjects.length > 0 && (
            <button
              type="button"
              onClick={downloadPdf}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E50914] px-3 py-2 text-sm font-medium text-[#E50914] hover:bg-[#E50914]/5"
            >
              <Download className="h-4 w-4" />
              PDF
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="mt-3 h-8 w-20" />
          </div>
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-gray-200 bg-white p-5">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="mt-3 h-3 w-full" />
              <Skeleton className="mt-2 h-3 w-32" />
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* GPA Summary */}
          {subjects.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-medium text-gray-400">Semester GPA</p>
                <p className="mt-1 text-3xl font-semibold text-gray-900">{gpa}</p>
              </div>
              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-medium text-gray-400">Total Credits</p>
                <p className="mt-1 text-3xl font-semibold text-gray-900">{totalCredits}</p>
              </div>
              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-medium text-gray-400">Subjects</p>
                <p className="mt-1 text-3xl font-semibold text-gray-900">{subjects.length}</p>
              </div>
            </div>
          )}

          {subjects.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
              No results published for this semester yet.
            </div>
          ) : (
            <div className="space-y-3">
              {subjects.map((sub) => (
                <div
                  key={sub.subjectId}
                  className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-gray-900 truncate">
                          {sub.subjectName}
                        </h3>
                        <span className="text-xs text-gray-400">{sub.subjectCode}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${gradeColors[sub.finalGrade] ?? "bg-gray-100 text-gray-600"}`}>
                          {sub.finalGrade}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        Credits: {sub.credits}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-right">
                      {statusIcon(sub.overallStatus)}
                      <span className={`text-xs font-medium ${
                        sub.overallStatus === "PASS" ? "text-emerald-600" :
                        sub.overallStatus === "DETENTION" ? "text-amber-600" :
                        "text-red-600"
                      }`}>
                        {sub.overallStatus}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-4 gap-3">
                    <div>
                      <p className="text-[10px] font-medium text-gray-400">TEE</p>
                      <p className="text-sm font-semibold text-gray-900">
                        {sub.tee}/{sub.teeMax}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-gray-400">ICA</p>
                      <p className="text-sm font-semibold text-gray-900">
                        {sub.ica}/{sub.icaMax}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-gray-400">Final</p>
                      <p className="text-sm font-semibold text-gray-900">
                        {sub.finalMarks}/{sub.finalMaxMarks}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-gray-400">Grade</p>
                      <p className="text-sm font-semibold text-gray-900">
                        {sub.finalGrade}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </motion.div>
  );
}
