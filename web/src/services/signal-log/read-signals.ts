import "server-only";
import { RULES_VERSION } from "@/lib/signal";
import type { SignalKind } from "@/types/coin";
import type { Horizon, LoggedSignal, Outcome, PlanResult } from "@/types/signal-log";
import { openDatabase } from "./database";

type Row = {
  id: number;
  address: string;
  name: string;
  ticker: string;
  kind: SignalKind;
  price: number;
  createdAt: number;
  hours: Horizon;
  laterPrice: number | null;
  checkedAt: number | null;
  planResult: PlanResult | null;
};

function outcomeOf({ hours, price, laterPrice, checkedAt }: Row): Outcome {
  if (checkedAt === null) return { hours, status: "waiting" };
  if (laterPrice === null) return { hours, status: "missing" };
  return { hours, status: "measured", change: (laterPrice / price - 1) * 100 };
}

/** Semua sinyal dari aturan yang sekarang dipakai, dari yang terbaru. */
export function readSignals(): LoggedSignal[] {
  const rows = openDatabase()
    .prepare(
      `SELECT signals.id, address, name, ticker, kind, signals.price, created_at AS createdAt,
              outcomes.hours, outcomes.price AS laterPrice, outcomes.checked_at AS checkedAt,
              CASE WHEN plans.signal_id IS NULL THEN NULL ELSE COALESCE(plans.result, 'open') END AS planResult
       FROM signals
       JOIN outcomes ON outcomes.signal_id = signals.id
       LEFT JOIN plans ON plans.signal_id = signals.id
       WHERE rules_version = ?
       ORDER BY created_at DESC, signals.id DESC, outcomes.hours`,
    )
    .all(RULES_VERSION) as Row[];

  const signals = new Map<number, LoggedSignal>();
  for (const row of rows) {
    const { id, address, name, ticker, kind, price, createdAt, planResult } = row;
    const signal = signals.get(id) ?? { id, address, name, ticker, kind, price, createdAt, planResult, outcomes: [] };
    signal.outcomes.push(outcomeOf(row));
    signals.set(id, signal);
  }
  return [...signals.values()];
}
