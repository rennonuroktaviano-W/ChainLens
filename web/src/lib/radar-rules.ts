import { EARLY_RULES, RULES } from "@/lib/signal";
import type { Market, WatchedCoin } from "@/services/radar/watched-coins";

const MINUTE_MS = 60_000;

/** Seberapa sering harga koin diperbarui. */
export const REFRESH_MS = { signal: 5_000, young: 15_000, older: 45_000 };
const YOUNG_MS = 30 * MINUTE_MS;

/** Setelah umur ini, koin yang tidak laku berhenti dipantau. */
const TRIAL_MS = 15 * MINUTE_MS;
const ALIVE = { marketCap: 8_000, trades5m: 5 };

/** Syarat minimal sebelum koinnya dicek lengkap. */
const WORTH_INSPECTING = { marketCap: 10_000, trades5m: 10 };

/** Jarak pengecekan ulang menurut hasil terakhir. */
const INSPECT_AGAIN_MS = { buy: 30_000, wait: 90_000, late: 3 * MINUTE_MS, danger: 15 * MINUTE_MS, failed: 2 * MINUTE_MS };

const tradesOf = ({ buys5m, sells5m }: Market) => buys5m + sells5m;

/** `isFollowed` untuk koin yang stop loss dan targetnya masih diikuti. */
export function needsRefresh(coin: WatchedCoin, isFollowed: boolean, now: number) {
  const interval = coin.signal || isFollowed ? REFRESH_MS.signal : now - coin.bornAt < YOUNG_MS ? REFRESH_MS.young : REFRESH_MS.older;
  return now - coin.refreshedAt >= interval;
}

/** Koin yang sudah lewat masa entry awal atau tidak laku tidak perlu dipantau lagi. */
export function isFinished({ bornAt, market, signal, refreshedAt }: WatchedCoin, now: number) {
  const age = now - bornAt;
  if (age >= EARLY_RULES.maxAgeMs) return true;
  const isUnmeasured = refreshedAt === 0;
  if (signal || isUnmeasured || age < TRIAL_MS) return false;
  return !market || ((market.marketCap ?? 0) < ALIVE.marketCap && tradesOf(market) < ALIVE.trades5m);
}

/** Saringan cepat dari data pasar saja, supaya pengecekan lengkap cuma dipakai untuk koin yang berpeluang. */
export function isPromising({ bornAt, market, candles }: WatchedCoin, now: number) {
  if (!market || now - bornAt < EARLY_RULES.minAgeMs) return false;
  const { marketCap, liquidity, change5m, buys5m, sells5m, price } = market;
  const peak = Math.max(price, ...candles.map(({ high }) => high));
  return (
    marketCap !== null &&
    marketCap >= WORTH_INSPECTING.marketCap &&
    marketCap <= EARLY_RULES.maxMarketCapUsd &&
    (liquidity === null || liquidity >= EARLY_RULES.minLiquidityUsd) &&
    change5m !== null &&
    change5m > 0 &&
    change5m < EARLY_RULES.lateRise5m &&
    buys5m > sells5m &&
    tradesOf(market) >= WORTH_INSPECTING.trades5m &&
    (1 - price / peak) * 100 < RULES.nearPeakDrop
  );
}

/** Koin berikutnya yang perlu dicek lengkap. Sinyal yang sedang tampil didahulukan, lalu yang paling ramai. */
export function nextToInspect(coins: Iterable<WatchedCoin>, busy: ReadonlySet<string>, now: number): WatchedCoin | null {
  const due = [...coins].filter((coin) => {
    if (busy.has(coin.address)) return false;
    const { inspection } = coin;
    if (inspection && now - inspection.at < INSPECT_AGAIN_MS[inspection.kind ?? "failed"]) return false;
    return Boolean(coin.signal) || isPromising(coin, now);
  });
  const priority = (coin: WatchedCoin) => (coin.signal ? 2 : coin.inspection ? 0 : 1);
  due.sort((a, b) => priority(b) - priority(a) || (b.market?.volume5m ?? 0) - (a.market?.volume5m ?? 0));
  return due[0] ?? null;
}
