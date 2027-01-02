import "server-only";
import { fetchJson } from "@/services/fetch-json";
import type { Candle, Coin } from "@/types/coin";

const BASE_URL = "https://api.geckoterminal.com/api/v2/networks/solana";
const HOUR_MS = 3_600_000;
const LIMIT = 300;

const RESOLUTIONS = [
  { maxAge: 6 * HOUR_MS, path: "minute?aggregate=1", timeframes: [{ label: "1m", minutes: 1, count: 60 }, { label: "5m", minutes: 5, count: 60 }] },
  { maxAge: 96 * HOUR_MS, path: "minute?aggregate=5", timeframes: [{ label: "5m", minutes: 5, count: 60 }, { label: "15m", minutes: 15, count: 60 }] },
  { maxAge: Infinity, path: "hour?aggregate=1", timeframes: [{ label: "1j", minutes: 60, count: 60 }, { label: "6j", minutes: 360, count: 48 }] },
];

async function getLargestPool(mint: string): Promise<string | null> {
  const response = await fetchJson(`${BASE_URL}/tokens/${mint}/pools`);
  const pools = (response.data as { data?: { attributes: { address: string } }[] } | null)?.data;
  return (response.ok && pools?.[0]?.attributes.address) || null;
}

/** Riwayat harga dari pool terbesar. Koin baru pakai candle per menit, koin lama per jam. */
export function getChart(mint: string, knownPool: string | null, ageMs: number | null): Promise<Coin["chart"]> {
  const resolution = RESOLUTIONS.findIndex(({ maxAge }) => (ageMs ?? Infinity) < maxAge);
  return requestChart(mint, knownPool, resolution < 0 ? RESOLUTIONS.length - 1 : resolution);
}

async function requestChart(mint: string, knownPool: string | null, resolution: number): Promise<Coin["chart"]> {
  const pool = knownPool ?? (await getLargestPool(mint));
  if (!pool) return null;
  const { path, timeframes } = RESOLUTIONS[resolution];
  const response = await fetchJson(`${BASE_URL}/pools/${pool}/ohlcv/${path}&limit=${LIMIT}&token=${mint}`);
  const rows = (response.data as { data?: { attributes?: { ohlcv_list?: number[][] } } } | null)?.data?.attributes?.ohlcv_list;
  if (!response.ok || !rows?.length) return null;
  const candles: Candle[] = rows
    .map(([time, open, high, low, close, volume]) => ({ time, open, high, low, close, volume }))
    .sort((a, b) => a.time - b.time);
  return { candles, timeframes };
}

/**
 * Harga penutupan terakhir sampai waktu tertentu. `null` kalau pool itu tidak punya riwayatnya,
 * `undefined` kalau GeckoTerminal sedang sibuk dan perlu dicoba lagi.
 */
export async function getPriceAt(mint: string, pool: string, time: number): Promise<number | null | undefined> {
  const before = Math.floor(time / 1000);
  const response = await fetchJson(
    `${BASE_URL}/pools/${pool}/ohlcv/minute?aggregate=5&before_timestamp=${before}&limit=1&token=${mint}`,
  );
  if (!response.ok) return response.status === 404 ? null : undefined;
  const rows = (response.data as { data?: { attributes?: { ohlcv_list?: number[][] } } } | null)?.data?.attributes?.ohlcv_list;
  return rows?.[0]?.[4] || null;
}
