import type { SignalKind } from "./coin";

/** Jarak waktu dari sinyal keluar sampai harganya diukur, dalam jam. */
export const HORIZONS = [1, 6, 24] as const;

export type Horizon = (typeof HORIZONS)[number];

/** `change` dalam persen dari harga saat sinyal keluar. */
export type Outcome = { hours: Horizon } & ({ status: "waiting" | "missing" } | { status: "measured"; change: number });

/** Mana yang kena duluan: target pertama atau stop loss. `open` berarti belum dua-duanya. */
export type PlanResult = "target" | "stop" | "open";

export type LoggedSignal = {
  id: number;
  address: string;
  name: string;
  ticker: string;
  kind: SignalKind;
  price: number;
  /** Waktu sinyal keluar, dalam milidetik Unix. */
  createdAt: number;
  outcomes: Outcome[];
  /** `null` untuk sinyal selain layak beli. */
  planResult: PlanResult | null;
};
