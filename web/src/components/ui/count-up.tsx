"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const DURATION_MS = 1100;

/** Angka yang naik dari nol saat pertama tampil. */
export function CountUp({ value }: { value: number }) {
  const element = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const target = element.current;
    if (!target || reduced) return;
    let request = 0;
    const startedAt = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, now - startedAt) / DURATION_MS);
      target.textContent = String(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(request);
      target.textContent = String(value);
    };
  }, [reduced, value]);

  return <span ref={element}>{value}</span>;
}
