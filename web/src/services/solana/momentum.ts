import type { Momentum, MomentumWindow } from "@/types/coin";
import type { DexPair } from "./dexscreener";
import type { JupiterStats, JupiterToken } from "./jupiter";

const ICON_ORIGIN = "https://static.datapi.jup.ag/";

const WINDOWS = [
  { label: "5m", stats: "stats5m", dex: "m5" },
  { label: "1j", stats: "stats1h", dex: "h1" },
  { label: "6j", stats: "stats6h", dex: "h6" },
  { label: "24j", stats: "stats24h", dex: "h24" },
] as const;

const share = (buy: number, sell: number) => (buy + sell > 0 ? (buy / (buy + sell)) * 100 : null);

function fromJupiter(label: MomentumWindow["label"], { priceChange, buyVolume = 0, sellVolume = 0 }: JupiterStats): MomentumWindow {
  return { label, change: priceChange ?? null, volume: buyVolume + sellVolume, buyShare: share(buyVolume, sellVolume) };
}

/** Pergerakan harga dan transaksi. Diambil dari Jupiter, atau dari DexScreener kalau Jupiter tidak punya datanya. */
export function readMomentum(token: JupiterToken | null | undefined, pairs: DexPair[]): Momentum {
  return WINDOWS.map(({ label, stats, dex }) => {
    const jupiter = token?.[stats];
    if (jupiter) return fromJupiter(label, jupiter);
    if (!pairs.length) return { label, change: null, volume: null, buyShare: null };
    const sum = (pick: (pair: DexPair) => number | undefined) => pairs.reduce((total, pair) => total + (pick(pair) ?? 0), 0);
    return {
      label,
      change: pairs[0].priceChange?.[dex] ?? null,
      volume: sum((pair) => pair.volume?.[dex]),
      buyShare: share(
        sum((pair) => pair.txns?.[dex]?.buys),
        sum((pair) => pair.txns?.[dex]?.sells),
      ),
    };
  });
}

/** Waktu paling awal koin ini diketahui ada, dalam milidetik Unix. */
export function bornAt(pairs: DexPair[], token: JupiterToken | null | undefined) {
  const times = [
    ...pairs.map(({ pairCreatedAt }) => pairCreatedAt),
    ...[token?.createdAt, token?.firstPool?.createdAt].map((date) => (date ? Date.parse(date) : undefined)),
  ].filter((time): time is number => Boolean(time));
  return times.length ? Math.min(...times) : null;
}

/** Gambar koin cuma diambil dari server Jupiter, bukan dari alamat bebas yang diisi pembuat koin. */
export const iconOf = (token: JupiterToken | null | undefined) => (token?.icon?.startsWith(ICON_ORIGIN) ? token.icon : null);
