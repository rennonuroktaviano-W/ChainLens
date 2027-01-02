export type CheckId =
  | "sellable"
  | "mint"
  | "freeze"
  | "tax"
  | "liquidityLock"
  | "topHolders"
  | "dev"
  | "bundle"
  | "liquidity"
  | "volume"
  | "age"
  | "social";

export type CheckDefinition = { id: CheckId; label: string; /** Poin risiko paling tinggi. */ max: number };

export type CheckResult = {
  value: string;
  /** `null` kalau datanya tidak tersedia. Jangan dianggap aman. */
  points: number | null;
  reason: string;
  /** Satu tanda ini saja sudah cukup untuk menyebut koinnya bahaya. */
  critical?: boolean;
};

export type CheckStatus = "ok" | "warn" | "bad" | "unknown";

export type Check = CheckDefinition & CheckResult & { status: CheckStatus };

export type Verdict = { label: string; status: CheckStatus };

export type Wallet = { address: string; kind: string; share: string };

/** `time` dalam detik Unix. */
export type Candle = { time: number; open: number; high: number; low: number; close: number; volume: number };

export type Timeframe = { label: string; minutes: number; /** Jumlah candle paling banyak yang ditampilkan. */ count: number };

/** Porsi dalam persen dari seluruh koin. */
export type Supply = { dev: number; insider: number; otherTop: number; pool: number; locked: number; rest: number };

export type Coin = {
  address: string;
  name: string;
  ticker: string;
  price: number | null;
  checks: Record<CheckId, CheckResult>;
  market: { label: string; value: string }[];
  supply: Supply | null;
  wallets: Wallet[];
  chart: { candles: Candle[]; timeframes: Timeframe[] } | null;
  /** Waktu data diambil, dalam milidetik Unix. */
  checkedAt: number;
};

export type ScanResult =
  | { status: "found"; coin: Coin }
  /** Alamat yang ditempel ternyata alamat pool, `address` adalah koinnya. */
  | { status: "pool"; address: string }
  | { status: "not-token" }
  | { status: "unavailable" };

export type TrendingCoin = {
  address: string;
  name: string;
  ticker: string;
  age: string | null;
  liquidity: string;
  marketCap: string;
};
