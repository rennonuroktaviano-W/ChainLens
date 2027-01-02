import type { SignalKind } from "@/types/coin";
import type { Horizon, LoggedSignal } from "@/types/signal-log";

/** Di bawah jumlah ini persentasenya masih gampang berubah, jadi belum bisa dipegang. */
export const ENOUGH_SIGNALS = 30;

export type Accuracy = {
  measured: number;
  /** Jumlah koin yang harganya sudah tidak ditemukan. Tidak ikut dihitung di persentase. */
  missing: number;
  /** Persen koin yang harganya naik. */
  rising: number | null;
  /** Persen koin yang harganya turun. */
  falling: number | null;
  /** Perubahan harga di tengah-tengah, dalam persen. */
  median: number | null;
};

function medianOf(values: number[]) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** Hasil semua sinyal pada satu jarak waktu. Tanpa `kind`, semua jenis sinyal digabung. */
export function accuracyOf(signals: readonly LoggedSignal[], hours: Horizon, kind?: SignalKind): Accuracy {
  const outcomes = signals
    .filter((signal) => !kind || signal.kind === kind)
    .flatMap((signal) => signal.outcomes.filter((outcome) => outcome.hours === hours));
  const changes = outcomes.flatMap((outcome) => (outcome.status === "measured" ? [outcome.change] : []));
  const portion = (passes: (change: number) => boolean) =>
    changes.length ? (changes.filter(passes).length / changes.length) * 100 : null;
  return {
    measured: changes.length,
    missing: outcomes.filter(({ status }) => status === "missing").length,
    rising: portion((change) => change > 0),
    falling: portion((change) => change < 0),
    median: medianOf(changes),
  };
}
