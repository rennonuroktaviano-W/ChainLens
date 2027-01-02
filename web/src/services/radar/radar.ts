import "server-only";
import type { Quote } from "@/lib/past-signals";
import { isFinished, needsRefresh, nextToInspect, REFRESH_MS } from "@/lib/radar-rules";
import { checksOf, riskScore } from "@/lib/risk";
import { EARLY_RULES, RULES } from "@/lib/signal";
import { followBoardSignals, followedSignals, openSignalOf, recentBoardSignals, saveBoardSignal } from "@/services/signal-log/board-signals";
import { followPlans } from "@/services/signal-log/follow-plans";
import { getPairsOfMany, getRecentProfiles, PAIRS_PER_REQUEST, type DexPair } from "@/services/solana/dexscreener";
import { getChart } from "@/services/solana/geckoterminal";
import { inspectCoin } from "@/services/solana/inspect-coin";
import { getBusiestTokens, getNewestTokens, type JupiterToken } from "@/services/solana/jupiter";
import { bornAt } from "@/services/solana/momentum";
import type { BoardSignal, BoardState, IncomingCoin } from "@/types/board";
import type { Coin, TradePlan } from "@/types/coin";
import { openLaunchStream, type Launch } from "./launch-stream";
import { trackPrice, watchedCoins, type Entry, type Market, type WatchedCoin } from "./watched-coins";

const HOUR_MS = 3_600_000;
const SWEEP_MS = 3_000;
const MAX_REQUESTS_PER_SWEEP = 8;
const NEWEST_MS = 20_000;
const CATCH_UP_MS = 60_000;
/** Jeda antar pengecekan lengkap. Jupiter menerima sekitar 60 permintaan per menit, dan satu pengecekan butuh dua. */
const INSPECT_MS = 4_000;
const MAX_PARALLEL_INSPECTIONS = 3;
const INCOMING_SIZE = 12;
/** Kalau baru ketahuan setelah umur ini, puncak harganya bisa saja sudah terlewat. */
const FROM_BIRTH_MS = 2 * 60_000;
/** DexScreener kadang telat mendaftarkan koin. Lewat dari ini, harga awalnya dianggap tidak tercatat. */
const FIRST_PRICE_MS = 3 * 60_000;

type Radar = {
  incoming: IncomingCoin[];
  arrivals: number[];
  inspected: number;
  lastInspected: BoardState["lastInspected"];
  connected: boolean;
  startedAt: number;
};

const shared = globalThis as typeof globalThis & { radar?: Radar };
const busy = new Set<string>();

function addCoin(radar: Radar, { address, name, ticker, source }: Launch, born: number, now: number) {
  if (watchedCoins.has(address)) return;
  watchedCoins.set(address, {
    address, name, ticker, source,
    bornAt: born,
    candles: [],
    fromBirth: now - born <= FROM_BIRTH_MS,
    market: null,
    refreshedAt: 0,
    inspection: null,
    signal: null,
    entry: null,
  });
  radar.arrivals.push(born);
  radar.incoming = [{ address, name, ticker, source, bornAt: born }, ...radar.incoming].sort((a, b) => b.bornAt - a.bornAt).slice(0, INCOMING_SIZE);
}

/**
 * Siaran langsung cuma berisi koin pump.fun yang rilis setelah server menyala. Launchpad lain diambil dari
 * daftar pool terbaru, dan koin yang rilis sebelum itu dari daftar yang ramai dan yang baru memasang medsos.
 */
function addKnown(radar: Radar, coin: Launch, born: number | null) {
  const now = Date.now();
  if (born !== null && now - born < EARLY_RULES.maxAgeMs) addCoin(radar, coin, born, now);
}

function addTokens(radar: Radar, tokens: JupiterToken[]) {
  for (const token of tokens) {
    addKnown(radar, { address: token.id, name: token.name, ticker: token.symbol, source: token.launchpad ?? "pool baru" }, bornAt([], token));
  }
}

async function addProfiles(radar: Radar) {
  const unknown = (await getRecentProfiles()).filter((address) => !watchedCoins.has(address));
  if (!unknown.length) return;
  for (const [address, pairs] of (await getPairsOfMany(unknown)) ?? []) {
    const { name, symbol } = pairs[0].baseToken;
    addKnown(radar, { address, name, ticker: symbol, source: pairs[0].dexId ?? "pool baru" }, bornAt(pairs, null));
  }
}

