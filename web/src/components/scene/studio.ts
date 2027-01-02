import * as THREE from "three";

type Panel = [x: number, y: number, z: number, w: number, h: number, d: number, color: number, power: number];

const PANELS: Panel[] = [
  [0, 9, 2, 9, 0.2, 5, 0xfff4e6, 9],
  [-9, 2, 3, 0.2, 9, 3, 0xffe2c4, 6],
  [9, 0, 2, 0.2, 10, 2, 0x8fe3d6, 5],
  [3, -8, 4, 6, 0.2, 3, 0x2c6a6c, 3],
  [-3, 4, 11, 5, 1.2, 0.2, 0xffffff, 6],
];

/** Lampu studio dan pantulannya, dibuat di sini supaya tidak perlu unduh gambar. */
export function addStudio(scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(20, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0x0c1c1f, side: THREE.BackSide }),
    ),
  );
  for (const [x, y, z, w, h, d, color, power] of PANELS) {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) }),
    );
    panel.position.set(x, y, z);
    room.add(panel);
  }
  const generator = new THREE.PMREMGenerator(renderer);
  const reflection = generator.fromScene(room, 0.03);
  generator.dispose();
  disposeTree(room);
  scene.environment = reflection.texture;

  const sun = new THREE.DirectionalLight(0xfff0dc, 2);
  sun.position.set(-4, 7, 8);
  const rim = new THREE.PointLight(0xf0694a, 60, 30);
  rim.position.set(6, -4, 2);
  scene.add(sun, rim);
  return () => reflection.dispose();
}

export function disposeTree(root: THREE.Object3D) {
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.LineSegments)) return;
    object.geometry.dispose();
    for (const material of [object.material].flat()) material.dispose();
  });
}
