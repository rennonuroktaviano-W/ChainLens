import { formatChange, formatCount, formatDuration, formatPercent, formatUsd } from "@/lib/format";
import { findPotential } from "@/lib/potential";
import { checksOf, riskScore } from "@/lib/risk";
import type { Candle, Check, CheckId, CheckResult, Momentum, PlanLevel, Potential, Signal, SignalCondition, SignalKind, TradePlan } from "@/types/coin";

const HOUR_MS = 3_600_000;

/** Batas semua aturan sinyal. Ubah di sini kalau sinyalnya terlalu longgar atau terlalu ketat. */
export const RULES = {
  maxRisk: 30,
  minLiquidityUsd: 20_000,
  exitLiquidityUsd: 5_000,
  minAgeMs: HOUR_MS,
  lateRise1h: 100,
  lateRise6h: 200,
  lateRise24h: 500,
  lateDrop: 50,
  nearPeakDrop: 35,
  minBuyShare: 50,
  /** Poin kunci LP tertinggi yang masih boleh dibeli: terkunci minimal 80%, atau penyedianya banyak orang. */
  maxLockPoints: 4,
  /** Mulai poin ini, LP koin baru dianggap bisa ditarik sendiri oleh pembuatnya. */
  pullableLockPoints: 9,
  concentratedAgeMs: 7 * 24 * HOUR_MS,
} as const;

/** Aturan untuk koin yang baru rilis. Kenaikan dari harga rilis selalu besar, jadi yang dilihat gerakan 5 menit terakhir. */
export const EARLY_RULES = {
  maxAgeMs: 6 * HOUR_MS,
  minAgeMs: 3 * 60_000,
  minLiquidityUsd: 8_000,
  maxMarketCapUsd: 500_000,
  minHolders: 50,
  lateRise5m: 80,
} as const;

/** Aturan stop loss dan target untung, dalam persen. */
export const PLAN_RULES = {
  earlyWindowMs: 10 * 60_000,
  windowMs: 6 * HOUR_MS,
  /** Di bawah ini harganya gampang goyang, jadi stop loss-nya dibuat lebih longgar. */
  thinLiquidityUsd: 20_000,
  minStop: 15,
  minStopThin: 20,
  maxStop: 30,
  /** Target untung sebagai kelipatan jarak stop loss. */
  targets: [2, 4],
} as const;

/** Naikkan kalau aturan sinyal berubah, supaya akurasinya dihitung dari awal dan tidak tercampur aturan lama. */
export const RULES_VERSION = 3;

export const SIGNAL_LABEL: Record<SignalKind, string> = { buy: "Layak beli", wait: "Tunggu dulu", late: "Telat", danger: "Bahaya" };

type Input = {
  checks: Record<CheckId, CheckResult>;
  momentum: Momentum;
  candles: Candle[];
  price: number | null;
  liquidityUsd: number | null;
  ageMs: number | null;
  marketCapUsd: number | null;
  holderCount: number | null;
  /** `false` kalau koinnya masih di kurva launchpad. */
  hasPool: boolean;
  now: number;
};

export const isEarly = (ageMs: number | null) => ageMs !== null && ageMs < EARLY_RULES.maxAgeMs;

/** Penurunan dalam persen dari harga tertinggi 24 jam terakhir. Tanpa grafik hasilnya perkiraan, penurunan aslinya bisa lebih besar. */
export function dropFromPeak(momentum: Momentum, candles: Candle[], price: number | null, now: number) {
  if (!price) return null;
  const recent = candles.filter(({ time }) => now - time * 1000 <= 24 * HOUR_MS);
  const earlier = momentum.flatMap(({ change }) => (change === null || change <= -100 ? [] : [price / (1 + change / 100)]));
  if (!recent.length && !earlier.length) return null;
  const peak = Math.max(price, ...(recent.length ? recent.map(({ high }) => high) : earlier));
  return (1 - price / peak) * 100;
}

