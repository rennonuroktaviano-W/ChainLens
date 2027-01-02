import "server-only";
import { formatCount, formatDuration, formatUsd } from "@/lib/format";
import { buildSignal } from "@/lib/signal";
import { recordSignal } from "@/services/signal-log/record-signal";
import type { Candle, Coin, ScanResult } from "@/types/coin";
import { runChecks } from "./checks";
import { getCoinOfPool, getPairs, type DexPair } from "./dexscreener";
import { analyzeHolders } from "./holders";
import { getJupiterToken, getSellQuote, SOL, type JupiterToken } from "./jupiter";
import { linksOf, originOf } from "./links";
import { bornAt, iconOf, readMomentum } from "./momentum";
import { getMintInfo } from "./rpc";
import { getInsiderHoldings, getRugCheckReport, mintInfoFromReport, type RugCheckReport } from "./rugcheck";

const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const TEST_SALE_USD = 10;

const total = (pairs: DexPair[], pick: (pair: DexPair) => number | undefined) =>
  pairs.reduce((sum, pair) => sum + (pick(pair) ?? 0), 0);

/** Koin yang masih di kurva launchpad belum punya likuiditas di DexScreener, jadi dihitung dari isi SOL-nya. */
function curveLiquidity(report: RugCheckReport | null) {
  const curve = report?.markets?.find((market) => market.mintB === SOL && market.lp);
  return curve?.lp ? curve.lp.quoteUSD * 2 : null;
}

function marketRows(coin: { marketCap: number | null; pairs: DexPair[]; token: JupiterToken | null | undefined; holders: number | null; liquidity: number | null; volume: number | null; ageMs: number | null }) {
  const { pairs, token } = coin;
  const stats = token?.stats24h;
  const buys = total(pairs, (pair) => pair.txns?.h24?.buys) || stats?.numBuys;
  const sells = total(pairs, (pair) => pair.txns?.h24?.sells) || stats?.numSells;
  const usd = (value: number | null | undefined) => (value == null ? "Tidak ada data" : formatUsd(value));
  return [
    { label: "Market cap", value: usd(coin.marketCap) },
    { label: "Likuiditas", value: usd(coin.liquidity) },
    { label: "Volume 24 jam", value: usd(coin.volume) },
    { label: "Jumlah holder", value: coin.holders ? formatCount(coin.holders) : "Tidak ada data" },
    { label: "Beli / jual 24 jam", value: buys || sells ? `${formatCount(buys ?? 0)} / ${formatCount(sells ?? 0)}` : "Tidak ada data" },
    { label: "Umur", value: coin.ageMs === null ? "Tidak ada data" : formatDuration(coin.ageMs) },
  ];
}

async function resolvePool(address: string): Promise<ScanResult> {
  const coin = await getCoinOfPool(address);
  if (coin === undefined) return { status: "unavailable" };
  return coin && coin !== address ? { status: "pool", address: coin } : { status: "not-token" };
}

type Options = {
  getChart: (address: string, pool: string | null, ageMs: number | null) => Promise<Coin["chart"]>;
  /** Riwayat harga dari radar, dipakai kalau grafiknya kosong. */
  candles: Candle[];
};

/** Memeriksa satu alamat Solana dari semua sumber data, tanpa cache. */
export async function inspectCoin(address: string, options: Options): Promise<ScanResult> {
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
  const poolLiquidity = total(pairs, (pair) => pair.liquidity?.usd);
  const liquidityUsd = poolLiquidity || (token?.liquidity ?? curveLiquidity(report));
  const momentum = readMomentum(token, pairs);
  const volumeUsd = momentum.find(({ label }) => label === "24j")?.volume ?? null;

  const decimals = contract?.decimals ?? 6;
  const saleAmount = price ? (TEST_SALE_USD / price) * 10 ** decimals : (contract?.supply ?? 1e6) / 1e6;
  const [quote, chart] = await Promise.all([
    getSellQuote(address, saleAmount),
    options.getChart(address, pairs[0]?.pairAddress ?? null, ageMs),
  ]);

  const creator = report?.creator ?? token?.dev ?? null;
  const holders = report && contract ? analyzeHolders({ report, supply: contract.supply, creator, insiders }) : null;
  const checks = runChecks({ contract, report, pairs: foundPairs, token, quote, holders, liquidityUsd, volumeUsd, ageMs });
  // Dihitung dari harga yang sama dengan sinyalnya, karena market cap dari Jupiter kadang telat diperbarui.
  const marketCapUsd = price && contract ? (price * contract.supply) / 10 ** contract.decimals : (token?.mcap ?? null);
  const holderCount = token?.holderCount ?? (report?.totalHolders || null);
  const candles = chart?.candles ?? options.candles;
  const coin: Coin = {
    address,
    name: token?.name || pairs[0]?.baseToken.name || report?.tokenMeta?.name || "Tanpa nama",
    ticker: token?.symbol || pairs[0]?.baseToken.symbol || report?.tokenMeta?.symbol || "?",
    price,
    icon: iconOf(token),
    signal: buildSignal({ checks, momentum, candles, price, liquidityUsd, ageMs, marketCapUsd, holderCount, hasPool: Boolean(poolLiquidity), now }),
    momentum,
    liquidityUsd,
    marketCapUsd,
    holderCount,
    links: linksOf(token, pairs),
    origin: originOf(token),
    bornAt: born,
    checks,
    market: marketRows({ marketCap: marketCapUsd, pairs, token, holders: holderCount, liquidity: liquidityUsd, volume: volumeUsd, ageMs }),
    supply: holders?.supply ?? null,
    wallets: holders?.wallets ?? [],
    chart,
    checkedAt: now,
  };
  // Fungsi ini cuma jalan saat sinyalnya benar-benar dihitung ulang, jadi hasil dari cache tidak ikut tercatat.
  recordSignal(coin);
  return { status: "found", coin };
}
