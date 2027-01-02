"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { SceneFrame } from "@/components/scene/coin-scene";
import { DIVE_MS } from "@/components/scene/timing";
import { useCoinScene } from "@/components/scene/use-coin-scene";
import { SAMPLE_COINS } from "@/data/sample-coins";
import { riskScore } from "@/lib/risk";
import { clamp } from "@/utils/math";
import { FlatCoin } from "./flat-coin";
import { STORY } from "./story";

const LAST_STAGE = STORY.length;
const EXAMPLE_SCORE = riskScore(SAMPLE_COINS[0]);

/** Tahap cerita dari posisi scroll: 0 di layar pertama, naik 1 tiap bagian. */
function stageFromScroll(story: HTMLElement | null) {
  if (!story) return 0;
  const sections = [...story.querySelectorAll("section")];
  if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2 && window.scrollY > 0) return LAST_STAGE;
  const middle = window.scrollY + innerHeight / 2;
  const centers = sections.map((section) => section.offsetTop + section.offsetHeight / 2);
  const next = centers.findIndex((center) => middle < center);
  if (next === 0) return 0;
  if (next === -1) return LAST_STAGE;
  return next - 1 + (middle - centers[next - 1]) / (centers[next] - centers[next - 1]);
}

export function LandingPage() {
  const router = useRouter();
  const canvas = useRef<HTMLCanvasElement>(null);
  const stageLayer = useRef<HTMLDivElement>(null);
  const story = useRef<HTMLElement>(null);
  const texts = useRef<(HTMLDivElement | null)[]>([]);
  const wordLeft = useRef<HTMLSpanElement>(null);
  const wordRight = useRef<HTMLSpanElement>(null);
  const score = useRef<HTMLDivElement>(null);
  const scoreNumber = useRef<HTMLDivElement>(null);
  const [flat, setFlat] = useState(true);
  const [leaving, setLeaving] = useState(false);

  // Dipanggil tiap frame, jadi langsung mengubah style tanpa render ulang React.
  const paint = useCallback(({ stage, x, y, radius, ring }: SceneFrame) => {
    texts.current.forEach((text, i) => {
      if (!text) return;
      const offset = stage - i - 1;
      const opacity = clamp((0.46 - Math.abs(offset)) * 5);
      text.style.opacity = String(opacity);
      text.style.visibility = opacity ? "visible" : "hidden";
      text.style.translate = `0 ${-offset * 90}px`;
    });
    const gone = clamp(stage * 1.8);
    for (const [word, direction] of [
      [wordLeft.current, -1],
      [wordRight.current, 1],
    ] as const) {
      if (!word) continue;
      word.style.opacity = String(1 - gone);
      word.style.translate = `${direction * gone * 180}px 0`;
    }
    if (score.current && scoreNumber.current) {
      score.current.style.opacity = String(clamp((ring - 0.5) * 2));
      score.current.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      scoreNumber.current.style.fontSize = `${radius * 0.72}px`;
      scoreNumber.current.textContent = String(Math.round(EXAMPLE_SCORE * ring));
    }
  }, []);

  const { scene, reduced } = useCoinScene(canvas, {
    mode: "story",
    onFrame: paint,
    onReady: (ready) => {
      setFlat(!ready);
      ready?.setStage(stageFromScroll(story.current));
    },
  });

  useEffect(() => {
    const follow = () => {
      const stage = stageFromScroll(story.current);
      if (scene.current) scene.current.setStage(stage);
      else paint({ stage, x: 0, y: 0, radius: 0, ring: 0 });
      if (stageLayer.current) stageLayer.current.style.setProperty("--flat", String(clamp(1 - stage * 1.8)));
    };
    follow();
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", follow);
    return () => {
      window.removeEventListener("scroll", follow);
      window.removeEventListener("resize", follow);
    };
  }, [paint, scene]);

  useEffect(() => {
    router.prefetch("/terminal");
    // Halaman ini disimpan Next.js saat ditinggal, jadi harus terlihat lagi saat pengguna kembali.
    return () => setLeaving(false);
  }, [router]);

  const enter = () => {
    if (leaving) return;
    if (!scene.current || reduced) {
      router.push("/terminal");
      return;
    }
    setLeaving(true);
    scene.current.dive();
    window.setTimeout(() => router.push("/terminal"), DIVE_MS);
  };

  const start = (
    <button
      type="button"
      onClick={enter}
      className="inline-flex min-h-15 items-center rounded-full bg-ink px-10 text-[19px] font-bold text-ground transition hover:scale-105 hover:bg-white"
    >
      Get started
    </button>
  );

  return (
    <div className={`transition-opacity delay-500 duration-400 ${leaving ? "opacity-0" : ""}`}>
      <div ref={stageLayer} className="pointer-events-none fixed inset-x-0 top-0 h-screen overflow-hidden">
        <h1
          aria-label="ChainLens"
          className="text-[clamp(64px,10vw,190px)] leading-[0.9] font-extrabold tracking-[-0.045em] portrait-view:text-[22vw]"
        >
          <span
            ref={wordLeft}
            aria-hidden="true"
            className="absolute top-[42%] right-[65.5%] -translate-y-1/2 portrait-view:top-[7%] portrait-view:right-auto portrait-view:left-5 portrait-view:translate-y-0"
          >
            Chain
          </span>
          <span
            ref={wordRight}
            aria-hidden="true"
            className="absolute top-[42%] left-[65.5%] -translate-y-1/2 portrait-view:top-[58%] portrait-view:right-5 portrait-view:left-auto portrait-view:translate-y-0"
          >
            Lens
          </span>
        </h1>
        {flat && (
          <FlatCoin className="absolute top-[42%] left-1/2 size-[50vh] -translate-1/2 opacity-(--flat) portrait-view:top-[38%] portrait-view:size-[32vh]" />
        )}
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
        <div ref={score} className="absolute top-0 left-0 text-center opacity-0">
          <div ref={scoreNumber} className="leading-[0.95] font-extrabold tracking-[-0.05em]">
            {EXAMPLE_SCORE}
          </div>
          <div className="text-sm text-soft">koin contoh</div>
        </div>
      </div>

      <main ref={story} className="relative">
        <section className="flex h-screen flex-col items-center justify-end gap-5 px-6 pb-[6vh] text-center">
          <p className="text-[21px] leading-snug">Lihat isi koinnya dulu sebelum beli.</p>
          {start}
        </section>
        {STORY.map((step, i) => {
          const last = i === STORY.length - 1;
          return (
            <section key={step.title} className={last ? "h-[130vh]" : "h-[150vh]"}>
              <div
                className={`sticky top-1/2 w-[46%] -translate-y-1/2 portrait-view:top-[54%] portrait-view:ml-0 portrait-view:w-full portrait-view:translate-y-0 portrait-view:px-6 ${
                  step.side === "right" ? "ml-[52%] pr-[5vw] pl-[2vw]" : "pr-[2vw] pl-[6vw]"
                }`}
              >
                <div
                  ref={(element) => {
                    texts.current[i] = element;
                  }}
                >
                  <h2 className="mb-4.5 text-[clamp(34px,4.4vw,68px)] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance font-stretch-expanded">
                    {step.title}
                  </h2>
                  <p className="max-w-[36ch] text-xl leading-normal text-soft">{step.text}</p>
                  {last && <div className="mt-7">{start}</div>}
                </div>
              </div>
            </section>
          );
        })}
      </main>
      <footer className="relative px-6 pb-8 text-center text-sm text-muted">
        ChainLens. Skor rendah bukan berarti harganya bakal naik.
      </footer>
    </div>
  );
}
