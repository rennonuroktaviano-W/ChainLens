"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Mengambil ulang data halaman secara berkala selama tabnya dibuka. */
export function useAutoRefresh(intervalMs: number) {
  const router = useRouter();
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) router.refresh();
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [router, intervalMs]);
}
