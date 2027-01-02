import type { Candle, Coin } from "@/types/coin";
import { seededRandom } from "@/utils/math";

// Semua koin, alamat, dan angka di file ini karangan, dipakai sampai data asli tersambung.

type ChartRecipe = { seed: number; count: number; start: number; volatility: number; price: number };

/** Candle buatan yang selalu sama dan berakhir di harga sekarang. */
function sampleCandles({ seed, count, start, volatility, price }: ChartRecipe): Candle[] {
  const random = seededRandom(seed);
  for (let i = 0; i < 9; i++) random();
  let value = start;
  const candles: Candle[] = [];
  for (let i = 0; i < count; i++) {
    const open = value;
    value = Math.max(0.05, value * (1 + (random() - 0.5) * 2 * volatility) + ((1 - value) * 1.6) / count);
    candles.push({
      open,
      high: Math.max(open, value) * (1 + random() * volatility * 0.5),
      low: Math.min(open, value) * (1 - random() * volatility * 0.5),
      close: value,
      volume: 0.25 + random() * 0.75,
    });
  }
  const scale = price / value;
  return candles.map((c) => ({
    open: c.open * scale,
    high: c.high * scale,
    low: c.low * scale,
    close: c.close * scale,
    volume: c.volume,
  }));
}

export const SAMPLE_COINS: readonly Coin[] = [
  {
    slug: "nasgor",
    name: "Nasi Goreng Inu",
    ticker: "NASGOR",
    address: "NASGoRcontoh1111111111111111111111111111pump",
    age: "47 menit",
    liquidity: "$11,4 rb",
    summary: "Dev masih bisa cetak koin baru dan narik likuiditas kapan aja. Lebih dari separuh koin dipegang dev dan wallet bundle.",
    price: 0.0000475,
    priceDecimals: 7,
    checks: {
      sellable: {
        value: "Bisa",
        points: 0,
        reason: "Simulasi beli lalu jual berhasil, jadi bukan honeypot saat dicek.",
      },
      mint: {
        value: "Masih aktif",
        points: 10,
        reason: "Mint authority belum dicabut. Dev bisa mencetak koin baru sebanyak apa pun dan membanting harga.",
      },
      freeze: {
        value: "Sudah mati",
        points: 0,
        reason: "Freeze authority sudah dicabut. Dev tidak bisa membekukan saldo wallet kamu.",
      },
      tax: {
        value: "0%",
        points: 0,
        reason: "Tidak ada potongan saat beli, jual, atau transfer.",
      },
      liquidityLock: {
        value: "Tidak dikunci",
        points: 15,
        reason: "Semua token LP masih di wallet dev. Likuiditas bisa ditarik kapan aja, dan koin jadi tidak bisa dijual.",
      },
      topHolders: {
        value: "61%",
        points: 10,
        reason: "Sepuluh wallet memegang 61% koin, di luar pool. Satu saja jual, harga bisa langsung jatuh.",
      },
      dev: {
        value: "14%",
        points: 7,
        reason: "Wallet dev masih memegang 14% dan belum pernah jual.",
      },
      bundle: {
        value: "38%",
        points: 8,
        reason: "Empat wallet membeli 38% di blok yang sama dengan peluncuran, semuanya didanai wallet yang sama.",
      },
      liquidity: {
        value: "$11,4 rb",
        points: 5,
        reason: "Kolam kecil. Jual beberapa ratus dolar saja sudah menggeser harga.",
      },
      volume: {
        value: "64%",
        points: 5,
        reason: "Sekitar 64% volume datang dari 6 wallet yang saling beli dan jual.",
      },
      age: {
        value: "47 menit",
        points: 2,
        reason: "Masih terlalu baru untuk kelihatan polanya.",
      },
      social: {
        value: "X saja",
        points: 2,
        reason: "Cuma ada akun X yang dibuat kemarin. Telegram dan website kosong.",
      },
    },
    market: [
      { label: "Market cap", value: "$47,5 rb" },
      { label: "Likuiditas", value: "$11,4 rb" },
      { label: "Volume 24 jam", value: "$386 rb" },
      { label: "Jumlah holder", value: "312" },
      { label: "Beli / jual", value: "1.904 / 1.377" },
      { label: "Volume mencurigakan", value: "64%" },
      { label: "Umur", value: "47 menit" },
    ],
    supply: { dev: 14, bundle: 38, otherTop: 9, pool: 12, rest: 27 },
    wallets: [
      { address: "Dv1x…contoh", kind: "Dev", firstBuy: "Saat rilis", share: "14,0%" },
      { address: "Bn4q…contoh", kind: "Bundle", firstBuy: "Blok pertama", share: "11,2%" },
      { address: "Bn7t…contoh", kind: "Bundle", firstBuy: "Blok pertama", share: "9,8%" },
      { address: "Bn2k…contoh", kind: "Bundle", firstBuy: "Blok pertama", share: "9,1%" },
      { address: "Bn9w…contoh", kind: "Bundle", firstBuy: "Blok pertama", share: "7,9%" },
      { address: "Hr3p…contoh", kind: "Holder", firstBuy: "31 menit lalu", share: "2,4%" },
      { address: "Ht6b…contoh", kind: "Holder", firstBuy: "28 menit lalu", share: "2,1%" },
      { address: "Hy8g…contoh", kind: "Holder", firstBuy: "35 menit lalu", share: "1,7%" },
      { address: "Hn1f…contoh", kind: "Holder", firstBuy: "19 menit lalu", share: "1,5%" },
      { address: "Hk7u…contoh", kind: "Holder", firstBuy: "12 menit lalu", share: "1,3%" },
    ],
    chart: {
      candles: sampleCandles({ seed: 7, count: 47, start: 0.22, volatility: 0.13, price: 0.0000475 }),
      minutesPerCandle: 1,
      timeframes: [
        { label: "1m", size: 1, count: 47 },
        { label: "5m", size: 5, count: 10 },
      ],
    },
  },
  {
    slug: "oren",
    name: "Kucing Oren",
    ticker: "OREN",
    address: "ORENcontoh222222222222222222222222222222pump",
    age: "9 jam",
    liquidity: "$48,2 rb",
    summary: "Kontraknya cukup bersih, tapi LP cuma dikunci 30 hari dan ada pajak transfer 2%. Perhatikan juga wallet bundle yang masih pegang 12%.",
    price: 0.0002678,
    priceDecimals: 6,
    checks: {
      sellable: {
        value: "Bisa",
        points: 0,
        reason: "Simulasi beli lalu jual berhasil, jadi bukan honeypot saat dicek.",
      },
      mint: {
        value: "Sudah mati",
        points: 0,
        reason: "Mint authority sudah dicabut. Jumlah koin tidak bisa ditambah lagi.",
      },
      freeze: {
        value: "Sudah mati",
        points: 0,
        reason: "Freeze authority sudah dicabut. Dev tidak bisa membekukan saldo wallet kamu.",
      },
      tax: {
        value: "2%",
        points: 4,
        reason: "Setiap transfer dipotong 2%. Beli lalu jual berarti kena dua kali.",
      },
      liquidityLock: {
        value: "Kunci 30 hari",
        points: 8,
        reason: "LP dikunci, tapi cuma 30 hari. Setelah itu dev bisa menariknya.",
      },
      topHolders: {
        value: "34%",
        points: 6,
        reason: "Sepuluh wallet memegang 34% koin, di luar pool.",
      },
      dev: {
        value: "4,1%",
        points: 2,
        reason: "Dev masih memegang 4,1%.",
      },
      bundle: {
        value: "12%",
        points: 4,
        reason: "Tiga wallet yang masuk di blok pertama masih memegang 12%.",
      },
      liquidity: {
        value: "$48,2 rb",
        points: 3,
        reason: "Cukup untuk transaksi kecil. Transaksi besar masih menggeser harga.",
      },
      volume: {
        value: "21%",
        points: 2,
        reason: "Sekitar 21% volume kelihatan berputar di wallet yang sama.",
      },
      age: {
        value: "9 jam",
        points: 1,
        reason: "Sudah lewat jam-jam pertama, tapi belum sehari.",
      },
      social: {
        value: "X, Telegram",
        points: 1,
        reason: "X dan Telegram aktif, belum ada website.",
      },
    },
    market: [
      { label: "Market cap", value: "$267,8 rb" },
      { label: "Likuiditas", value: "$48,2 rb" },
      { label: "Volume 24 jam", value: "$512 rb" },
      { label: "Jumlah holder", value: "1.486" },
      { label: "Beli / jual", value: "3.212 / 2.845" },
      { label: "Volume mencurigakan", value: "21%" },
      { label: "Umur", value: "9 jam" },
    ],
    supply: { dev: 4.1, bundle: 12, otherTop: 17.9, pool: 9, rest: 57 },
    wallets: [
      { address: "Hk3m…contoh", kind: "Holder", firstBuy: "6 jam lalu", share: "4,8%" },
      { address: "Hp8r…contoh", kind: "Holder", firstBuy: "5 jam lalu", share: "4,3%" },
      { address: "Dv5c…contoh", kind: "Dev", firstBuy: "Saat rilis", share: "4,1%" },
      { address: "Bn1y…contoh", kind: "Bundle", firstBuy: "Blok pertama", share: "4,0%" },
      { address: "Bn6e…contoh", kind: "Bundle", firstBuy: "Blok pertama", share: "4,0%" },
      { address: "Bn3h…contoh", kind: "Bundle", firstBuy: "Blok pertama", share: "4,0%" },
      { address: "Hx9a…contoh", kind: "Holder", firstBuy: "7 jam lalu", share: "3,0%" },
      { address: "Hd2s…contoh", kind: "Holder", firstBuy: "3 jam lalu", share: "2,4%" },
      { address: "Hg5k…contoh", kind: "Holder", firstBuy: "4 jam lalu", share: "1,8%" },
      { address: "Hj8m…contoh", kind: "Holder", firstBuy: "2 jam lalu", share: "1,6%" },
    ],
    chart: {
      candles: sampleCandles({ seed: 21, count: 108, start: 0.35, volatility: 0.06, price: 0.0002678 }),
      minutesPerCandle: 5,
      timeframes: [
        { label: "5m", size: 1, count: 48 },
        { label: "15m", size: 3, count: 36 },
      ],
    },
  },
  {
    slug: "payung",
    name: "Payung Teduh Coin",
    ticker: "PAYUNG",
    address: "PAYUNGcontoh3333333333333333333333333333pump",
    age: "12 hari",
    liquidity: "$212 rb",
    summary: "Tanda bahayanya sedikit. LP sudah dibakar, dev sudah tidak pegang koin, dan holder cukup tersebar.",
    price: 0.0015140,
    priceDecimals: 5,
    checks: {
      sellable: {
        value: "Bisa",
        points: 0,
        reason: "Simulasi beli lalu jual berhasil, jadi bukan honeypot saat dicek.",
      },
      mint: {
        value: "Sudah mati",
        points: 0,
        reason: "Mint authority sudah dicabut. Jumlah koin tidak bisa ditambah lagi.",
      },
      freeze: {
        value: "Sudah mati",
        points: 0,
        reason: "Freeze authority sudah dicabut. Dev tidak bisa membekukan saldo wallet kamu.",
      },
      tax: {
        value: "0%",
        points: 0,
        reason: "Tidak ada potongan saat beli, jual, atau transfer.",
      },
      liquidityLock: {
        value: "Dibakar",
        points: 0,
        reason: "Token LP sudah dibakar. Likuiditas tidak bisa ditarik siapa pun.",
      },
      topHolders: {
        value: "19%",
        points: 2,
        reason: "Sepuluh wallet memegang 19% koin, di luar pool.",
      },
      dev: {
        value: "0%",
        points: 0,
        reason: "Dev sudah menjual semua bagiannya di hari ke-3.",
      },
      bundle: {
        value: "3%",
        points: 2,
        reason: "Sisa dua wallet bundle memegang 3%.",
      },
      liquidity: {
        value: "$212 rb",
        points: 1,
        reason: "Cukup tebal untuk ukuran koin kecil.",
      },
      volume: {
        value: "4%",
        points: 1,
        reason: "Hampir tidak ada tanda volume diputar.",
      },
      age: {
        value: "12 hari",
        points: 0,
        reason: "Sudah melewati fase paling rawan setelah rilis.",
      },
      social: {
        value: "Lengkap",
        points: 0,
        reason: "X, Telegram, dan website aktif dan saling menautkan.",
      },
    },
    market: [
      { label: "Market cap", value: "$1,51 jt" },
      { label: "Likuiditas", value: "$212 rb" },
      { label: "Volume 24 jam", value: "$340 rb" },
      { label: "Jumlah holder", value: "8.921" },
      { label: "Beli / jual", value: "2.480 / 2.391" },
      { label: "Volume mencurigakan", value: "4%" },
      { label: "Umur", value: "12 hari" },
    ],
    supply: { dev: 0, bundle: 3, otherTop: 16, pool: 7, rest: 74 },
    wallets: [
      { address: "Hw2n…contoh", kind: "Holder", firstBuy: "9 hari lalu", share: "3,1%" },
      { address: "Hz7v…contoh", kind: "Holder", firstBuy: "11 hari lalu", share: "2,6%" },
      { address: "Hc4j…contoh", kind: "Holder", firstBuy: "7 hari lalu", share: "2,2%" },
      { address: "Hm9s…contoh", kind: "Holder", firstBuy: "4 hari lalu", share: "2,0%" },
      { address: "Hq5d…contoh", kind: "Holder", firstBuy: "8 hari lalu", share: "1,8%" },
      { address: "Hv6r…contoh", kind: "Holder", firstBuy: "6 hari lalu", share: "1,6%" },
      { address: "Bn5q…contoh", kind: "Bundle", firstBuy: "Blok pertama", share: "1,5%" },
      { address: "Bn8z…contoh", kind: "Bundle", firstBuy: "Blok pertama", share: "1,5%" },
      { address: "He4t…contoh", kind: "Holder", firstBuy: "3 hari lalu", share: "1,4%" },
      { address: "Hb1w…contoh", kind: "Holder", firstBuy: "10 hari lalu", share: "1,3%" },
    ],
    chart: {
      candles: sampleCandles({ seed: 33, count: 288, start: 0.3, volatility: 0.045, price: 0.0015140 }),
      minutesPerCandle: 60,
      timeframes: [
        { label: "1j", size: 1, count: 48 },
        { label: "6j", size: 6, count: 48 },
      ],
    },
  },
];
