"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardCheck,
  BarChart3,
  Award,
  LogOut,
  Menu,
  X,
  Shield,
  Megaphone,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const navItems = [
  { href: "/faculty", label: "Dashboard", icon: LayoutDashboard },
  { href: "/faculty/subjects", label: "My Subjects", icon: BookOpen },
  { href: "/faculty/attendance", label: "Mark Attendance", icon: ClipboardCheck },
  { href: "/faculty/attendance/overview", label: "Attendance Overview", icon: BarChart3 },
  { href: "/faculty/results", label: "Results", icon: Award },
  { href: "/faculty/announcements", label: "Announcements", icon: Megaphone },
] as const;

export default function FacultyLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { role, isLoading, isAdmin } = useAuth();

  const isFaculty = role === "faculty" || role === "teacher";

  useEffect(() => {
    if (isLoading) return;
    if (!isFaculty) router.replace("/login");
  }, [isFaculty, isLoading, router]);

  const isActive = (href: string) =>
    href === "/faculty" ? pathname === "/faculty" : pathname.startsWith(href);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!isFaculty) return null;

  return (
    <div className="flex min-h-screen">
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 flex flex-col bg-[#111111] text-white transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5 lg:justify-start">
          <Link href="/faculty" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#E50914]">
              <span className="text-sm font-bold text-white">N</span>
            </div>
            <span className="text-sm font-semibold text-white">College Portal</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded p-1.5 hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <p className="mb-3 px-3 text-[11px] font-medium tracking-wider text-white/25">
            Faculty Menu
          </p>
          <ul className="space-y-0.5">
            {isAdmin && (
              <li>
                <Link
                  href="/admin"
                  onClick={() => setSidebarOpen(false)}
                  className="relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-white/50 transition-colors duration-150 hover:bg-white/5 hover:text-white/80"
                >
                  <Shield className="h-4 w-4 shrink-0" />
                  Admin Panel
                </Link>
              </li>
            )}
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={() => setSidebarOpen(false)}
                    className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors duration-150 ${
                      active
                        ? "border-l-[3px] border-[#E50914] bg-white/8 pl-2.25 text-white"
                        : "text-white/50 hover:bg-white/5 hover:text-white/80"
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[#E50914]" : ""}`} />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="border-t border-white/10 px-3 py-3 space-y-0.5">
          <div className="flex items-center gap-3 rounded-lg px-3 py-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E50914]/20 text-[11px] font-bold text-[#E50914]">
              F
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-white/80 truncate">Faculty</p>
              <p className="text-[10px] text-white/30 truncate capitalize">{role ?? "faculty"}</p>
            </div>
          </div>
          <Link
            href="/logout"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-white/40 transition-colors duration-150 hover:bg-white/5 hover:text-white/70"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Logout
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex min-h-screen flex-1 flex-col bg-gray-50/80">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-gray-200 bg-white px-4 lg:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-md p-1.5 hover:bg-gray-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5 text-gray-600" />
            </button>
            <span className="hidden text-[13px] text-gray-400 lg:block">
              College &mdash; Faculty Portal
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden text-xs font-medium text-gray-500 hover:text-gray-700 sm:block transition-colors"
            >
              Student Portal
            </Link>
            <div className="flex h-8 items-center rounded-full border border-[#E50914]/30 bg-[#E50914]/5 px-3">
              <span className="text-xs font-medium text-[#E50914]">Faculty</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
