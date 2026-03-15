"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";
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
  Megaphone,
  ArrowRight,
  Calendar,
  BookOpen,
} from "lucide-react";
import { useUnreadCount } from "@/hooks/useUnreadCount";
import { useAuth } from "@/hooks/useAuth";
import { fetchNews, type NewsItem } from "@/lib/api";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/attendance", label: "Attendance", icon: ClipboardCheck },
  { href: "/results", label: "Results", icon: Award },
  { href: "/reexam", label: "Re-Exam", icon: FileEdit },
  { href: "/fees", label: "Fees", icon: CreditCard },
  { href: "/timetable", label: "Timetable", icon: Calendar },
  { href: "/exam-timetable", label: "Exam Schedule", icon: BookOpen },
  { href: "/profile", label: "Profile", icon: User },
] as const;

const priorityDot: Record<string, string> = {
  urgent: "bg-red-500",
  high: "bg-amber-500",
  normal: "bg-gray-400",
  low: "bg-gray-300",
};

function NotificationPanel({
  count,
  onClose,
}: {
  count: number;
  onClose: () => void;
}) {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchNews()
      .then((r) => setNews(r.data.slice(0, 5)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onClose]);

  return (
    <motion.div
      ref={panelRef}
      initial={{ opacity: 0, y: 8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.97 }}
      transition={{ duration: 0.18, ease: [0.25, 0.1, 0.25, 1] }}
      className="absolute right-0 top-full mt-2 w-80 rounded-xl border border-gray-200 bg-white shadow-xl shadow-black/8 z-50"
    >
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-gray-900">Announcements</p>
          {count > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E50914] px-1.5 text-[10px] font-semibold text-white">
              {count > 9 ? "9+" : count}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          aria-label="Close"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="max-h-72 overflow-y-auto">
        {loading ? (
          <div className="space-y-3 p-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="mt-1.5 h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-gray-200" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 w-3/4 animate-pulse rounded bg-gray-200" />
                  <div className="h-2.5 w-1/2 animate-pulse rounded bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        ) : news.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-8">
            <Megaphone className="h-8 w-8 text-gray-200" />
            <p className="text-sm text-gray-400">No announcements yet</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-50">
            {news.map((item) => (
              <li key={item.newsId} className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors">
                <span
                  className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${priorityDot[item.priority] ?? priorityDot.normal}`}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium leading-snug text-gray-800 line-clamp-2">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-gray-400">
                    {new Date(item.publishedAt ?? item.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-gray-100 px-4 py-2.5">
        <Link
          href="/announcements"
          onClick={onClose}
          className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#E50914] hover:underline"
        >
          View all announcements
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </motion.div>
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
  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = useUnreadCount(60000);
  const { isAdmin, isTeacher, isStudent, isLoading } = useAuth();
  const bellRef = useRef<HTMLDivElement>(null);

  const closeNotif = useCallback(() => setNotifOpen(false), []);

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

        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <p className="mb-3 px-3 text-[11px] font-medium tracking-wider text-white/25">Menu</p>
          <ul className="space-y-0.5">
            {isTeacher && (
              <li>
                <Link
                  href="/faculty"
                  onClick={() => setSidebarOpen(false)}
                  className="relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-white/50 transition-colors duration-150 hover:bg-white/5 hover:text-white/80"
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

        <div className="border-t border-white/10 px-3 py-3 space-y-0.5">
          <div className="flex items-center gap-3 rounded-lg px-3 py-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E50914]/20 text-[11px] font-bold text-[#E50914]">
              S
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-white/80 truncate">Student</p>
              <p className="text-[10px] text-white/30 truncate">Student Portal</p>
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
              College &mdash; Student Portal
            </span>
          </div>
          <div className="flex items-center gap-3">
            {/* Notification bell with panel */}
            <div ref={bellRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative rounded-full p-2 transition-colors duration-150 hover:bg-gray-100"
                aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
              >
                <Bell className="h-4.5 w-4.5 text-gray-500" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E50914] px-1 text-[10px] font-semibold leading-none text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>
              <AnimatePresence>
                {notifOpen && (
                  <NotificationPanel count={unreadCount} onClose={closeNotif} />
                )}
              </AnimatePresence>
            </div>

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
