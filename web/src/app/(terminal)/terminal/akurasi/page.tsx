import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AccuracyTable } from "@/components/terminal/accuracy-table";
import { PlanResults } from "@/components/terminal/plan-results";
import { SignalHistory } from "@/components/terminal/signal-history";
import { AutoRefresh } from "@/components/ui/auto-refresh";
import { ENOUGH_SIGNALS } from "@/lib/accuracy";
import { formatCount, formatDateTime } from "@/lib/format";
import { readSignals } from "@/services/signal-log/read-signals";

export const metadata: Metadata = { title: "Akurasi sinyal" };

const REFRESH_MS = 120_000;
const HISTORY_SIZE = 50;

async function Log() {
  await connection();
  const signals = readSignals();
  if (!signals.length) {
    return (
      <p className="rounded-[10px] bg-panel p-7 text-lg">
        Belum ada sinyal yang tercatat. Pencatatan mulai sendiri beberapa detik setelah server menyala.
      </p>
    );
  }
  return (
    <>
      <p className="mb-4 text-soft">
        {formatCount(signals.length)} sinyal tercatat sejak {formatDateTime(signals[signals.length - 1].createdAt)} WIB.
      </p>
      <PlanResults signals={signals} />
      <AccuracyTable signals={signals} />
      <p className="mt-3 mb-8 max-w-[75ch] text-[13px] text-muted">
        Angka yang redup berasal dari kurang dari {ENOUGH_SIGNALS} sinyal, jadi belum bisa dipegang. Koin yang harganya hilang
        biasanya sudah mati dan tidak masuk persentase. Sinyal beli baru berguna kalau persen
        benarnya jelas lebih tinggi dari persen naik semua koin. Biaya transaksi dan selisih harga saat menjual belum dihitung.
      </p>
      <h2 className="mb-3 text-xl font-semibold">{Math.min(signals.length, HISTORY_SIZE)} sinyal terakhir</h2>
      <SignalHistory signals={signals.slice(0, HISTORY_SIZE)} />
    </>
  );
}

export default function AccuracyPage() {
  return (
    <main className="mx-auto max-w-[1600px] px-6 pt-7 pb-12 max-sm:px-4">
      <AutoRefresh intervalMs={REFRESH_MS} />
      <h1 className="text-[32px] leading-tight font-bold tracking-tight">Akurasi sinyal</h1>
      <p className="mt-1 mb-5 max-w-[75ch] text-soft">
        Harga tiap koin diukur lagi 1, 6, dan 24 jam setelah sinyalnya keluar. Sinyal yang sama untuk koin yang sama dihitung sekali per 24 jam.
      </p>
      <Suspense fallback={<div role="status" className="h-[480px] rounded-[10px] bg-panel"><span className="sr-only">Memuat catatan sinyal</span></div>}>
        <Log />
      </Suspense>
    </main>
  );
}
