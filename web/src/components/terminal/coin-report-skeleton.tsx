/** Pengganti sementara CoinReport. Ukurannya disamakan supaya halaman tidak bergeser saat hasil muncul. */
export function CoinReportSkeleton() {
  return (
    <div role="status" className="flex flex-wrap gap-x-12 gap-y-6 rounded-[10px] bg-panel p-7 max-sm:p-5">
      <span className="sr-only">Memuat hasil analisis</span>
      <svg viewBox="0 0 400 400" aria-hidden="true" className="mx-auto block max-w-100 min-w-0 flex-[1_1_300px] self-start">
        <circle cx="200" cy="200" r="168" fill="none" strokeWidth="34" className="stroke-line" />
      </svg>
      <div aria-hidden="true" className="flex min-w-0 flex-[999_1_420px] flex-col gap-4.5 max-sm:basis-full">
        <div className="h-9 w-56 max-w-full rounded bg-line" />
        <div className="h-18 max-w-[62ch] rounded bg-line" />
        <div className="h-55 rounded bg-line" />
      </div>
    </div>
  );
}
