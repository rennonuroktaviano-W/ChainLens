"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCoinScene } from "@/components/scene/use-coin-scene";
import { CHECKS } from "@/data/checks";
import { SAMPLE_COINS } from "@/data/sample-coins";
import { riskScore, verdictOf } from "@/lib/risk";
import type { Coin } from "@/types/coin";
import { AddressForm } from "./address-form";
import { STATUS_TEXT } from "./status-style";

const STEP_MS = 190;

export function CoinSearch() {
  const router = useRouter();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [scanning, setScanning] = useState<Coin | null>(null);
  const [step, setStep] = useState(0);
  const { reduced } = useCoinScene(canvas, { mode: scanning ? "scan" : "home" });

  useEffect(() => {
    if (!scanning) return;
    const href = `/terminal/${scanning.slug}`;
    router.prefetch(href);
    const timer = window.setTimeout(
      () => (step < CHECKS.length - 1 ? setStep(step + 1) : router.push(href)),
      STEP_MS,
    );
    return () => window.clearTimeout(timer);
  }, [router, scanning, step]);

  // Next.js menyimpan halaman ini saat ditinggal, jadi status scan dikosongkan supaya tidak jalan lagi saat kembali.
  useEffect(
    () => () => {
      setScanning(null);
      setStep(0);
    },
    [],
  );

  const analyze = (coin: Coin) => {
    if (reduced) router.push(`/terminal/${coin.slug}`);
    else setScanning(coin);
  };

  return (
    <>
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 h-screen w-full" />
      {scanning ? (
        <main className="relative px-6 pt-[calc(72vh-72px)] text-center">
          <h1 className="text-3xl font-bold tracking-tight" role="status">
            Memeriksa {scanning.ticker}
          </h1>
          <p className="mt-2 text-lg text-soft">{CHECKS[step].label}</p>
        </main>
      ) : (
        <main className="relative flex max-w-155 animate-rise flex-col gap-7 px-6 pt-[270px] pb-16 min-[801px]:pt-[clamp(48px,13vh,120px)] min-[801px]:pl-[6vw]">
          <h1 className="text-[44px] leading-[1.08] font-bold tracking-tight">Mau cek koin apa?</h1>
          <AddressForm size="large" onFound={analyze} />
          <section className="mt-7">
            <h2 className="mb-3 text-lg font-semibold">Koin contoh</h2>
            <ul className="flex flex-col gap-2">
              {SAMPLE_COINS.map((coin) => {
                const score = riskScore(coin);
                const verdict = verdictOf(score);
                return (
                  <li key={coin.slug}>
                    <Link
                      href={`/terminal/${coin.slug}`}
                      className="flex min-h-18 flex-wrap items-center gap-x-5 gap-y-1.5 rounded-lg bg-panel px-5 py-3 transition-colors hover:bg-raised"
                    >
                      <span className={`w-13 text-3xl font-bold ${STATUS_TEXT[verdict.status]}`}>{score}</span>
                      <span className="flex-[1_1_150px]">
                        <strong className="block font-semibold">{coin.name}</strong>
                        <span className="text-[13px] text-muted">
                          {coin.age} · likuiditas {coin.liquidity}
                        </span>
                      </span>
                      <span className={`font-semibold ${STATUS_TEXT[verdict.status]}`}>{verdict.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3.5 text-[13px] text-muted">Skor risiko 0 sampai 100. Makin tinggi, makin bahaya.</p>
          </section>
        </main>
      )}
    </>
  );
}
