"use client";

import { useAutoRefresh } from "@/hooks/use-auto-refresh";

/** Menyegarkan data halaman yang seluruh isinya dibuat di server. */
export function AutoRefresh({ intervalMs }: { intervalMs: number }) {
  useAutoRefresh(intervalMs);
  return null;
}
