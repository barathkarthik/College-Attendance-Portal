"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

type LoginMode = "student" | "faculty";

export default function LoginPage() {
  const router = useRouter();
  const [loginMode, setLoginMode] = useState<LoginMode>("student");
  const [studentId, setStudentId] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [password, setPassword] = useState("");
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
      if (data.refreshToken) {
        localStorage.setItem("refreshToken", data.refreshToken);
      }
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
      if (data.refreshToken) {
        localStorage.setItem("refreshToken", data.refreshToken);
      }
      const role = data.user?.role;
      if (role === "faculty") {
        router.replace("/faculty");
      } else if (role === "teacher") {
        router.replace("/teacher");
      } else if (role === "admin" || role === "accounts") {
        router.replace("/admin");
      } else {
        router.replace("/");
      }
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
      if (!res.ok) {
        throw new Error(resBody.message ?? "First login failed");
      }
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
      if (!res.ok) {
        throw new Error(resBody.message ?? "First login failed");
      }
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
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-[#E50914]">
            <span className="text-lg font-bold text-white">N</span>
          </div>
          <h1 className="mt-4 text-2xl font-semibold text-gray-900">
            NMIMS Portal
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {firstLoginMode ? "First-time registration" : "Sign in to your account"}
          </p>
        </div>

        {!firstLoginMode && (
          <div className="flex rounded-lg border border-gray-200 bg-white p-1">
            <button
              type="button"
              onClick={() => { setLoginMode("student"); setError(null); }}
              className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
                loginMode === "student" ? "bg-[#E50914] text-white" : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => { setLoginMode("faculty"); setError(null); }}
              className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
                loginMode === "faculty" ? "bg-[#E50914] text-white" : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Faculty
            </button>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {firstLoginSuccess && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
            {firstLoginSuccess}
          </div>
        )}

        {firstLoginMode ? (
          <form onSubmit={handleFirstLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                {idLabel}
              </label>
              <input
                type="text"
                value={idValue}
                onChange={(e) => setIdValue(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                placeholder={idPlaceholder}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                College Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                placeholder={isFaculty ? "jyoti.verma@college.edu" : "coe24001@college.edu"}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#c40812] disabled:opacity-60"
            >
              {loading ? "Registering..." : "Get Password"}
            </button>
            <button
              type="button"
              onClick={() => { setFirstLoginMode(false); setError(null); }}
              className="w-full text-sm font-medium text-gray-500 hover:text-gray-700"
            >
              Back to Login
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                {idLabel}
              </label>
              <input
                type="text"
                value={idValue}
                onChange={(e) => setIdValue(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                placeholder={idPlaceholder}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                placeholder="Enter your password"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#c40812] disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
            <button
              type="button"
              onClick={() => { setFirstLoginMode(true); setError(null); setFirstLoginSuccess(null); }}
              className="w-full text-sm font-medium text-gray-500 hover:text-gray-700"
            >
              First time? Register here
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
