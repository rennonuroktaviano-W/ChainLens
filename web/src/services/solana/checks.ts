import { formatCount, formatDuration, formatPercent, formatTimes, formatUsd } from "@/lib/format";
import type { CheckId, CheckResult } from "@/types/coin";
import type { DexPair } from "./dexscreener";
import type { HolderAnalysis } from "./holders";
import type { JupiterToken, SellQuote } from "./jupiter";
import type { MintInfo } from "./rpc";
import type { RugCheckMarket, RugCheckReport } from "./rugcheck";

const HOUR_MS = 3_600_000;
/** Likuiditas di bawah ini sama saja dengan pool kosong. */
const EMPTY_POOL_USD = 1;
const NO_LP_TOKEN = "11111111111111111111111111111111";
const LAUNCHPAD_CURVES = new Set(["pump_fun", "raydium_launchlab", "moonshot", "meteora_dbc"]);

const noData = (reason: string): CheckResult => ({ value: "Tidak ada data", points: null, reason });

/** Poin dari batas pertama yang dilewati nilainya. Batas diurutkan dari yang terbesar. */
const pointsFrom = (value: number, steps: readonly (readonly [from: number, points: number])[]) =>
  steps.find(([from]) => value >= from)?.[1] ?? 0;

function sellable(contract: MintInfo | null, quote: SellQuote, hasMarket: boolean, ageMs: number | null): CheckResult {
  if (contract?.nonTransferable) {
    return { value: "Tidak bisa", points: 15, critical: true, reason: "Kontraknya melarang koin ini dipindahkan. Begitu dibeli, koinnya tidak bisa dijual lagi." };
  }
  if (quote.status === "thin") {
    return { value: "Hampir tidak bisa", points: 12, critical: true, reason: "Jual senilai $10 saja sudah tidak bisa, karena uang di pool-nya hampir habis." };
  }
  if (quote.status === "no-route") {
    const fresh = ageMs !== null && ageMs < HOUR_MS / 6 ? " Koin yang baru rilis beberapa menit juga bisa belum terbaca Jupiter." : "";
    return hasMarket
      ? { value: "Tidak bisa", points: 15, critical: true, reason: `Jupiter tidak menemukan jalan untuk menjual koin ini, padahal pool-nya ada. Kemungkinan koinnya tidak bisa dijual.${fresh}` }
      : { value: "Belum ada pasar", points: 15, critical: true, reason: `Jupiter tidak menemukan pool yang bisa dipakai untuk menjual koin ini.${fresh}` };
  }
  if (quote.status === "unavailable") return noData("Jupiter tidak membalas saat dimintai harga jual. Coba cek lagi sebentar lagi.");
  const loss = quote.priceImpact * 100;
  if (loss >= 15) {
    return { value: `Rugi ${formatPercent(loss)}`, points: loss >= 50 ? 12 : 7, reason: `Bisa dijual, tapi jual senilai $10 saja sudah menjatuhkan harga ${formatPercent(loss)}.` };
  }
  if (contract?.transferHook) {
    return { value: "Bergantung program", points: 7, reason: "Ada jalan jualnya sekarang, tapi setiap transfer melewati program milik dev yang bisa menolak transaksi kamu." };
  }
  return { value: "Bisa", points: 0, reason: "Jupiter menemukan jalan untuk menjual koin ini sekarang. Ini dari permintaan harga, bukan transaksi sungguhan." };
}

function mint(contract: MintInfo | null): CheckResult {
  if (!contract) return noData("Kontrak koinnya gagal dibaca.");
  return contract.mintAuthority
    ? { value: "Masih aktif", points: 10, reason: "Mint authority belum dicabut. Pemiliknya bisa mencetak koin baru sebanyak apa pun dan membanting harga." }
    : { value: "Sudah mati", points: 0, reason: "Mint authority sudah dicabut. Jumlah koin tidak bisa ditambah lagi." };
}

