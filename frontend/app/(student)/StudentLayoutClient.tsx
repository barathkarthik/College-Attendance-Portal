"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  ClipboardCheck,
  Award,
  FileEdit,
  CreditCard,
  User,
  LogOut,
  Menu,
  X,
  Bell,
  Shield,
} from "lucide-react";
import { useUnreadCount } from "@/hooks/useUnreadCount";
import { useAuth } from "@/hooks/useAuth";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/attendance", label: "Attendance", icon: ClipboardCheck },
  { href: "/results", label: "Results", icon: Award },
  { href: "/reexam", label: "Re-Exam", icon: FileEdit },
  { href: "/fees", label: "Fees", icon: CreditCard },
  { href: "/profile", label: "Profile", icon: User },
] as const;

function NotificationBell({ count = 0 }: { count?: number }) {
  return (
    <button
      type="button"
      className="relative rounded-full p-2 transition-colors duration-150 hover:bg-gray-100"
      aria-label={`Notifications${count > 0 ? `, ${count} unread` : ""}`}
    >
      <Bell className="h-[18px] w-[18px] text-gray-500" />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E50914] px-1 text-[10px] font-semibold leading-none text-white">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </button>
  );
}

export default function StudentLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const unreadCount = useUnreadCount(60000);
  const { isAdmin, isTeacher, isStudent, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!isStudent) {
      if (isAdmin) router.replace("/admin");
      else if (isTeacher) router.replace("/faculty");
      else router.replace("/login");
    }
  }, [isStudent, isAdmin, isTeacher, isLoading, router]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!isStudent) return null;

  return (
    <div className="flex min-h-screen">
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

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 flex flex-col bg-[#111111] text-white transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5 lg:justify-start">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#E50914]">
              <span className="text-sm font-bold text-white">N</span>
            </div>
            <span className="text-sm font-semibold text-white">
              NMIMS Portal
            </span>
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

        <nav className="flex-1 py-4 px-3">
          <p className="mb-3 px-3 text-[11px] font-medium tracking-wider text-white/25">
            Menu
          </p>
          <ul className="space-y-0.5">
            {isTeacher && (
              <li>
                <Link
                  href="/faculty"
                  onClick={() => setSidebarOpen(false)}
                  className="relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-white/50 transition-colors duration-150 hover:bg-white/[0.05] hover:text-white/80"
                >
                  <Shield className="h-4 w-4 shrink-0" />
                  Faculty Portal
                </Link>
              </li>
            )}
            {isAdmin && (
              <li>
                <Link
                  href="/admin"
                  onClick={() => setSidebarOpen(false)}
                  className="relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-white/50 transition-colors duration-150 hover:bg-white/[0.05] hover:text-white/80"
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
                        ? "border-l-[3px] border-[#E50914] bg-white/[0.08] pl-[9px] text-white"
                        : "text-white/50 hover:bg-white/[0.05] hover:text-white/80"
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

        <div className="border-t border-white/10 px-3 py-3">
          <Link
            href="/logout"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-white/40 transition-colors duration-150 hover:bg-white/[0.05] hover:text-white/70"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Logout
          </Link>
        </div>
      </aside>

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
              NMIMS University &mdash; Student Portal
            </span>
          </div>
          <div className="flex items-center gap-3">
            <NotificationBell count={unreadCount} />
            <div className="flex h-8 items-center rounded-full border border-[#E50914]/30 bg-[#E50914]/5 px-3">
              <span className="text-xs font-medium text-[#E50914]">Student</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
