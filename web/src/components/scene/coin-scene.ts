import * as THREE from "three";
import { createCoin } from "./coin";
import { clamp, keyframe, mix, smoothstep } from "@/utils/math";
import { createAmbience, createCandles, createLens, createPadlock, createWallets, LENS_RADIUS } from "./props";
import { addStudio, disposeTree } from "./studio";
import { DIVE_MS } from "./timing";

export type SceneFrame = {
  stage: number;
  /** Titik tengah koin di layar, dalam piksel. */
  x: number;
  y: number;
  /** Jari-jari koin di layar, dalam piksel. */
  radius: number;
  ring: number;
};

export type SceneOptions = {
  /** Tanpa gerakan sendiri, untuk pengguna yang mematikan animasi. */
  still: boolean;
  onFrame?: (frame: SceneFrame) => void;
};

export type CoinScene = {
  setStage: (stage: number) => void;
  /** Posisi pointer, -1 sampai 1 dari tengah layar. */
  setPointer: (x: number, y: number) => void;
  /** Kamera masuk ke dalam koin. */
  dive: () => void;
  dispose: () => void;
};

const CAMERA_Z = 14;
const VIEW_HEIGHT = 8.02;

/** Mengembalikan null kalau browser tidak mendukung WebGL. */
export function createCoinScene(canvas: HTMLCanvasElement, options: SceneOptions): CoinScene | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    return null;
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const { still } = options;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  const disposeStudio = addStudio(scene, renderer);
  const lensArea = { value: new THREE.Vector3() };
  const coin = createCoin(lensArea);
  const lens = createLens();
  const padlock = createPadlock();
  const wallets = createWallets();
  const candles = createCandles();
  const ambience = createAmbience();
  scene.add(coin.group, lens, padlock.group, wallets.group, candles.group, ambience.group);

  let stage = 0;
  let targetStage = 0;
  let width = 0;
  let height = 0;
  let pointerX = 0;
  let pointerY = 0;
  let leanX = 0;
  let leanY = 0;
  let request = 0;
  let visible = true;
  let disposed = false;
  let diveStart = 0;
  const startedAt = performance.now();
  const point = new THREE.Vector3();

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight || (clientWidth === width && clientHeight === height)) return;
    width = clientWidth;
    height = clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function layout() {
    const portrait = width / height < 0.85;
    const halfWidth = (VIEW_HEIGHT / 2) * camera.aspect;
    return {
      portrait,
      halfWidth,
      side: portrait ? 0 : Math.min(3.1, halfWidth * 0.46),
      size: portrait ? Math.min(0.66, halfWidth / 2.9) : 1,
      lift: portrait ? 1.55 : 0,
    };
  }

  function placeCoin(q: number, time: number, { portrait, side, size, lift }: ReturnType<typeof layout>) {
    const { group } = coin;
    group.position.set(
      keyframe(q, [0, side, -side, 0, 0, 0, side]),
      keyframe(q, [portrait ? 0.95 : 0.62, lift, lift, 0, 0, 0, lift]),
      keyframe(q, [0, 0, 0, -8, -8, -8, 0]),
    );
    group.scale.setScalar(
      keyframe(q, [portrait ? size * 0.95 : 0.98, 1.12 * size, 0.78 * size, 2.5, 2.7, 2.5, 1.12 * size]),
    );
    const sway = Math.sin(time * 0.7) * 0.22 * (1 - smoothstep(q, 5.3, 6));
    group.rotation.set(
      keyframe(q, [0.05, 0, -0.6, 0.2, -0.2, 0.2, 0]) - leanY * 0.12,
      keyframe(q, [-0.1, -0.3, 0.45, 0.3, -0.3, 0.3, 0]) + sway + leanX * 0.2,
      -keyframe(q, [0, 0, 0, 0.9, 1.8, 2.7, Math.PI * 2]),
    );
  }

  function placeLens(q: number, time: number) {
    const { x, y } = coin.group.position;
    const size = coin.group.scale.x;
    const leaving = smoothstep(q, 1.45, 1.95);
    const sweep = smoothstep(q, 0.3, 0.9) * (1 - leaving);
    const restX = x + (0.95 + Math.sin(time * 0.6) * 0.5) * size + leanX * 1.1;
    const restY = y - (0.6 + Math.cos(time * 0.8) * 0.35) * size + leanY * 0.8;
    const lensX = mix(restX, x + Math.sin(time * 0.9 + q * 3) * 1.05 * size, sweep);
    const lensY = mix(restY, y + Math.cos(time * 0.63) * 0.55 * size, sweep);
    // Lensa lebih dekat ke kamera, jadi posisinya dikecilkan supaya tetap pas di atas koin.
    const nearer = 0.82;
    lens.position.set(lensX * nearer + leaving * 7, lensY * nearer + leaving * 3, 2.5);
    lens.scale.setScalar(size * 0.86);
    lens.rotation.z = Math.sin(time * 0.5) * 0.12 + leaving;
    lens.visible = leaving < 0.998;
  }

  function placeCamera(now: number) {
    const progress = diveStart ? clamp((now - diveStart) / DIVE_MS) : 0;
    const dive = progress ** 3;
    const { x, y } = coin.group.position;
    camera.position.set(mix(leanX * 0.25, x, dive), mix(leanY * 0.15, y, dive), CAMERA_Z - 11.8 * dive);
    camera.lookAt(mix(0, x, dive), mix(0, y, dive), 0);
    camera.updateMatrixWorld();
  }

  /** Lingkaran lensa dalam piksel layar, dipakai shader untuk memotong koin. */
  function updateLensArea() {
    const ratio = renderer.getPixelRatio();
    const toPixel = (v: number, length: number) => ((v + 1) / 2) * length * ratio;
    point.copy(lens.position).project(camera);
    const x = toPixel(point.x, width);
    const y = toPixel(point.y, height);
    point.copy(lens.position);
    point.y += LENS_RADIUS * lens.scale.x;
    point.project(camera);
    lensArea.value.set(x, y, lens.visible ? Math.abs(toPixel(point.y, height) - y) : 0);
  }

  function frame(now: number) {
    request = 0;
    if (disposed) return;
    resize();
    if (!width) return;
    const time = still ? 0 : (now - startedAt) / 1000;
    stage = still ? targetStage : mix(stage, targetStage, 0.09);
    leanX = mix(leanX, pointerX, 0.06);
    leanY = mix(leanY, pointerY, 0.06);
    const q = stage;
    const view = layout();
    const ring = smoothstep(q, 5.2, 5.9);

    placeCoin(q, time, view);
    coin.pose({
      burst: keyframe(q, [0, 0.02, 1, 0.45, 0.45, 0.45, 0.02]),
      dim: smoothstep(q, 2.3, 2.9) * (1 - smoothstep(q, 5.2, 5.8)),
      ring,
      hub: 1 - smoothstep(q, 2.25, 2.75),
      time,
      still,
    });
    placeLens(q, time);
    placeCamera(now);
    updateLensArea();

    [padlock, wallets, candles].forEach((prop, i) => {
      const offset = q - (i + 3);
      const presence = smoothstep(1 - Math.abs(offset), 0.18, 0.72);
      prop.group.visible = presence > 0.002;
      if (!prop.group.visible) return;
      prop.group.position.set(
        i === 1 ? -view.side : view.side,
        view.lift + offset * 5.5 * (1 - presence * 0.75),
        (presence - 1) * 4,
      );
      prop.group.scale.setScalar(presence * view.size);
      prop.animate(offset, time);
      prop.group.rotation.x -= leanY * 0.1;
      prop.group.rotation.y += leanX * 0.2;
    });
    ambience.animate(q, time, view.halfWidth);
    renderer.render(scene, camera);

    if (options.onFrame) {
      point.copy(coin.group.position).project(camera);
      options.onFrame({
        stage,
        x: ((point.x + 1) / 2) * width,
        y: ((1 - point.y) / 2) * height,
        radius: ((coin.group.scale.x * 2.2) / VIEW_HEIGHT) * height,
        ring,
      });
    }
    if (!still && visible && !document.hidden) wake();
  }

  function wake() {
    if (!request && !disposed) request = requestAnimationFrame(frame);
  }

  const visibility = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible) wake();
  });
  visibility.observe(canvas);
  const resizing = new ResizeObserver(wake);
  resizing.observe(canvas);
  document.addEventListener("visibilitychange", wake);
  wake();

  return {
    setStage(next) {
      targetStage = next;
      wake();
    },
    setPointer(x, y) {
      if (still) return;
      pointerX = x;
      pointerY = y;
    },
    dive() {
      diveStart = performance.now();
      wake();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(request);
      visibility.disconnect();
      resizing.disconnect();
      document.removeEventListener("visibilitychange", wake);
      disposeTree(scene);
      disposeStudio();
      renderer.dispose();
    },
  };
}
