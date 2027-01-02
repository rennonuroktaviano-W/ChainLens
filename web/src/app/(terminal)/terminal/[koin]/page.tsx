import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { CoinReport } from "@/components/terminal/coin-report";
import { CoinReportSkeleton } from "@/components/terminal/coin-report-skeleton";
import { ScanProblem } from "@/components/terminal/scan-problem";
import { isScannable, shortenAddress } from "@/lib/address";
import { scanCoin } from "@/services/solana/scan-coin";

type Props = PageProps<"/terminal/[koin]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { koin } = await params;
  if (!isScannable(koin)) return {};
  const result = await scanCoin(koin);
  return { title: result.status === "found" ? `${result.coin.name} (${result.coin.ticker})` : shortenAddress(koin) };
}

async function Report({ params }: Pick<Props, "params">) {
  const { koin } = await params;
  if (!isScannable(koin)) notFound();
  const result = await scanCoin(koin);
  if (result.status === "pool") redirect(`/terminal/${result.address}`);
  if (result.status !== "found") return <ScanProblem status={result.status} />;
  return <CoinReport key={koin} coin={result.coin} />;
}

// params dibaca di dalam Suspense supaya bagian atas halaman langsung tampil selagi koinnya dicek.
export default function CoinPage({ params }: Props) {
  return (
    <main className="mx-auto flex max-w-[1600px] flex-col gap-4 px-6 pt-2 pb-12 max-sm:px-4">
      <Link href="/terminal" className="inline-flex min-h-11 items-center self-start text-soft underline-offset-3 hover:underline">
        Kembali ke papan sinyal
      </Link>
      <Suspense fallback={<CoinReportSkeleton />}>
        <Report params={params} />
      </Suspense>
    </main>
  );
}
