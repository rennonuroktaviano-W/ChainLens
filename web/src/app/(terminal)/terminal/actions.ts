"use server";

import { isScannable } from "@/lib/address";
import { scanCoin } from "@/services/solana/scan-coin";

const ERROR = {
  "not-token": "Alamat ini bukan koin Solana. Bisa jadi alamat wallet. Salin alamat kontrak koinnya, lalu coba lagi.",
  unavailable: "Layanan data Solana lagi sibuk. Coba lagi sebentar lagi.",
} as const;

/** Memeriksa alamat sebelum pindah halaman. Hasilnya tersimpan, jadi halaman koinnya langsung siap. */
export async function checkAddress(address: string): Promise<{ address: string } | { error: string }> {
  if (typeof address !== "string" || !isScannable(address)) return { error: ERROR["not-token"] };
  const result = await scanCoin(address);
  if (result.status === "found") return { address };
  return result.status === "pool" ? { address: result.address } : { error: ERROR[result.status] };
}
