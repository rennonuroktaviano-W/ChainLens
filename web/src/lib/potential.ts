import type { Momentum, MomentumWindow, Potential } from "@/types/coin";

export const POTENTIAL_RULES = {
  /** Di bawah ini belum pantas disebut multi-bagger. */
  minMultiple: 2,
  /** Di atas ini hitungannya terlalu spekulatif. */
  maxMultiple: 10,
  /** Likuiditas minimal dibanding market cap, dalam pecahan. Di bawah ini kenaikannya gampang runtuh. */
  minLiquidityRatio: 0.05,
} as const;

const HOUR_MS = 3_600_000;
const MIN_SPAN_HOURS = 1 / 12;

type Input = { momentum: Momentum; liquidityUsd: number | null; marketCapUsd: number | null; price: number | null; ageMs: number | null };

/** Nilai beli dikurangi nilai jual, per jam. */
function netPerHour(window: MomentumWindow | undefined, hours: number) {
  if (window?.volume == null || window.buyShare === null) return null;
  return (window.volume * ((2 * window.buyShare) / 100 - 1)) / hours;
}

/**
 * Seberapa jauh harga terdorong kalau laju pembelian bersihnya bertahan sejam lagi. Di pool biasa, separuh
 * likuiditas adalah uangnya, dan harga naik sebesar kuadrat dari pertambahan uang itu. Likuiditas ikut naik
 * lebih lambat dari market cap, jadi kenaikannya juga dibatasi saat likuiditasnya sudah terlalu tipis.
 */
export function findPotential({ momentum, liquidityUsd, marketCapUsd, price, ageMs }: Input): Potential {
  const at = (label: MomentumWindow["label"]) => momentum.find((window) => window.label === label);
  const hours = Math.max(MIN_SPAN_HOURS, Math.min(1, (ageMs ?? HOUR_MS) / HOUR_MS));
  const recent = netPerHour(at("5m"), MIN_SPAN_HOURS);
  const hourly = netPerHour(at("1j"), hours);
  if (recent === null || hourly === null || !liquidityUsd || !marketCapUsd || !price) return { found: false, reason: "Data transaksinya belum cukup untuk menghitung target." };
  // Dipakai yang paling kecil, supaya satu lonjakan sesaat tidak dianggap laju tetap.
  const netBuyPerHour = Math.min(recent, hourly);
  if (netBuyPerHour <= 0) return { found: false, reason: "Yang jual masih lebih besar dari yang beli, jadi belum ada dorongan naik." };

  const byFlow = (1 + netBuyPerHour / (liquidityUsd / 2)) ** 2;
  const byLiquidity = (liquidityUsd / marketCapUsd / POTENTIAL_RULES.minLiquidityRatio) ** 2;
  const multiple = Math.min(byFlow, byLiquidity, POTENTIAL_RULES.maxMultiple);
  if (multiple < POTENTIAL_RULES.minMultiple) {
    const cause = byFlow < byLiquidity ? "Laju pembelian bersihnya" : "Likuiditasnya";
    return { found: false, reason: `${cause} belum cukup untuk kenaikan 2x.` };
  }
  return { found: true, multiple, marketCap: marketCapUsd * multiple, price: price * multiple, netBuyPerHour };
}
