import { PLAN_RULES } from "@/lib/signal";
import { formatCount, formatPercent } from "@/lib/format";
import type { LoggedSignal, PlanResult } from "@/types/signal-log";

/** Dengan target sekian kali stop loss, persen kena TP di atas angka ini baru menghasilkan untung. */
const BREAK_EVEN = 100 / (1 + PLAN_RULES.targets[0]);

const PARTS: readonly { result: PlanResult; label: string; color: string }[] = [
  { result: "target", label: "Kena TP 1 duluan", color: "bg-ok" },
  { result: "stop", label: "Kena stop loss duluan", color: "bg-bad" },
  { result: "open", label: "Belum kena dua-duanya", color: "bg-edge" },
];

/** Seberapa sering sinyal beli kena target sebelum stop loss. */
export function PlanResults({ signals }: { signals: LoggedSignal[] }) {
  const countOf = (result: PlanResult) => signals.filter(({ planResult }) => planResult === result).length;
  const closed = countOf("target") + countOf("stop");
  const total = closed + countOf("open");
  return (
    <section className="mb-4 rounded-[10px] bg-panel px-5 py-4 max-sm:px-4">
      <h2 className="text-lg font-semibold">TP 1 atau stop loss duluan</h2>
      {total ? (
        <>
          <p className="mt-1 text-soft">
            {closed ? `${formatPercent((countOf("target") / closed) * 100)} dari ${formatCount(closed)} sinyal yang selesai kena TP 1 duluan. ` : "Belum ada sinyal beli yang selesai. "}
            Titik impasnya {formatPercent(BREAK_EVEN)}, belum termasuk biaya transaksi.
          </p>
          <div aria-hidden="true" className="mt-3 flex h-3 gap-0.5 overflow-hidden rounded">
            {PARTS.filter(({ result }) => countOf(result)).map(({ result, color }) => (
              <div key={result} className={color} style={{ flex: `${countOf(result)} 0 0%` }} />
            ))}
          </div>
          <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5">
            {PARTS.map(({ result, label, color }) => (
              <li key={result} className="inline-flex items-center gap-2">
                <span className={`size-3 rounded-xs ${color}`} />
                {label} <strong className="font-semibold">{formatCount(countOf(result))}</strong>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-1 text-soft">Belum ada sinyal layak beli yang tercatat.</p>
      )}
    </section>
  );
}
