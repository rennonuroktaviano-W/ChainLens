import Image from "next/image";

/** Gambar koin, atau huruf depannya kalau gambarnya tidak ada. */
export function CoinIcon({ icon, ticker, size }: { icon: string | null; ticker: string; size: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-line font-bold text-soft"
    >
      {ticker.replace(/^\$/, "").charAt(0).toUpperCase()}
      {icon && <Image src={icon} alt="" width={size} height={size} className="absolute inset-0 size-full object-cover" />}
    </span>
  );
}
