import { formatChange, formatPrice, formatUsd } from "@/lib/format";
import type { PlanLevel, TradePlan } from "@/types/coin";

type Props = { plan: TradePlan; entryPrice: number; entryMarketCap: number | null; entryLabel?: string };

function Level({ label, level, tone }: { label: string; level: PlanLevel; tone: string }) {
  return (
    <div className="bg-ground px-3 py-2.5">
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd>
        <strong className={`block text-lg leading-tight font-semibold ${tone}`}>{formatChange(level.change)}</strong>
        {level.marketCap !== null && <span className="block text-sm">MC {formatUsd(level.marketCap)}</span>}
        <span className="block text-[13px] text-muted">{formatPrice(level.price)}</span>
      </dd>
    </div>
  );
}

/** Harga masuk, stop loss, dan target untung, dalam persen, market cap, dan harga. */
export function PlanLevels({ plan, entryPrice, entryMarketCap, entryLabel = "Masuk" }: Props) {
  return (
    <dl className="grid grid-cols-4 gap-px overflow-hidden rounded-lg bg-line max-sm:grid-cols-2">
      <div className="bg-ground px-3 py-2.5">
        <dt className="text-[13px] text-muted">{entryLabel}</dt>
        <dd>
          <strong className="block text-lg leading-tight font-semibold">
            {entryMarketCap === null ? formatPrice(entryPrice) : `MC ${formatUsd(entryMarketCap)}`}
          </strong>
          {entryMarketCap !== null && <span className="block text-[13px] text-muted">{formatPrice(entryPrice)}</span>}
        </dd>
      </div>
      <Level label="Stop loss" level={plan.stop} tone="text-bad" />
      {plan.targets.map((target, i) => (
        <Level key={target.change} label={`TP ${i + 1}`} level={target} tone="text-ok" />
      ))}
    </dl>
  );
}
