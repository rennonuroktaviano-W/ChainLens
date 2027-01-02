import type { PastSignal } from "@/types/board";

/** Setelah ini harganya tidak diikuti lagi. */
export const FOLLOW_MS = 24 * 3_600_000;

/** Likuiditas di bawah ini dianggap sudah ditarik. */
const DRAINED_USD = 1_000;

/** Harga dan likuiditas terbaru. `liquidity` kosong untuk koin yang masih di kurva launchpad. */
export type Quote = { price: number; liquidity: number | null };

type Outcome = Pick<PastSignal, "targetsHit" | "stopped" | "drained">;
type Progress = Outcome & Pick<PastSignal, "plan">;

export const isDrained = ({ liquidity }: Quote) => liquidity !== null && liquidity < DRAINED_USD;

/** Selesai kalau kena stop loss, likuiditasnya hilang, atau semua targetnya sudah kena. */
export const isSettled = ({ plan, targetsHit, stopped, drained }: Progress) => stopped || drained || targetsHit >= plan.targets.length;

/** Kelanjutan sinyal setelah ada harga baru. Target yang sudah kena tidak dibatalkan walau harganya turun lagi. */
export function advance(signal: Progress, quote: Quote): Outcome {
  const { plan, targetsHit, stopped, drained } = signal;
  if (isSettled(signal)) return { targetsHit, stopped, drained };
  // Tanpa likuiditas, harga yang tercatat tidak bisa dipakai untuk jual, jadi targetnya tidak dihitung kena.
  if (isDrained(quote)) return { targetsHit, stopped, drained: true };
  const reached = plan.targets.filter((target) => quote.price >= target.price).length;
  return { targetsHit: Math.max(targetsHit, reached), stopped: quote.price <= plan.stop.price, drained };
}

export type PastStatus = { label: string; tone: "ok" | "warn" | "bad" | "muted" };

export function statusOf(signal: PastSignal, now: number): PastStatus {
  const { targetsHit, stopped, drained } = signal;
  const ending = drained ? "likuiditas ditarik" : stopped ? "stop loss" : null;
  if (targetsHit && ending) return { label: `Kena TP ${targetsHit}, lalu ${ending}`, tone: "warn" };
  if (drained) return { label: "Likuiditas ditarik", tone: "bad" };
  if (stopped) return { label: "Kena stop loss", tone: "bad" };
  if (targetsHit) return { label: `Kena TP ${targetsHit}`, tone: "ok" };
  return now - signal.signaledAt >= FOLLOW_MS ? { label: "Lewat 24 jam", tone: "muted" } : { label: "Masih jalan", tone: "muted" };
}
