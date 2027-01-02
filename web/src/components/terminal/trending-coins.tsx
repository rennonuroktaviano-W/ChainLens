import Link from "next/link";
import { getTrendingCoins } from "@/services/solana/scan-coin";

const ROW = "flex min-h-18 flex-wrap items-center gap-x-5 gap-y-1.5 rounded-lg bg-panel px-5 py-3";

export async function TrendingCoins() {
  const coins = await getTrendingCoins();
  if (!coins.length) return <p className="text-muted">Daftarnya lagi tidak bisa diambil. Kamu tetap bisa tempel alamat koin di atas.</p>;
  return (
    <ul className="flex flex-col gap-2">
      {coins.map((coin) => (
        <li key={coin.address}>
          <Link href={`/terminal/${coin.address}`} className={`${ROW} transition-colors hover:bg-raised`}>
            <span className="min-w-0 flex-[1_1_150px]">
              <strong className="block truncate font-semibold">
                {coin.name} <span className="text-muted">{coin.ticker}</span>
              </strong>
              <span className="text-[13px] text-muted">
                {coin.age && `${coin.age} · `}likuiditas {coin.liquidity} · market cap {coin.marketCap}
              </span>
            </span>
            <span className="font-semibold text-soft">Cek</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function TrendingCoinsSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-2">
      <span className="sr-only">Memuat koin yang lagi ramai</span>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} aria-hidden="true" className={ROW} />
      ))}
    </div>
  );
}
