import * as THREE from "three";
import { CHECKS } from "@/data/checks";
import type { CheckId } from "@/types/coin";
import { clamp, mix, seededRandom } from "@/utils/math";
import { addMesh, addRod, ball, extrude, glossy, insideLens, outsideLens, vec, xray, type LensUniform } from "./toolkit";

const ORANGE = new THREE.Color(0xe8792b);
const DIM = new THREE.Color(0x12292d);
const STATUS_COLOR = { ok: 0x4fc3b1, warn: 0xf2c35e, bad: 0xff5a3a } as const;
const RING_COLOR = { ok: 0x37575b, warn: 0xf2c35e, bad: 0xf0583a } as const;

/** Warna potongan koin di animasi. Cuma hiasan, bukan hasil pengecekan koin tertentu. */
const WEDGE_STATUS: Record<CheckId, keyof typeof STATUS_COLOR> = {
  sellable: "ok",
  mint: "bad",
  freeze: "ok",
  tax: "ok",
  liquidityLock: "bad",
  topHolders: "bad",
  dev: "bad",
  bundle: "bad",
  liquidity: "bad",
  volume: "bad",
  age: "bad",
  social: "warn",
};

/** Satu potong koin untuk tiap pengecekan. Lebarnya mengikuti bobot pengecekan itu. */
function createWedges(coin: THREE.Group, lens: LensUniform) {
  const random = seededRandom(5);
  let start = 0;
  return CHECKS.map((check) => {
    const gap = 0.045;
    const from = Math.PI / 2 - (start / 100) * Math.PI * 2 - gap;
    const to = Math.PI / 2 - ((start + check.max) / 100) * Math.PI * 2 + gap;
    start += check.max;

    const shape = new THREE.Shape();
    shape.absarc(0, 0, 2.2, from, to, true);
    shape.absarc(0, 0, 1.62, to, from, false);
    const geometry = extrude(shape, 0.4, 0.045, 28);
    const status = WEDGE_STATUS[check.id];
    const material = outsideLens(glossy(0xe8792b, 0.3, 0.55), lens);

    const group = new THREE.Group();
    addMesh(group, geometry, material);
    addMesh(group, geometry, xray(STATUS_COLOR[status], 1.6, lens));
    coin.add(group);
    return { group, material, angle: (from + to) / 2, ringColor: new THREE.Color(RING_COLOR[status]), spread: random() };
  });
}

function catHead() {
  const s = new THREE.Shape();
  s.moveTo(-0.98, 0.95);
  s.quadraticCurveTo(-0.86, 1.12, -0.7, 1);
  s.lineTo(-0.36, 0.72);
  s.quadraticCurveTo(0, 0.82, 0.36, 0.72);
  s.lineTo(0.7, 1);
  s.quadraticCurveTo(0.86, 1.12, 0.98, 0.95);
  s.quadraticCurveTo(1.12, 0.4, 1.08, -0.1);
  s.bezierCurveTo(1.02, -0.75, 0.5, -0.98, 0, -0.98);
  s.bezierCurveTo(-0.5, -0.98, -1.02, -0.75, -1.08, -0.1);
  s.quadraticCurveTo(-1.12, 0.4, -0.98, 0.95);
  return extrude(s, 0.16, 0.09, 24);
}

