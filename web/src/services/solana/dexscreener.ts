import "server-only";
import { fetchJson } from "@/services/fetch-json";

const BASE_URL = "https://api.dexscreener.com";

type Windowed<T> = Partial<Record<"m5" | "h1" | "h6" | "h24", T>>;

export type DexPair = {
  pairAddress: string;
  dexId?: string;
  baseToken: { address: string; name: string; symbol: string };
  priceUsd?: string;
  marketCap?: number;
  txns?: Windowed<{ buys: number; sells: number }>;
  volume?: Windowed<number>;
  priceChange?: Windowed<number>;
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

/** Paling banyak koin yang bisa ditanyakan dalam satu permintaan. */
export const PAIRS_PER_REQUEST = 30;

/** Pool dari banyak koin sekaligus. `null` kalau datanya gagal diambil. */
export async function getPairsOfMany(mints: string[]): Promise<Map<string, DexPair[]> | null> {
  const response = await fetchJson(`${BASE_URL}/tokens/v1/solana/${mints.join(",")}`);
  if (!response.ok || !Array.isArray(response.data)) return null;
  const found = new Map<string, DexPair[]>();
  for (const pair of response.data as DexPair[]) {
    const { address } = pair.baseToken;
    if (mints.includes(address)) found.set(address, [...(found.get(address) ?? []), pair]);
  }
  return found;
}

/** Alamat koin yang baru memasang website atau medsos di DexScreener. */
export async function getRecentProfiles(): Promise<string[]> {
  const response = await fetchJson(`${BASE_URL}/token-profiles/latest/v1`);
  if (!response.ok || !Array.isArray(response.data)) return [];
  const profiles = response.data as { chainId: string; tokenAddress: string }[];
  return [...new Set(profiles.filter(({ chainId }) => chainId === "solana").map(({ tokenAddress }) => tokenAddress))].slice(0, PAIRS_PER_REQUEST);
}

/** Koin dari sebuah alamat pool. `null` berarti bukan pool, `undefined` berarti DexScreener gagal dihubungi. */
export async function getCoinOfPool(pool: string): Promise<string | null | undefined> {
  const response = await fetchJson(`${BASE_URL}/latest/dex/pairs/solana/${pool}`);
  if (!response.ok) return undefined;
  return (response.data as { pairs?: DexPair[] | null } | null)?.pairs?.[0]?.baseToken.address ?? null;
}
