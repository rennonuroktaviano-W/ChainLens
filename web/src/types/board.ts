import type { CoinLink, TradePlan } from "./coin";

/** Satu sinyal layak beli di papan. */
export type BoardSignal = {
  address: string;
  name: string;
  ticker: string;
  icon: string | null;
  links: CoinLink[];
  origin: string | null;
  bornAt: number;
  reason: string;
  risk: number;
  plan: TradePlan;
  holders: number | null;
  top10: string;
  dev: string;
  insiders: string;
  liquidityLock: string;
  /** Waktu dan harga saat sinyalnya pertama keluar. */
  signaledAt: number;
  entryPrice: number;
  entryMarketCap: number | null;
  /** Angka di bawah ini diperbarui terus. */
  price: number;
  marketCap: number | null;
  liquidity: number | null;
  volume5m: number | null;
  change5m: number | null;
  buys5m: number;
  sells5m: number;
};

/** Sinyal yang pernah tampil di papan, beserta kelanjutannya. */
export type PastSignal = {
  id: number;
  address: string;
  name: string;
  ticker: string;
  icon: string | null;
  signaledAt: number;
  entryPrice: number;
  entryMarketCap: number | null;
  plan: TradePlan;
  /** Harga terakhir yang tercatat. Berhenti diperbarui setelah sinyalnya selesai. */
  lastPrice: number;
  lastPriceAt: number;
  /** Berapa target yang sudah kena. */
  targetsHit: number;
  stopped: boolean;
  /** Likuiditasnya hilang setelah sinyal keluar, jadi koinnya praktis tidak bisa dijual. */
  drained: boolean;
};

/** Koin yang baru rilis, belum dicek. */
export type IncomingCoin = { address: string; name: string; ticker: string; source: string; bornAt: number };

export type BoardState = {
  signals: BoardSignal[];
  /** Yang sudah tidak tampil di `signals`, dari yang terbaru. */
  pastSignals: PastSignal[];
  incoming: IncomingCoin[];
  /** Koin yang masuk sejam terakhir. */
  arrivedLastHour: number;
  watching: number;
  inspected: number;
  lastInspected: { ticker: string; reason: string } | null;
  /** `false` kalau siaran koin barunya sedang terputus. */
  connected: boolean;
  startedAt: number;
};
