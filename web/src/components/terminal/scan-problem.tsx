const MESSAGE = {
  "not-token": {
    title: "Ini bukan alamat koin",
    text: "Alamatnya tidak terdaftar sebagai koin atau pool di Solana. Bisa jadi ini alamat wallet. Salin alamat kontraknya dari DexScreener atau Pump.fun, lalu coba lagi.",
  },
  unavailable: {
    title: "Datanya lagi tidak bisa diambil",
    text: "Layanan data Solana sedang sibuk atau tidak membalas. Tunggu sebentar, lalu muat ulang halaman ini.",
  },
} as const;

export function ScanProblem({ status }: { status: keyof typeof MESSAGE }) {
  const { title, text } = MESSAGE[status];
  return (
    <section role="alert" className="rounded-[10px] bg-panel p-7 max-sm:p-5">
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-2 max-w-[62ch] text-lg text-soft">{text}</p>
    </section>
  );
}
