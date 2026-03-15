"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ClipboardCheck,
  Award,
  CreditCard,
  FileEdit,
  Megaphone,
  Eye,
  EyeOff,
} from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

type LoginMode = "student" | "faculty";

const features = [
  { icon: ClipboardCheck, label: "Attendance tracking", desc: "Subject-wise attendance with smart alerts" },
  { icon: Award, label: "Results & grades", desc: "Semester GPA and detailed marksheets" },
  { icon: CreditCard, label: "Fee management", desc: "Pay online and download receipts instantly" },
  { icon: FileEdit, label: "Re-exam registration", desc: "Eligibility check and one-click registration" },
  { icon: Megaphone, label: "Announcements", desc: "Live notices and important updates" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] as const } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};

export default function LoginPage() {
  const router = useRouter();
  const [loginMode, setLoginMode] = useState<LoginMode>("student");
  const [studentId, setStudentId] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [firstLoginMode, setFirstLoginMode] = useState(false);
  const [email, setEmail] = useState("");
  const [firstLoginSuccess, setFirstLoginSuccess] = useState<string | null>(null);

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: studentId.trim(), password }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message ?? "Invalid credentials");
      }
      const data = await res.json();
      localStorage.setItem("accessToken", data.accessToken ?? data.token);
      if (data.refreshToken) localStorage.setItem("refreshToken", data.refreshToken);
      router.replace("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleFacultyLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/faculty-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId: employeeId.trim(), password }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message ?? "Invalid credentials");
      }
      const data = await res.json();
      localStorage.setItem("accessToken", data.accessToken ?? data.token);
      if (data.refreshToken) localStorage.setItem("refreshToken", data.refreshToken);
      const role = data.user?.role;
      if (role === "faculty") router.replace("/faculty");
      else if (role === "teacher") router.replace("/teacher");
      else if (role === "admin" || role === "accounts") router.replace("/admin");
      else router.replace("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleStudentFirstLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setFirstLoginSuccess(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/first-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: studentId.trim(), email: email.trim() }),
      });
      const resBody = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(resBody.message ?? "First login failed");
      setFirstLoginSuccess(resBody.message ?? "Password has been sent to your registered email address.");
      setFirstLoginMode(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "First login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleFacultyFirstLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setFirstLoginSuccess(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/faculty-first-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId: employeeId.trim(), email: email.trim() }),
      });
      const resBody = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(resBody.message ?? "First login failed");
      setFirstLoginSuccess(resBody.message ?? "Password has been sent to your registered email address.");
      setFirstLoginMode(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "First login failed");
    } finally {
      setLoading(false);
    }
  };

  const isFaculty = loginMode === "faculty";
  const handleLogin = isFaculty ? handleFacultyLogin : handleStudentLogin;
  const handleFirstLogin = isFaculty ? handleFacultyFirstLogin : handleStudentFirstLogin;
  const idValue = isFaculty ? employeeId : studentId;
  const setIdValue = isFaculty ? setEmployeeId : setStudentId;
  const idLabel = isFaculty ? "Employee ID" : "Student ID";
  const idPlaceholder = isFaculty ? "e.g. EMP001" : "e.g. COE24001";

  return (
    <div className="flex min-h-screen">
      {/* ── Left brand panel (desktop only) ── */}
      <div className="hidden lg:flex lg:w-[52%] bg-[#0c0c0c] flex-col justify-between p-16 relative overflow-hidden">
        {/* Decorative glow */}
        <div
          className="pointer-events-none absolute -top-32 -left-32 h-130 w-130 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(229,9,20,0.18) 0%, transparent 70%)" }}
        />
        <div
          className="pointer-events-none absolute -bottom-40 -right-20 h-100 w-100 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(229,9,20,0.10) 0%, transparent 65%)" }}
        />

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-3 relative z-10"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E50914] shadow-lg shadow-[#E50914]/30">
            <span className="text-base font-bold text-white">N</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">College</p>
            <p className="text-[11px] text-white/40">Academic Portal</p>
          </div>
        </motion.div>

        {/* Center content */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="relative z-10 space-y-14"
        >
          <motion.div variants={fadeUp} className="space-y-4">
            <h1 className="text-5xl font-bold text-white leading-tight tracking-tight">
              Academic Management Portal
            </h1>
            <p className="text-base text-white/50 leading-relaxed max-w-lg">
              A centralized platform for students, faculty, and administrators to manage academic activities, track attendance, access results, and stay updated with institutional announcements.
            </p>
          </motion.div>

          <motion.div variants={stagger} className="space-y-5">
            {features.map(({ icon: Icon, label, desc }) => (
              <motion.div key={label} variants={fadeUp} className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/6 border border-white/8">
                  <Icon className="h-4.5 w-4.5 text-[#E50914]" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white/90">{label}</p>
                  <p className="text-[13px] text-white/40 mt-0.5">{desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="relative z-10 text-[11px] text-white/25"
        >
          © {new Date().getFullYear()} College. All rights reserved.
        </motion.p>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex flex-1 items-center justify-center bg-gray-50 px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          className="w-full max-w-sm space-y-6"
        >
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#E50914]">
              <span className="text-sm font-bold text-white">N</span>
            </div>
            <span className="text-sm font-semibold text-gray-900">College Portal</span>
          </div>

          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-gray-900">
              {firstLoginMode ? "First-time setup" : "Sign in"}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {firstLoginMode
                ? "Enter your ID and college email to receive your password."
                : "Welcome back. Enter your credentials to continue."}
            </p>
          </div>

          {/* Role tabs */}
          {!firstLoginMode && (
            <div className="flex rounded-lg border border-gray-200 bg-white p-1">
              <button
                type="button"
                onClick={() => { setLoginMode("student"); setError(null); }}
                className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
                  loginMode === "student"
                    ? "bg-[#E50914] text-white shadow-sm"
                    : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                }`}
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => { setLoginMode("faculty"); setError(null); }}
                className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
                  loginMode === "faculty"
                    ? "bg-[#E50914] text-white shadow-sm"
                    : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                }`}
              >
                Faculty / Admin
              </button>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {firstLoginSuccess && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {firstLoginSuccess}
            </div>
          )}

          {firstLoginMode ? (
            <form onSubmit={handleFirstLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">{idLabel}</label>
                <input
                  type="text"
                  value={idValue}
                  onChange={(e) => setIdValue(e.target.value)}
                  required
                  placeholder={idPlaceholder}
                  className="mt-1.5 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm placeholder-gray-400 transition-colors focus:border-[#E50914] focus:outline-none focus:ring-2 focus:ring-[#E50914]/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">College Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder={isFaculty ? "jyoti.verma@college.edu" : "coe24001@college.edu"}
                  className="mt-1.5 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm placeholder-gray-400 transition-colors focus:border-[#E50914] focus:outline-none focus:ring-2 focus:ring-[#E50914]/20"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#c40812] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Sending..." : "Get Password"}
              </button>
              <button
                type="button"
                onClick={() => { setFirstLoginMode(false); setError(null); }}
                className="w-full text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
              >
                ← Back to login
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">{idLabel}</label>
                <input
                  type="text"
                  value={idValue}
                  onChange={(e) => setIdValue(e.target.value)}
                  required
                  placeholder={idPlaceholder}
                  className="mt-1.5 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm placeholder-gray-400 transition-colors focus:border-[#E50914] focus:outline-none focus:ring-2 focus:ring-[#E50914]/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Password</label>
                <div className="relative mt-1.5">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Enter your password"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 pr-10 text-sm placeholder-gray-400 transition-colors focus:border-[#E50914] focus:outline-none focus:ring-2 focus:ring-[#E50914]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#c40812] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Signing in...
                  </span>
                ) : "Sign In"}
              </button>
              <button
                type="button"
                onClick={() => { setFirstLoginMode(true); setError(null); setFirstLoginSuccess(null); }}
                className="w-full text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
              >
                First time here? Set up your account
              </button>
              <Link
                href="/forgot-password"
                className="block w-full text-center text-xs text-gray-400 hover:text-gray-600 transition-colors"
              >
                Forgot password?
              </Link>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}
