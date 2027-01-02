import "server-only";
import { fetchJson } from "@/services/fetch-json";

const RPC_URL = process.env.SOLANA_RPC_URL?.trim() || "https://api.mainnet-beta.solana.com";

/** Isi kontrak koin yang menentukan apa saja yang masih bisa dilakukan dev. */
export type MintInfo = {
  supply: number;
  decimals: number;
  mintAuthority: string | null;
  freezeAuthority: string | null;
  /** Pajak transfer dalam persen. */
  feePercent: number;
  feeAuthority: string | null;
  permanentDelegate: string | null;
  transferHook: string | null;
  nonTransferable: boolean;
  frozenByDefault: boolean;
};

type Extension = { extension: string; state?: Record<string, unknown> };

type AccountResponse = {
  error?: { code: number };
  result?: {
    value: {
      data: {
        parsed?: {
          type: string;
          info: {
            supply: string;
            decimals: number;
            mintAuthority: string | null;
            freezeAuthority: string | null;
            extensions?: Extension[];
          };
        };
      };
    } | null;
  };
};

/** Balasan RPC untuk teks yang mirip alamat tapi bukan alamat sungguhan. */
const INVALID_ADDRESS = -32602;

const text = (value: unknown) => (typeof value === "string" && value ? value : null);

/** Membaca kontrak langsung dari blockchain. `null` berarti alamatnya bukan koin, `undefined` berarti RPC gagal dihubungi. */
export async function getMintInfo(mint: string): Promise<MintInfo | null | undefined> {
  const response = await fetchJson(RPC_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getAccountInfo", params: [mint, { encoding: "jsonParsed" }] }),
  });
  const body = response.data as AccountResponse | null;
  if (body?.error?.code === INVALID_ADDRESS) return null;
  const result = body?.result;
  if (!response.ok || !result) return undefined;
  const parsed = result.value?.data.parsed;
  if (parsed?.type !== "mint") return null;

  const { info } = parsed;
  const state = (name: string) => info.extensions?.find(({ extension }) => extension === name)?.state;
  const fee = state("transferFeeConfig");
  const newerFee = fee?.newerTransferFee as { transferFeeBasisPoints?: number } | undefined;
  return {
    supply: Number(info.supply),
    decimals: info.decimals,
    mintAuthority: info.mintAuthority,
    freezeAuthority: info.freezeAuthority,
    feePercent: (newerFee?.transferFeeBasisPoints ?? 0) / 100,
    feeAuthority: text(fee?.transferFeeConfigAuthority),
    permanentDelegate: text(state("permanentDelegate")?.delegate),
    transferHook: text(state("transferHook")?.programId),
    nonTransferable: Boolean(info.extensions?.some(({ extension }) => extension === "nonTransferable")),
    frozenByDefault: state("defaultAccountState")?.accountState === "frozen",
  };
}
