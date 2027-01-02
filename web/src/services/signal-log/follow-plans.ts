import "server-only";
import { isDrained, type Quote } from "@/lib/past-signals";
import { openDatabase } from "./database";

type OpenPlan = { signalId: number; address: string; stopPrice: number; targetPrice: number };

/** Mencatat mana yang kena duluan, stop loss atau target pertama. Likuiditas yang hilang dihitung sebagai stop loss. */
export function followPlans(quotes: ReadonlyMap<string, Quote>, now: number) {
  const database = openDatabase();
  const open = database
    .prepare(
      `SELECT plans.signal_id AS signalId, signals.address, stop_price AS stopPrice, target_price AS targetPrice
       FROM plans JOIN signals ON signals.id = plans.signal_id WHERE plans.result IS NULL`,
    )
    .all() as OpenPlan[];
  for (const { signalId, address, stopPrice, targetPrice } of open) {
    const quote = quotes.get(address);
    const result = !quote ? null : isDrained(quote) || quote.price <= stopPrice ? "stop" : quote.price >= targetPrice ? "target" : null;
    if (result) database.prepare("UPDATE plans SET result = ?, closed_at = ? WHERE signal_id = ?").run(result, now, signalId);
  }
}
