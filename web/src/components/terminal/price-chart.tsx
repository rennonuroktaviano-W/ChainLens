"use client";

import { useState, type CSSProperties } from "react";
import type { Candle, Coin, Timeframe } from "@/types/coin";

const GRID = [0.1, 0.37, 0.63, 0.9];

function groupCandles(candles: Candle[], { size, count }: Timeframe): Candle[] {
  const grouped: Candle[] = [];
  for (let i = 0; i < candles.length; i += size) {
    const part = candles.slice(i, i + size);
    grouped.push({
      open: part[0].open,
      high: Math.max(...part.map((c) => c.high)),
      low: Math.min(...part.map((c) => c.low)),
      close: part[part.length - 1].close,
      volume: part.reduce((sum, c) => sum + c.volume, 0),
    });
  }
  return grouped.slice(-count);
}

function timeAgo(minutes: number) {
  if (minutes < 60) return `${minutes} menit lalu`;
  return minutes < 2880 ? `${minutes / 60} jam lalu` : `${minutes / 1440} hari lalu`;
}

const percent = (value: number) => `${value.toFixed(3)}%`;

export function PriceChart({ coin }: { coin: Coin }) {
  const { candles, minutesPerCandle, timeframes } = coin.chart;
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);

  const shown = groupCandles(candles, timeframes[active]);
  const top = Math.max(...shown.map((c) => c.high)) * 1.03;
  const bottom = Math.min(...shown.map((c) => c.low)) * 0.97;
  const maxVolume = Math.max(...shown.map((c) => c.volume));
  const y = (price: number) => ((top - price) / (top - bottom)) * 100;
  const usd = (price: number) => `$${price.toFixed(coin.priceDecimals).replace(".", ",")}`;
  const current = shown[hovered ?? shown.length - 1];
  const minutes = Math.min(shown.length * timeframes[active].size, candles.length) * minutesPerCandle;
  const delay = (i: number): CSSProperties => ({ animationDelay: `${(i / shown.length) * 500}ms` });

  return (
    <section className="min-w-0 flex-[999_1_560px] rounded-[10px] bg-panel px-6 py-5">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <h2 className="text-lg font-semibold">Harga</h2>
        <span className="text-[22px] font-bold">{usd(coin.price)}</span>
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
        Buka {usd(current.open)} · Tertinggi {usd(current.high)} · Terendah {usd(current.low)} · Tutup {usd(current.close)}
      </p>

      <div key={active} className="mr-21" onPointerLeave={() => setHovered(null)}>
        <div className="relative h-75">
          {GRID.map((line) => (
            <div key={line} className="absolute inset-x-0 border-t border-line" style={{ top: percent(line * 100) }}>
              <span className="absolute -top-2.25 left-full ml-2 text-xs leading-4.5 text-muted">
                {usd(top - (top - bottom) * line)}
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
          <span>{timeAgo(minutes)}</span>
          <span>sekarang</span>
        </div>
      </div>
    </section>
  );
}
