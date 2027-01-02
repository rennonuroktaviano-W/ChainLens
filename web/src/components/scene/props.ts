import * as THREE from "three";
import { mix, seededRandom, smoothstep } from "@/utils/math";
import { addMesh, addRod, ball, extrude, glossy, vec } from "./toolkit";

/** Objek yang tampil di satu tahap. `offset` negatif saat datang, 0 di tengah, positif saat pergi. */
export type StageProp = { group: THREE.Group; animate: (offset: number, time: number) => void };

const chrome = () => glossy(0xdfe9e7, 0.16, 1);
const grip = () => glossy(0x17282b, 0.35, 0.2);

export const LENS_RADIUS = 1.14;

export function createLens() {
  const group = new THREE.Group();
  const metal = chrome();
  const handle = grip();
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xbff3ea,
    roughness: 0.05,
    metalness: 0,
    transparent: true,
    opacity: 0.1,
    depthWrite: false,
  });
  addMesh(group, new THREE.TorusGeometry(1.2, 0.12, 24, 72), metal);
  addMesh(group, new THREE.TorusGeometry(1.1, 0.04, 12, 72), handle, 0, 0, 0.05);
  addMesh(group, new THREE.CircleGeometry(1.1, 64), glass, 0, 0, 0.02);
  addRod(group, vec(0.9, -0.9), vec(1.16, -1.16), 0.1, metal);
  addRod(group, vec(1.3, -1.3), vec(2.15, -2.15), 0.18, handle);
  return group;
}

function roundedRect(a: number, b: number, r: number) {
  const s = new THREE.Shape();
  s.moveTo(-a + r, -b);
  s.lineTo(a - r, -b);
  s.quadraticCurveTo(a, -b, a, -b + r);
  s.lineTo(a, b - r);
  s.quadraticCurveTo(a, b, a - r, b);
  s.lineTo(-a + r, b);
  s.quadraticCurveTo(-a, b, -a, b - r);
  s.lineTo(-a, -b + r);
  s.quadraticCurveTo(-a, -b, -a + r, -b);
  return s;
}

/** Gembok LP: menutup saat tahapnya sampai di tengah, dan tetes likuiditas ikut berkumpul. */
export function createPadlock(): StageProp {
  const group = new THREE.Group();
  const keyhole = grip();
  addMesh(group, extrude(roundedRect(1.25, 1, 0.34), 0.7, 0.14, 12), glossy(0xf0a03c, 0.28, 0.6), 0, -0.6, 0);
  addMesh(group, new THREE.CylinderGeometry(0.24, 0.24, 0.1, 32), keyhole, 0, -0.48, 0.5).rotation.x = Math.PI / 2;
  addMesh(group, new THREE.BoxGeometry(0.17, 0.5, 0.1), keyhole, 0, -0.78, 0.5);

  const path = new THREE.CurvePath<THREE.Vector3>();
  path.add(new THREE.LineCurve3(vec(-0.78, -0.1), vec(-0.78, 0.8)));
  path.add(new THREE.CubicBezierCurve3(vec(-0.78, 0.8), vec(-0.78, 1.85), vec(0.78, 1.85), vec(0.78, 0.8)));
  path.add(new THREE.LineCurve3(vec(0.78, 0.8), vec(0.78, 0.15)));
  const shackle = addMesh(group, new THREE.TubeGeometry(path, 60, 0.17, 18), chrome());

  const random = seededRandom(11);
  const water = glossy(0x3fb7a6, 0.08, 0.1, { clearcoat: 1 });
  const drops = Array.from({ length: 16 }, () => {
    const mesh = addMesh(group, ball, water);
    mesh.scale.setScalar(0.1 + random() * 0.2);
    return { mesh, angle: random() * 6.28, height: (random() - 0.5) * 2.6, radius: 2 + random() * 0.5, drift: random() };
  });

  return {
    group,
    animate(offset, time) {
      const closed = smoothstep(offset, -0.25, 0.12);
      group.rotation.set(0.12, -0.45 + offset * 1.6 + Math.sin(time * 0.6) * 0.15, 0.05);
      shackle.position.y = (1 - closed) * 0.55;
      shackle.rotation.z = (1 - closed) * 0.12;
      for (const drop of drops) {
        const away = (1 - closed) * (1 + drop.drift * 1.4);
        const angle = drop.angle + time * 0.5;
        drop.mesh.position.set(
          Math.cos(angle) * (drop.radius + away),
          drop.height * mix(1, 0.8, closed) - away * 0.9 - 0.2,
          Math.sin(angle) * (drop.radius * 0.8 + away),
        );
      }
    },
  };
}

const BUNDLES = [
  [1.5, 0.9, 0.5, 0.5],
  [-1.3, 1.1, 0.4, 0.46],
  [-1.2, -1.1, 0.7, 0.44],
  [1.1, -1.3, 0.2, 0.4],
] as const;

