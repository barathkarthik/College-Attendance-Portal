"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  CreditCard,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  IndianRupee,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import {
  fetchFees,
  fetchFeeHistory,
  payFee,
  fetchReceipt,
  getFileUrl,
  type StudentFee,
} from "@/lib/api";
import { useToast } from "@/components/toast";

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

function StatusBadge({ status }: { status: "pending" | "paid" | "overdue" }) {
  const cfg = statusConfig[status];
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

export default function FeesPage() {
  const toast = useToast();
  const [fees, setFees] = useState<StudentFee[]>([]);
  const [history, setHistory] = useState<StudentFee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"current" | "history">("current");

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [feesRes, historyRes] = await Promise.all([
        fetchFees(),
        fetchFeeHistory(),
      ]);
      setFees(feesRes.data);
      setHistory(historyRes.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load fees");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handlePay = async (fee: StudentFee) => {
    setPayingId(fee.id);
    try {
      await payFee({
        studentFeeId: fee.id,
        amount: fee.amount,
        paymentMethod: "online",
        transactionId: `TXN-${Date.now()}`,
      });
      toast.success("Payment recorded successfully.");
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Payment failed");
    } finally {
      setPayingId(null);
    }
  };

  const handleDownloadReceipt = async (paymentId: number) => {
    try {
      const { data } = await fetchReceipt(paymentId);
      const receiptFileUrl = data.receiptFileUrl as string | undefined;
      if (receiptFileUrl) {
        window.open(getFileUrl(receiptFileUrl), "_blank");
        return;
      }
      const blob = new Blob(
        [
          `Fee Receipt\n` +
            `Payment ID: ${data.paymentId}\n` +
            `Amount: ₹${(data.amount as number)?.toLocaleString("en-IN")}\n` +
            `Fee Type: ${data.feeType}\n` +
            `Semester: ${data.semester}\n` +
            `Paid At: ${data.paidAt}\n` +
            `Transaction: ${data.transactionId ?? "N/A"}\n`,
        ],
        { type: "text/plain" }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `receipt-${paymentId}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to download receipt");
    }
  };

  const pendingFees = fees.filter((f) => f.status === "pending" || f.status === "overdue");
  const paidFees = fees.filter((f) => f.status === "paid");
  const summary = {
    pending: pendingFees.reduce((s, f) => s + f.amount, 0),
    paid: paidFees.reduce((s, f) => s + f.amount, 0),
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl">
        <p className="text-sm text-gray-500">Loading fees...</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-4xl space-y-6"
    >
      <div>
        <p className="text-[13px] text-gray-400">
          Home <span className="mx-1.5 text-gray-300">/</span> Fees
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900">
          Fees
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          View pending fees, pay online, and download receipts.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-400">Pending Amount</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E50914]/10">
              <CreditCard className="h-4 w-4 text-[#E50914]" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-semibold text-gray-900">
            {formatAmount(summary.pending)}
          </p>
          <p className="mt-0.5 text-xs text-gray-500">
            {pendingFees.length} fee{pendingFees.length !== 1 ? "s" : ""} due
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-400">Paid (Current)</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
              <IndianRupee className="h-4 w-4 text-emerald-600" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-semibold text-gray-900">
            {formatAmount(summary.paid)}
          </p>
          <p className="mt-0.5 text-xs text-gray-500">
            {paidFees.length} fee{paidFees.length !== 1 ? "s" : ""} paid
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          type="button"
          onClick={() => setActiveTab("current")}
          className={`border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "current"
              ? "border-[#E50914] text-[#E50914]"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Current
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("history")}
          className={`border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "history"
              ? "border-[#E50914] text-[#E50914]"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          History
        </button>
      </div>

      {activeTab === "current" && (
        <div className="space-y-4">
          {fees.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-gray-500">
              No fees assigned for you yet.
            </div>
          ) : (
            <div className="space-y-3">
              {fees.map((fee) => (
                <div
                  key={fee.id}
                  className={`rounded-xl border bg-white p-5 shadow-sm ${
                    fee.status === "overdue"
                      ? "border-red-200"
                      : "border-gray-200"
                  }`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-gray-900">
                          {fee.feeName}
                        </h3>
                        <StatusBadge status={fee.status} />
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        {fee.semesterName} {fee.yearLabel ? `· ${fee.yearLabel}` : ""}
                      </p>
                      <p className="mt-2 text-lg font-semibold text-gray-900">
                        {formatAmount(fee.amount)}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500">
                        Due {formatDate(fee.dueDate)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                      {(fee.status === "pending" || fee.status === "overdue") && (
                        <button
                          type="button"
                          disabled={!!payingId}
                          onClick={() => handlePay(fee)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E50914] px-4 py-2 text-sm font-medium text-[#E50914] transition-colors hover:bg-[#E50914] hover:text-white disabled:opacity-50"
                        >
                          {payingId === fee.id ? "Processing..." : "Pay Now"}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {fee.status === "paid" && fee.paymentId && (
                        <button
                          type="button"
                          onClick={() => handleDownloadReceipt(fee.paymentId!)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Receipt
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "history" && (
        <div className="space-y-3">
          {history.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-gray-500">
              No payment history yet.
            </div>
          ) : (
            history.map((fee) => (
              <div
                key={fee.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-900">
                        {fee.feeName}
                      </h3>
                      <StatusBadge status={fee.status} />
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                      {fee.semesterName} {fee.yearLabel ? `· ${fee.yearLabel}` : ""}
                    </p>
                    <p className="mt-2 text-lg font-semibold text-gray-900">
                      {formatAmount(fee.amount)}
                    </p>
                    {fee.paidAt && (
                      <p className="mt-0.5 text-xs text-gray-500">
                        Paid {formatDate(fee.paidAt)}
                      </p>
                    )}
                  </div>
                  {fee.paymentId && (
                    <button
                      type="button"
                      onClick={() => handleDownloadReceipt(fee.paymentId!)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Receipt
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </motion.div>
  );
}
