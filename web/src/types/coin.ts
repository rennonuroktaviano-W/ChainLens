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

export type CheckResult = { value: string; points: number; reason: string };

export type CheckStatus = "ok" | "warn" | "bad";

export type Check = CheckDefinition & CheckResult & { status: CheckStatus };

export type Wallet = { address: string; kind: string; firstBuy: string; share: string };

export type Candle = { open: number; high: number; low: number; close: number; volume: number };

export type Timeframe = { label: string; /** Jumlah candle dasar per candle. */ size: number; count: number };

export type Coin = {
  slug: string;
  name: string;
  ticker: string;
  address: string;
  age: string;
  liquidity: string;
  summary: string;
  price: number;
  priceDecimals: number;
  checks: Record<CheckId, CheckResult>;
  market: { label: string; value: string }[];
  /** Porsi dalam persen, jumlahnya 100. */
  supply: { dev: number; bundle: number; otherTop: number; pool: number; rest: number };
  wallets: Wallet[];
  chart: { candles: Candle[]; minutesPerCandle: number; timeframes: Timeframe[] };
};
