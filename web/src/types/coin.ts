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

/** Pergerakan dalam satu rentang waktu. Nilainya `null` kalau datanya tidak tersedia. */
export type MomentumWindow = {
  label: "5m" | "1j" | "6j" | "24j";
  /** Perubahan harga dalam persen. */
  change: number | null;
  /** Dalam dolar. */
  volume: number | null;
  /** Porsi pembelian dari seluruh transaksi, dalam persen. */
  buyShare: number | null;
};

export type Momentum = MomentumWindow[];

export type SignalKind = "buy" | "wait" | "late" | "danger";

/** `passed` bernilai `null` kalau datanya tidak tersedia. */
export type SignalCondition = { label: string; value: string; passed: boolean | null };

/** `change` dalam persen dari harga masuk. */
export type PlanLevel = { price: number; change: number; marketCap: number | null };

/** Patokan keluar dari posisi, dihitung dari aturan tetap. */
export type TradePlan = { stop: PlanLevel; targets: PlanLevel[] };

/** Target kenaikan besar, atau alasan kenapa belum ada. */
export type Potential =
  | { found: true; multiple: number; marketCap: number; price: number; netBuyPerHour: number }
  | { found: false; reason: string };

export type Signal = {
  kind: SignalKind;
  reason: string;
  /** Syarat sinyal beli dan hasilnya. */
  conditions: SignalCondition[];
  /** Dihitung dari harga sekarang. Kosong kalau harganya tidak ada atau koinnya tidak bisa dijual. */
  plan: TradePlan | null;
  potential: Potential;
};

/** Tautan yang dicantumkan pembuat koin. Isinya tidak diperiksa. */
export type CoinLink = { kind: "website" | "x" | "telegram"; url: string };

export type Coin = {
  address: string;
  name: string;
  ticker: string;
  icon: string | null;
  signal: Signal;
  momentum: Momentum;
  liquidityUsd: number | null;
  marketCapUsd: number | null;
  holderCount: number | null;
  links: CoinLink[];
  /** Tempat rilisnya, misalnya "pump.fun, sudah lulus". */
  origin: string | null;
  /** Waktu rilis dalam milidetik Unix. */
  bornAt: number | null;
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
