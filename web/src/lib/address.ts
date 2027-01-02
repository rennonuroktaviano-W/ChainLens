const EVM_ADDRESS = /0x[0-9a-fA-F]{40}/;
const SOLANA_ADDRESS = /[1-9A-HJ-NP-Za-km-z]{32,44}/g;
// DexScreener menulis alamat pool dengan huruf kecil semua di URL-nya.
const DEXSCREENER_URL = /dexscreener\.com\/solana\/([0-9a-zA-Z]{32,44})/i;
const SCANNABLE = /^[0-9a-zA-Z]{32,44}$/;

/** Mengambil alamat Solana dari teks yang ditempel, termasuk link dari DexScreener, Pump.fun, atau Solscan. */
export function parseAddress(input: string): { address: string } | { error: string } {
  const text = input.trim();
  if (!text) return { error: "Isi dulu alamat koinnya." };
  const fromDexScreener = text.match(DEXSCREENER_URL);
  if (fromDexScreener) return { address: fromDexScreener[1] };
  if (EVM_ADDRESS.test(text)) return { error: "Ini alamat Ethereum, BSC, atau Base. ChainLens baru bisa cek koin Solana." };
  const address = text.match(SOLANA_ADDRESS)?.[0];
  return address ? { address } : { error: "Ini bukan alamat Solana. Salin lagi alamat lengkapnya, biasanya 32 sampai 44 karakter." };
}

export const isScannable = (address: string) => SCANNABLE.test(address);

export const shortenAddress = (address: string, tail = 4) => `${address.slice(0, tail)}…${address.slice(-tail)}`;
