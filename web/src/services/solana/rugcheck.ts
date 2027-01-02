import "server-only";
import { fetchJson } from "@/services/fetch-json";
import type { MintInfo } from "./rpc";

const BASE_URL = "https://api.rugcheck.xyz/v1/tokens";

export type RugCheckHolder = { address: string; owner: string; pct: number };

export type RugCheckMarket = {
  pubkey: string;
  marketType: string;
  mintB: string;
  mintLP: string;
  liquidityA: string;
  liquidityB: string;
  lp?: { lpLockedPct: number; quoteUSD: number } | null;
};

type Extensions = {
  nonTransferable?: boolean;
  transferFeeConfig?: { transferFeeConfigAuthority?: string | null; newerTransferFee?: { transferFeeBasisPoints?: number } } | null;
  permanentDelegate?: { delegate?: string | null } | null;
  transferHook?: { programId?: string | null } | null;
  defaultAccountState?: unknown;
};

export type RugCheckReport = {
  token: { supply: number; decimals: number; mintAuthority: string | null; freezeAuthority: string | null } | null;
  token_extensions: Extensions | null;
  creator: string | null;
  creatorBalance: number;
  tokenMeta: { name: string; symbol: string } | null;
  topHolders: RugCheckHolder[] | null;
  markets: RugCheckMarket[] | null;
  knownAccounts: Record<string, { name: string; type: string }> | null;
  risks: { name: string; level: string }[] | null;
  totalHolders: number;
  totalLPProviders: number;
  rugged: boolean;
  graphInsidersDetected: number;
};

export async function getRugCheckReport(mint: string): Promise<RugCheckReport | null> {
  const response = await fetchJson(`${BASE_URL}/${mint}/report`, {}, 20_000);
  return response.ok ? (response.data as RugCheckReport | null) : null;
}

/** Cadangan kalau kontraknya gagal dibaca langsung dari blockchain. */
export function mintInfoFromReport(report: RugCheckReport | null): MintInfo | null {
  if (!report?.token) return null;
  const extensions = report.token_extensions ?? {};
  return {
    supply: report.token.supply,
    decimals: report.token.decimals,
    mintAuthority: report.token.mintAuthority,
    freezeAuthority: report.token.freezeAuthority,
    feePercent: (extensions.transferFeeConfig?.newerTransferFee?.transferFeeBasisPoints ?? 0) / 100,
    feeAuthority: extensions.transferFeeConfig?.transferFeeConfigAuthority ?? null,
    permanentDelegate: extensions.permanentDelegate?.delegate ?? null,
    transferHook: extensions.transferHook?.programId ?? null,
    nonTransferable: extensions.nonTransferable ?? false,
    frozenByDefault: JSON.stringify(extensions.defaultAccountState ?? "").toLowerCase().includes("frozen"),
  };
}

/** Wallet yang saling kirim koin ini beserta jumlah yang masih dipegang. `null` kalau datanya gagal diambil. */
export async function getInsiderHoldings(mint: string): Promise<Map<string, number> | null> {
  const response = await fetchJson(`${BASE_URL}/${mint}/insiders/graph`);
  if (!response.ok) return null;
  const networks = (response.data ?? []) as { nodes?: { id: string; holdings: number }[] | null }[];
  return new Map(networks.flatMap(({ nodes }) => (nodes ?? []).map(({ id, holdings }) => [id, holdings] as const)));
}
