import "server-only";
import { advance, FOLLOW_MS, isSettled, type Quote } from "@/lib/past-signals";
import type { PastSignal } from "@/types/board";
import type { TradePlan } from "@/types/coin";
import { openDatabase } from "./database";

const HISTORY_SIZE = 30;

const COLUMNS = `id, address, name, ticker, icon, signaled_at AS signaledAt, entry_price AS entryPrice, entry_market_cap AS entryMarketCap,
  plan, last_price AS lastPrice, last_price_at AS lastPriceAt, targets_hit AS targetsHit, stopped, drained`;

type Row = Omit<PastSignal, "plan" | "stopped" | "drained"> & { plan: string; stopped: number; drained: number };
type NewSignal = Pick<PastSignal, "address" | "name" | "ticker" | "icon" | "signaledAt" | "entryPrice" | "entryMarketCap" | "plan">;

const toSignal = (row: Row): PastSignal => ({ ...row, plan: JSON.parse(row.plan) as TradePlan, stopped: row.stopped === 1, drained: row.drained === 1 });

/** Kalau catatannya bermasalah, radar tetap harus jalan. */
function attempt<T>(task: () => T, fallback: T): T {
  try {
    return task();
  } catch (error) {
    console.error("Catatan papan gagal diakses:", error);
    return fallback;
  }
}

const readFollowed = (now: number) =>
  (openDatabase().prepare(`SELECT ${COLUMNS} FROM board_signals WHERE settled = 0 AND signaled_at > ?`).all(now - FOLLOW_MS) as Row[]).map(toSignal);

/** Sinyal yang harganya masih perlu diikuti. */
export const followedSignals = (now: number) => attempt(() => readFollowed(now), []);

/** Sinyal terakhir koin ini yang belum kena apa-apa, supaya harga masuknya tetap sama setelah server dinyalakan ulang. */
export function openSignalOf(address: string, now: number): PastSignal | null {
  const open = followedSignals(now).filter((signal) => signal.address === address && signal.targetsHit === 0);
  return open.sort((a, b) => b.signaledAt - a.signaledAt)[0] ?? null;
}

export function saveBoardSignal({ plan, ...signal }: NewSignal) {
  attempt(() => {
    openDatabase()
      .prepare(
        `INSERT INTO board_signals (address, name, ticker, icon, signaled_at, entry_price, entry_market_cap, plan, last_price, last_price_at)
         VALUES (:address, :name, :ticker, :icon, :signaledAt, :entryPrice, :entryMarketCap, :plan, :entryPrice, :signaledAt)`,
      )
      .run({ ...signal, plan: JSON.stringify(plan) });
  }, undefined);
}

/** Mencatat harga terbaru, target atau stop loss yang kena, dan likuiditas yang hilang. */
export function followBoardSignals(quotes: ReadonlyMap<string, Quote>, now: number) {
  attempt(() => {
    const update = openDatabase().prepare("UPDATE board_signals SET last_price = ?, last_price_at = ?, targets_hit = ?, stopped = ?, drained = ?, settled = ? WHERE id = ?");
    for (const signal of readFollowed(now)) {
      const quote = quotes.get(signal.address);
      if (!quote) continue;
      const next = advance(signal, quote);
      update.run(quote.price, now, next.targetsHit, Number(next.stopped), Number(next.drained), Number(isSettled({ ...signal, ...next })), signal.id);
    }
  }, undefined);
}

/** Sinyal terakhir yang pernah tampil di papan, dari yang terbaru. */
export const recentBoardSignals = () =>
  attempt(() => (openDatabase().prepare(`SELECT ${COLUMNS} FROM board_signals ORDER BY signaled_at DESC LIMIT ?`).all(HISTORY_SIZE) as Row[]).map(toSignal), []);

/** Koin yang likuiditasnya hilang setelah sinyalnya keluar. */
export const drainedCoins = () =>
  attempt(() => new Set(openDatabase().prepare("SELECT DISTINCT address FROM board_signals WHERE drained = 1").all().map(({ address }) => String(address))), new Set<string>());
