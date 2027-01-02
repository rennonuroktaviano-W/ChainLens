import type { Metadata } from "next";
import Link from "next/link";
import { SignalBoard } from "@/components/terminal/signal-board";

export const metadata: Metadata = { title: "Papan sinyal" };

export default function TerminalPage() {
  return (
    <main className="mx-auto max-w-[1600px] px-6 pt-7 pb-12 max-sm:px-4">
      <h1 className="text-[32px] leading-tight font-bold tracking-tight">Papan sinyal</h1>
      <p className="mt-1 mb-4 max-w-[75ch] text-soft">
        Koin Solana yang rilis kurang dari 6 jam lalu dan lolos semua syarat keamanan, langsung dari peluncurannya.
      </p>
      <SignalBoard />
      <p className="mt-5 max-w-[75ch] text-[13px] text-muted">
        Sinyal, stop loss, dan TP dihitung dari aturan tetap, bukan jaminan untung. Koin baru bisa jadi nol dalam hitungan detik, dan stop loss
        tidak selalu sempat terjual. Hasil sinyal sebelumnya ada di{" "}
        <Link href="/terminal/akurasi" className="text-ink underline underline-offset-3">halaman akurasi</Link>.
      </p>
    </main>
  );
}
