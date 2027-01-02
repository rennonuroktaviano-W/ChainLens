import { STATUS_LABEL } from "@/lib/risk";
import type { Check, CheckId, CheckStatus } from "@/types/coin";
import { Panel } from "./panel";
import { STATUS_TEXT } from "./status-style";

const ICON: Record<CheckStatus, string> = {
  ok: "M4 10.5 8.2 15 16 5.5",
  warn: "M10 3.5V11M10 15.8V16",
  bad: "M5 5 15 15M15 5 5 15",
  unknown: "M7 7.2a3 3 0 1 1 4.6 2.6c-1 .6-1.6 1.1-1.6 2.2M10 15.8V16",
};

type Props = { checks: Check[]; selected: CheckId; onSelect: (id: CheckId) => void };

export function CheckList({ checks, selected, onSelect }: Props) {
  return (
    <Panel title="Semua pengecekan" className="flex-[1_1_380px]">
      {checks.map((check) => (
        <button
          key={check.id}
          type="button"
          aria-pressed={check.id === selected}
          onClick={() => onSelect(check.id)}
          className={`grid min-h-11 w-full grid-cols-[22px_minmax(0,1fr)_auto] items-center gap-2.5 border-b border-line px-1.5 py-1 text-left last:border-0 hover:bg-raised ${
            check.id === selected ? "bg-raised" : ""
          }`}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" role="img" aria-label={STATUS_LABEL[check.status]} className={STATUS_TEXT[check.status]}>
            <path d={ICON[check.status]} stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>{check.label}</span>
          <span className="text-right font-semibold">{check.value}</span>
        </button>
      ))}
    </Panel>
  );
}
