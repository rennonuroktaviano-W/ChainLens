import Link from "next/link";
import { formatDateTime, formatPrice } from "@/lib/format";
import { HORIZONS, type LoggedSignal, type Outcome } from "@/types/signal-log";
import { Change } from "./change";
import { SignalBadge } from "./signal-badge";

const HEAD = "px-3 max-sm:px-1.5 py-2.5 text-right text-[13px] font-medium text-muted whitespace-nowrap";
const CELL = "px-3 max-sm:px-1.5 py-3 text-right whitespace-nowrap";

function OutcomeValue({ outcome }: { outcome: Outcome | undefined }) {
  if (outcome?.status === "measured") return <Change value={outcome.change} />;
  return <span className="text-[13px] text-muted">{outcome?.status === "missing" ? "Hilang" : "Menunggu"}</span>;
}

/** Sinyal terakhir yang tercatat beserta perubahan harganya. */
export function SignalHistory({ signals }: { signals: LoggedSignal[] }) {
  return (
    <div className="overflow-hidden rounded-[10px] bg-panel">
      <table className="w-full border-collapse">
        <thead className="border-b border-line">
          <tr>
            <th scope="col" className={`${HEAD} pl-5! text-left! max-sm:pl-4!`}>Koin</th>
            <th scope="col" className={`${HEAD} text-left! max-sm:hidden`}>Sinyal</th>
            <th scope="col" className={`${HEAD} max-md:hidden`}>Keluar (WIB)</th>
            <th scope="col" className={`${HEAD} max-md:hidden`}>Harga saat itu</th>
            {HORIZONS.map((hours) => (
              <th key={hours} scope="col" className={`${HEAD} last:pr-5 max-sm:last:pr-4`}>{hours} jam</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {signals.map(({ id, address, name, ticker, kind, price, createdAt, outcomes }) => (
            <tr key={id} className="relative border-b border-line last:border-0 hover:bg-raised">
              <th scope="row" className={`${CELL} max-w-0 w-[26%] pl-5! max-sm:w-[46%] text-left! font-normal max-sm:pl-4!`}>
                <Link href={`/terminal/${address}`} className="block after:absolute after:inset-0">
                  <strong className="block truncate font-semibold">{ticker}</strong>
                  <span className="block truncate text-[13px] text-muted">{name}</span>
                </Link>
                <span className="mt-1.5 block sm:hidden"><SignalBadge kind={kind} /></span>
              </th>
              <td className={`${CELL} text-left! max-sm:hidden`}><SignalBadge kind={kind} /></td>
              <td className={`${CELL} text-soft max-md:hidden`}>{formatDateTime(createdAt)}</td>
              <td className={`${CELL} max-md:hidden`}>{formatPrice(price)}</td>
              {HORIZONS.map((hours) => (
                <td key={hours} className={`${CELL} last:pr-5 max-sm:last:pr-4`}>
                  <OutcomeValue outcome={outcomes.find((outcome) => outcome.hours === hours)} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
