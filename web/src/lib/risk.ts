import { CHECKS } from "@/data/checks";
import type { Check, CheckId, CheckResult, CheckStatus, Verdict } from "@/types/coin";

export const STATUS_LABEL: Record<CheckStatus, string> = { ok: "Aman", warn: "Waspada", bad: "Bahaya", unknown: "Tidak ada data" };

/** Skor paling rendah untuk koin yang punya satu tanda fatal, misalnya tidak bisa dijual. */
export const CRITICAL_SCORE = 60;
/** Kalau bobot pengecekan tanpa data melewati ini, koinnya tidak boleh disebut berisiko rendah. */
const MAX_UNKNOWN_WEIGHT = 20;

/** Status satu pengecekan, dilihat dari berapa bagian poin maksimalnya yang terpakai. */
export function statusOf(points: number | null, max: number): CheckStatus {
  if (points === null) return "unknown";
  const ratio = points / max;
  if (ratio <= 0.25) return "ok";
  return ratio < 0.7 ? "warn" : "bad";
}

export function checksOf(results: Record<CheckId, CheckResult>): Check[] {
  return CHECKS.map((definition) => {
    const result = results[definition.id];
    return { ...definition, ...result, status: result.critical ? "bad" : statusOf(result.points, definition.max) };
  });
}

/** Skor risiko 0 sampai 100. Makin tinggi makin bahaya. */
export function riskScore(checks: readonly Check[]) {
  const sum = checks.reduce((total, { points }) => total + (points ?? 0), 0);
  return checks.some(({ critical }) => critical) ? Math.max(sum, CRITICAL_SCORE) : sum;
}

export function verdictOf(checks: readonly Check[]): Verdict {
  const score = riskScore(checks);
  if (score >= 60) return { label: "Bahaya", status: "bad" };
  if (score >= 30) return { label: "Waspada", status: "warn" };
  // Skor kecil belum tentu aman kalau koinnya belum sehari atau ada satu bagian yang parah.
  const isNew = checks.some(({ id, points }) => id === "age" && points);
  if (isNew || checks.some(({ status }) => status === "bad")) return { label: "Waspada", status: "warn" };
  const unknownWeight = checks.reduce((total, { points, max }) => total + (points === null ? max : 0), 0);
  return unknownWeight > MAX_UNKNOWN_WEIGHT ? { label: "Data kurang", status: "warn" } : { label: "Risiko rendah", status: "ok" };
}

const names = (checks: readonly Check[]) => checks.map(({ label, value }) => `${label.toLowerCase()} (${value.toLowerCase()})`).join(", ");

/** Kesimpulan singkat dari hasil pengecekan. */
export function summarize(checks: readonly Check[]) {
  const critical = checks.find((check) => check.critical);
  const pick = (status: CheckStatus) => checks.filter((check) => check.status === status);
  const bad = pick("bad");
  const warn = pick("warn");
  const unknown = pick("unknown").length;
  const main = critical
    ? critical.reason
    : bad.length
      ? `Yang paling bahaya: ${names(bad)}.`
      : warn.length
        ? `Tidak ada tanda fatal, tapi perhatikan ${names(warn)}.`
        : unknown
          ? "Dari data yang ada, tidak kelihatan tanda bahaya."
          : "Tidak ada tanda bahaya dari 12 pengecekan.";
  return unknown ? `${main} ${unknown} pengecekan tidak punya data, jadi risiko aslinya bisa lebih tinggi.` : main;
}
