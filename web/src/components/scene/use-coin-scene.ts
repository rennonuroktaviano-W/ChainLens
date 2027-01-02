"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import type { CoinScene, SceneFrame, SceneMode } from "./coin-scene";

type Options = {
  mode: SceneMode;
  onFrame?: (frame: SceneFrame) => void;
  /** Dipanggil sekali saat scene siap, atau dengan null kalau WebGL tidak tersedia. */
  onReady?: (scene: CoinScene | null) => void;
};

/** Memasang scene 3D di canvas. Three.js baru diunduh saat komponen ini tampil. */
export function useCoinScene(canvas: RefObject<HTMLCanvasElement | null>, { mode, onFrame, onReady }: Options) {
  const reduced = useReducedMotion();
  const scene = useRef<CoinScene | null>(null);
  const latest = useRef({ mode, onFrame, onReady });

  useEffect(() => {
    latest.current = { mode, onFrame, onReady };
  });

  useEffect(() => {
    let cancelled = false;
    void import("./coin-scene")
      .then(({ createCoinScene }) => {
        if (cancelled || !canvas.current) return;
        scene.current = createCoinScene(canvas.current, {
          mode: latest.current.mode,
          still: reduced,
          onFrame: (frame) => latest.current.onFrame?.(frame),
        });
        latest.current.onReady?.(scene.current);
      })
      .catch(() => latest.current.onReady?.(null));

    const followPointer = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      scene.current?.setPointer((event.clientX / innerWidth) * 2 - 1, 1 - (event.clientY / innerHeight) * 2);
    };
    window.addEventListener("pointermove", followPointer, { passive: true });
    return () => {
      cancelled = true;
      window.removeEventListener("pointermove", followPointer);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [canvas, reduced]);

  useEffect(() => scene.current?.setMode(mode), [mode]);

  return { scene, reduced };
}
