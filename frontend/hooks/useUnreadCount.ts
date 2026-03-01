"use client";

import { useEffect, useState } from "react";
import { fetchUnreadCount } from "@/lib/api";

export function useUnreadCount(pollIntervalMs = 60000): number {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const c = await fetchUnreadCount();
      if (mounted) setCount(c);
    };
    load();
    const id = pollIntervalMs > 0 ? setInterval(load, pollIntervalMs) : undefined;
    return () => {
      mounted = false;
      if (id) clearInterval(id);
    };
  }, [pollIntervalMs]);

  return count;
}