/** Alasan koinnya tidak boleh dibeli sama sekali, dari yang paling parah. */
function findDanger(checks: Map<CheckId, Check>, { liquidityUsd, ageMs }: Input): string | null {
  const all = [...checks.values()];
  const critical = all.find((check) => check.critical);
  if (critical) return critical.reason;
  for (const id of ["sellable", "mint", "freeze", "tax", "liquidityLock", "dev", "bundle"] as const) {
    const check = checks.get(id);
    if (check?.status === "bad") return check.reason;
  }
  const lock = checks.get("liquidityLock");
  if (isEarly(ageMs) && (lock?.points ?? 0) >= RULES.pullableLockPoints) {
    return "Likuiditasnya tidak dikunci dan bisa ditarik kapan aja. Di koin sebaru ini, itu cara rug yang paling sering.";
  }
  if (liquidityUsd !== null && liquidityUsd < RULES.exitLiquidityUsd) {
    return `Likuiditasnya cuma ${formatUsd(liquidityUsd)}. Begitu beli, bakal susah jual lagi tanpa menjatuhkan harga.`;
  }
  const holders = checks.get("topHolders");
  if (holders?.points === holders?.max && ageMs !== null && ageMs < RULES.concentratedAgeMs) return holders?.reason ?? null;
  const score = riskScore(all);
  return score >= 60 ? `Skor risikonya ${score} dari 100, terlalu banyak tanda bahaya.` : null;
}

function findLate(rise1h: number | null, rise6h: number | null, rise24h: number | null, drop: number | null): string | null {
  if (drop !== null && drop >= RULES.lateDrop) return `Harga sudah jatuh ${formatPercent(drop)} dari puncak 24 jam terakhir. Kenaikannya sudah lewat.`;
  if (rise1h !== null && rise1h >= RULES.lateRise1h) return `Harga sudah naik ${formatPercent(rise1h)} dalam sejam. Masuk sekarang berarti beli di harga yang sudah terbang.`;
  if (rise6h !== null && rise6h >= RULES.lateRise6h) return `Harga sudah naik ${formatPercent(rise6h)} dalam 6 jam. Yang masuk duluan tinggal ambil untung.`;
  if (rise24h !== null && rise24h >= RULES.lateRise24h) return `Harga sudah naik ${formatPercent(rise24h)} dalam 24 jam. Kenaikan besarnya sudah lewat.`;
  return null;
}

function findEarlyLate(rise5m: number | null, drop: number | null, marketCapUsd: number | null): string | null {
  if (drop !== null && drop >= RULES.lateDrop) return `Harga sudah jatuh ${formatPercent(drop)} dari puncaknya. Gelombang pertamanya sudah lewat.`;
  if (marketCapUsd !== null && marketCapUsd > EARLY_RULES.maxMarketCapUsd) return `Market cap sudah ${formatUsd(marketCapUsd)}. Ini bukan entry awal lagi.`;
  if (rise5m !== null && rise5m >= EARLY_RULES.lateRise5m) return `Harga sudah naik ${formatPercent(rise5m)} dalam 5 menit. Masuk sekarang berarti beli di pucuk.`;
  return null;
}

