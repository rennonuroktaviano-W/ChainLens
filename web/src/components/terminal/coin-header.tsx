import { shortenAddress } from "@/lib/address";
import { formatPrice } from "@/lib/format";
import type { Coin } from "@/types/coin";
import { Change } from "./change";
import { CoinIcon } from "./coin-icon";
import { CoinLinks } from "./coin-links";
import { CopyAddress } from "./copy-address";

/** Identitas koin, harga sekarang, dan angka pasarnya. */
export function CoinHeader({ coin }: { coin: Coin }) {
  const day = coin.momentum.find(({ label }) => label === "24j")?.change ?? null;
  return (
    <section className="rounded-[10px] bg-panel">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3 px-6 py-4 max-sm:px-4">
        <div className="flex min-w-0 flex-[1_1_320px] items-center gap-4">
          <CoinIcon icon={coin.icon} ticker={coin.ticker} size={52} />
          <div className="min-w-0">
            <h1 className="truncate text-2xl leading-tight font-bold tracking-tight">{coin.name}</h1>
            <div className="flex flex-wrap items-center gap-x-3 text-sm text-muted">
              <span>{coin.ticker}</span>
              {coin.origin && <span>{coin.origin}</span>}
              <span className="font-mono text-[13px]">{shortenAddress(coin.address)}</span>
              <CopyAddress address={coin.address} />
            </div>
          </div>
        </div>
        <CoinLinks links={coin.links} address={coin.address} />
        {coin.price !== null && (
          <p className="flex items-baseline gap-3">
            <strong className="text-[28px] leading-none font-bold tracking-tight">{formatPrice(coin.price)}</strong>
            <span className="font-semibold">
              <Change value={day} /> <span className="font-normal text-muted">24 jam</span>
            </span>
          </p>
        )}
      </div>
      <dl className="grid grid-cols-6 gap-x-6 gap-y-3 border-t border-line px-6 py-3.5 max-lg:grid-cols-3 max-sm:grid-cols-2 max-sm:px-4">
        {coin.market.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-[13px] text-muted">{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
