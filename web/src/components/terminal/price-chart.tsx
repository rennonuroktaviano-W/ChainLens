"use client";

import { useState, type CSSProperties } from "react";
import { formatDuration, formatPrice, formatUsd } from "@/lib/format";
import type { Candle, Coin, Timeframe } from "@/types/coin";
import { Panel } from "./panel";

const GRID = [0.1, 0.37, 0.63, 0.9];

/** Menggabungkan candle ke rentang waktu yang lebih besar. Menit tanpa transaksi memang tidak punya candle. */
function groupCandles(candles: Candle[], { minutes, count }: Timeframe): Candle[] {
  const grouped = new Map<number, Candle>();
  for (const candle of candles) {
    const time = Math.floor(candle.time / (minutes * 60)) * minutes * 60;
    const group = grouped.get(time);
    if (!group) {
      grouped.set(time, { ...candle, time });
      continue;
    }
    group.high = Math.max(group.high, candle.high);
    group.low = Math.min(group.low, candle.low);
    group.close = candle.close;
    group.volume += candle.volume;
  }
  return [...grouped.values()].slice(-count);
}

const percent = (value: number) => `${value.toFixed(3)}%`;

export function PriceChart({ coin }: { coin: Coin }) {
  if (coin.chart) return <Chart chart={coin.chart} price={coin.price} checkedAt={coin.checkedAt} />;
  return (
    <Panel title="Harga" className="flex-[999_1_560px]">
      {coin.price !== null && <p className="text-[22px] font-bold">{formatPrice(coin.price)}</p>}
      <p className="text-muted">Grafiknya belum tersedia di GeckoTerminal. Coba cek lagi beberapa saat lagi.</p>
    </Panel>
  );
}

type ChartProps = { chart: NonNullable<Coin["chart"]>; price: number | null; checkedAt: number };

function Chart({ chart: { candles, timeframes }, price, checkedAt }: ChartProps) {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);

  const shown = groupCandles(candles, timeframes[active]);
  const top = Math.max(...shown.map((c) => c.high)) * 1.03;
  const bottom = Math.min(...shown.map((c) => c.low)) * 0.97;
  const maxVolume = Math.max(...shown.map((c) => c.volume)) || 1;
  const y = (price: number) => ((top - price) / (top - bottom)) * 100;
  const current = shown[hovered ?? shown.length - 1];
  const ago = (time: number) => `${formatDuration(checkedAt - time * 1000)} lalu`;
  const last = shown[shown.length - 1].time;
  const isLive = checkedAt - last * 1000 < timeframes[active].minutes * 120_000;
  const delay = (i: number): CSSProperties => ({ animationDelay: `${(i / shown.length) * 500}ms` });

  return (
    <section className="min-w-0 flex-[999_1_560px] rounded-[10px] bg-panel px-6 py-5">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <h2 className="text-lg font-semibold">Harga</h2>
        <span className="text-[22px] font-bold">{formatPrice(price ?? current.close)}</span>
        <div className="ml-auto flex gap-1">
          {timeframes.map((timeframe, i) => (
            <button
              key={timeframe.label}
              type="button"
              aria-pressed={i === active}
              onClick={() => {
                setActive(i);
                setHovered(null);
              }}
              className={`h-11 min-w-13 rounded-md font-semibold hover:bg-raised ${i === active ? "bg-line" : ""}`}
            >
              {timeframe.label}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-0.5 mb-3 min-h-10 text-[13px] text-muted">
        Buka {formatPrice(current.open)} · Tertinggi {formatPrice(current.high)} · Terendah {formatPrice(current.low)} · Tutup{" "}
        {formatPrice(current.close)} · Volume {formatUsd(current.volume)}
      </p>

      <div key={active} className="mr-24" onPointerLeave={() => setHovered(null)}>
        <div className="relative h-75">
          {GRID.map((line) => (
            <div key={line} className="absolute inset-x-0 border-t border-line" style={{ top: percent(line * 100) }}>
              <span className="absolute -top-2.25 left-full ml-2 text-xs leading-4.5 text-muted">
                {formatPrice(top - (top - bottom) * line)}
              </span>
            </div>
          ))}
          {shown.map((candle, i) => {
            const color = candle.close >= candle.open ? "bg-ok" : "bg-bad";
            return (
              <div
                key={i}
                onPointerEnter={() => setHovered(i)}
                className={`absolute inset-y-0 ${hovered === i ? "bg-raised" : ""}`}
                style={{ left: percent((i / shown.length) * 100), width: percent(100 / shown.length) }}
              >
                <div className="absolute inset-0 origin-bottom animate-grow-y" style={delay(i)}>
                  <div
                    className={`absolute left-1/2 w-px ${color}`}
                    style={{ top: percent(y(candle.high)), height: percent(y(candle.low) - y(candle.high)) }}
                  />
                  <div
                    className={`absolute inset-x-[18%] min-h-0.5 rounded-[1px] ${color}`}
                    style={{
                      top: percent(y(Math.max(candle.open, candle.close))),
                      height: percent(Math.abs(y(candle.open) - y(candle.close))),
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="relative mt-3.5 flex h-14 items-end">
          {shown.map((candle, i) => (
            <div
              key={i}
              onPointerEnter={() => setHovered(i)}
              className="mx-px flex-1 origin-bottom animate-grow-y bg-edge"
              style={{ height: percent((candle.volume / maxVolume) * 100), ...delay(i) }}
            />
          ))}
          <span className="absolute bottom-0 left-full ml-2 text-xs text-muted">Volume</span>
        </div>
        <div className="mt-1.5 flex justify-between text-xs text-muted">
          <span>{ago(shown[0].time)}</span>
          <span>{isLive ? "sekarang" : ago(last)}</span>
        </div>
      </div>
    </section>
  );
}
