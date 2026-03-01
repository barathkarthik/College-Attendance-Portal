"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  ClipboardCheck,
  Award,
  FileEdit,
  Calendar,
  CreditCard,
  FileText,
  BarChart3,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const adminNavItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/attendance", label: "Attendance", icon: ClipboardCheck },
  { href: "/admin/results", label: "Results", icon: Award },
  { href: "/admin/reexam", label: "ReExam", icon: FileEdit },
  { href: "/admin/fees", label: "Fees", icon: CreditCard },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: FileText },
  { href: "/admin/academic-year", label: "Academic Year", icon: Calendar },
] as const;

export default function AdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isAdmin, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!isAdmin) {
      router.replace("/login");
    }
  }, [isAdmin, isLoading, router]);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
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
          <span className="text-[13px] text-gray-600">Admin Panel</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-xs font-medium text-gray-500 hover:text-gray-700"
          >
            Student Portal
          </Link>
          <div className="flex h-8 items-center rounded-full border border-[#E50914]/30 bg-[#E50914]/5 px-3">
            <span className="text-xs font-medium text-[#E50914]">Admin</span>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-56 flex-col border-r border-gray-200 bg-white lg:relative lg:flex ${
            sidebarOpen ? "flex" : "hidden"
          }`}
        >
          <div className="flex items-center justify-end p-2 lg:hidden">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded p-1.5 hover:bg-gray-100"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="p-4">
            <p className="mb-3 px-3 text-[11px] font-medium tracking-wider text-gray-400">
              Admin Menu
            </p>
            <ul className="space-y-0.5">
              {adminNavItems.map(({ href, label, icon: Icon }) => {
                const active = isActive(href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors ${
                        active
                          ? "bg-[#E50914]/10 text-[#E50914]"
                          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 border-t border-gray-200 pt-4">
              <Link
                href="/logout"
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-700"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                Logout
              </Link>
            </div>
          </nav>
        </aside>

        <main className="flex-1 p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
