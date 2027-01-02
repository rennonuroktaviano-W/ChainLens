import "server-only";
import { getPairs } from "@/services/solana/dexscreener";
import { getPriceAt } from "@/services/solana/geckoterminal";
import { getPrices } from "@/services/solana/jupiter";
import { drainedCoins } from "./board-signals";
import { openDatabase } from "./database";

/** Lewat dari ini harga sekarang sudah tidak mewakili, jadi diambil dari riwayat harga. */
const MAX_LATE_MS = 10 * 60_000;
/** Riwayat harga diambil sedikit demi sedikit karena batas permintaan GeckoTerminal kecil. */
const HISTORY_PER_RUN = 3;

type DueOutcome = { signalId: number; hours: number; dueAt: number; address: string };

/** `null` kalau harganya memang tidak ada, `undefined` kalau datanya gagal diambil dan perlu dicoba lagi. */
async function getPastPrice({ address, dueAt }: DueOutcome): Promise<number | null | undefined> {
  const pairs = await getPairs(address);
  if (!pairs) return undefined;
  const pair = pairs.find(({ pairCreatedAt }) => pairCreatedAt && pairCreatedAt <= dueAt) ?? pairs[0];
  return pair ? getPriceAt(address, pair.pairAddress, dueAt) : null;
}

/** Mengisi harga untuk semua sinyal yang sudah waktunya diukur. */
export async function measureOutcomes(now: number) {
  const database = openDatabase();
  const due = database
    .prepare(
      `SELECT outcomes.signal_id AS signalId, outcomes.hours, outcomes.due_at AS dueAt, signals.address
       FROM outcomes JOIN signals ON signals.id = outcomes.signal_id
       WHERE outcomes.checked_at IS NULL AND outcomes.due_at <= ?
       ORDER BY outcomes.due_at`,
    )
    .all(now) as DueOutcome[];
  const update = database.prepare("UPDATE outcomes SET price = ?, checked_at = ? WHERE signal_id = ? AND hours = ?");
  const save = (outcome: DueOutcome, price: number | null) => update.run(price, now, outcome.signalId, outcome.hours);

  // Harganya kadang masih tercatat padahal koinnya sudah tidak bisa dijual, jadi dihitung rugi total.
  const drained = drainedCoins();
  for (const outcome of due) if (drained.has(outcome.address)) save(outcome, 0);
  const sellable = due.filter(({ address }) => !drained.has(address));

  const onTime = sellable.filter(({ dueAt }) => now - dueAt <= MAX_LATE_MS);
  const prices = await getPrices([...new Set(onTime.map(({ address }) => address))]);
  for (const outcome of onTime) {
    const price = prices.get(outcome.address);
    if (price) save(outcome, price);
  }

  const late = sellable.filter(({ dueAt }) => now - dueAt > MAX_LATE_MS).slice(0, HISTORY_PER_RUN);
  for (const outcome of late) {
    const price = await getPastPrice(outcome);
    if (price !== undefined) save(outcome, price);
  }
}
