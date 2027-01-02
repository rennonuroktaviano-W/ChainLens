import type { BoardSignal } from "@/types/board";
import type { Candle, SignalKind, TradePlan } from "@/types/coin";

const MINUTE_S = 60;

/** Angka pasar terakhir dari DexScreener. */
export type Market = {
  price: number;
  marketCap: number | null;
  /** `null` untuk koin yang masih di kurva launchpad. */
  liquidity: number | null;
  change5m: number | null;
  volume5m: number | null;
  buys5m: number;
  sells5m: number;
};

/** Hasil pengecekan lengkap terakhir. `kind` kosong kalau pengecekannya gagal. */
export type Inspection = { at: number; kind: SignalKind | null };

export type Entry = { at: number; price: number; marketCap: number | null; plan: TradePlan };

export type WatchedCoin = {
  address: string;
  name: string;
  ticker: string;
  source: string;
  bornAt: number;
  /** Harga per menit selama dipantau. */
  candles: Candle[];
  /** `true` kalau sudah dipantau sejak rilis, jadi puncak harganya pasti tercatat. */
  fromBirth: boolean;
  market: Market | null;
  refreshedAt: number;
  inspection: Inspection | null;
  signal: BoardSignal | null;
  /** Disimpan walau sinyalnya sempat hilang, supaya harga masuk, stop loss, dan targetnya tidak berubah-ubah. */
  entry: Entry | null;
};

// Di globalThis karena radar jalan dari instrumentation.ts, terpisah dari kode halaman.
const shared = globalThis as typeof globalThis & { watchedCoins?: Map<string, WatchedCoin> };

export const watchedCoins = (shared.watchedCoins ??= new Map());

/** Riwayat harga dari radar. Kosong kalau koinnya tidak dipantau sejak rilis. */
export function trackedCandles(address: string): Candle[] {
  const coin = watchedCoins.get(address);
  return coin?.fromBirth ? coin.candles : [];
}

/** Memasukkan harga terbaru ke candle menit ini. */
export function trackPrice(candles: Candle[], price: number, now: number) {
  const time = Math.floor(now / 1000 / MINUTE_S) * MINUTE_S;
  const last = candles.at(-1);
  if (last?.time === time) {
    last.high = Math.max(last.high, price);
    last.low = Math.min(last.low, price);
    last.close = price;
  } else {
    candles.push({ time, open: price, high: price, low: price, close: price, volume: 0 });
  }
}
