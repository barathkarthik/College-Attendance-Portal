"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FileUp, Upload } from "lucide-react";
import { uploadMarksheet, fetchSemesters } from "@/lib/api";

export default function AdminResultsPage() {
  const [semesters, setSemesters] = useState<{ id: number; name: string }[]>([]);
  const [studentId, setStudentId] = useState("");
  const [semesterId, setSemesterId] = useState<number | "">("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchSemesters()
      .then((r) => setSemesters(r.data.map((s) => ({ id: s.id, name: s.name }))))
      .catch(() => setError("Failed to load semesters"));
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId.trim() || !semesterId || !file) {
      setError("Student ID, semester, and PDF file are required");
      return;
    }
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await uploadMarksheet(studentId.trim(), Number(semesterId), file);
      setSuccess(`Marksheet uploaded for ${studentId}, Semester ${semesterId}`);
      setStudentId("");
      setSemesterId("");
      setFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          Results Management
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Manage and publish student results. Upload marksheet PDFs.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          {success}
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
          <FileUp className="h-5 w-5 text-[#E50914]" />
          Upload Marksheet PDF
        </h2>
        <form onSubmit={handleUpload} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-gray-600">
                Student ID
              </label>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g. COE24001"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600">
                Semester
              </label>
              <select
                value={semesterId}
                onChange={(e) =>
                  setSemesterId(e.target.value ? Number(e.target.value) : "")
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
          <div>
            <label className="block text-xs font-medium text-gray-600">
              PDF File
            </label>
            <div className="mt-1 flex items-center gap-2">
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-[#E50914]/10 file:px-4 file:py-2 file:text-sm file:font-medium file:text-[#E50914] hover:file:bg-[#E50914]/20"
              />
              {file && (
                <span className="text-xs text-gray-500">{file.name}</span>
              )}
            </div>
          </div>
          <button
            type="submit"
            disabled={loading || !file}
            className="inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-4 py-2 text-sm font-medium text-white hover:bg-[#c40812] disabled:opacity-50"
          >
            <Upload className="h-4 w-4" />
            {loading ? "Uploading..." : "Upload Marksheet"}
          </button>
        </form>
      </div>
    </motion.div>
  );
}
