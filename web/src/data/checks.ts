import type { CheckDefinition } from "@/types/coin";

/** Urutan dan bobot pengecekan. Total bobotnya 100, sama dengan skor risiko tertinggi. */
export const CHECKS: readonly CheckDefinition[] = [
  { id: "sellable", label: "Bisa dijual lagi", max: 15 },
  { id: "mint", label: "Cetak koin baru", max: 10 },
  { id: "freeze", label: "Bekukan wallet", max: 10 },
  { id: "tax", label: "Pajak transfer", max: 8 },
  { id: "liquidityLock", label: "Kunci likuiditas (LP)", max: 15 },
  { id: "topHolders", label: "10 holder teratas", max: 10 },
  { id: "dev", label: "Wallet dev", max: 7 },
  { id: "bundle", label: "Wallet orang dalam", max: 8 },
  { id: "liquidity", label: "Likuiditas", max: 7 },
  { id: "volume", label: "Perputaran volume", max: 5 },
  { id: "age", label: "Umur koin", max: 2 },
  { id: "social", label: "Sosial", max: 3 },
];