/** Jaringan wallet: dev di tengah, bundle tersambung ke dev, holder biasa di luar. */
export function createWallets(): StageProp {
  const group = new THREE.Group();
  const bundle = glossy(0xc2573e, 0.3, 0.1);
  const holder = glossy(0x4d8287, 0.35, 0.1);
  const link = glossy(0xe07a5f, 0.4, 0.2);
  const random = seededRandom(23);
  const nodes: { mesh: THREE.Mesh; size: number; delay: number }[] = [];
  const links: THREE.Mesh[] = [];
  const addNode = (at: THREE.Vector3, size: number, material: THREE.Material) =>
    nodes.push({ mesh: addMesh(group, ball, material, at.x, at.y, at.z), size, delay: at.length() / 12 });

  addNode(vec(0, 0), 0.8, glossy(0xf0583a, 0.25, 0.1));
  for (const [x, y, z, size] of BUNDLES) {
    addNode(vec(x, y, z), size, bundle);
    links.push(addRod(group, vec(0, 0), vec(x, y, z), 0.05, link));
  }
  const count = 42;
  for (let i = 0; i < count; i++) {
    const y = 1 - ((i + 0.5) / count) * 2;
    const angle = i * 2.39996;
    const ring = Math.sqrt(1 - y * y);
    const distance = 2.3 + random() * 0.55;
    addNode(vec(Math.cos(angle) * ring, y, Math.sin(angle) * ring).multiplyScalar(distance), 0.07 + random() * 0.13, holder);
  }

  return {
    group,
    animate(offset, time) {
      group.rotation.set(0.15, offset * 1.5 + time * 0.16, 0);
      for (const node of nodes) {
        node.mesh.scale.setScalar(Math.max(node.size * smoothstep(offset, -0.6 + node.delay, -0.2 + node.delay), 0.001));
      }
      const connected = smoothstep(offset, -0.5, -0.1);
      for (const rod of links) rod.visible = connected > 0.9;
    },
  };
}

const MOVES = [0.7, 0.5, -0.4, 0.8, -0.3, 0.6, 0.5, -0.7, 0.9, 0.6, -0.5];
const FAKE = new Set([3, 6, 8]);

/** Grafik candle 3D. Candle berisi volume palsu cuma berupa rangka. */
export function createCandles(): StageProp {
  const group = new THREE.Group();
  const up = glossy(0x46b9a7, 0.3, 0.15);
  const down = glossy(0xf0694a, 0.3, 0.15);
  const frame = new THREE.LineBasicMaterial({ color: 0xe8f1ef, transparent: true, opacity: 0.75 });
  let level = -1.3;
  const candles = MOVES.map((move, i) => {
    const candle = new THREE.Group();
    const height = Math.abs(move);
    if (FAKE.has(i)) {
      candle.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.47, height + 0.07, 0.43)), frame));
    } else {
      const material = move > 0 ? up : down;
      addMesh(candle, extrude(roundedRect(0.2, height / 2, 0.03), 0.36, 0.035, 3), material);
      addRod(candle, vec(0, -height / 2 - 0.25), vec(0, height / 2 + 0.25), 0.028, material);
    }
    candle.position.set((i - 5) * 0.5, level + move / 2, 0);
    level += move;
    group.add(candle);
    return candle;
  });

  return {
    group,
    animate(offset, time) {
      group.rotation.set(0.16, -0.5 + offset * 0.9 + Math.sin(time * 0.5) * 0.08, 0);
      candles.forEach((candle, i) => {
        candle.scale.y = Math.max(smoothstep(offset, -0.6 + i * 0.035, -0.25 + i * 0.035), 0.001);
      });
    },
  };
}

/** Koin kecil dan debu yang melayang sepanjang halaman. */
export function createAmbience() {
  const group = new THREE.Group();
  const random = seededRandom(41);
  const geometry = new THREE.CylinderGeometry(0.3, 0.3, 0.09, 40);
  const materials = [glossy(0xe8792b, 0.3, 0.6), glossy(0x3d8f8a, 0.3, 0.5), glossy(0xd9b25a, 0.3, 0.6)];
  const coins = Array.from({ length: 20 }, (_, i) => ({
    mesh: addMesh(group, geometry, materials[i % 3]),
    x: (i % 2 ? 1 : -1) * (0.8 + random() * 0.3),
    y: 3.4 - i * 1.75 + random(),
    z: -2 - random() * 6,
    speed: 0.3 + random() * 0.6,
    phase: random() * 6,
  }));

  const count = 360;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) positions.set([(random() - 0.5) * 26, 8 - random() * 46, -9 + random() * 12], i * 3);
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const dust = new THREE.Points(
    dustGeometry,
    new THREE.PointsMaterial({ color: 0x8fc4bf, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false }),
  );
  group.add(dust);

  return {
    group,
    animate(stage: number, time: number, halfWidth: number) {
      for (const coin of coins) {
        const y = coin.y + stage * (2.75 + coin.speed * 2.5) + Math.sin(time * coin.speed + coin.phase) * 0.25;
        coin.mesh.position.set(coin.x * (halfWidth + 2.2), y, coin.z);
        coin.mesh.rotation.set(1.2 + time * coin.speed * 0.6 + stage * 2, coin.phase + time * 0.3, 0.4);
      }
      dust.position.y = stage * 4.5;
    },
  };
}
