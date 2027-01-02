import { SIGNAL_LABEL } from "@/lib/signal";
import type { SignalKind } from "@/types/coin";

const ICON: Record<SignalKind, string> = {
  buy: "M10 16V4.5M5 9.5l5-5 5 5",
  wait: "M7 5v10M13 5v10",
  late: "M10 5v5.2l3.2 2M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z",
  danger: "M10 3.2 18 17H2L10 3.2ZM10 8.5v3.6M10 14.6v.1",
};

const TINT: Record<SignalKind, string> = {
  buy: "bg-ok/15 text-ok",
  wait: "bg-edge/25 text-soft",
  late: "bg-warn/15 text-warn",
  danger: "bg-bad/15 text-bad",
};

export const SIGNAL_SOLID: Record<SignalKind, string> = {
  buy: "bg-ok text-ground",
  wait: "bg-soft text-ground",
  late: "bg-warn text-ground",
  danger: "bg-bad text-ground",
};

export function SignalIcon({ kind, size = 16 }: { kind: SignalKind; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" className="shrink-0">
      <path d={ICON[kind]} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SignalBadge({ kind }: { kind: SignalKind }) {
  return (
    <span className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-sm font-semibold whitespace-nowrap ${TINT[kind]}`}>
      <SignalIcon kind={kind} />
      {SIGNAL_LABEL[kind]}
    </span>
  );
}
