import type { PastSignal } from "@/types/board";

/** Setelah ini harganya tidak diikuti lagi. */
export const FOLLOW_MS = 24 * 3_600_000;

type Progress = Pick<PastSignal, "plan" | "targetsHit" | "stopped">;

/** Selesai kalau kena stop loss atau semua targetnya sudah kena. */
export const isSettled = ({ plan, targetsHit, stopped }: Progress) => stopped || targetsHit >= plan.targets.length;

/** Kelanjutan sinyal setelah ada harga baru. Target yang sudah kena tidak dibatalkan walau harganya turun lagi. */
export function advance(signal: Progress, price: number): Pick<PastSignal, "targetsHit" | "stopped"> {
  const { plan, targetsHit, stopped } = signal;
  if (isSettled(signal)) return { targetsHit, stopped };
  const reached = plan.targets.filter((target) => price >= target.price).length;
  return { targetsHit: Math.max(targetsHit, reached), stopped: price <= plan.stop.price };
}

export type PastStatus = { label: string; tone: "ok" | "warn" | "bad" | "muted" };

export function statusOf(signal: PastSignal, now: number): PastStatus {
  const { targetsHit, stopped } = signal;
  if (targetsHit && stopped) return { label: `Kena TP ${targetsHit}, lalu stop loss`, tone: "warn" };
  if (stopped) return { label: "Kena stop loss", tone: "bad" };
  if (targetsHit) return { label: `Kena TP ${targetsHit}`, tone: "ok" };
  return now - signal.signaledAt >= FOLLOW_MS ? { label: "Lewat 24 jam", tone: "muted" } : { label: "Masih jalan", tone: "muted" };
}
