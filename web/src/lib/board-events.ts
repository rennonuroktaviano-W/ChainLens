import { formatAmount, formatChange } from "@/lib/format";
import type { BoardSignal, BoardState, PastSignal } from "@/types/board";

export type BoardEvent = { kind: "new"; signal: BoardSignal } | { kind: "target" | "stop" | "drained"; signal: PastSignal };

type Progress = Pick<PastSignal, "targetsHit" | "stopped" | "drained">;

const keyOf = ({ address, signaledAt }: BoardSignal | PastSignal) => `${address}:${signaledAt}`;

/**
 * Membandingkan tiap kiriman papan dengan yang sebelumnya. Kiriman pertama cuma jadi patokan, supaya membuka
 * halaman tidak langsung memunculkan kabar lama. Sinyal yang hilang lalu muncul lagi tidak dihitung baru.
 */
export function createEventReader() {
  const seen = new Map<string, Progress>();
  let isFirst = true;

  return ({ signals, pastSignals }: Pick<BoardState, "signals" | "pastSignals">): BoardEvent[] => {
    const events: BoardEvent[] = [];
    for (const signal of signals) {
      const key = keyOf(signal);
      if (seen.has(key)) continue;
      seen.set(key, { targetsHit: 0, stopped: false, drained: false });
      events.push({ kind: "new", signal });
    }
    for (const signal of pastSignals) {
      const key = keyOf(signal);
      const before = seen.get(key);
      const { targetsHit, stopped, drained } = signal;
      seen.set(key, { targetsHit, stopped, drained });
      if (!before) continue;
      if (drained && !before.drained) events.push({ kind: "drained", signal });
      else if (stopped && !before.stopped) events.push({ kind: "stop", signal });
      else if (targetsHit > before.targetsHit) events.push({ kind: "target", signal });
    }
    if (!isFirst) return events;
    isFirst = false;
    return [];
  };
}

/** Isi notifikasi untuk satu kejadian. */
export function describeEvent({ kind, signal }: BoardEvent): { title: string; body: string } {
  const { ticker, plan, entryPrice, entryMarketCap } = signal;
  const entry = `Masuk ${formatAmount(entryPrice, entryMarketCap)}`;
  if (kind === "new") {
    const [target] = plan.targets;
    return {
      title: `${ticker} layak beli`,
      body: `${entry}. Stop loss ${formatChange(plan.stop.change)} (${formatAmount(plan.stop.price, plan.stop.marketCap)}), TP 1 ${formatChange(target.change)} (${formatAmount(target.price, target.marketCap)}).`,
    };
  }
  if (kind === "drained") return { title: `Likuiditas ${ticker} ditarik`, body: `${entry}. Koinnya kemungkinan sudah tidak bisa dijual.` };
  const factor = signal.lastPrice / entryPrice;
  const body = `${entry}, sekarang ${formatAmount(signal.lastPrice, entryMarketCap === null ? null : entryMarketCap * factor)} (${formatChange((factor - 1) * 100)}).`;
  const title = kind === "stop" ? `${ticker} kena stop loss` : `${ticker} kena TP ${signal.targetsHit}`;
  return { title, body };
}
