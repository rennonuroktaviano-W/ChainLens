import Link from "next/link";
import { formatAge, formatCount, formatPrice, formatUsd } from "@/lib/format";
import type { BoardSignal } from "@/types/board";
import { Change } from "./change";
import { CoinIcon } from "./coin-icon";
import { CoinLinks } from "./coin-links";
import { CopyAddress } from "./copy-address";
import { PlanLevels } from "./plan-levels";
import { SignalBadge } from "./signal-badge";

const usd = (value: number | null) => (value === null ? "-" : formatUsd(value));

/** Satu koin yang layak beli, lengkap dengan patokan keluar dan atributnya. */
export function SignalCard({ signal, now }: { signal: BoardSignal; now: number }) {
  const { address, name, ticker, price, entryPrice, entryMarketCap, marketCap } = signal;
  const attributes = [
    { label: "Likuiditas", value: usd(signal.liquidity) },
    { label: "Volume 5 menit", value: usd(signal.volume5m) },
    { label: "Beli / jual 5 menit", value: `${formatCount(signal.buys5m)} / ${formatCount(signal.sells5m)}` },
    { label: "Holder", value: signal.holders === null ? "-" : formatCount(signal.holders) },
    { label: "10 teratas", value: signal.top10 },
    { label: "Dev", value: signal.dev },
    { label: "Orang dalam", value: signal.insiders },
    { label: "Kunci LP", value: signal.liquidityLock },
    { label: "Skor risiko", value: `${signal.risk} / 100` },
  ];
  return (
    <article className="flex min-w-0 flex-col gap-4 rounded-[10px] bg-panel p-5 max-sm:p-4">
      <div className="flex items-start gap-3.5">
        <CoinIcon icon={signal.icon} ticker={ticker} size={48} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-xl leading-tight font-bold">
            <Link href={`/terminal/${address}`} className="underline-offset-4 hover:underline">{ticker}</Link>
          </h3>
          <p className="truncate text-sm text-soft">{name}</p>
          <p className="text-[13px] text-muted">
            Rilis {formatAge(now - signal.bornAt)} lalu{signal.origin && ` di ${signal.origin}`}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <SignalBadge kind="buy" />
          <p className="mt-1 text-[13px] text-muted">{formatAge(now - signal.signaledAt)} lalu</p>
        </div>
      </div>

      <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
        <p className="text-2xl leading-none font-bold tracking-tight">MC {usd(marketCap)}</p>
        <p className="text-sm">{formatPrice(price)}</p>
        <p className="text-sm font-semibold"><Change value={signal.change5m} /> <span className="font-normal text-muted">5 menit</span></p>
        <p className="text-sm font-semibold"><Change value={(price / entryPrice - 1) * 100} /> <span className="font-normal text-muted">sejak sinyal</span></p>
      </div>

      <PlanLevels plan={signal.plan} entryPrice={entryPrice} entryMarketCap={entryMarketCap} />

      <dl className="grid grid-cols-3 gap-x-4 gap-y-3">
        {attributes.map(({ label, value }) => (
          <div key={label} className="min-w-0">
            <dt className="text-[13px] text-muted">{label}</dt>
            <dd className="font-semibold break-words">{value}</dd>
          </div>
        ))}
      </dl>

      <p className="text-sm text-soft">{signal.reason}</p>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <CoinLinks links={signal.links} address={address} />
        <CopyAddress address={address} />
      </div>
    </article>
  );
}
