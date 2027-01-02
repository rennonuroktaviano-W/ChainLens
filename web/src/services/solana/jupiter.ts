import "server-only";
import { fetchJson } from "@/services/fetch-json";

const BASE_URL = "https://lite-api.jup.ag";
export const SOL = "So11111111111111111111111111111111111111112";
const USDC = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

export type JupiterToken = {
  id: string;
  name: string;
  symbol: string;
  dev?: string;
  twitter?: string;
  telegram?: string;
  website?: string;
  holderCount?: number;
  mcap?: number;
  usdPrice?: number;
  liquidity?: number;
  createdAt?: string;
  firstPool?: { createdAt?: string };
  audit?: { devMints?: number };
  stats24h?: {
    priceChange?: number;
    buyVolume?: number;
    sellVolume?: number;
    numBuys?: number;
    numSells?: number;
    numTraders?: number;
  };
};

/** `null` berarti Jupiter tidak kenal koinnya, `undefined` berarti Jupiter gagal dihubungi. */
export async function getJupiterToken(mint: string): Promise<JupiterToken | null | undefined> {
  const response = await fetchJson(`${BASE_URL}/tokens/v2/search?query=${mint}`);
  if (!response.ok || !Array.isArray(response.data)) return undefined;
  return (response.data as JupiterToken[]).find(({ id }) => id === mint) ?? null;
}

export async function getTrendingTokens(limit: number): Promise<JupiterToken[]> {
  const response = await fetchJson(`${BASE_URL}/tokens/v2/toptrending/1h?limit=${limit}`);
  return response.ok && Array.isArray(response.data) ? (response.data as JupiterToken[]).slice(0, limit) : [];
}

export type SellQuote = { status: "ok"; priceImpact: number } | { status: "thin" } | { status: "no-route" } | { status: "unavailable" };

const NO_ROUTE = new Set(["TOKEN_NOT_TRADABLE", "COULD_NOT_FIND_ANY_ROUTE", "NO_ROUTES_FOUND"]);

const SMALL_SALE_DIVISOR = 100;

/**
 * Meminta harga jual ke Jupiter tanpa benar-benar bertransaksi. `amount` dalam satuan terkecil koin.
 * Hasilnya "thin" kalau jumlah itu tidak bisa dijual, tapi seperseratusnya bisa.
 */
export async function getSellQuote(mint: string, amount: number): Promise<SellQuote> {
  const quote = await requestQuote(mint, amount);
  if (quote.status !== "no-route") return quote;
  const small = await requestQuote(mint, amount / SMALL_SALE_DIVISOR);
  return small.status === "ok" ? { status: "thin" } : quote;
}

async function requestQuote(mint: string, amount: number): Promise<SellQuote> {
  const output = mint === SOL ? USDC : SOL;
  const query = new URLSearchParams({
    inputMint: mint,
    outputMint: output,
    amount: BigInt(Math.max(1, Math.round(amount))).toString(),
    slippageBps: "100",
  });
  const response = await fetchJson(`${BASE_URL}/swap/v1/quote?${query}`);
  if (response.ok) {
    return { status: "ok", priceImpact: Math.abs(Number((response.data as { priceImpactPct?: string }).priceImpactPct) || 0) };
  }
  const code = (response.data as { errorCode?: string } | null)?.errorCode;
  return { status: code && NO_ROUTE.has(code) ? "no-route" : "unavailable" };
}
