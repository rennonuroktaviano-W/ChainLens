import type { CoinLink } from "@/types/coin";

const LINK = "relative z-10 inline-flex min-h-9 items-center rounded-md border border-line px-2.5 text-sm font-medium hover:border-edge hover:bg-raised";

const labelOf = ({ kind, url }: CoinLink) =>
  kind === "x" ? "X" : kind === "telegram" ? "Telegram" : new URL(url).hostname.replace(/^www\./, "");

/** Website dan medsos yang dicantumkan pembuat koin, ditambah halaman DexScreener. */
export function CoinLinks({ links, address }: { links: CoinLink[]; address: string }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {links.map((link) => (
        <li key={link.kind} className="max-w-full">
          <a href={link.url} target="_blank" rel="noopener noreferrer nofollow" className={`${LINK} max-w-full`}>
            <span className="truncate">{labelOf(link)}</span>
          </a>
        </li>
      ))}
      <li>
        <a href={`https://dexscreener.com/solana/${address}`} target="_blank" rel="noopener noreferrer" className={LINK}>
          DexScreener
        </a>
      </li>
    </ul>
  );
}
