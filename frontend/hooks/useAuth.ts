"use client";

import { useEffect, useState } from "react";
import { fetchMe } from "@/lib/api";

export function useAuth(): {
  role: string | null;
  user: { role: string } | null;
  isLoading: boolean;
  isAdmin: boolean;
  isTeacher: boolean;
  isStudent: boolean;
} {
  const [user, setUser] = useState<{ role: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const data = await fetchMe();
      if (mounted) {
        setUser(data?.user ?? null);
        setIsLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  return {
    role: user?.role ?? null,
    user,
    isLoading,
    isAdmin: user?.role === "admin" || user?.role === "accounts",
    isTeacher: user?.role === "teacher" || user?.role === "faculty",
    isStudent: user?.role === "student",
  };
}
