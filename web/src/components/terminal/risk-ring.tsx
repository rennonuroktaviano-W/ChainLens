import { CountUp } from "@/components/ui/count-up";
import type { Check, CheckId, CheckStatus, Verdict } from "@/types/coin";
import { STATUS_TEXT } from "./status-style";

const STROKE: Record<CheckStatus, string> = { ok: "stroke-ok", warn: "stroke-warn", bad: "stroke-bad", unknown: "stroke-edge" };

/** Busur searah jarum jam. Posisi dalam persen lingkaran, mulai dari atas. */
function arc(radius: number, from: number, to: number) {
  const point = (percent: number) => {
    const angle = (percent / 100) * Math.PI * 2 - Math.PI / 2;
    return `${(200 + radius * Math.cos(angle)).toFixed(2)} ${(200 + radius * Math.sin(angle)).toFixed(2)}`;
  };
  return `M${point(from)}A${radius} ${radius} 0 0 1 ${point(to)}`;
}

type Props = {
  checks: Check[];
  score: number;
  verdict: Verdict;
  selected: CheckId;
  onSelect: (id: CheckId) => void;
};

/** Panjang tiap busur sama dengan bobotnya, bagian berwarna sama dengan poin risikonya. */
export function RiskRing({ checks, score, verdict, selected, onSelect }: Props) {
  const gap = 0.28;
  const starts = checks.map((_, i) => checks.slice(0, i).reduce((sum, check) => sum + check.max, 0));

  return (
    <div className="relative mx-auto max-w-100 min-w-0 flex-[1_1_300px] self-start">
      <svg viewBox="0 0 400 400" role="img" aria-label={`Skor risiko ${score} dari 100, ${verdict.label}`} className="block w-full">
        {checks.map((check, i) => {
          const from = starts[i] + gap;
          const to = starts[i] + check.max - gap;
          return (
            <g key={check.id} fill="none" onClick={() => onSelect(check.id)} className="cursor-pointer">
              <path d={arc(168, from, to)} strokeWidth="34" className="stroke-line" />
              {check.points === null && (
                <path d={arc(168, from, to)} strokeWidth="34" strokeDasharray="3 5" className={STROKE.unknown} />
              )}
              {check.points !== null && check.points > 0 && (
                <path
                  d={arc(168, from, from + (to - from) * (check.points / check.max))}
                  strokeWidth="34"
                  pathLength="1"
                  strokeDasharray="1"
                  className={`animate-draw ${STROKE[check.status]}`}
                />
              )}
              {check.id === selected && <path d={arc(192, from, to)} strokeWidth="5" className="stroke-ink" />}
            </g>
          );
        })}
      </svg>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[13px] text-muted">Skor risiko</span>
        <span className="text-[92px] leading-none font-bold tracking-[-0.04em]">
          <CountUp value={score} />
        </span>
        <span className={`text-[19px] font-semibold ${STATUS_TEXT[verdict.status]}`}>{verdict.label}</span>
      </div>
    </div>
  );
}
