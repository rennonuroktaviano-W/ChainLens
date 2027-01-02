import "server-only";
import { fetchJson } from "@/services/fetch-json";

const BASE_URL = "https://api.dexscreener.com";

export type DexPair = {
  pairAddress: string;
  baseToken: { address: string; name: string; symbol: string };
  priceUsd?: string;
  txns?: { h24?: { buys: number; sells: number } };
  volume?: { h24?: number };
  priceChange?: { h24?: number };
  liquidity?: { usd?: number };
  pairCreatedAt?: number;
  info?: { websites?: { url: string }[]; socials?: { type: string; url: string }[] };
};

/** Semua pool koin ini, dari likuiditas terbesar. `null` kalau datanya gagal diambil. */
export async function getPairs(mint: string): Promise<DexPair[] | null> {
  const response = await fetchJson(`${BASE_URL}/token-pairs/v1/solana/${mint}`);
  if (!response.ok || !Array.isArray(response.data)) return null;
  return (response.data as DexPair[])
    .filter((pair) => pair.baseToken.address === mint)
    .sort((a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0));
}

/** Koin dari sebuah alamat pool. `null` berarti bukan pool, `undefined` berarti DexScreener gagal dihubungi. */
export async function getCoinOfPool(pool: string): Promise<string | null | undefined> {
  const response = await fetchJson(`${BASE_URL}/latest/dex/pairs/solana/${pool}`);
  if (!response.ok) return undefined;
  return (response.data as { pairs?: DexPair[] | null } | null)?.pairs?.[0]?.baseToken.address ?? null;
}
