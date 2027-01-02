import { SAMPLE_COINS } from "@/data/sample-coins";

/** Mencari koin contoh dari alamat, ticker, atau namanya. */
export function findCoin(query: string) {
  const wanted = query.trim().toLowerCase();
  return SAMPLE_COINS.find((coin) =>
    [coin.slug, coin.address, coin.ticker, coin.name].some((value) => value.toLowerCase() === wanted),
  );
}
