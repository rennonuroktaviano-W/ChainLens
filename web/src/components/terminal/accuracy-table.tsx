import { accuracyOf, ENOUGH_SIGNALS, type Accuracy } from "@/lib/accuracy";
import { formatChange, formatCount, formatPercent } from "@/lib/format";
import type { SignalKind } from "@/types/coin";
import { HORIZONS, type LoggedSignal } from "@/types/signal-log";
import { SignalBadge } from "./signal-badge";

type RowDefinition = { kind?: SignalKind; expectation: string; score: (accuracy: Accuracy) => number | null; word: string };

const ROWS: readonly RowDefinition[] = [
  { kind: "buy", expectation: "Benar kalau harganya naik", score: ({ rising }) => rising, word: "benar" },
  { kind: "late", expectation: "Benar kalau harganya turun", score: ({ falling }) => falling, word: "benar" },
  { kind: "danger", expectation: "Benar kalau harganya turun", score: ({ falling }) => falling, word: "benar" },
  { kind: "wait", expectation: "Tidak menebak arah harga", score: ({ rising }) => rising, word: "naik" },
  { expectation: "Pembanding untuk sinyal di atas", score: ({ rising }) => rising, word: "naik" },
];

const HEAD = "px-3 max-sm:px-1.5 py-2.5 text-left text-[13px] font-medium text-muted whitespace-nowrap first:pl-5 last:pr-5 max-sm:first:pl-4 max-sm:last:pr-4";
const CELL = "px-3 max-sm:px-1.5 py-3.5 text-left align-top first:pl-5 last:pr-5 max-sm:first:pl-4 max-sm:last:pr-4";

function Result({ accuracy, score, word }: { accuracy: Accuracy; score: number | null; word: string }) {
  const { measured, missing, median } = accuracy;
  const isEnough = measured >= ENOUGH_SIGNALS;
  return (
    <>
      {score === null || median === null ? (
        <span className="text-muted">Belum ada hasil</span>
      ) : (
        <>
          <strong className={`block text-lg leading-tight font-semibold max-sm:text-base ${isEnough ? "" : "text-muted"}`}>
            {formatPercent(score)} {word}
          </strong>
          <span className="block text-[13px] text-soft">Median {formatChange(median)}</span>
          <span className="block text-[13px] text-muted">
            {formatCount(measured)} sinyal{!isEnough && <span className="max-sm:hidden">, masih sedikit</span>}
          </span>
        </>
      )}
      {missing > 0 && <span className="block text-[13px] text-warn">{formatCount(missing)} <span className="max-sm:hidden">harganya </span>hilang</span>}
    </>
  );
}

/** Seberapa sering tiap jenis sinyal benar, di tiap jarak waktu. */
export function AccuracyTable({ signals }: { signals: LoggedSignal[] }) {
  return (
    <div className="overflow-hidden rounded-[10px] bg-panel">
      <table className="w-full table-fixed border-collapse">
        <thead className="border-b border-line">
          <tr>
            <th scope="col" className={`${HEAD} w-[34%] max-sm:w-[37%]`}>Sinyal</th>
            {HORIZONS.map((hours) => (
              <th key={hours} scope="col" className={HEAD}>{hours} jam<span className="max-sm:hidden"> sesudahnya</span></th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map(({ kind, expectation, score, word }) => (
            <tr key={kind ?? "all"} className="border-b border-line last:border-0">
              <th scope="row" className={`${CELL} font-normal`}>
                {kind ? <SignalBadge kind={kind} /> : <span className="font-semibold">Semua koin</span>}
                <span className="mt-1 block text-[13px] text-muted">{expectation}</span>
              </th>
              {HORIZONS.map((hours) => {
                const accuracy = accuracyOf(signals, hours, kind);
                return (
                  <td key={hours} className={CELL}>
                    <Result accuracy={accuracy} score={score(accuracy)} word={word} />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
