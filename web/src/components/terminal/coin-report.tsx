"use client";

import { useState } from "react";
import { shortenAddress } from "@/lib/address";
import { CRITICAL_SCORE, checksOf, riskScore, summarize, verdictOf } from "@/lib/risk";
import type { CheckId, Coin } from "@/types/coin";
import { CheckList } from "./check-list";
import { CopyAddress } from "./copy-address";
import { HoldersPanel } from "./holders-panel";
import { Panel } from "./panel";
import { PriceChart } from "./price-chart";
import { RiskRing } from "./risk-ring";
import { STATUS_FILL } from "./status-style";

export function CoinReport({ coin }: { coin: Coin }) {
  const checks = checksOf(coin);
  const score = riskScore(checks);
  const verdict = verdictOf(checks);
  const biggest = checks
    .flatMap((check) => (check.points ? [{ ...check, points: check.points }] : []))
    .sort((a, b) => b.points - a.points)
    .slice(0, 5);
  const [selectedId, setSelectedId] = useState<CheckId>((biggest[0] ?? checks[0]).id);
  const selected = checks.find((check) => check.id === selectedId) ?? checks[0];

  return (
    <>
      <section className="flex animate-rise flex-wrap gap-x-12 gap-y-6 rounded-[10px] bg-panel p-7 max-sm:p-5">
        <RiskRing checks={checks} score={score} verdict={verdict} selected={selected.id} onSelect={setSelectedId} />
        <div className="flex min-w-0 flex-[999_1_420px] flex-col gap-4.5 max-sm:basis-full">
          <div>
            <h1 className="break-words text-[34px] leading-[1.1] font-bold tracking-tight">{coin.name}</h1>
            <div className="flex flex-wrap items-center gap-x-3.5 text-muted">
              <span>{coin.ticker}</span>
              <span className="font-mono text-sm">{shortenAddress(coin.address)}</span>
              <CopyAddress address={coin.address} />
            </div>
            <p className="mt-1.5 max-w-[62ch] text-lg">{summarize(checks)}</p>
          </div>
          <div>
            <h2 className="mb-1.5 text-base font-semibold">Penyumbang risiko terbesar</h2>
            {biggest.map((check) => (
              <button
                key={check.id}
                type="button"
                aria-pressed={check.id === selected.id}
                onClick={() => setSelectedId(check.id)}
                className={`grid min-h-11 w-full grid-cols-[minmax(0,1fr)_88px_32px] items-center gap-3.5 border-b border-line px-2.5 py-1.5 text-left hover:bg-raised max-sm:grid-cols-[minmax(0,1fr)_56px_32px] ${
                  check.id === selected.id ? "bg-raised" : ""
                }`}
              >
                <span>
                  {check.label} <span className="text-muted">{check.value}</span>
                </span>
                <span className="h-2 overflow-hidden rounded bg-line">
                  <span
                    className={`block h-2 origin-left animate-grow-x rounded ${STATUS_FILL[check.status]}`}
                    style={{ width: `${(check.points / check.max) * 100}%` }}
                  />
                </span>
                <span className="text-right font-semibold">+{check.points}</span>
              </button>
            ))}
          </div>
          <div aria-live="polite" className="rounded-lg bg-ground px-4 py-3.5">
            <strong className="font-semibold">
              {selected.label}: {selected.value}
            </strong>{" "}
            <span className="text-muted">
              ({selected.points === null ? "tidak ikut dihitung" : `${selected.points} dari maksimal ${selected.max} poin`}
              {selected.critical && `, tanda fatal jadi skor minimal ${CRITICAL_SCORE}`})
            </span>
            <p className="mt-1 max-w-[70ch]">{selected.reason}</p>
          </div>
        </div>
      </section>

      <div className="flex animate-rise flex-wrap gap-4 [animation-delay:80ms]">
        <PriceChart coin={coin} />
        <Panel title="Pasar" className="flex-[1_1_300px]">
          <dl>
            {coin.market.map(({ label, value }) => (
              <div key={label} className="flex justify-between gap-4 border-b border-line py-2.5 last:border-0">
                <dt className="text-muted">{label}</dt>
                <dd className="text-right font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>

      <div className="flex animate-rise flex-wrap gap-4 [animation-delay:160ms]">
        <HoldersPanel coin={coin} />
        <CheckList checks={checks} selected={selected.id} onSelect={setSelectedId} />
      </div>
      <p className="text-[13px] text-muted">
        Skor rendah artinya tanda bahayanya sedikit, bukan berarti harganya bakal naik. Data dari blockchain Solana, RugCheck,
        DexScreener, Jupiter, dan GeckoTerminal.
      </p>
    </>
  );
}