/** Menentukan sinyal dari aturan tetap. Urutannya: bahaya, telat, layak beli, lalu sisanya tunggu dulu. */
export function buildSignal(input: Input): Signal {
  const { momentum, candles, price, liquidityUsd, ageMs, marketCapUsd, holderCount, now } = input;
  const early = isEarly(ageMs);
  const list = checksOf(input.checks);
  const checks = new Map(list.map((check) => [check.id, check]));
  const score = riskScore(list);
  const at = (label: string) => momentum.find((window) => window.label === label);
  const riseOf = (label: string) => at(label)?.change ?? null;
  const drop = dropFromPeak(momentum, candles, price, now);
  const hasChart = candles.length > 0;

  /** Lolos kalau semuanya tidak berbahaya. `null` kalau ada yang datanya kosong. */
  const safe = (...ids: CheckId[]) => {
    const statuses = ids.map((id) => checks.get(id)?.status);
    if (statuses.includes("bad")) return false;
    return statuses.includes("unknown") ? null : true;
  };
  const test = <T,>(value: T | null, passes: (value: T) => boolean) => (value === null ? null : passes(value));
  const show = <T,>(value: T | null, format: (value: T) => string) => (value === null ? "Tidak ada data" : format(value));
  const valueOf = (id: CheckId) => checks.get(id)?.value ?? "Tidak ada data";

  const contract = safe("mint", "freeze", "tax");
  const minLiquidity = early ? EARLY_RULES.minLiquidityUsd : RULES.minLiquidityUsd;
  const minAge = early ? EARLY_RULES.minAgeMs : RULES.minAgeMs;
  const safety: SignalCondition[] = [
    { label: "Bisa dijual lagi", value: valueOf("sellable"), passed: safe("sellable") },
    { label: "Kontrak tidak bisa diubah dev", value: contract ? "Aman" : contract === null ? "Tidak ada data" : "Masih bisa", passed: contract },
    { label: "Likuiditas tidak gampang ditarik", value: valueOf("liquidityLock"), passed: test(checks.get("liquidityLock")?.points ?? null, (points) => points <= RULES.maxLockPoints) },
    { label: `Likuiditas minimal ${formatUsd(minLiquidity)}`, value: show(liquidityUsd, formatUsd), passed: test(liquidityUsd, (v) => v >= minLiquidity) },
    { label: "Koin tidak numpuk di sedikit wallet", value: `10 teratas ${valueOf("topHolders").toLowerCase()}`, passed: safe("topHolders", "dev", "bundle") },
    { label: `Umur lebih dari ${formatDuration(minAge)}`, value: show(ageMs, formatDuration), passed: test(ageMs, (v) => v >= minAge) },
    { label: `Skor risiko di bawah ${RULES.maxRisk}`, value: String(score), passed: score < RULES.maxRisk },
  ];
  if (early) {
    const linkPoints = checks.get("social")?.points ?? null;
    safety.push(
      { label: `Minimal ${EARLY_RULES.minHolders} holder`, value: show(holderCount, formatCount), passed: test(holderCount, (v) => v >= EARLY_RULES.minHolders) },
      { label: "Punya medsos atau website", value: valueOf("social"), passed: test(linkPoints, (points) => points < 3) },
    );
  }

  const near = early ? "5m" : "1j";
  const span = early ? "5 menit" : "sejam";
  const rise = riseOf(near);
  const buyShare = at(near)?.buyShare ?? null;
  const trend: SignalCondition = { label: `Harga naik ${span} terakhir`, value: show(rise, formatChange), passed: test(rise, (v) => v > 0) };
  const [rise1h, rise6h, rise24h] = [riseOf("1j"), riseOf("6j"), riseOf("24j")];
  const notLate: SignalCondition = early
    ? {
        label: `Market cap di bawah ${formatUsd(EARLY_RULES.maxMarketCapUsd)}`,
        value: show(marketCapUsd, formatUsd),
        passed: test(marketCapUsd, (v) => v <= EARLY_RULES.maxMarketCapUsd),
      }
    : {
        label: "Belum naik kebanyakan",
        value: show(rise24h, (v) => `${formatChange(v)} dalam 24 jam`),
        passed:
          rise1h === null || rise6h === null || rise24h === null
            ? null
            : rise1h < RULES.lateRise1h && rise6h < RULES.lateRise6h && rise24h < RULES.lateRise24h,
      };
  const pace = early ? paceOf(at("5m")?.volume, at("1j")?.volume, Math.min(ageMs ?? 0, HOUR_MS) / (HOUR_MS / 12)) : paceOf(at("1j")?.volume, at("6j")?.volume, 6);
  const support: SignalCondition[] = [
    { label: "Yang beli lebih besar dari yang jual", value: show(buyShare, (v) => `${formatPercent(v)} beli`), passed: test(buyShare, (v) => v > RULES.minBuyShare) },
    { label: "Volume lagi bertambah", value: show(pace, (v) => `${v.toLocaleString("id-ID", { maximumFractionDigits: 2 })}x rata-rata ${early ? "sejam" : "6 jam"}`), passed: test(pace, (v) => v >= 1) },
    { label: "Masih dekat puncak 24 jam", value: show(hasChart ? drop : null, (v) => `${formatPercent(v)} di bawah puncak`), passed: test(hasChart ? drop : null, (v) => v <= RULES.nearPeakDrop) },
  ];
  const conditions = [...safety, trend, notLate, ...support];
  const plan = price === null || safe("sellable") === false ? null : planFor(input, price, early);
  const passed = (condition: SignalCondition) => condition.passed === true;
  const potential = (kind: SignalKind): Potential => {
    if (kind === "danger") return { found: false, reason: "Tidak dihitung karena koinnya berbahaya." };
    if (kind === "late") return { found: false, reason: "Kenaikan besarnya sudah lewat." };
    if (!safety.every(passed)) return { found: false, reason: "Syarat keamanannya belum terpenuhi semua." };
    if (!input.hasPool) return { found: false, reason: "Koinnya masih di kurva launchpad, jadi targetnya belum bisa dihitung." };
    return findPotential(input);
  };
  const result = (kind: SignalKind, reason: string): Signal => ({ kind, reason, conditions, plan, potential: potential(kind) });

  const danger = findDanger(checks, input);
  if (danger) return result("danger", danger);
  const late = early ? findEarlyLate(rise, drop, marketCapUsd) : findLate(rise1h, rise6h, rise24h, drop);
  if (late) return result("late", late);

  const missed = support.filter((condition) => !passed(condition));
  if (price !== null && safety.every(passed) && passed(trend) && passed(notLate) && missed.length <= 1) {
    if (!hasChart) return result("wait", "Syarat lainnya sudah bagus, tapi grafik harganya belum bisa diambil, jadi puncak harganya belum ketahuan.");
    const note = missed.length ? ` Satu yang belum terpenuhi: ${missed[0].label.toLowerCase()}.` : "";
    const opening = early ? `Baru rilis ${formatDuration(ageMs ?? 0)} lalu, risikonya rendah, dan harganya lagi naik.` : "Risikonya rendah, harganya lagi naik, dan belum kelewat tinggi.";
    return result("buy", opening + note);
  }
  const unknown = safety.filter((condition) => condition.passed === null);
  if (unknown.length) return result("wait", `Data keamanannya belum lengkap: ${unknown.map(({ label }) => label.toLowerCase()).join(", ")}. Jangan masuk sebelum jelas.`);
  const failed = conditions.filter((condition) => !passed(condition)).slice(0, 2);
  return result("wait", `Belum memenuhi syarat: ${failed.map(({ label, value }) => `${label.toLowerCase()} (${value.toLowerCase()})`).join(", ")}.`);
}

