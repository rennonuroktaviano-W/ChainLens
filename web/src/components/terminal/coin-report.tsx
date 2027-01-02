"use client";

import { useState } from "react";
import { useAutoRefresh } from "@/hooks/use-auto-refresh";
import { CRITICAL_SCORE, checksOf, riskScore, summarize, verdictOf } from "@/lib/risk";
import type { CheckId, Coin, Verdict } from "@/types/coin";
import { CheckList } from "./check-list";
import { CoinHeader } from "./coin-header";
import { HoldersPanel } from "./holders-panel";
import { MomentumPanel } from "./momentum-panel";
import { PriceChart } from "./price-chart";
import { RiskRing } from "./risk-ring";
import { SignalPanel } from "./signal-panel";
import { STATUS_FILL } from "./status-style";

const REFRESH_MS = 60_000;

export function CoinReport({ coin }: { coin: Coin }) {
  const checks = checksOf(coin.checks);
  const score = riskScore(checks);
  const isDanger = coin.signal.kind === "danger";
  const verdict: Verdict = isDanger ? { label: "Bahaya", status: "bad" } : verdictOf(checks);
  const biggest = checks
    .flatMap((check) => (check.points ? [{ ...check, points: check.points }] : []))
    .sort((a, b) => b.points - a.points)
    .slice(0, 5);
  const [selectedId, setSelectedId] = useState<CheckId>((biggest[0] ?? checks[0]).id);
  const selected = checks.find((check) => check.id === selectedId) ?? checks[0];

  useAutoRefresh(REFRESH_MS);

  return (
    <>
      <CoinHeader coin={coin} />
      <div className="grid grid-cols-[minmax(0,1fr)_400px] items-start gap-4 max-lg:grid-cols-1">
        <div className="lg:col-start-2 lg:row-start-1">
          <SignalPanel signal={coin.signal} price={coin.price} marketCap={coin.marketCapUsd} checkedAt={coin.checkedAt} />
        </div>
        <div className="flex min-w-0 flex-col gap-4 lg:col-start-1 lg:row-start-1">
          <PriceChart coin={coin} />
          <MomentumPanel momentum={coin.momentum} />
        </div>
      </div>

      <section className="flex flex-wrap gap-x-12 gap-y-6 rounded-[10px] bg-panel p-7 max-sm:p-5">
        <RiskRing checks={checks} score={score} verdict={verdict} selected={selected.id} onSelect={setSelectedId} />
        <div className="flex min-w-0 flex-[999_1_420px] flex-col gap-4.5 max-sm:basis-full">
          <div>
            <h2 className="text-lg font-semibold">Risiko</h2>
            <p className="mt-1 max-w-[62ch] text-base">{summarize(checks)}</p>
            {isDanger && score < CRITICAL_SCORE && (
              <p className="mt-1 max-w-[62ch] text-muted">Skor {score} itu jumlah dari semua pengecekan. Satu tanda parah saja sudah cukup untuk sinyal bahaya.</p>
            )}
          </div>
          <div>
            <h3 className="mb-1.5 text-base font-semibold">Penyumbang risiko terbesar</h3>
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

      <div className="flex flex-wrap gap-4">
        <HoldersPanel coin={coin} />
        <CheckList checks={checks} selected={selected.id} onSelect={setSelectedId} />
      </div>
      <p className="text-[13px] text-muted">
        Sinyal dihitung dari aturan tetap dan bukan jaminan untung. Data dari blockchain Solana, RugCheck,
        DexScreener, Jupiter, dan GeckoTerminal.
      </p>
    </>
  );
}
