import * as THREE from "three";

export type LensUniform = { value: THREE.Vector3 };

export const vec = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

export const ball = new THREE.SphereGeometry(1, 28, 20);

export function glossy(
  color: number,
  roughness: number,
  metalness: number,
  extra: THREE.MeshPhysicalMaterialParameters = {},
) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness,
    clearcoat: 0.7,
    clearcoatRoughness: 0.2,
    ...extra,
  });
}

function clipByLens<T extends THREE.Material>(material: T, lens: LensUniform, side: "outside" | "inside") {
  const test = side === "outside" ? "<" : ">";
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uLens = lens;
    shader.fragmentShader = `uniform vec3 uLens;\n${shader.fragmentShader.replace(
      "void main() {",
      `void main() {\n  if (distance(gl_FragCoord.xy, uLens.xy) ${test} uLens.z) discard;`,
    )}`;
  };
  material.customProgramCacheKey = () => `lens-${side}`;
  return material;
}

/** Hanya terlihat di luar lingkaran kaca pembesar. */
export const outsideLens = <T extends THREE.Material>(material: T, lens: LensUniform) =>
  clipByLens(material, lens, "outside");

/** Hanya terlihat di dalam lingkaran kaca pembesar. */
export const insideLens = <T extends THREE.Material>(material: T, lens: LensUniform) =>
  clipByLens(material, lens, "inside");

/** Bahan tembus pandang dengan tepi menyala, cuma tampak lewat kaca pembesar. */
export function xray(color: number, power: number, lens: LensUniform) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uLens: lens, uColor: { value: new THREE.Color(color) }, uPower: { value: power } },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec4 position4 = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = normalize(-position4.xyz);
        gl_Position = projectionMatrix * position4;
      }`,
    fragmentShader: `
      uniform vec3 uLens;
      uniform vec3 uColor;
      uniform float uPower;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        if (distance(gl_FragCoord.xy, uLens.xy) > uLens.z) discard;
        float edge = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), uPower);
        gl_FragColor = vec4(uColor * (0.035 + edge * 0.6), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

export function extrude(shape: THREE.Shape, depth: number, bevel: number, curveSegments = 20) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 4,
    curveSegments,
  });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

export function addMesh(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

/** Batang bulat dari titik a ke titik b. */
export function addRod(
  parent: THREE.Object3D,
  a: THREE.Vector3,
  b: THREE.Vector3,
  radius: number,
  material: THREE.Material,
) {
  const rod = addMesh(parent, new THREE.CapsuleGeometry(radius, a.distanceTo(b), 6, 10), material);
  rod.position.copy(a).add(b).multiplyScalar(0.5);
  rod.quaternion.setFromUnitVectors(vec(0, 1, 0), b.clone().sub(a).normalize());
  return rod;
}
