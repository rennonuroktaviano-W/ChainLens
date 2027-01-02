import { CHECKS } from "@/data/checks";
import type { Check, CheckStatus, Coin } from "@/types/coin";

export const STATUS_LABEL: Record<CheckStatus, string> = { ok: "Aman", warn: "Waspada", bad: "Bahaya" };

/** Status satu pengecekan, dilihat dari berapa bagian poin maksimalnya yang terpakai. */
export function statusOf(points: number, max: number): CheckStatus {
  const ratio = points / max;
  if (ratio <= 0.25) return "ok";
  return ratio < 0.7 ? "warn" : "bad";
}

export function checksOf(coin: Coin): Check[] {
  return CHECKS.map((definition) => {
    const result = coin.checks[definition.id];
    return { ...definition, ...result, status: statusOf(result.points, definition.max) };
  });
}

/** Skor risiko 0 sampai 100. Makin tinggi makin bahaya. */
export function riskScore(coin: Coin) {
  return CHECKS.reduce((total, check) => total + coin.checks[check.id].points, 0);
}

export function verdictOf(score: number): { label: string; status: CheckStatus } {
  if (score >= 60) return { label: "Bahaya", status: "bad" };
  if (score >= 30) return { label: "Waspada", status: "warn" };
  return { label: "Risiko rendah", status: "ok" };
}