/** Volume sekarang dibanding rata-rata. `parts` adalah berapa kali jendela pendek muat di jendela panjang. */
function paceOf(short: number | null | undefined, long: number | null | undefined, parts: number) {
  return short != null && long ? (short / long) * Math.max(1, parts) : null;
}

/** Stop loss di bawah harga terendah belakangan ini, dengan jarak yang dibatasi. Target untungnya kelipatan dari jarak itu. */
function planFor({ candles, liquidityUsd, marketCapUsd, now }: Input, price: number, early: boolean): TradePlan {
  const span = early ? PLAN_RULES.earlyWindowMs : PLAN_RULES.windowMs;
  const lows = candles.filter(({ time }) => now - time * 1000 <= span).map(({ low }) => low);
  const lowest = lows.length ? (1 - Math.min(...lows) / price) * 100 : 0;
  const minStop = (liquidityUsd ?? 0) < PLAN_RULES.thinLiquidityUsd ? PLAN_RULES.minStopThin : PLAN_RULES.minStop;
  const risk = Math.min(PLAN_RULES.maxStop, Math.max(minStop, lowest));
  const level = (change: number): PlanLevel => {
    const factor = 1 + change / 100;
    return { price: price * factor, change, marketCap: marketCapUsd === null ? null : marketCapUsd * factor };
  };
  return { stop: level(-risk), targets: PLAN_RULES.targets.map((times) => level(risk * times)) };
}