function marketOf(pairs: DexPair[]): Market | null {
  const [main] = [...pairs].sort((a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0));
  const price = Number(main?.priceUsd);
  if (!price) return null;
  const sum = (pick: (pair: DexPair) => number | undefined) => pairs.reduce((total, pair) => total + (pick(pair) ?? 0), 0);
  // Pool di kurva launchpad tidak punya angka likuiditas. Kalau ada, pool kecil lainnya tidak mewakili koinnya.
  const liquidity = sum((pair) => pair.liquidity?.usd);
  const isOnCurve = liquidity < RULES.exitLiquidityUsd && pairs.some((pair) => pair.liquidity?.usd === undefined);
  return {
    price,
    marketCap: main.marketCap ?? null,
    liquidity: isOnCurve ? null : liquidity,
    change5m: main.priceChange?.m5 ?? null,
    volume5m: sum((pair) => pair.volume?.m5),
    buys5m: sum((pair) => pair.txns?.m5?.buys),
    sells5m: sum((pair) => pair.txns?.m5?.sells),
  };
}

/** Begitu stop loss atau target pertamanya kena, atau likuiditasnya hilang, sinyalnya tidak berlaku untuk pembeli baru. */
function closeEntry(coin: WatchedCoin, { price, liquidity }: Quote) {
  if (!coin.entry) return;
  const canExit = liquidity === null || liquidity >= RULES.exitLiquidityUsd;
  const { stop, targets } = coin.entry.plan;
  if (canExit && price > stop.price && price < targets[0].price) return;
  coin.entry = null;
  coin.signal = null;
}

function applyMarket(coin: WatchedCoin, market: Market | null, now: number) {
  coin.refreshedAt = now;
  if (!market) return;
  coin.market = market;
  if (!coin.candles.length && now - coin.bornAt > FIRST_PRICE_MS) coin.fromBirth = false;
  trackPrice(coin.candles, market.price, now);
  closeEntry(coin, market);
  if (coin.signal) coin.signal = { ...coin.signal, ...market, marketCap: market.marketCap ?? coin.signal.marketCap, liquidity: market.liquidity ?? coin.signal.liquidity };
}

/** Memperbarui harga semua koin yang sudah waktunya dan membuang yang sudah selesai. */
async function sweepMarkets() {
  const started = Date.now();
  for (const coin of watchedCoins.values()) if (isFinished(coin, started)) watchedCoins.delete(coin.address);

  const followed = new Map(followedSignals(started).map(({ address, lastPriceAt }) => [address, lastPriceAt]));
  const isUrgent = (address: string) => followed.has(address) || Boolean(watchedCoins.get(address)?.signal);
  // Koin yang sudah keluar dari radar tetap dicek harganya selama sinyalnya masih diikuti.
  const unwatched = [...followed].filter(([address, at]) => !watchedCoins.has(address) && started - at >= REFRESH_MS.signal).map(([address]) => address);
  const watched = [...watchedCoins.values()]
    .filter((coin) => needsRefresh(coin, followed.has(coin.address), started))
    .sort((a, b) => Number(isUrgent(b.address)) - Number(isUrgent(a.address)) || a.refreshedAt - b.refreshedAt)
    .map(({ address }) => address);
  const due = [...unwatched, ...watched].slice(0, MAX_REQUESTS_PER_SWEEP * PAIRS_PER_REQUEST);
  const batches = Array.from({ length: Math.ceil(due.length / PAIRS_PER_REQUEST) }, (_, i) => due.slice(i * PAIRS_PER_REQUEST, (i + 1) * PAIRS_PER_REQUEST));
  const quotes = new Map<string, Quote>();
  await Promise.all(
    batches.map(async (batch) => {
      const found = await getPairsOfMany(batch);
      if (!found) return;
      const now = Date.now();
      for (const address of batch) {
        const market = marketOf(found.get(address) ?? []);
        const coin = watchedCoins.get(address);
        if (market) quotes.set(address, market);
        if (coin) applyMarket(coin, market, now);
      }
    }),
  );
  const now = Date.now();
  followBoardSignals(quotes, now);
  followPlans(quotes, now);
}

/** Harga masuk yang berlaku untuk koin ini. Kalau belum ada, sinyalnya dicatat sebagai sinyal baru. */
function entryOf(coin: Coin, price: number, plan: TradePlan, now: number): Entry {
  const open = openSignalOf(coin.address, now);
  if (open) return { at: open.signaledAt, price: open.entryPrice, marketCap: open.entryMarketCap, plan: open.plan };
  const { address, name, ticker, icon, marketCapUsd } = coin;
  saveBoardSignal({ address, name, ticker, icon, signaledAt: now, entryPrice: price, entryMarketCap: marketCapUsd, plan });
  return { at: now, price, marketCap: marketCapUsd, plan };
}

