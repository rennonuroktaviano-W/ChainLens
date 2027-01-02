"use client";

import { useNow } from "@/hooks/use-now";
import { formatCount } from "@/lib/format";
import type { BoardState } from "@/types/board";
import { useBoard } from "./board-provider";
import { IncomingCoins } from "./incoming-coins";
import { NotificationToggle } from "./notification-toggle";
import { PastSignals } from "./past-signals";
import { SignalCard } from "./signal-card";

function LiveStatus({ isLive, arrivedLastHour, watching, inspected }: { isLive: boolean } & Pick<BoardState, "arrivedLastHour" | "watching" | "inspected">) {
  const counts = [
    { label: "koin masuk sejam terakhir", value: arrivedLastHour },
    { label: "sedang dipantau", value: watching },
    { label: "pengecekan lengkap", value: inspected },
  ];
  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-1.5">
      <p role="status" className={`font-semibold ${isLive ? "text-ok" : "text-warn"}`}>{isLive ? "Live" : "Menyambung lagi…"}</p>
      {counts.map(({ label, value }) => (
        <p key={label} className="text-soft"><strong className="font-semibold text-ink">{formatCount(value)}</strong> {label}</p>
      ))}
      <NotificationToggle />
    </div>
  );
}

function NoSignal({ lastInspected }: Pick<BoardState, "lastInspected">) {
  return (
    <div className="rounded-[10px] bg-panel p-7 max-sm:p-5">
      <p className="text-xl font-semibold">Belum ada koin yang layak beli sekarang</p>
      <p className="mt-1.5 max-w-[62ch] text-soft">Semua koin baru terus dipantau. Begitu ada yang lolos, koinnya langsung muncul di sini tanpa perlu muat ulang.</p>
      {lastInspected && (
        <p className="mt-4 max-w-[62ch] text-sm text-muted">
          Terakhir dicek: <strong className="font-semibold text-soft">{lastInspected.ticker}</strong>. {lastInspected.reason}
        </p>
      )}
    </div>
  );
}

export function SignalBoard() {
  const { board, isLive } = useBoard();
  if (!board) {
    return (
      <div role="status">
        <span className="sr-only">Menyambungkan ke radar koin</span>
        <div aria-hidden="true" className="mb-5 h-6" />
        <div aria-hidden="true" className="h-[520px] rounded-[10px] bg-panel" />
      </div>
    );
  }
  return <LiveBoard board={board} isLive={isLive} />;
}

/** Terpisah karena jamnya baru boleh jalan di browser, setelah data pertama masuk. */
function LiveBoard({ board, isLive }: { board: BoardState; isLive: boolean }) {
  const now = useNow();
  return (
    <>
      <LiveStatus {...board} isLive={isLive && board.connected} />
      <div className="grid grid-cols-[minmax(0,1fr)_320px] items-start gap-4 max-lg:grid-cols-1">
        <div className="grid min-w-0 gap-4">
          {board.signals.length ? (
            <div className="grid grid-cols-2 gap-4 max-xl:grid-cols-1">
              {board.signals.map((signal) => <SignalCard key={signal.address} signal={signal} now={now} />)}
            </div>
          ) : (
            <NoSignal lastInspected={board.lastInspected} />
          )}
          <PastSignals signals={board.pastSignals} now={now} />
        </div>
        <IncomingCoins coins={board.incoming} now={now} />
      </div>
    </>
  );
}
