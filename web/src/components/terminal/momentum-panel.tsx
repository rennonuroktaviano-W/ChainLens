import { formatPercent, formatUsd } from "@/lib/format";
import type { Momentum, MomentumWindow } from "@/types/coin";
import { Change } from "./change";
import { Panel } from "./panel";

const NAME: Record<MomentumWindow["label"], string> = { "5m": "5 menit", "1j": "1 jam", "6j": "6 jam", "24j": "24 jam" };
const HEAD = "border-b border-edge py-2 text-right text-[13px] font-medium text-muted first:text-left";
const CELL = "border-b border-line py-2.5 text-right group-last:border-0";

export function MomentumPanel({ momentum }: { momentum: Momentum }) {
  return (
    <Panel title="Pergerakan">
      <table className="w-full border-separate border-spacing-0">
        <thead>
          <tr>
            <th scope="col" className={HEAD}>Waktu</th>
            <th scope="col" className={HEAD}>Harga</th>
            <th scope="col" className={HEAD}>Volume</th>
            <th scope="col" className={`${HEAD} w-[38%]`}>Porsi beli</th>
          </tr>
        </thead>
        <tbody>
          {momentum.map(({ label, change, volume, buyShare }) => (
            <tr key={label} className="group">
              <th scope="row" className={`${CELL} text-left! font-normal`}>{NAME[label]}</th>
              <td className={`${CELL} font-semibold`}><Change value={change} /></td>
              <td className={CELL}>{volume === null ? "-" : formatUsd(volume)}</td>
              <td className={CELL}>
                {buyShare === null ? (
                  "-"
                ) : (
                  <span className="flex items-center justify-end gap-3">
                    <span aria-hidden="true" className="relative h-2 w-full max-w-40 overflow-hidden rounded bg-line max-sm:hidden">
                      <span className="absolute inset-y-0 left-0 rounded bg-soft" style={{ width: `${buyShare}%` }} />
                      <span className="absolute inset-y-0 left-1/2 w-0.5 bg-panel" />
                    </span>
                    <span className="w-10">{formatPercent(buyShare)}</span>
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}
