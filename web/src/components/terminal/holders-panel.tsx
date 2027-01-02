import type { Coin } from "@/types/coin";
import { Panel } from "./panel";

const PARTS = [
  { key: "dev", label: "Dev", color: "bg-bad" },
  { key: "bundle", label: "Bundle", color: "bg-[#b0503c]" },
  { key: "otherTop", label: "Sisa 10 teratas", color: "bg-warn" },
  { key: "pool", label: "Pool likuiditas", color: "bg-[#5e9aa0]" },
  { key: "rest", label: "Holder lain", color: "bg-[#36575b]" },
] as const;

const HEAD = "border-b border-edge py-2 pr-2 text-left text-[13px] font-medium text-muted last:pr-0 last:text-right";
const CELL = "border-b border-line py-2.5 pr-2 text-left font-normal group-last:border-0";

export function HoldersPanel({ coin }: { coin: Coin }) {
  return (
    <Panel title="Siapa yang pegang koinnya" className="flex-[999_1_560px]">
      <div aria-hidden="true" className="mt-3.5 flex h-9 origin-left animate-grow-x gap-0.5 overflow-hidden rounded">
        {PARTS.filter(({ key }) => coin.supply[key] > 0).map(({ key, color }) => (
          <div key={key} className={color} style={{ width: `${coin.supply[key]}%` }} />
        ))}
      </div>
      <ul className="mt-3 mb-4.5 flex flex-wrap gap-x-5.5 gap-y-2">
        {PARTS.map(({ key, label, color }) => (
          <li key={key} className="inline-flex items-center gap-2">
            <span className={`size-3 rounded-xs ${color}`} />
            {label} <strong className="font-semibold">{String(coin.supply[key]).replace(".", ",")}%</strong>
          </li>
        ))}
      </ul>
      <div className="overflow-x-auto">
        <table className="w-full table-fixed border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              <th scope="col" className={`w-[34%] ${HEAD}`}>10 wallet terbesar</th>
              <th scope="col" className={`w-[24%] ${HEAD}`}>Jenis</th>
              <th scope="col" className={`w-[26%] ${HEAD}`}>Beli pertama</th>
              <th scope="col" className={`w-[16%] ${HEAD}`}>Porsi</th>
            </tr>
          </thead>
          <tbody>
            {coin.wallets.map((wallet) => (
              <tr key={wallet.address} className="group">
                <th scope="row" className={`font-mono break-words ${CELL}`}>{wallet.address}</th>
                <td className={CELL}>{wallet.kind}</td>
                <td className={CELL}>{wallet.firstBuy}</td>
                <td className={`${CELL} pr-0! text-right! font-semibold!`}>{wallet.share}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
