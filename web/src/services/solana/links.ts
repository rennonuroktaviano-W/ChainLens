import type { CoinLink } from "@/types/coin";
import type { DexPair } from "./dexscreener";
import type { JupiterToken } from "./jupiter";

const HOSTS: Partial<Record<CoinLink["kind"], readonly string[]>> = {
  x: ["x.com", "twitter.com"],
  telegram: ["t.me", "telegram.me"],
};

/** Alamatnya diisi bebas oleh pembuat koin, jadi cuma https dan domain yang sesuai yang diterima. */
function cleanUrl(kind: CoinLink["kind"], value: string | undefined) {
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  const host = url.hostname.replace(/^(www|mobile)\./, "");
  if (url.protocol !== "https:" || url.username) return null;
  const allowed = HOSTS[kind];
  return !allowed || allowed.includes(host) ? url.href : null;
}

/** Website dan medsos koin dari Jupiter dan DexScreener. */
export function linksOf(token: JupiterToken | null | undefined, pairs: DexPair[]): CoinLink[] {
  const info = pairs.find((pair) => pair.info)?.info;
  const social = (type: string) => info?.socials?.find((item) => item.type === type)?.url;
  const candidates = [
    { kind: "website", urls: [token?.website, info?.websites?.[0]?.url] },
    { kind: "x", urls: [token?.twitter, social("twitter")] },
    { kind: "telegram", urls: [token?.telegram, social("telegram")] },
  ] as const;
  return candidates.flatMap(({ kind, urls }) => {
    const url = urls.map((value) => cleanUrl(kind, value)).find(Boolean);
    return url ? [{ kind, url }] : [];
  });
}

/** Launchpad tempat koinnya rilis dan apakah sudah pindah ke pool biasa. */
export function originOf(token: JupiterToken | null | undefined) {
  if (!token?.launchpad) return null;
  if (token.graduatedAt) return `${token.launchpad}, sudah lulus`;
  return token.bondingCurve === undefined ? token.launchpad : `${token.launchpad}, kurva ${Math.round(token.bondingCurve)}%`;
}
