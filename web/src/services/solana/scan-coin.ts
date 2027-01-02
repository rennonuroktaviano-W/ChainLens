import "server-only";
import { cacheLife } from "next/cache";
import { cache } from "react";
import { trackedCandles } from "@/services/radar/watched-coins";
import type { Coin, ScanResult } from "@/types/coin";
import { getChart } from "./geckoterminal";
import { inspectCoin } from "./inspect-coin";

/** GeckoTerminal cuma menerima beberapa permintaan per menit, jadi grafik yang berhasil disimpan lebih lama. */
const KEEP_CHART = { stale: 60, revalidate: 180, expire: 600 };
const KEEP_FAILURE = { stale: 30, revalidate: 30, expire: 60 };
const HOUR_MS = 3_600_000;

/** `ageHours` dibulatkan supaya umur yang terus bertambah tidak membuat cache-nya tidak pernah terpakai. */
async function cachedChart(address: string, pool: string | null, ageHours: number | null): Promise<Coin["chart"]> {
  "use cache";
  const chart = await getChart(address, pool, ageHours === null ? null : ageHours * HOUR_MS);
  cacheLife(chart ? KEEP_CHART : KEEP_FAILURE);
  return chart;
}

async function scan(address: string): Promise<ScanResult> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 30, expire: 60 });

  return inspectCoin(address, {
    getChart: (mint, pool, ageMs) => cachedChart(mint, pool, ageMs === null ? null : Math.floor(ageMs / HOUR_MS)),
    candles: trackedCandles(address),
  });
}

/** Memeriksa satu alamat Solana. Hasilnya disimpan sebentar supaya layanan data gratisnya tidak kebanjiran permintaan. */
export const scanCoin = cache(scan);
