import type { Supply, Wallet } from "@/types/coin";
import { formatPercent } from "@/lib/format";
import type { RugCheckReport } from "./rugcheck";

// Wallet agen trading resmi Pump.fun, lihat https://pump.fun/docs/mayhem-mode
const PUMP_AGENT = "BwWK17cbHxwWBKZkUYvzxLcNQ1YVyaFezduWbtm2de6s";

type Role = "dev" | "insider" | "holder" | "pool" | "locked";

export type HolderAnalysis = {
  supply: Supply;
  wallets: Wallet[];
  /** Porsi 10 wallet terbesar, tanpa pool dan program. */
  top10: number;
  /** `null` kalau wallet dev tidak diketahui. */
  dev: number | null;
  /** `null` kalau datanya gagal diambil. */
  insider: number | null;
  insiderWallets: number;
};

const KIND: Record<Role, string> = { dev: "Dev", insider: "Orang dalam", holder: "Holder", pool: "Pool", locked: "Program" };

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

type Input = { report: RugCheckReport; supply: number; creator: string | null; insiders: Map<string, number> | null };

/** Mengelompokkan pemegang koin. `null` kalau daftar holdernya tidak tersedia. */
export function analyzeHolders({ report, supply, creator, insiders }: Input): HolderAnalysis | null {
  if (!report.topHolders?.length || !supply) return null;
  const known = report.knownAccounts ?? {};
  const poolAccounts = new Set((report.markets ?? []).flatMap((m) => [m.pubkey, m.liquidityA, m.liquidityB]));

  const roleOf = (owner: string, account: string): Role => {
    const types = [known[owner]?.type, known[account]?.type];
    if (types.includes("AMM") || poolAccounts.has(owner) || poolAccounts.has(account)) return "pool";
    if (types.includes("LOCKER") || owner === PUMP_AGENT) return "locked";
    if (owner === creator) return "dev";
    return insiders?.get(owner) ? "insider" : "holder";
  };

  const owners = new Map<string, { address: string; role: Role; pct: number }>();
  for (const { owner, address, pct } of report.topHolders) {
    const existing = owners.get(owner);
    if (existing) existing.pct += pct;
    else owners.set(owner, { address: owner, role: roleOf(owner, address), pct });
  }
  const sorted = [...owners.values()].sort((a, b) => b.pct - a.pct);
  const shareOf = (role: Role, list = sorted) => sum(list.filter((holder) => holder.role === role).map(({ pct }) => pct));
  const top = sorted.filter(({ role }) => role !== "pool" && role !== "locked").slice(0, 10);

  const devBalance = (report.creatorBalance / supply) * 100;
  const dev = creator ? Math.max(shareOf("dev"), creator === report.creator ? devBalance : 0) : null;
  const active = [...(insiders ?? [])].filter(([owner, amount]) => {
    if (!amount || owner === creator || owner === PUMP_AGENT || poolAccounts.has(owner)) return false;
    return !["AMM", "LOCKER"].includes(known[owner]?.type);
  });
  const insider = insiders && Math.min(100, (sum(active.map(([, amount]) => amount)) / supply) * 100);

  const parts = {
    dev: dev ?? 0,
    insider: insider ?? 0,
    otherTop: shareOf("holder", top),
    pool: shareOf("pool"),
    locked: shareOf("locked"),
  };
  return {
    supply: { ...parts, rest: Math.max(0, 100 - sum(Object.values(parts))) },
    wallets: top.map(({ address, role, pct }) => ({ address, kind: KIND[role], share: formatPercent(pct) })),
    top10: sum(top.map(({ pct }) => pct)),
    dev,
    insider,
    insiderWallets: active.length,
  };
}
