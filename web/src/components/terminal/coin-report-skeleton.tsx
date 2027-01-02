/** Pengganti sementara CoinReport. Susunannya disamakan supaya halaman tidak bergeser saat hasil muncul. */
export function CoinReportSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-4">
      <p className="text-soft">Mengecek kontrak, holder, dan harga koinnya…</p>
      <div aria-hidden="true" className="h-36 rounded-[10px] bg-panel" />
      <div aria-hidden="true" className="grid grid-cols-[minmax(0,1fr)_400px] gap-4 max-lg:grid-cols-1">
        <div className="h-[560px] rounded-[10px] bg-panel" />
        <div className="h-[560px] rounded-[10px] bg-panel max-lg:-order-1" />
      </div>
    </div>
  );
}
