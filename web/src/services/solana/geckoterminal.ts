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
export async function getChart(mint: string, knownPool: string | null, ageMs: number | null): Promise<Coin["chart"]> {
  const pool = knownPool ?? (await getLargestPool(mint));
  if (!pool) return null;
  const { path, timeframes } = RESOLUTIONS.find(({ maxAge }) => (ageMs ?? Infinity) < maxAge) ?? RESOLUTIONS[2];
  const response = await fetchJson(`${BASE_URL}/pools/${pool}/ohlcv/${path}&limit=${LIMIT}&token=${mint}`);
  const rows = (response.data as { data?: { attributes?: { ohlcv_list?: number[][] } } } | null)?.data?.attributes?.ohlcv_list;
  if (!response.ok || !rows?.length) return null;
  const candles: Candle[] = rows
    .map(([time, open, high, low, close, volume]) => ({ time, open, high, low, close, volume }))
    .sort((a, b) => a.time - b.time);
  return { candles, timeframes };
}
