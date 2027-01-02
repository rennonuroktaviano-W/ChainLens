import "server-only";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS signals (
    id INTEGER PRIMARY KEY,
    address TEXT NOT NULL,
    name TEXT NOT NULL,
    ticker TEXT NOT NULL,
    kind TEXT NOT NULL,
    reason TEXT NOT NULL,
    price REAL NOT NULL,
    rules_version INTEGER NOT NULL,
    created_at INTEGER NOT NULL
  ) STRICT;
  CREATE INDEX IF NOT EXISTS signals_by_coin ON signals (address, kind, created_at);

  -- checked_at kosong berarti belum diukur. checked_at terisi tapi price kosong berarti harganya tidak ditemukan.
  CREATE TABLE IF NOT EXISTS outcomes (
    signal_id INTEGER NOT NULL REFERENCES signals (id),
    hours INTEGER NOT NULL,
    due_at INTEGER NOT NULL,
    price REAL,
    checked_at INTEGER,
    PRIMARY KEY (signal_id, hours)
  ) STRICT, WITHOUT ROWID;
  CREATE INDEX IF NOT EXISTS outcomes_waiting ON outcomes (due_at) WHERE checked_at IS NULL;

  -- Stop loss dan target pertama dari sinyal beli. result: 'target', 'stop', atau kosong kalau belum ada yang kena.
  CREATE TABLE IF NOT EXISTS plans (
    signal_id INTEGER PRIMARY KEY REFERENCES signals (id),
    stop_price REAL NOT NULL,
    target_price REAL NOT NULL,
    result TEXT,
    closed_at INTEGER
  ) STRICT;

  -- Sinyal yang tampil di papan. plan berisi TradePlan dalam JSON, settled 1 kalau harganya tidak perlu diikuti lagi.
  CREATE TABLE IF NOT EXISTS board_signals (
    id INTEGER PRIMARY KEY,
    address TEXT NOT NULL,
    name TEXT NOT NULL,
    ticker TEXT NOT NULL,
    icon TEXT,
    signaled_at INTEGER NOT NULL,
    entry_price REAL NOT NULL,
    entry_market_cap REAL,
    plan TEXT NOT NULL,
    last_price REAL NOT NULL,
    last_price_at INTEGER NOT NULL,
    targets_hit INTEGER NOT NULL DEFAULT 0,
    stopped INTEGER NOT NULL DEFAULT 0,
    drained INTEGER NOT NULL DEFAULT 0,
    settled INTEGER NOT NULL DEFAULT 0
  ) STRICT;
  CREATE INDEX IF NOT EXISTS board_signals_by_time ON board_signals (signaled_at);
`;

/** Untuk file yang dibuat sebelum kolom ini ada. */
function addDrainedColumn(database: DatabaseSync) {
  const columns = database.prepare("PRAGMA table_info(board_signals)").all();
  if (!columns.some(({ name }) => name === "drained")) database.exec("ALTER TABLE board_signals ADD COLUMN drained INTEGER NOT NULL DEFAULT 0");
}

// Disimpan di globalThis supaya filenya tidak dibuka ulang tiap kali kode dimuat ulang saat pengembangan.
const shared = globalThis as typeof globalThis & { signalDatabase?: DatabaseSync };

/** Catatan sinyal di `web/.data/signals.db`. Filenya dibuat saat pertama kali dipakai. */
export function openDatabase(): DatabaseSync {
  if (shared.signalDatabase) return shared.signalDatabase;
  const folder = join(process.cwd(), ".data");
  mkdirSync(folder, { recursive: true });
  const database = new DatabaseSync(join(folder, "signals.db"), { timeout: 5_000 });
  database.exec("PRAGMA journal_mode = WAL");
  database.exec(SCHEMA);
  addDrainedColumn(database);
  shared.signalDatabase = database;
  return database;
}
