import Link from "next/link";
import { formatAge } from "@/lib/format";
import type { IncomingCoin } from "@/types/board";

/** Koin yang baru saja rilis, sebelum dicek. */
export function IncomingCoins({ coins, now }: { coins: IncomingCoin[]; now: number }) {
  return (
    <section aria-labelledby="incoming" className="overflow-hidden rounded-[10px] bg-panel">
      <div className="border-b border-line px-5 py-3.5 max-sm:px-4">
        <h2 id="incoming" className="text-lg font-semibold">Baru masuk</h2>
        <p className="text-[13px] text-muted">Belum dicek, jadi belum tentu aman.</p>
      </div>
      <ul>
        {coins.map(({ address, name, ticker, source, bornAt }) => (
          <li key={address} className="border-b border-line last:border-0">
            <Link href={`/terminal/${address}`} prefetch={false} className="flex min-h-13 items-center gap-3 px-5 py-2 hover:bg-raised max-sm:px-4">
              <span className="min-w-0 flex-1">
                <strong className="block truncate font-semibold">{ticker}</strong>
                <span className="block truncate text-[13px] text-muted">{name}</span>
              </span>
              <span className="shrink-0 text-right text-[13px]">
                <span className="block">{formatAge(now - bornAt)}</span>
                <span className="block text-muted">{source}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