function freeze(contract: MintInfo | null): CheckResult {
  if (!contract) return noData("Kontrak koinnya gagal dibaca.");
  if (contract.permanentDelegate) {
    return { value: "Bisa ditarik dev", points: 10, critical: true, reason: "Kontraknya punya permanent delegate. Pemiliknya bisa mengambil atau membakar koin langsung dari wallet kamu." };
  }
  if (contract.frozenByDefault) {
    return { value: "Beku dari awal", points: 10, critical: true, reason: "Setiap wallet baru langsung dibekukan. Koinnya tidak bisa dijual sebelum dibuka oleh pemilik kontrak." };
  }
  return contract.freezeAuthority
    ? { value: "Masih aktif", points: 10, reason: "Freeze authority belum dicabut. Pemiliknya bisa membekukan saldo wallet kamu sampai tidak bisa dijual." }
    : { value: "Sudah mati", points: 0, reason: "Freeze authority sudah dicabut. Dev tidak bisa membekukan saldo wallet kamu." };
}

function tax(contract: MintInfo | null): CheckResult {
  if (!contract) return noData("Kontrak koinnya gagal dibaca.");
  const { feePercent, feeAuthority } = contract;
  const canChange = feeAuthority ? " Pemilik kontrak masih bisa menaikkannya kapan aja." : "";
  const value = `${feePercent.toLocaleString("id-ID")}%`;
  if (!feePercent) {
    return feeAuthority
      ? { value, points: 3, reason: `Sekarang tidak ada potongan.${canChange}` }
      : { value, points: 0, reason: "Tidak ada potongan dari kontrak saat beli, jual, atau transfer." };
  }
  const points = Math.min(8, pointsFrom(feePercent, [[5, 8], [2, 5], [0, 3]]) + (feeAuthority ? 2 : 0));
  return { value, points, critical: feePercent >= 50, reason: `Setiap transfer dipotong ${value}. Beli lalu jual berarti kena dua kali.${canChange}` };
}

/** Membagi likuiditas menurut bisa tidaknya ditarik. Bobotnya dari DexScreener, status kuncinya dari RugCheck. */
function lockShares(pairs: DexPair[], markets: RugCheckMarket[]) {
  const byAddress = new Map(markets.map((market) => [market.pubkey, market]));
  const pools = pairs.flatMap((pair) => {
    const weight = pair.liquidity?.usd ?? 0;
    return weight ? [{ weight, market: byAddress.get(pair.pairAddress) }] : [];
  });
  const [largest] = [...markets].sort((a, b) => (b.lp?.quoteUSD ?? 0) - (a.lp?.quoteUSD ?? 0));
  const entries = pools.length || !largest ? pools : [{ weight: 1, market: largest }];

  const totals = { locked: 0, open: 0, position: 0, unknown: 0 };
  for (const { weight, market } of entries) {
    if (!market?.lp) {
      totals.unknown += weight;
      continue;
    }
    const locked = Math.min(1, market.lp.lpLockedPct / 100);
    totals.locked += weight * locked;
    totals[market.mintLP === NO_LP_TOKEN ? "position" : "open"] += weight * (1 - locked);
  }
  const main = [...entries].sort((a, b) => b.weight - a.weight)[0]?.market;
  return { ...totals, onCurve: Boolean(main && LAUNCHPAD_CURVES.has(main.marketType)) };
}

function liquidityLock(report: RugCheckReport | null, pairs: DexPair[]): CheckResult {
  if (!report?.markets?.length) return noData("RugCheck belum punya data pool koin ini, jadi status kunci LP tidak diketahui.");
  const { locked, open, position, unknown, onCurve } = lockShares(pairs, report.markets);
  const known = locked + open + position;
  if (!known || unknown > known) return noData("Status kunci pool terbesarnya belum tercatat di RugCheck.");
  if (onCurve) {
    return { value: "Dipegang launchpad", points: 0, reason: "Koinnya masih di kurva launchpad. Likuiditasnya dipegang program launchpad, bukan dev." };
  }
  const percent = (locked / known) * 100;
  const value = `Terkunci ${formatPercent(percent)}`;
  if (percent >= 95) return { value, points: 0, reason: "Hampir semua likuiditas sudah dikunci atau dibakar. Lama kuncinya belum ikut dicek." };
  if (percent >= 50) {
    return { value, points: percent >= 80 ? 3 : 8, reason: `${formatPercent(100 - percent)} likuiditas masih bisa ditarik pemiliknya kapan aja.` };
  }
  if (position > open) {
    const spread = report.totalLPProviders >= 50;
    return {
      value: percent < 1 ? "Tidak dikunci" : value,
      points: spread ? 4 : 9,
      reason: spread
        ? `Likuiditasnya ada di pool yang bisa ditarik kapan aja, tapi disediakan ${formatCount(report.totalLPProviders)} penyedia, bukan satu orang.`
        : "Sebagian besar likuiditasnya ada di pool yang tidak punya token LP untuk dikunci. Penyedianya bisa menarik kapan aja.",
    };
  }
  return {
    value: percent < 1 ? "Tidak dikunci" : value,
    points: percent >= 20 ? 12 : 15,
    reason: `${formatPercent(100 - percent)} likuiditas masih bisa ditarik kapan aja. Kalau ditarik, koinnya jadi tidak bisa dijual.`,
  };
}

