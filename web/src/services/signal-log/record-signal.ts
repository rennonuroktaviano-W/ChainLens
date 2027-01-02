import "server-only";
import { RULES_VERSION } from "@/lib/signal";
import type { Coin } from "@/types/coin";
import { HORIZONS } from "@/types/signal-log";
import { openDatabase } from "./database";

const HOUR_MS = 3_600_000;
/** Sinyal yang sama untuk koin yang sama cuma dicatat sekali dalam rentang ini, supaya satu koin tidak dihitung berkali-kali. */
const REPEAT_AFTER_MS = 24 * HOUR_MS;

function insertSignal({ address, name, ticker, signal, price, checkedAt }: Coin) {
  const database = openDatabase();
  database.exec("BEGIN IMMEDIATE");
  try {
    const inserted = database
      .prepare(
        `INSERT INTO signals (address, name, ticker, kind, reason, price, rules_version, created_at)
         SELECT :address, :name, :ticker, :kind, :reason, :price, :version, :now
         WHERE NOT EXISTS (
           SELECT 1 FROM signals
           WHERE address = :address AND kind = :kind AND rules_version = :version AND created_at > :since
         )`,
      )
      .run({
        address,
        name,
        ticker,
        kind: signal.kind,
        reason: signal.reason,
        price,
        version: RULES_VERSION,
        now: checkedAt,
        since: checkedAt - REPEAT_AFTER_MS,
      });
    if (inserted.changes) {
      const addOutcome = database.prepare("INSERT INTO outcomes (signal_id, hours, due_at) VALUES (?, ?, ?)");
      if (signal.kind === "buy" && signal.plan) {
        database
          .prepare("INSERT INTO plans (signal_id, stop_price, target_price) VALUES (?, ?, ?)")
          .run(inserted.lastInsertRowid, signal.plan.stop.price, signal.plan.targets[0].price);
      }
      for (const hours of HORIZONS) addOutcome.run(inserted.lastInsertRowid, hours, checkedAt + hours * HOUR_MS);
    }
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}

/** Mencatat sinyal yang baru dihitung. Kalau gagal dicatat, hasil cek koinnya tetap jalan. */
export function recordSignal(coin: Coin) {
  if (!coin.price) return;
  try {
    insertSignal(coin);
  } catch (error) {
    console.error("Sinyal gagal dicatat:", error);
  }
}
