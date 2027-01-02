import { formatChange } from "@/lib/format";

/** Perubahan harga. Tandanya ikut ditulis supaya tidak bergantung pada warna. */
export function Change({ value }: { value: number | null }) {
  if (value === null) return <span className="text-muted">-</span>;
  const tone = value > 0 ? "text-ok" : value < 0 ? "text-bad" : "text-soft";
  return <span className={tone}>{formatChange(value)}</span>;
}