function topHolders(holders: HolderAnalysis | null): CheckResult {
  if (!holders) return noData("Daftar holder koin ini tidak tersedia.");
  const value = formatPercent(holders.top10);
  const points = pointsFrom(holders.top10, [[50, 10], [35, 8], [25, 6], [15, 3], [8, 1]]);
  const tail = points >= 8 ? " Satu saja jual, harga bisa langsung jatuh." : "";
  return { value, points, reason: `Sepuluh wallet terbesar memegang ${value} koin, di luar pool dan program. Wallet bursa ikut terhitung.${tail}` };
}

function dev(holders: HolderAnalysis | null, report: RugCheckReport | null, token: JupiterToken | null): CheckResult {
  const rugHistory = report?.risks?.some(({ name }) => name === "Creator history of rugged tokens") ?? false;
  const coinsMade = token?.audit?.devMints ?? 0;
  const share = holders?.dev ?? null;
  const holding = share === null ? "Porsi koin dev tidak diketahui." : share ? `Wallet pembuat koin masih memegang ${formatPercent(share)}.` : "Wallet pembuat koin sudah tidak memegang koin ini.";
  if (rugHistory) return { value: "Pernah rug", points: 7, reason: `RugCheck mencatat dev ini pernah bikin koin yang di-rug. ${holding}` };
  const serial = coinsMade >= 10;
  const history = serial ? ` Dev ini sudah bikin ${formatCount(coinsMade)} koin.` : "";
  if (share === null) return serial ? { value: `${formatCount(coinsMade)} koin dibuat`, points: 4, reason: holding + history } : noData("Wallet pembuat koin ini tidak diketahui.");
  const points = pointsFrom(share, [[10, 7], [5, 5], [2, 3], [0.5, 1]]);
  return serial && points < 4
    ? { value: `${formatCount(coinsMade)} koin dibuat`, points: 4, reason: holding + history }
    : { value: formatPercent(share), points, reason: holding + history };
}

function insiders(holders: HolderAnalysis | null, ageMs: number | null): CheckResult {
  if (!holders || holders.insider === null) return noData("Data wallet yang saling terhubung tidak tersedia.");
  const fresh = ageMs !== null && ageMs < HOUR_MS ? " Koinnya masih baru, jadi datanya bisa belum lengkap." : "";
  if (!holders.insiderWallets) return { value: "Tidak terdeteksi", points: 0, reason: `RugCheck tidak menemukan kelompok wallet yang saling kirim koin ini.${fresh}` };
  const value = formatPercent(holders.insider);
  return {
    value,
    points: pointsFrom(holders.insider, [[25, 8], [15, 6], [5, 4], [1, 2]]),
    reason: `${formatCount(holders.insiderWallets)} wallet yang saling kirim koin ini masih memegang ${value}. Bisa jadi pemiliknya orang yang sama.${fresh}`,
  };
}

function liquidity(amount: number | null, rugged: boolean): CheckResult {
  if (rugged) return { value: amount === null ? "Sudah ditarik" : formatUsd(amount), points: 7, critical: true, reason: "RugCheck menandai koin ini sudah di-rug." };
  if (amount === null) return noData("Besar likuiditasnya tidak tersedia.");
  const points = amount < 5_000 ? 7 : amount < 20_000 ? 5 : amount < 50_000 ? 3 : amount < 250_000 ? 1 : 0;
  const reason =
    points >= 5 ? "Kolamnya kecil. Jual beberapa ratus dolar saja sudah menggeser harga."
    : points === 3 ? "Cukup untuk transaksi kecil. Transaksi besar masih menggeser harga."
    : "Cukup tebal untuk transaksi biasa.";
  return { value: formatUsd(amount), points, reason };
}

