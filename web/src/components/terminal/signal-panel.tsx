import { formatChange, formatClock, formatMultiple, formatPrice, formatUsd } from "@/lib/format";
import { SIGNAL_LABEL } from "@/lib/signal";
import type { Potential, Signal, SignalCondition, SignalKind } from "@/types/coin";
import { PlanLevels } from "./plan-levels";
import { SIGNAL_SOLID, SignalIcon } from "./signal-badge";

function ConditionIcon({ passed }: { passed: SignalCondition["passed"] }) {
  const [label, path, tone] =
    passed === null
      ? ["Tidak ada data", "M5 10h10", "text-muted"]
      : passed
        ? ["Terpenuhi", "M4 10.5 8.2 15 16 5.5", "text-ok"]
        : ["Belum terpenuhi", "M5 5 15 15M15 5 5 15", "text-bad"];
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" role="img" aria-label={label} className={`mt-0.5 shrink-0 ${tone}`}>
      <path d={path} stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type Props = { signal: Signal; price: number | null; marketCap: number | null; checkedAt: number };

const PLAN_NOTE: Record<SignalKind, string> = {
  buy: "Patokan dari aturan tetap. Di koin yang likuiditasnya kecil, harga jual aslinya bisa lebih rendah dari stop loss.",
  wait: "Belum waktunya masuk. Patokan ini dihitung dari harga sekarang, dan ikut berubah sampai sinyal belinya keluar.",
  late: "Sudah telat untuk masuk. Patokan ini buat yang sudah pegang.",
  danger: "Jangan masuk. Patokan ini cuma buat yang sudah terlanjur pegang, dan stop loss-nya bisa saja tidak sempat terjual.",
};

function PotentialTarget({ potential }: { potential: Potential }) {
  return (
    <section className="mt-4 rounded-lg bg-ground px-4 py-3.5">
      <h3 className="text-[13px] text-muted">Target multi-bagger</h3>
      {potential.found ? (
        <>
          <p className="mt-0.5 text-2xl leading-tight font-bold tracking-tight text-ok">{formatMultiple(potential.multiple)} ke MC {formatUsd(potential.marketCap)}</p>
          <p className="font-semibold">{formatChange((potential.multiple - 1) * 100)} dari sekarang, di harga {formatPrice(potential.price)}</p>
          <p className="mt-1.5 text-[13px] text-muted">
            Skenario kalau pembelian bersih {formatUsd(potential.netBuyPerHour)} per jam bertahan sejam lagi. Begitu lajunya turun, targetnya ikut turun.
          </p>
        </>
      ) : (
        <p className="mt-0.5"><strong className="font-semibold">Belum ada.</strong> <span className="text-soft">{potential.reason}</span></p>
      )}
    </section>
  );
}

/** Sinyal koin beserta syarat yang dipakai untuk menentukannya. */
export function SignalPanel({ signal, price, marketCap, checkedAt }: Props) {
  const { kind, reason, conditions, plan, potential } = signal;
  const met = conditions.filter(({ passed }) => passed).length;
  return (
    <section aria-label="Sinyal" className="overflow-hidden rounded-[10px] bg-panel">
      <div className={`flex items-center gap-3 px-6 py-4 max-sm:px-4 ${SIGNAL_SOLID[kind]}`}>
        <SignalIcon kind={kind} size={30} />
        <h2 className="text-[28px] leading-none font-bold tracking-tight">{SIGNAL_LABEL[kind]}</h2>
      </div>
      <div className="px-6 py-4 max-sm:px-4">
        <p className="text-base">{reason}</p>
        {!plan && <p className="mt-3 text-[13px] text-muted">Stop loss dan TP tidak ditampilkan karena {price === null ? "harganya belum ada" : "koinnya kemungkinan tidak bisa dijual"}.</p>}
        {plan && price !== null && (
          <div className="mt-3 [&_dl]:grid-cols-2">
            <PlanLevels plan={plan} entryPrice={price} entryMarketCap={marketCap} entryLabel={kind === "buy" ? "Masuk" : "Harga sekarang"} />
            <p className={`mt-2 text-[13px] ${kind === "danger" ? "text-bad" : "text-muted"}`}>{PLAN_NOTE[kind]}</p>
          </div>
        )}
        <PotentialTarget potential={potential} />
        <h3 className="mt-4 mb-1 font-semibold">
          Syarat layak beli <span className="font-normal text-muted">{met} dari {conditions.length} terpenuhi</span>
        </h3>
        <ul>
          {conditions.map(({ label, value, passed }) => (
            <li key={label} className="flex gap-2.5 border-b border-line py-2 text-sm last:border-0">
              <ConditionIcon passed={passed} />
              <span className="min-w-0 flex-1">{label}</span>
              <span className="max-w-[45%] text-right text-muted">{value}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[13px] text-muted">Dihitung pukul {formatClock(checkedAt)}, diperbarui otomatis tiap menit.</p>
      </div>
    </section>
  );
}
