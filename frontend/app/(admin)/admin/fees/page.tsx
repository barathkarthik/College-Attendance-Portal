"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  UserPlus,
  Users,
  RefreshCw,
} from "lucide-react";
import {
  fetchFeeTypes,
  fetchSemesters,
  fetchUnpaidFees,
  assignFee,
  type FeeType,
  type Semester,
  type UnpaidFee,
} from "@/lib/api";

const statusConfig = {
  paid: {
    label: "Paid",
    className: "bg-emerald-50 text-emerald-600",
    icon: CheckCircle2,
  },
  overdue: {
    label: "Overdue",
    className: "bg-red-50 text-red-600",
    icon: AlertTriangle,
  },
  pending: {
    label: "Pending",
    className: "bg-amber-50 text-amber-600",
    icon: Clock,
  },
} as const;

function formatDate(s: string) {
  return new Date(s).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatAmount(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}

function StatusBadge({ status }: { status: string }) {
  const cfg = statusConfig[status as keyof typeof statusConfig] ?? statusConfig.pending;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${cfg.className}`}
    >
      <Icon className="h-3 w-3" />
      {cfg.label}
    </span>
  );
}

export default function AdminFeesPage() {
  const [feeTypes, setFeeTypes] = useState<FeeType[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [unpaid, setUnpaid] = useState<UnpaidFee[]>([]);
  const [loading, setLoading] = useState(true);
  const [assignLoading, setAssignLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [assignSuccess, setAssignSuccess] = useState<string | null>(null);
  const [semesterFilter, setSemesterFilter] = useState<number | "">("");

  // Assign form state
  const [studentId, setStudentId] = useState("");
  const [feeTypeId, setFeeTypeId] = useState<number | "">("");
  const [semesterId, setSemesterId] = useState<number | "">("");
  const [dueDate, setDueDate] = useState("");
  const [amount, setAmount] = useState("");

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [typesRes, semsRes, unpaidRes] = await Promise.all([
        fetchFeeTypes(),
        fetchSemesters(),
        fetchUnpaidFees(semesterFilter || undefined),
      ]);
      setFeeTypes(typesRes.data);
      setSemesters(semsRes.data);
      setUnpaid(unpaidRes.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [semesterFilter]);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId.trim() || !feeTypeId || !semesterId || !dueDate || !amount) {
      setError("All fields are required");
      return;
    }
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) {
      setError("Amount must be a positive number");
      return;
    }
    setAssignLoading(true);
    setError(null);
    setAssignSuccess(null);
    try {
      await assignFee({
        studentId: studentId.trim(),
        feeTypeId: Number(feeTypeId),
        semesterId: Number(semesterId),
        dueDate,
        amount: amt,
      });
      setAssignSuccess(`Fee assigned successfully to ${studentId}`);
      setStudentId("");
      setFeeTypeId("");
      setSemesterId("");
      setDueDate("");
      setAmount("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to assign fee");
    } finally {
      setAssignLoading(false);
    }
  };

  const onFeeTypeChange = (id: number | "") => {
    setFeeTypeId(id);
    if (id && feeTypes.length) {
      const ft = feeTypes.find((f) => f.id === id);
      if (ft) setAmount(String(ft.amount));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          Fees Management
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Assign fees to students and view unpaid list.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}
      {assignSuccess && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          {assignSuccess}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Assign Fee Form */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-[#E50914]" />
            <h2 className="text-lg font-semibold text-gray-900">
              Assign Fee to Student
            </h2>
          </div>
          <form onSubmit={handleAssign} className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="studentId"
                className="block text-xs font-medium text-gray-600"
              >
                Student ID
              </label>
              <input
                id="studentId"
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g. 21BCE1234"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="feeType"
                  className="block text-xs font-medium text-gray-600"
                >
                  Fee Type
                </label>
                <select
                  id="feeType"
                  value={feeTypeId}
                  onChange={(e) =>
                    onFeeTypeChange(e.target.value ? Number(e.target.value) : "")
                  }
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                >
                  <option value="">Select</option>
                  {feeTypes.map((ft) => (
                    <option key={ft.id} value={ft.id}>
                      {ft.name} (₹{ft.amount.toLocaleString("en-IN")})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="semester"
                  className="block text-xs font-medium text-gray-600"
                >
                  Semester
                </label>
                <select
                  id="semester"
                  value={semesterId}
                  onChange={(e) =>
                    setSemesterId(
                      e.target.value ? Number(e.target.value) : ""
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                >
                  <option value="">Select</option>
                  {semesters.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="dueDate"
                  className="block text-xs font-medium text-gray-600"
                >
                  Due Date
                </label>
                <input
                  id="dueDate"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                />
              </div>
              <div>
                <label
                  htmlFor="amount"
                  className="block text-xs font-medium text-gray-600"
                >
                  Amount (₹)
                </label>
                <input
                  id="amount"
                  type="number"
                  min="1"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={assignLoading}
              className="w-full rounded-lg bg-[#E50914] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#c40812] disabled:opacity-50"
            >
              {assignLoading ? "Assigning..." : "Assign Fee"}
            </button>
          </form>
        </div>

        {/* Unpaid List */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[#E50914]" />
              <h2 className="text-lg font-semibold text-gray-900">
                Unpaid Fees
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={semesterFilter}
                onChange={(e) =>
                  setSemesterFilter(
                    e.target.value ? Number(e.target.value) : ""
                  )
                }
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              >
                <option value="">All semesters</option>
                {semesters.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={load}
                disabled={loading}
                className="flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
            </div>
          </div>

          {loading ? (
            <p className="mt-4 text-sm text-gray-500">Loading...</p>
          ) : unpaid.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-gray-200 py-12 text-center text-sm text-gray-500">
              No unpaid fees.
            </div>
          ) : (
            <div className="mt-4 max-h-[400px] overflow-y-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-xs font-medium uppercase text-gray-500">
                    <th className="pb-2 pr-2">Student</th>
                    <th className="pb-2 pr-2">Fee</th>
                    <th className="pb-2 pr-2">Semester</th>
                    <th className="pb-2 pr-2">Due</th>
                    <th className="pb-2 pr-2 text-right">Amount</th>
                    <th className="pb-2 pl-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {unpaid.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b border-gray-100 last:border-0"
                    >
                      <td className="py-3 pr-2">
                        <span className="font-medium text-gray-900">
                          {row.studentName || row.studentId}
                        </span>
                        <p className="text-[11px] text-gray-500">
                          {row.studentId}
                        </p>
                      </td>
                      <td className="py-3 pr-2 text-gray-700">{row.feeName}</td>
                      <td className="py-3 pr-2 text-gray-600">
                        {row.semesterName}
                      </td>
                      <td className="py-3 pr-2 text-gray-600">
                        {formatDate(row.dueDate)}
                      </td>
                      <td className="py-3 pr-2 text-right font-medium text-gray-900">
                        {formatAmount(row.amount)}
                      </td>
                      <td className="py-3 pl-2">
                        <StatusBadge status={row.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
