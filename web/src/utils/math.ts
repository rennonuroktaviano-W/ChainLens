export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export const smoothstep = (v: number, from: number, to: number) => {
  const t = clamp((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/** Nilai per tahap scroll. Indeks array sama dengan nomor tahap, di antaranya dihaluskan. */
export const keyframe = (stage: number, values: readonly number[]) => {
  const i = clamp(Math.floor(stage), 0, values.length - 1);
  const next = Math.min(i + 1, values.length - 1);
  return mix(values[i], values[next], smoothstep(stage - i, 0.12, 0.88));
};

/** Acak yang hasilnya selalu sama untuk seed yang sama. */
export const seededRandom = (seed: number) => {
  let value = seed;
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
};
