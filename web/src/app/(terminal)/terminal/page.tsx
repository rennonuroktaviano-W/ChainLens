import type { Metadata } from "next";
import { Suspense } from "react";
import { CoinSearch } from "@/components/terminal/coin-search";
import { TrendingCoins, TrendingCoinsSkeleton } from "@/components/terminal/trending-coins";

export const metadata: Metadata = { title: "Cek koin" };

export default function TerminalPage() {
  return (
    <CoinSearch>
      <h2 className="text-lg font-semibold">Lagi ramai di Solana</h2>
      <p className="mb-3 text-[13px] text-muted">Dari Jupiter, sejam terakhir. Ramai bukan berarti aman, jadi cek dulu.</p>
      <Suspense fallback={<TrendingCoinsSkeleton />}>
        <TrendingCoins />
      </Suspense>
    </CoinSearch>
  );
}
