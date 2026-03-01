"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FileEdit,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import {
  fetchReExamEligibility,
  fetchReExamStatus,
  fetchSemesters,
  registerReExam,
  type EligibleSubject,
  type ReExamStatusItem,
  type Semester,
} from "@/lib/api";

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-gray-200 ${className}`} />;
}

const statusConfig: Record<string, { label: string; cls: string; Icon: typeof CheckCircle2 }> = {
  eligible: { label: "Eligible", cls: "bg-blue-50 text-blue-600", Icon: FileEdit },
  pending_confirmation: { label: "Pending", cls: "bg-amber-50 text-amber-600", Icon: Clock },
  payment_pending: { label: "Payment Pending", cls: "bg-amber-50 text-amber-600", Icon: Clock },
  paid: { label: "Paid", cls: "bg-emerald-50 text-emerald-600", Icon: CheckCircle2 },
  rejected: { label: "Rejected", cls: "bg-red-50 text-red-600", Icon: AlertTriangle },
  expired: { label: "Expired", cls: "bg-gray-100 text-gray-500", Icon: Clock },
};

export default function ReExamPage() {
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [semesterId, setSemesterId] = useState<number | "">("");
  const [eligible, setEligible] = useState<EligibleSubject[]>([]);
  const [statuses, setStatuses] = useState<ReExamStatusItem[]>([]);
  const [windowOpen, setWindowOpen] = useState(false);
  const [windowInfo, setWindowInfo] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [registering, setRegistering] = useState<number | null>(null);

  useEffect(() => {
    fetchSemesters()
      .then((r) => {
        setSemesters(r.data);
        if (r.data.length > 0) {
          setSemesterId(r.data[0].id);
        } else {
          setLoading(false);
        }
      })
      .catch(() => {
        setError("Failed to load semesters");
        setLoading(false);
      });
  }, []);

  const loadData = async (sid: number) => {
    setLoading(true);
    setError(null);
    try {
      const [eligRes, statusRes] = await Promise.allSettled([
        fetchReExamEligibility(sid),
        fetchReExamStatus(sid),
      ]);

      if (eligRes.status === "fulfilled") {
        setEligible(eligRes.value.data);
        setWindowOpen(eligRes.value.windowOpen);
        const opens = new Date(eligRes.value.windowOpensAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
        const closes = new Date(eligRes.value.windowClosesAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
        setWindowInfo(`${opens} — ${closes}`);
      } else {
        setEligible([]);
        setWindowOpen(false);
        setWindowInfo("");
      }

      if (statusRes.status === "fulfilled") {
        setStatuses(statusRes.value.data);
      } else {
        setStatuses([]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load re-exam data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (typeof semesterId !== "number") return;
    loadData(semesterId);
  }, [semesterId]);

  const handleRegister = async (sub: EligibleSubject) => {
    if (typeof semesterId !== "number") return;
    setRegistering(sub.subjectId);
    try {
      await registerReExam({ subjectId: sub.subjectId, semesterId });
      await loadData(semesterId);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Registration failed");
    } finally {
      setRegistering(null);
    }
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
            Home <span className="mx-1.5 text-gray-300">/</span> Re-Exam
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900">
            Re-Examination
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View eligibility and register for re-exams.
          </p>
        </div>
        <select
          value={semesterId}
          onChange={(e) => setSemesterId(e.target.value ? Number(e.target.value) : "")}
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
        >
          {semesters.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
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
          {/* Window Info */}
          {windowInfo && (
            <div className={`rounded-lg border p-4 text-sm ${windowOpen ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-amber-200 bg-amber-50 text-amber-700"}`}>
              <p className="font-medium">
                {windowOpen ? "Registration window is open" : "Registration window is closed"}
              </p>
              <p className="mt-0.5 text-xs opacity-80">{windowInfo}</p>
            </div>
          )}

          {/* Eligible Subjects */}
          <div>
            <h2 className="mb-3 text-sm font-semibold text-gray-900">Eligible Subjects</h2>
            {eligible.length === 0 ? (
              <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
                No subjects eligible for re-exam this semester.
              </div>
            ) : (
              <div className="space-y-3">
                {eligible.map((sub) => (
                  <div
                    key={sub.subjectId}
                    className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900">{sub.subjectName}</h3>
                        <p className="mt-0.5 text-xs text-gray-500">
                          {sub.subjectCode} · TEE: {sub.tee}/{sub.teeMax} · ICA: {sub.ica}/{sub.icaMax}
                        </p>
                      </div>
                      {windowOpen && (
                        <button
                          type="button"
                          disabled={!!registering}
                          onClick={() => handleRegister(sub)}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E50914] px-4 py-2 text-sm font-medium text-[#E50914] hover:bg-[#E50914] hover:text-white disabled:opacity-50"
                        >
                          {registering === sub.subjectId ? "Registering..." : "Register"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Registration Status */}
          <div>
            <h2 className="mb-3 text-sm font-semibold text-gray-900">Registration Status</h2>
            {statuses.length === 0 ? (
              <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
                No re-exam registrations for this semester.
              </div>
            ) : (
              <div className="space-y-3">
                {statuses.map((item) => {
                  const cfg = statusConfig[item.status] ?? statusConfig.eligible;
                  const Icon = cfg.Icon;
                  return (
                    <div
                      key={item.registrationId}
                      className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-gray-900">{item.subjectName}</h3>
                            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${cfg.cls}`}>
                              <Icon className="h-3 w-3" />
                              {cfg.label}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-gray-500">
                            {item.subjectCode}
                            {item.registeredAt && ` · Registered ${new Date(item.registeredAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </motion.div>
  );
}
