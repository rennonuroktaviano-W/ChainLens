"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { checkAddress } from "@/app/(terminal)/terminal/actions";
import { useCoinScene } from "@/components/scene/use-coin-scene";
import { CHECKS } from "@/data/checks";
import { shortenAddress } from "@/lib/address";
import { AddressForm } from "./address-form";

const STEP_MS = 450;
const OFFLINE = "Gagal menghubungi server. Cek koneksi kamu, lalu coba lagi.";

/** `children` tampil di bawah kolom alamat selama belum ada koin yang diperiksa. */
export function CoinSearch({ children }: { children: ReactNode }) {
  const router = useRouter();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [scanning, setScanning] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [failed, setFailed] = useState<{ query: string; error: string }>();
  useCoinScene(canvas, { mode: scanning ? "scan" : "home" });

  useEffect(() => {
    if (!scanning) return;
    const timer = window.setInterval(() => setStep((current) => (current + 1) % CHECKS.length), STEP_MS);
    return () => window.clearInterval(timer);
  }, [scanning]);

  // Next.js menyimpan halaman ini saat ditinggal, jadi status scan dikosongkan supaya tidak jalan lagi saat kembali.
  useEffect(
    () => () => {
      setScanning(null);
      setStep(0);
      setFailed(undefined);
    },
    [],
  );

  const analyze = async (address: string) => {
    setScanning(address);
    const result = await checkAddress(address).catch(() => ({ error: OFFLINE }));
    if ("address" in result) {
      router.push(`/terminal/${result.address}`);
      return;
    }
    setFailed({ query: address, error: result.error });
    setScanning(null);
    setStep(0);
  };

  return (
    <>
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 h-screen w-full" />
      {scanning ? (
        <main className="relative px-6 pt-[calc(72vh-72px)] text-center">
          <h1 className="text-3xl font-bold tracking-tight" role="status">
            Memeriksa {shortenAddress(scanning)}
          </h1>
          <p className="mt-2 text-lg text-soft">{CHECKS[step].label}</p>
        </main>
      ) : (
        <main className="relative flex max-w-155 animate-rise flex-col gap-7 px-6 pt-[270px] pb-16 min-[801px]:pt-[clamp(48px,13vh,120px)] min-[801px]:pl-[6vw]">
          <h1 className="text-[44px] leading-[1.08] font-bold tracking-tight">Mau cek koin apa?</h1>
          <AddressForm size="large" onSubmit={analyze} initial={failed} />
          <section className="mt-7">{children}</section>
        </main>
      )}
    </>
  );
}