/** Bagian tengah koin dengan muka kucing. Lewat kaca pembesar, matanya ternyata silang. */
function createMascot(coin: THREE.Group, lens: LensUniform) {
  const hub = new THREE.Group();
  coin.add(hub);
  const solid = (color: number, roughness: number, metalness: number) => outsideLens(glossy(color, roughness, metalness), lens);
  const dark = solid(0x2a1510, 0.15, 0);
  const stripe = solid(0xc9571d, 0.4, 0.2);
  const glint = outsideLens(new THREE.MeshBasicMaterial({ color: 0xffffff }), lens);

  const circle = new THREE.Shape();
  circle.absarc(0, 0, 1.5, 0, Math.PI * 2);
  const discGeometry = extrude(circle, 0.26, 0.05, 48);
  const headGeometry = catHead();
  addMesh(hub, discGeometry, solid(0xf39a3e, 0.34, 0.5));
  addMesh(hub, headGeometry, solid(0xffb765, 0.42, 0.25), 0, 0, 0.24);

  const eyes = [-0.44, 0.44].map((x) => {
    const eye = addMesh(hub, ball, dark, x, 0.02, 0.4);
    eye.scale.set(0.17, 0.23, 0.1);
    addMesh(hub, ball, glint, x + 0.05, 0.11, 0.5).scale.setScalar(0.045);
    return eye;
  });
  addMesh(hub, ball, solid(0xe8604a, 0.3, 0), 0, -0.26, 0.42).scale.set(0.11, 0.075, 0.08);
  for (const side of [-1, 1]) {
    const smile = new THREE.QuadraticBezierCurve3(vec(0, -0.34, 0.42), vec(0.12 * side, -0.58, 0.44), vec(0.3 * side, -0.4, 0.42));
    addMesh(hub, new THREE.TubeGeometry(smile, 14, 0.028, 8), dark);
    addRod(hub, vec(0.62 * side, -0.24, 0.42), vec(0.98 * side, -0.16, 0.42), 0.02, dark);
    addRod(hub, vec(0.62 * side, -0.38, 0.42), vec(0.92 * side, -0.42, 0.42), 0.02, dark);
  }
  for (const x of [-0.24, 0, 0.24]) {
    addRod(hub, vec(x, 0.62 - Math.abs(x) * 0.2, 0.38), vec(x * 0.8, 0.4, 0.4), 0.045, stripe);
  }

  const hollow = xray(0x4fc3b1, 2.2, lens);
  const cross = insideLens(new THREE.MeshBasicMaterial({ color: 0xff5a3a }), lens);
  addMesh(hub, headGeometry, hollow, 0, 0, 0.24);
  addMesh(hub, discGeometry, hollow);
  for (const x of [-0.44, 0.44]) {
    addRod(hub, vec(x - 0.16, -0.14, 0.46), vec(x + 0.16, 0.18, 0.46), 0.045, cross);
    addRod(hub, vec(x - 0.16, 0.18, 0.46), vec(x + 0.16, -0.14, 0.46), 0.045, cross);
  }
  addRod(hub, vec(-0.3, -0.5, 0.46), vec(0.3, -0.5, 0.46), 0.04, cross);
  return { hub, eyes };
}

export type CoinPose = {
  /** 0 utuh, 1 terpecah penuh. */
  burst: number;
  /** 1 saat koin jadi latar di belakang objek lain. */
  dim: number;
  /** 1 saat potongan sudah jadi cincin skor. */
  ring: number;
  /** Ukuran bagian tengah, 0 sampai 1. */
  hub: number;
  time: number;
  still: boolean;
};

export function createCoin(lens: LensUniform) {
  const group = new THREE.Group();
  const wedges = createWedges(group, lens);
  const { hub, eyes } = createMascot(group, lens);

  return {
    group,
    pose({ burst, dim, ring, hub: hubSize, time, still }: CoinPose) {
      wedges.forEach((wedge, i) => {
        const distance = burst * (0.9 + wedge.spread * 0.7);
        const depth = burst * (wedge.spread - 0.5) * 2.4 + Math.sin(time + i) * 0.06 * burst;
        wedge.group.position.set(Math.cos(wedge.angle) * distance, Math.sin(wedge.angle) * distance, depth);
        wedge.group.rotation.set(burst * (wedge.spread - 0.5) * 0.9, burst * Math.sin(time * 0.5 + i) * 0.35, 0);
        wedge.material.color.copy(ORANGE).lerp(DIM, dim).lerp(wedge.ringColor, ring);
        wedge.material.metalness = mix(0.55, 0.15, Math.max(dim, ring));
        // Saat jadi latar, pantulannya diredupkan supaya teks di atasnya tetap terbaca.
        wedge.material.roughness = mix(0.3, 0.9, dim);
        wedge.material.clearcoat = 0.7 * (1 - dim);
      });
      hub.visible = hubSize > 0.002;
      hub.scale.setScalar(Math.max(hubSize, 0.001));
      hub.position.z = burst * 0.9 * (1 - dim);
      const open = still ? 1 : 1 - Math.pow(clamp(Math.sin(time * 1.3)), 60) * 0.9;
      for (const eye of eyes) eye.scale.y = 0.23 * open;
    },
  };
}
