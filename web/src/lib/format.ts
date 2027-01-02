const UNITS = [
  { from: 1e12, label: " T" },
  { from: 1e9, label: " M" },
  { from: 1e6, label: " jt" },
  { from: 1e3, label: " rb" },
] as const;

const number = (value: number, digits: number) => value.toLocaleString("id-ID", { maximumFractionDigits: digits });

/** 11400 menjadi "$11,4 rb". */
export function formatUsd(value: number) {
  const unit = UNITS.find(({ from }) => Math.abs(value) >= from);
  if (!unit) return `$${number(value, value < 10 ? 2 : 0)}`;
  const scaled = value / unit.from;
  return `$${number(scaled, scaled < 10 ? 2 : scaled < 100 ? 1 : 0)}${unit.label}`;
}

/** Harga koin dengan empat angka penting, supaya harga yang sangat kecil tetap terbaca. */
export function formatPrice(value: number) {
  const digits = value > 0 ? Math.min(18, Math.max(2, 3 - Math.floor(Math.log10(value)))) : 2;
  return `$${value.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: digits })}`;
}

/** Kelipatan, misalnya "2,5x". */
export const formatTimes = (value: number) => (value > 0 && value < 0.1 ? "<0,1x" : `${number(value, value < 10 ? 1 : 0)}x`);

export function formatChange(percent: number) {
  const rounded = Math.round(percent * 10) / 10;
  return `${rounded > 0 ? "+" : ""}${number(rounded || 0, 1)}%`;
}

export const formatCount = (value: number) => number(value, 0);

export function formatPercent(value: number) {
  if (value > 0 && value < 0.1) return "<0,1%";
  return `${number(value, value < 10 ? 1 : 0)}%`;
}

/** Jam dalam WIB, misalnya "14.05 WIB". */
export const formatClock = (time: number) =>
  `${new Date(time).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" })} WIB`;

/** Tanggal dan jam dalam WIB, misalnya "2 Jan, 14.05". */
export const formatDateTime = (time: number) =>
  new Date(time).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });

/** Jarak waktu yang masih menghitung detik, untuk data yang berjalan langsung. */
export const formatAge = (ms: number) => (ms < 60_000 ? `${Math.max(0, Math.floor(ms / 1_000))} detik` : formatDuration(ms));

export function formatDuration(ms: number) {
  const minutes = Math.max(0, Math.floor(ms / 60_000));
  if (minutes < 1) return "kurang dari semenit";
  if (minutes < 60) return `${minutes} menit`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${hours} jam`;
  const days = Math.floor(hours / 24);
  if (days < 60) return `${days} hari`;
  return days < 730 ? `${Math.floor(days / 30)} bulan` : `${Math.floor(days / 365)} tahun`;
}

/** Market cap kalau ada, kalau tidak harganya. */
export const formatAmount = (price: number, marketCap: number | null) => (marketCap === null ? formatPrice(price) : `MC ${formatUsd(marketCap)}`);

/** Kelipatan harga, dibulatkan ke bawah supaya tidak melebih-lebihkan. */
export const formatMultiple = (value: number) => `${(Math.floor(value * 10) / 10).toLocaleString("id-ID")}x`;