function signalOf(coin: Coin, watched: WatchedCoin, now: number): BoardSignal | null {
  const { kind, reason, plan } = coin.signal;
  if (kind !== "buy" || !plan || !coin.price) return null;
  const quote = { price: coin.price, liquidity: coin.liquidityUsd };
  closeEntry(watched, quote);
  followBoardSignals(new Map([[coin.address, quote]]), now);
  watched.entry ??= entryOf(coin, coin.price, plan, now);
  const near = coin.momentum.find(({ label }) => label === "5m");
  const { market } = watched;
  return {
    address: coin.address,
    name: coin.name,
    ticker: coin.ticker,
    icon: coin.icon,
    links: coin.links,
    origin: coin.origin,
    bornAt: coin.bornAt ?? watched.bornAt,
    reason,
    risk: riskScore(checksOf(coin.checks)),
    plan: watched.entry.plan,
    holders: coin.holderCount,
    top10: coin.checks.topHolders.value,
    dev: coin.checks.dev.value,
    insiders: coin.checks.bundle.value,
    liquidityLock: coin.checks.liquidityLock.value,
    signaledAt: watched.entry.at,
    entryPrice: watched.entry.price,
    entryMarketCap: watched.entry.marketCap,
    price: coin.price,
    marketCap: coin.marketCapUsd,
    liquidity: coin.liquidityUsd,
    volume5m: near?.volume ?? market?.volume5m ?? null,
    change5m: near?.change ?? market?.change5m ?? null,
    buys5m: market?.buys5m ?? 0,
    sells5m: market?.sells5m ?? 0,
  };
}

/** Pengecekan lengkap untuk satu koin, sama persis dengan yang dipakai halaman detail. */
async function inspectNext(radar: Radar) {
  const watched = busy.size < MAX_PARALLEL_INSPECTIONS ? nextToInspect(watchedCoins.values(), busy, Date.now()) : null;
  if (!watched) return;
  const { address } = watched;
  busy.add(address);
  try {
    const result = await inspectCoin(address, {
      // Grafik GeckoTerminal cuma diminta kalau radar tidak melihat koinnya sejak rilis, karena jatahnya kecil.
      getChart: watched.fromBirth ? async () => null : getChart,
      candles: watched.fromBirth ? watched.candles : [],
    });
    const now = Date.now();
    const coin = result.status === "found" ? result.coin : null;
    watched.inspection = { at: now, kind: coin?.signal.kind ?? null };
    watched.signal = coin && signalOf(coin, watched, now);
    radar.inspected++;
    if (coin) radar.lastInspected = { ticker: coin.ticker, reason: coin.signal.reason };
  } catch (error) {
    watched.inspection = { at: Date.now(), kind: null };
    console.error("Koin gagal dicek radar:", error);
  } finally {
    busy.delete(address);
  }
}

/** Menjalankan tugas berulang kali tanpa pernah tumpang tindih dengan dirinya sendiri. */
function repeat(task: () => Promise<void>, intervalMs: number) {
  const run = async () => {
    await task().catch((error) => console.error("Radar:", error));
    setTimeout(run, intervalMs);
  };
  void run();
}

/** Mulai memantau semua koin baru. Aman dipanggil lebih dari sekali. */
export function startRadar() {
  if (shared.radar) return;
  const radar: Radar = { incoming: [], arrivals: [], inspected: 0, lastInspected: null, connected: false, startedAt: Date.now() };
  shared.radar = radar;
  openLaunchStream(
    (launch) => addCoin(radar, launch, Date.now(), Date.now()),
    (connected) => (radar.connected = connected),
  );
  repeat(async () => addTokens(radar, await getNewestTokens()), NEWEST_MS);
  repeat(async () => addTokens(radar, await getBusiestTokens()), CATCH_UP_MS);
  repeat(() => addProfiles(radar), CATCH_UP_MS);
  repeat(sweepMarkets, SWEEP_MS);
  // Tidak ditunggu selesai supaya beberapa koin bisa dicek bersamaan.
  setInterval(() => void inspectNext(radar), INSPECT_MS);
}

export function readBoard(): BoardState {
  const { radar } = shared;
  const since = Date.now() - HOUR_MS;
  if (radar) radar.arrivals = radar.arrivals.filter((time) => time > since);
  const signals = [...watchedCoins.values()].flatMap(({ signal }) => (signal ? [signal] : [])).sort((a, b) => b.signaledAt - a.signaledAt);
  const shown = new Set(signals.map(({ address, signaledAt }) => `${address}:${signaledAt}`));
  return {
    signals,
    pastSignals: recentBoardSignals().filter(({ address, signaledAt }) => !shown.has(`${address}:${signaledAt}`)),
    incoming: radar?.incoming ?? [],
    arrivedLastHour: radar?.arrivals.length ?? 0,
    watching: watchedCoins.size,
    inspected: radar?.inspected ?? 0,
    lastInspected: radar?.lastInspected ?? null,
    connected: radar?.connected ?? false,
    startedAt: radar?.startedAt ?? Date.now(),
  };
}
