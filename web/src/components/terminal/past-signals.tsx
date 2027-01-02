import Link from "next/link";
import { useState } from "react";
import { formatAge, formatAmount, formatChange, formatCount } from "@/lib/format";
import { statusOf, type PastStatus } from "@/lib/past-signals";
import type { PastSignal } from "@/types/board";
import { Change } from "./change";
import { CoinIcon } from "./coin-icon";

const SHOWN_FIRST = 8;
const TONE: Record<PastStatus["tone"], string> = { ok: "text-ok", warn: "text-warn", bad: "text-bad", muted: "text-soft" };

function PastSignalRow({ signal, now }: { signal: PastSignal; now: number }) {
  const { address, name, ticker, icon, plan, entryPrice, entryMarketCap, lastPrice, signaledAt, drained } = signal;
  const status = statusOf(signal, now);
  const change = (lastPrice / entryPrice - 1) * 100;
  const lastMarketCap = entryMarketCap === null ? null : entryMarketCap * (lastPrice / entryPrice);
  const levels = [
    { label: "Stop loss", level: plan.stop, tone: "text-bad" },
    ...plan.targets.map((level, i) => ({ label: `TP ${i + 1}`, level, tone: "text-ok" })),
  ];
  return (
    <li className="relative border-b border-line px-5 py-4 last:border-0 hover:bg-raised max-sm:px-4">
      <div className="flex items-center gap-3">
        <CoinIcon icon={icon} ticker={ticker} size={36} />
        <Link href={`/terminal/${address}`} prefetch={false} className="min-w-0 flex-1 after:absolute after:inset-0">
          <strong className="block truncate font-semibold">{ticker}</strong>
          <span className="block truncate text-[13px] text-muted">{name}</span>
        </Link>
        <div className="shrink-0 text-right max-sm:max-w-[45%]">
          <p className={`font-semibold ${TONE[status.tone]}`}>{status.label}</p>
          <p className="text-[13px] text-muted">{formatAge(now - signaledAt)} lalu</p>
        </div>
      </div>
      <dl className="mt-3 grid grid-cols-5 gap-x-4 gap-y-3 max-sm:grid-cols-3 max-sm:gap-x-3">
        <div>
          <dt className="text-[13px] text-muted">Masuk</dt>
          <dd className="font-semibold">{formatAmount(entryPrice, entryMarketCap)}</dd>
        </div>
        {levels.map(({ label, level, tone }) => (
          <div key={label}>
            <dt className="text-[13px] text-muted">{label}</dt>
            <dd>
              <span className={`block font-semibold ${tone}`}>{formatChange(level.change)}</span>
              <span className="block text-sm">{formatAmount(level.price, level.marketCap)}</span>
            </dd>
          </div>
        ))}
        <div>
          <dt className="text-[13px] text-muted">Harga terakhir</dt>
          <dd>
            {drained ? (
              <span className="block font-semibold text-bad">Tidak bisa dijual</span>
            ) : (
              <>
                <span className="block font-semibold"><Change value={change} /></span>
                <span className="block text-sm">{formatAmount(lastPrice, lastMarketCap)}</span>
              </>
            )}
          </dd>
        </div>
      </dl>
    </li>
  );
}

/** Sinyal yang sudah tidak tampil di papan, supaya stop loss dan targetnya masih bisa dilihat. */
export function PastSignals({ signals, now }: { signals: PastSignal[]; now: number }) {
  const [showAll, setShowAll] = useState(false);
  if (!signals.length) return null;
  const visible = showAll ? signals : signals.slice(0, SHOWN_FIRST);
  return (
    <section aria-labelledby="past-signals" className="overflow-hidden rounded-[10px] bg-panel">
      <div className="border-b border-line px-5 py-3.5 max-sm:px-4">
        <h2 id="past-signals" className="text-lg font-semibold">Sinyal sebelumnya</h2>
        <p className="text-[13px] text-muted">Sudah tidak layak beli. Harganya diikuti sampai kena stop loss, kena TP terakhir, atau lewat 24 jam.</p>
      </div>
      <ul>{visible.map((signal) => <PastSignalRow key={signal.id} signal={signal} now={now} />)}</ul>
      {signals.length > SHOWN_FIRST && (
        <button type="button" aria-expanded={showAll} onClick={() => setShowAll(!showAll)} className="min-h-12 w-full border-t border-line font-medium hover:bg-raised">
          {showAll ? "Tampilkan lebih sedikit" : `Tampilkan semua (${formatCount(signals.length)})`}
        </button>
      )}
    </section>
  );
}