function volume(token: JupiterToken | null, traded: number | null, pool: number | null): CheckResult {
  if (traded === null || pool === null || pool < EMPTY_POOL_USD) return noData("Data volume atau likuiditasnya tidak tersedia.");
  const turnover = traded / pool;
  const stats = token?.stats24h;
  const perTrader = stats?.numTraders ? ((stats.numBuys ?? 0) + (stats.numSells ?? 0)) / stats.numTraders : 0;
  const points = Math.min(5, pointsFrom(turnover, [[100, 5], [40, 4], [15, 2], [5, 1]]) + (perTrader >= 20 && turnover >= 5 ? 1 : 0));
  const times = formatTimes(turnover);
  const trades = perTrader ? ` Rata-rata satu wallet bertransaksi ${perTrader.toLocaleString("id-ID", { maximumFractionDigits: 1 })} kali.` : "";
  return {
    value: `${times} likuiditas`,
    points,
    reason: `Volume 24 jam ${times} likuiditasnya.${trades}${points >= 2 ? " Bisa tanda volume diputar bot, tapi ini belum bukti." : ""}`,
  };
}

function age(ageMs: number | null): CheckResult {
  if (ageMs === null) return noData("Waktu rilisnya tidak diketahui.");
  const value = formatDuration(ageMs);
  if (ageMs < HOUR_MS) return { value, points: 2, reason: "Masih terlalu baru untuk kelihatan polanya." };
  if (ageMs < 24 * HOUR_MS) return { value, points: 1, reason: "Sudah lewat jam pertama, tapi belum sehari." };
  return { value, points: 0, reason: "Sudah melewati hari pertama, fase paling rawan setelah rilis." };
}

function social(pairs: DexPair[] | null, token: JupiterToken | null | undefined): CheckResult {
  const info = pairs?.find((pair) => pair.info)?.info;
  const incomplete = !pairs || token === undefined;
  const has = (type: string) => info?.socials?.some((item) => item.type === type);
  const found = [
    (has("twitter") || token?.twitter) && "X",
    (has("telegram") || token?.telegram) && "Telegram",
    (info?.websites?.length || token?.website) && "Website",
  ].filter((name): name is string => Boolean(name));
  if (incomplete && !found.length) return noData("Data sosialnya gagal diambil.");
  return {
    value: found.length === 3 ? "Lengkap" : found.join(", ") || "Kosong",
    points: 3 - found.length,
    reason: found.length ? `Tautan yang dicantumkan: ${found.join(", ")}. Isi dan keaktifannya tidak dicek.` : "Tidak ada X, Telegram, atau website yang dicantumkan.",
  };
}

export type CheckInput = {
  contract: MintInfo | null;
  report: RugCheckReport | null;
  /** `null` kalau DexScreener gagal dihubungi. */
  pairs: DexPair[] | null;
  /** `undefined` kalau Jupiter gagal dihubungi. */
  token: JupiterToken | null | undefined;
  quote: SellQuote;
  holders: HolderAnalysis | null;
  liquidityUsd: number | null;
  volumeUsd: number | null;
  ageMs: number | null;
};

export function runChecks(input: CheckInput): Record<CheckId, CheckResult> {
  const { contract, report, pairs, holders, liquidityUsd, ageMs } = input;
  const token = input.token ?? null;
  return {
    sellable: sellable(contract, input.quote, (liquidityUsd ?? 0) >= EMPTY_POOL_USD, ageMs),
    mint: mint(contract),
    freeze: freeze(contract),
    tax: tax(contract),
    liquidityLock: liquidityLock(report, pairs ?? []),
    topHolders: topHolders(holders),
    dev: dev(holders, report, token),
    bundle: insiders(holders, ageMs),
    liquidity: liquidity(liquidityUsd, report?.rugged ?? false),
    volume: volume(token, input.volumeUsd, liquidityUsd),
    age: age(ageMs),
    social: social(pairs, input.token),
  };
}
