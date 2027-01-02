import "server-only";
import { cacheLife } from "next/cache";
import { cache } from "react";
import { formatChange, formatCount, formatDuration, formatUsd } from "@/lib/format";
import type { Coin, ScanResult, TrendingCoin } from "@/types/coin";
import { runChecks } from "./checks";
import { getCoinOfPool, getPairs, type DexPair } from "./dexscreener";
import { getChart } from "./geckoterminal";
import { analyzeHolders } from "./holders";
import { getJupiterToken, getSellQuote, getTrendingTokens, SOL, type JupiterToken } from "./jupiter";
import { getMintInfo } from "./rpc";
import { getInsiderHoldings, getRugCheckReport, mintInfoFromReport, type RugCheckReport } from "./rugcheck";

const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const TEST_SALE_USD = 10;

const total = (pairs: DexPair[], pick: (pair: DexPair) => number | undefined) =>
  pairs.reduce((sum, pair) => sum + (pick(pair) ?? 0), 0);

/** Waktu paling awal koin ini diketahui ada, dalam milidetik Unix. */
function bornAt(pairs: DexPair[], token: JupiterToken | null | undefined) {
  const times = [
    ...pairs.map(({ pairCreatedAt }) => pairCreatedAt),
    ...[token?.createdAt, token?.firstPool?.createdAt].map((date) => (date ? Date.parse(date) : undefined)),
  ].filter((time): time is number => Boolean(time));
  return times.length ? Math.min(...times) : null;
}

/** Koin yang masih di kurva launchpad belum punya likuiditas di DexScreener, jadi dihitung dari isi SOL-nya. */
function curveLiquidity(report: RugCheckReport | null) {
  const curve = report?.markets?.find((market) => market.mintB === SOL && market.lp);
  return curve?.lp ? curve.lp.quoteUSD * 2 : null;
}

function marketRows(coin: { fullyDiluted: number | null; pairs: DexPair[]; token: JupiterToken | null | undefined; holders: number; liquidity: number | null; volume: number | null; ageMs: number | null }) {
  const { pairs, token } = coin;
  const stats = token?.stats24h;
  const marketCap = token?.mcap ?? coin.fullyDiluted;
  const buys = total(pairs, (pair) => pair.txns?.h24?.buys) || stats?.numBuys;
  const sells = total(pairs, (pair) => pair.txns?.h24?.sells) || stats?.numSells;
  const change = pairs[0]?.priceChange?.h24 ?? stats?.priceChange;
  const holders = token?.holderCount ?? coin.holders;
  const usd = (value: number | null | undefined) => (value == null ? "Tidak ada data" : formatUsd(value));
  return [
    { label: "Market cap", value: usd(marketCap) },
    { label: "Likuiditas", value: usd(coin.liquidity) },
    { label: "Volume 24 jam", value: usd(coin.volume) },
    { label: "Perubahan 24 jam", value: change === undefined ? "Tidak ada data" : formatChange(change) },
    { label: "Jumlah holder", value: holders ? formatCount(holders) : "Tidak ada data" },
    { label: "Beli / jual 24 jam", value: buys || sells ? `${formatCount(buys ?? 0)} / ${formatCount(sells ?? 0)}` : "Tidak ada data" },
    { label: "Umur", value: coin.ageMs === null ? "Tidak ada data" : formatDuration(coin.ageMs) },
  ];
}

async function resolvePool(address: string): Promise<ScanResult> {
  const coin = await getCoinOfPool(address);
  if (coin === undefined) return { status: "unavailable" };
  return coin && coin !== address ? { status: "pool", address: coin } : { status: "not-token" };
}

async function scan(address: string): Promise<ScanResult> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 30, expire: 60 });

  if (!BASE58.test(address)) return resolvePool(address);
  const onChain = await getMintInfo(address);
  if (onChain === null) return resolvePool(address);

  const [report, foundPairs, token, insiders] = await Promise.all([
    getRugCheckReport(address),
    getPairs(address),
    getJupiterToken(address),
    getInsiderHoldings(address),
  ]);
  const contract = onChain ?? mintInfoFromReport(report);
  // Tanpa kontrak dan tanpa satu pun sumber lain, tidak ada yang bisa dinilai.
  if (!contract && !report && !token && !foundPairs?.length) return { status: "unavailable" };

  const now = Date.now();
  const pairs = foundPairs ?? [];
  const born = bornAt(pairs, token);
  const ageMs = born === null ? null : now - born;
  const price = token?.usdPrice ?? (Number(pairs[0]?.priceUsd) || null);
  const liquidityUsd = total(pairs, (pair) => pair.liquidity?.usd) || (token?.liquidity ?? curveLiquidity(report));
  const stats = token?.stats24h;
  const volumeUsd =
    total(pairs, (pair) => pair.volume?.h24) || (stats ? (stats.buyVolume ?? 0) + (stats.sellVolume ?? 0) : pairs.length ? 0 : null);

  const decimals = contract?.decimals ?? 6;
  const saleAmount = price ? (TEST_SALE_USD / price) * 10 ** decimals : (contract?.supply ?? 1e6) / 1e6;
  const [quote, chart] = await Promise.all([
    getSellQuote(address, saleAmount),
    getChart(address, pairs[0]?.pairAddress ?? null, ageMs),
  ]);

  const creator = report?.creator ?? token?.dev ?? null;
  const holders = report && contract ? analyzeHolders({ report, supply: contract.supply, creator, insiders }) : null;
  const coin: Coin = {
    address,
    name: token?.name || pairs[0]?.baseToken.name || report?.tokenMeta?.name || "Tanpa nama",
    ticker: token?.symbol || pairs[0]?.baseToken.symbol || report?.tokenMeta?.symbol || "?",
    price,
    checks: runChecks({ contract, report, pairs: foundPairs, token, quote, holders, liquidityUsd, volumeUsd, ageMs }),
    market: marketRows({ fullyDiluted: price && contract ? (price * contract.supply) / 10 ** contract.decimals : null, pairs, token, holders: report?.totalHolders ?? 0, liquidity: liquidityUsd, volume: volumeUsd, ageMs }),
    supply: holders?.supply ?? null,
    wallets: holders?.wallets ?? [],
    chart,
    checkedAt: now,
  };
  return { status: "found", coin };
}

/** Memeriksa satu alamat Solana. Hasilnya disimpan sebentar supaya layanan data gratisnya tidak kebanjiran permintaan. */
export const scanCoin = cache(scan);

/** Koin yang sedang ramai di Jupiter. Kosong kalau datanya gagal diambil. */
export async function getTrendingCoins(): Promise<TrendingCoin[]> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 120 });

  const now = Date.now();
  return (await getTrendingTokens(6)).map((token) => {
    const born = bornAt([], token);
    return {
      address: token.id,
      name: token.name,
      ticker: token.symbol,
      age: born === null ? null : formatDuration(now - born),
      liquidity: formatUsd(token.liquidity ?? 0),
      marketCap: formatUsd(token.mcap ?? 0),
    };
  });
}
