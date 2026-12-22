/**
 * Low-poly models for the words lying around the island. Each model is baked into a single
 * vertex-coloured mesh sharing one material: one draw call per word, geometry cached per id.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ball, box, cone, cyl, mesh } from './kit';

// ---------- baking ----------

const colourMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const greyMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
greyMat.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <color_fragment>',
    '#include <color_fragment>\n  diffuseColor.rgb = vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) * 0.72);',
  );
};
greyMat.customProgramCacheKey = () => 'word-grey';

/** Merge single-material meshes (direct or nested) into one geometry carrying their colours. */
export function bakeGeometry(parts: THREE.Object3D[]): THREE.BufferGeometry {
  const geos: THREE.BufferGeometry[] = [];
  for (const part of parts) {
    part.updateMatrixWorld(true);
    part.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const g: THREE.BufferGeometry = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.deleteAttribute('uv');
      g.applyMatrix4(o.matrixWorld);
      const c = (o.material as THREE.MeshLambertMaterial).color;
      const n = g.attributes.position.count;
      const colors = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) colors.set([c.r, c.g, c.b], i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geos.push(g);
    });
  }
  const merged = mergeGeometries(geos);
  geos.forEach((g) => g.dispose());
  return merged;
}

export function bakedMesh(geometry: THREE.BufferGeometry, shadow = true): THREE.Mesh {
  const m = new THREE.Mesh(geometry, colourMat);
  m.castShadow = shadow;
  m.receiveShadow = true;
  m.name = 'baked'; // named meshes are left alone by World.mergeStatic
  return m;
}

/** Drain or restore the colour of a model returned by `wordModel`. */
export function setModelGrey(model: THREE.Object3D, grey: boolean) {
  model.traverse((o) => {
    if (o instanceof THREE.Mesh && (o.material === colourMat || o.material === greyMat)) o.material = grey ? greyMat : colourMat;
  });
}

// ---------- shape helpers ----------

type V3 = [number, number, number];
type Parts = THREE.Mesh[];

/** part(geometry, colour, position, rotation, scale) */
function p(g: THREE.BufferGeometry, color: number, at: V3 = [0, 0, 0], rot?: V3, scale?: V3): THREE.Mesh {
  const m = mesh(g, color, ...at);
  if (rot) m.rotation.set(...rot);
  if (scale) m.scale.set(...scale);
  return m;
}

const tori = new Map<string, THREE.BufferGeometry>();
function torus(r: number, tube: number, arc = Math.PI * 2) {
  const key = `${r},${tube},${arc}`;
  let g = tori.get(key);
  if (!g) tori.set(key, (g = new THREE.TorusGeometry(r, tube, 5, 14, arc)));
  return g;
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const ring = (n: number, r: number, fn: (x: number, z: number, a: number, i: number) => THREE.Mesh): Parts =>
  range(n).map((i) => {
    const a = (i / n) * Math.PI * 2;
    return fn(Math.cos(a) * r, Math.sin(a) * r, a, i);
  });

const WOOD = 0x9c6b43, DARKWOOD = 0x6b4226, CREAM = 0xfff6e5, WHITE = 0xffffff, INK = 0x1d1d28;
const RED = 0xe8484a, ORANGE = 0xf2922b, YELLOW = 0xffd24a, GREEN = 0x58a84a, DARKGREEN = 0x3f8f4f;
const BLUE = 0x3f88c5, SKY = 0x9fe3f0, PINK = 0xf7a1b5, GOLD = 0xe0b040, STEEL = 0x8b929c, STONE = 0x9a9a94;
const PAPER = 0xf6ecd2, BREAD = 0xd99a4e, CRUST = 0xa86a32;

const eyes = (x: number, y: number, z: number, r = 0.05): Parts => [p(ball(r, 0), INK, [-x, y, z]), p(ball(r, 0), INK, [x, y, z])];
const legs = (x: number, z: number, h: number, t: number, color: number): Parts =>
  [[-x, -z], [x, -z], [-x, z], [x, z]].map(([px, pz]) => p(box(t, h, t), color, [px, h / 2, pz]));
/** small wooden stand so tiny things read at a distance */
const stand = (h = 0.45): Parts => [p(cyl(0.42, 0.5, h, 8), WOOD, [0, h / 2, 0]), p(cyl(0.55, 0.55, 0.08, 8), DARKWOOD, [0, h, 0])];
const plate = (y: number, r = 0.6): THREE.Mesh => p(cyl(r, r * 0.75, 0.09, 12), CREAM, [0, y, 0]);
const basket = (): Parts => [p(cyl(0.6, 0.45, 0.5, 9), 0xc79a63, [0, 0.25, 0]), p(torus(0.6, 0.06), DARKWOOD, [0, 0.5, 0], [Math.PI / 2, 0, 0])];
const leaf = (at: V3, rot: V3 = [0, 0, 0.5], s = 1, color = GREEN) => p(ball(0.16, 0), color, at, rot, [1.5 * s, 0.35 * s, 0.8 * s]);

function paper(w: number, h: number, color = PAPER, lines = 4): Parts {
  return [
    p(box(w, h, 0.07), color, [0, h / 2 + 0.3, 0], [-0.15, 0, 0]),
    ...range(lines).map((i) => p(box(w * (i === lines - 1 ? 0.45 : 0.72), 0.045, 0.02), 0x6c6f80,
      [i === lines - 1 ? -w * 0.13 : 0, 0.3 + h * (0.78 - i * 0.17), 0.05 - (0.28 - i * 0.17) * h * 0.15], [-0.15, 0, 0])),
    p(box(w * 0.5, 0.3, 0.3), WOOD, [0, 0.15, -0.1]),
  ];
}

function book(cover: number, open: boolean): Parts {
  if (!open) return [p(box(0.95, 0.24, 0.72), cover, [0, 0.62, 0]), p(box(0.9, 0.17, 0.74), PAPER, [0.05, 0.62, 0.01]),
    p(box(0.1, 0.26, 0.74), cover, [-0.45, 0.62, 0]), p(box(0.1, 0.27, 0.2), GOLD, [0.25, 0.63, 0.29]), ...stand()];
  return [...[-1, 1].flatMap((s) => [p(box(0.6, 0.07, 0.8), cover, [s * 0.3, 0.62, 0], [0, 0, s * 0.18]),
    p(box(0.54, 0.09, 0.72), PAPER, [s * 0.28, 0.68, 0], [0, 0, s * 0.18]),
    ...range(4).map((i) => p(box(0.36, 0.015, 0.035), 0x6c6f80, [s * 0.3, 0.735, -0.22 + i * 0.14], [0, 0, s * 0.18]))]), ...stand()];
}

function quadruped(o: { body: number; head: number; leg: number; w: number; h: number; l: number; legH: number; t: number }): Parts {
  const top = o.legH + o.h;
  return [
    p(box(o.w, o.h, o.l), o.body, [0, o.legH + o.h / 2, 0]),
    ...legs(o.w / 2 - o.t / 2, o.l / 2 - o.t / 2, o.legH, o.t, o.leg),
    p(box(o.w * 0.72, o.h * 0.75, o.w * 0.65), o.head, [0, top, o.l / 2 + o.w * 0.18]),
    ...eyes(o.w * 0.2, top + o.h * 0.12, o.l / 2 + o.w * 0.53),
  ];
}

function fowl(body: number, beak: number, comb: boolean): Parts {
  return [
    p(ball(0.42, 1), body, [0, 0.55, 0], undefined, [1, 0.9, 1.25]),
    p(ball(0.27, 1), body, [0, 1.02, 0.34]),
    p(cone(0.11, 0.3, 4), beak, [0, 0.98, 0.66], [Math.PI / 2, 0, 0], [1.5, 1, 0.7]),
    ...eyes(0.13, 1.1, 0.56),
    p(cone(0.22, 0.45, 4), body, [0, 0.75, -0.55], [-1.1, 0, 0]),
    ...[-1, 1].flatMap((s) => [p(ball(0.25, 0), body, [s * 0.38, 0.6, -0.05], undefined, [0.35, 0.8, 1.3]),
      p(cyl(0.04, 0.04, 0.3, 5), ORANGE, [s * 0.15, 0.15, 0]), p(box(0.16, 0.05, 0.24), ORANGE, [s * 0.15, 0.03, 0.08])]),
    ...(comb ? [0, 1, 2].map((i) => p(ball(0.09, 0), RED, [0, 1.3 - Math.abs(i - 1) * 0.04, 0.42 - i * 0.12])) : []),
  ];
}

function tree(trunk: number, x = 0, z = 0, s = 1): Parts {
  return [p(cyl(0.12, 0.2, 0.8, 6), trunk, [x, 0.4 * s, z], undefined, [s, s, s]),
    p(cone(0.7, 0.9, 7), DARKGREEN, [x, 1.05 * s, z], undefined, [s, s, s]),
    p(cone(0.55, 0.8, 7), GREEN, [x, 1.55 * s, z], undefined, [s, s, s])];
}

function lanternBody(glass: number, frame: number): Parts {
  return [p(cyl(0.36, 0.36, 0.6, 8), glass, [0, 0.95, 0]), p(cyl(0.22, 0.4, 0.14, 8), frame, [0, 1.3, 0]),
    p(cyl(0.4, 0.24, 0.14, 8), frame, [0, 0.6, 0]), p(torus(0.16, 0.03, Math.PI), frame, [0, 1.38, 0])];
}

// ---------- the models ----------

/** [target height, parts] — the baked geometry is rescaled to that height and sits on the ground. */
type Def = [number, () => Parts];

const MODELS: Record<string, Def> = {
  // harbor
  w_orange: [1, () => [...stand(), p(ball(0.42, 2), ORANGE, [0, 0.9, 0]), p(cyl(0.03, 0.03, 0.12, 5), DARKWOOD, [0, 1.34, 0]), leaf([0.16, 1.33, 0])]],
  w_apple: [1.05, () => [...stand(), p(ball(0.3, 1), RED, [-0.12, 0.88, 0], undefined, [1, 1.2, 1.15]), p(ball(0.3, 1), RED, [0.12, 0.88, 0], undefined, [1, 1.2, 1.15]),
    p(cyl(0.03, 0.03, 0.26, 5), DARKWOOD, [0, 1.3, 0], [0, 0, -0.2]), leaf([0.19, 1.33, 0])]],
  w_banana: [1, () => [...stand(), ...[-0.22, 0, 0.22].map((z, i) => p(torus(0.42, 0.11, Math.PI * 0.72), YELLOW, [0, 1.1 + (i % 2) * 0.03, z], [0, 0, Math.PI * 1.14])),
    p(ball(0.1, 0), DARKWOOD, [-0.42, 1, 0])]],
  w_fish: [1, () => [...stand(0.35), p(ball(0.36, 1), 0x5aa9d6, [0.08, 0.85, 0], undefined, [1.45, 0.95, 0.6]),
    p(cone(0.3, 0.42, 4), BLUE, [-0.62, 0.85, 0], [0, 0, -Math.PI / 2], [1, 1, 0.35]),
    p(cone(0.18, 0.3, 4), BLUE, [0.05, 1.22, 0], [0, 0, 0.3], [1, 1, 0.3]),
    ...[-1, 1].flatMap((s) => [p(ball(0.085, 0), WHITE, [0.4, 0.93, s * 0.18]), p(ball(0.045, 0), INK, [0.42, 0.93, s * 0.25])])]],
  w_boat: [1.5, () => [p(box(0.8, 0.35, 1.5), 0x9a4b3c, [0, 0.25, 0]), p(cone(0.45, 0.65, 4), 0x9a4b3c, [0, 0.25, 1], [Math.PI / 2, Math.PI / 4, 0], [1.2, 1, 0.5]),
    p(box(0.66, 0.1, 1.35), 0xd9a066, [0, 0.46, 0]), p(cyl(0.045, 0.045, 1.6, 6), DARKWOOD, [0, 1.2, 0]),
    p(cone(0.6, 1.25, 4), CREAM, [0, 1.3, -0.32], undefined, [0.08, 1, 1]), p(box(0.02, 0.2, 0.35), RED, [0, 1.9, 0.18])]],
  w_bag: [1.1, () => [p(box(0.95, 0.8, 0.55), 0xb5623c, [0, 0.4, 0]), p(box(1, 0.3, 0.6), 0x8f4a2c, [0, 0.72, 0]),
    p(box(0.18, 0.2, 0.06), GOLD, [0, 0.6, 0.31]), p(torus(0.27, 0.05, Math.PI), DARKWOOD, [0, 0.86, 0])]],
  w_key: [1.2, () => [...stand(0.35), p(torus(0.24, 0.08), GOLD, [0, 1.25, 0]), p(box(0.13, 0.7, 0.12), GOLD, [0, 0.69, 0]),
    p(box(0.26, 0.11, 0.11), GOLD, [0.16, 0.45, 0]), p(box(0.2, 0.11, 0.11), GOLD, [0.13, 0.65, 0])]],
  w_box: [0.9, () => [p(box(0.9, 0.75, 0.9), 0xc79a63, [0, 0.375, 0]), p(box(0.18, 0.77, 0.92), 0xe6d3a8, [0, 0.376, 0]),
    ...[-1, 1].map((s) => p(box(0.46, 0.05, 0.9), 0xb07d48, [s * 0.6, 0.85, 0], [0, 0, s * 0.5]))]],
  w_letter: [1.1, () => [...paper(1.1, 0.75, CREAM, 0), ...[-1, 1].map((s) => p(box(0.66, 0.04, 0.02), STEEL, [s * 0.27, 0.84, 0.005], [-0.15, 0, s * 0.55])),
    p(cyl(0.11, 0.11, 0.06, 10), RED, [0, 0.68, 0.085], [Math.PI / 2 - 0.15, 0, 0])]],
  w_rope: [0.85, () => [...range(4).map((i) => p(torus(0.5 - i * 0.025, 0.09), i % 2 ? 0xc9a66b : 0xb99456, [0, 0.1 + i * 0.15, 0], [Math.PI / 2, 0, 0])),
    p(cyl(0.085, 0.085, 0.7, 6), 0xc9a66b, [0.55, 0.4, 0.2], [0, 0, -0.7]), p(ball(0.14, 0), 0xb99456, [0.78, 0.66, 0.2])]],
  w_anchor: [1.5, () => [p(box(0.16, 1.2, 0.14), 0x4a5160, [0, 0.75, 0]), p(box(0.75, 0.13, 0.13), 0x4a5160, [0, 1.15, 0]),
    p(torus(0.18, 0.06), 0x4a5160, [0, 1.5, 0]), p(torus(0.55, 0.09, Math.PI), 0x4a5160, [0, 0.68, 0], [0, 0, Math.PI]),
    ...[-1, 1].map((s) => p(cone(0.17, 0.3, 4), 0x4a5160, [s * 0.55, 0.77, 0]))]],

  // village
  w_bread: [0.95, () => [...stand(), p(cyl(0.3, 0.3, 0.75, 10), BREAD, [0, 0.8, 0], [0, 0, Math.PI / 2]),
    ...[-1, 1].map((s) => p(ball(0.3, 1), BREAD, [s * 0.37, 0.8, 0], undefined, [0.7, 1, 1])),
    ...[-0.25, 0, 0.25].map((x) => p(box(0.08, 0.05, 0.42), CRUST, [x, 1.1, 0], [0, 0.5, 0]))]],
  w_tea: [1.1, () => [...stand(), p(ball(0.36, 1), 0x7db8a0, [0, 0.88, 0], undefined, [1.1, 0.95, 1.1]), p(cyl(0.18, 0.2, 0.09, 10), CREAM, [0, 1.23, 0]),
    p(ball(0.08, 0), GOLD, [0, 1.34, 0]), p(cyl(0.05, 0.1, 0.45, 6), 0x7db8a0, [0.46, 1, 0], [0, 0, -0.8]),
    p(torus(0.2, 0.055), 0x7db8a0, [-0.44, 0.9, 0]), leaf([0, 0.94, 0.39], [1.4, 0, 0.6], 0.8, DARKGREEN)]],
  w_cake: [1.15, () => [...stand(), plate(0.53), p(cyl(0.48, 0.48, 0.34, 12), 0xf5c27a, [0, 0.74, 0]), p(cyl(0.5, 0.5, 0.1, 12), PINK, [0, 0.96, 0]),
    ...ring(8, 0.4, (x, z) => p(ball(0.07, 0), CREAM, [x, 1.03, z])), p(cyl(0.035, 0.035, 0.3, 6), BLUE, [0, 1.16, 0]), p(cone(0.06, 0.16, 6), ORANGE, [0, 1.4, 0])]],
  w_cat: [1.15, () => [p(ball(0.38, 1), 0xf2a043, [0, 0.45, -0.1], undefined, [1, 1.15, 1.1]), p(ball(0.3, 1), 0xf2a043, [0, 0.98, 0.15]),
    ...[-1, 1].flatMap((s) => [p(cone(0.11, 0.25, 4), 0xd9822b, [s * 0.17, 1.28, 0.12]), p(box(0.14, 0.3, 0.14), CREAM, [s * 0.14, 0.15, 0.24])]),
    p(ball(0.14, 0), CREAM, [0, 0.9, 0.39], undefined, [1.3, 0.8, 0.8]), p(ball(0.035, 0), PINK, [0, 0.95, 0.51]), ...eyes(0.12, 1.06, 0.42),
    p(cyl(0.06, 0.08, 0.7, 6), 0xd9822b, [0.2, 0.55, -0.55], [-0.5, 0, -0.3])]],
  w_dog: [1.2, () => [...quadruped({ body: 0xc58a52, head: 0xc58a52, leg: 0xb07440, w: 0.6, h: 0.5, l: 0.9, legH: 0.4, t: 0.18 }),
    p(box(0.27, 0.2, 0.26), CREAM, [0, 0.83, 0.82]), p(ball(0.06, 0), INK, [0, 0.93, 0.96]),
    ...[-1, 1].map((s) => p(box(0.12, 0.38, 0.22), DARKWOOD, [s * 0.27, 0.98, 0.5], [0, 0, s * 0.2])),
    p(cyl(0.05, 0.08, 0.45, 5), 0xc58a52, [0, 1.05, -0.5], [-0.6, 0, 0]), p(box(0.63, 0.1, 0.12), RED, [0, 0.86, 0.45])]],
  w_house: [1.7, () => [p(box(1.2, 0.85, 1), 0xf3d9b1, [0, 0.43, 0]), p(cone(1, 0.65, 4), 0xb8433a, [0, 1.17, 0], [0, Math.PI / 4, 0]),
    p(box(0.26, 0.48, 0.05), DARKWOOD, [0, 0.24, 0.51]), ...[-0.38, 0.38].map((x) => p(box(0.22, 0.22, 0.05), SKY, [x, 0.52, 0.51])),
    p(box(0.16, 0.45, 0.16), 0x8a5a44, [0.32, 1.33, -0.2])]],
  w_door: [1.8, () => [p(box(1.05, 1.75, 0.16), CREAM, [0, 0.875, -0.03]), p(box(0.82, 1.6, 0.2), 0x8d5530, [0, 0.8, 0]),
    ...[1.2, 0.45].map((y) => p(box(0.54, 0.52, 0.05), 0xa9713f, [0, y, 0.1])), p(ball(0.08, 0), GOLD, [0.27, 0.82, 0.15]),
    p(box(1.3, 0.1, 0.45), STONE, [0, 0.05, 0.1])]],
  w_chair: [1.35, () => [...legs(0.33, 0.3, 0.6, 0.11, DARKWOOD), p(box(0.82, 0.12, 0.76), 0xc79a63, [0, 0.66, 0]),
    ...[-1, 1].map((s) => p(box(0.11, 0.75, 0.11), DARKWOOD, [s * 0.33, 1.05, -0.32])),
    ...[1.05, 1.34].map((y) => p(box(0.76, 0.18, 0.08), 0xc79a63, [0, y, -0.32])), p(box(0.66, 0.08, 0.6), RED, [0, 0.76, 0.02])]],
  w_cup: [1, () => [...stand(), plate(0.53, 0.55), p(cyl(0.32, 0.24, 0.48, 10), BLUE, [0, 0.82, 0]), p(cyl(0.27, 0.27, 0.02, 10), 0x6b3d22, [0, 1.065, 0]),
    p(torus(0.15, 0.05), BLUE, [0.35, 0.83, 0]), ...[0, 1, 2].map((i) => p(ball(0.06 - i * 0.012, 0), WHITE, [Math.sin(i * 2) * 0.08, 1.2 + i * 0.13, 0]))]],
  w_shop: [1.7, () => [p(box(1.35, 1, 0.8), 0xf6e3b4, [0, 0.5, 0]), p(box(1.5, 0.1, 1), DARKWOOD, [0, 1.05, 0.05]),
    ...range(5).map((i) => p(box(0.29, 0.09, 0.55), i % 2 ? CREAM : RED, [-0.58 + i * 0.29, 0.98, 0.64], [0.4, 0, 0])),
    p(box(0.66, 0.42, 0.05), SKY, [-0.25, 0.55, 0.41]), p(box(0.33, 0.68, 0.05), DARKWOOD, [0.42, 0.34, 0.41]),
    p(box(0.9, 0.3, 0.1), BLUE, [0, 1.32, 0.3]), ...[-0.4, -0.22, -0.04].map((x, i) => p(ball(0.08, 0), [RED, ORANGE, GREEN][i], [x, 0.4, 0.45]))]],
  w_window: [1.5, () => [p(box(1.15, 1.15, 0.14), CREAM, [0, 0.85, 0]), p(box(0.95, 0.95, 0.16), 0x8fd3f0, [0, 0.85, 0]),
    p(box(0.08, 0.98, 0.19), CREAM, [0, 0.85, 0]), p(box(0.98, 0.08, 0.19), CREAM, [0, 0.85, 0]),
    ...[-1, 1].map((s) => p(box(0.22, 1.12, 0.1), 0x4f8a5e, [s * 0.72, 0.85, 0.05])), p(box(1.35, 0.14, 0.3), WOOD, [0, 0.22, 0.05]),
    ...[-0.35, 0, 0.35].map((x, i) => p(ball(0.11, 0), i === 1 ? YELLOW : PINK, [x, 0.36, 0.14])), ...[-0.5, 0.5].map((x) => p(box(0.1, 0.25, 0.1), DARKWOOD, [x, 0.1, 0]))]],
  w_fountain: [1.4, () => [p(cyl(0.85, 0.95, 0.3, 12), 0xcfc8ba, [0, 0.15, 0]), p(cyl(0.72, 0.72, 0.32, 12), 0x5ec2d6, [0, 0.17, 0]),
    p(cyl(0.12, 0.18, 0.75, 8), 0xcfc8ba, [0, 0.65, 0]), p(cyl(0.42, 0.18, 0.16, 10), 0xcfc8ba, [0, 1.05, 0]), p(ball(0.15, 1), SKY, [0, 1.25, 0]),
    ...ring(6, 0.42, (x, z) => p(ball(0.07, 0), SKY, [x, 0.9, z])), ...ring(6, 0.55, (x, z) => p(ball(0.055, 0), SKY, [x, 0.55, z]))]],
  w_soup: [0.95, () => [...stand(), p(cyl(0.55, 0.28, 0.34, 12), 0x5c7fb8, [0, 0.72, 0]), p(cyl(0.49, 0.49, 0.02, 12), ORANGE, [0, 0.9, 0]),
    ...ring(5, 0.25, (x, z, _, i) => p(ball(0.07, 0), i % 2 ? GREEN : CREAM, [x, 0.91, z])),
    p(box(0.09, 0.06, 0.75), STEEL, [0.35, 1.05, -0.15], [0.6, -0.5, 0]), ...[0, 1].map((i) => p(ball(0.07 - i * 0.02, 0), WHITE, [-0.1, 1.1 + i * 0.17, 0]))]],
  w_cheese: [0.95, () => [...stand(), p(cyl(0.6, 0.6, 0.4, 3), 0xffc93c, [0, 0.75, 0], [0, 0.5, 0]),
    ...([[0.1, 0.97, 0.05, 0.09], [-0.2, 0.96, -0.12, 0.06], [0.15, 0.73, 0.33, 0.08], [-0.15, 0.68, 0.27, 0.06]] as const)
      .map(([x, y, z, r]) => p(ball(r, 1), 0xd99a20, [x, y, z]))]],
  w_juice: [1.3, () => [...stand(), p(cyl(0.3, 0.24, 0.72, 10), ORANGE, [0, 0.86, 0]), p(cyl(0.32, 0.31, 0.12, 10), 0xdff4fa, [0, 1.28, 0]),
    p(cyl(0.035, 0.035, 0.7, 5), RED, [0.12, 1.5, 0], [0, 0, -0.3]), p(cyl(0.2, 0.2, 0.06, 12), ORANGE, [-0.3, 1.34, 0], [Math.PI / 2, 0, 0]),
    p(cyl(0.14, 0.14, 0.07, 12), YELLOW, [-0.3, 1.34, 0], [Math.PI / 2, 0, 0])]],
  w_sandwich: [1, () => [...stand(), ...([[0.56, BREAD, 0.13], [0.68, GREEN, 0.05], [0.74, RED, 0.07], [0.81, YELLOW, 0.05], [0.9, BREAD, 0.13]] as const)
    .map(([y, c, h], i) => p(cyl(0.6 + (i % 2) * 0.04, 0.6 + (i % 2) * 0.04, h, 3), c, [0, y, 0], [0, 0.4, 0])),
    p(cyl(0.015, 0.015, 0.4, 4), DARKWOOD, [0, 1.12, 0]), p(ball(0.08, 0), DARKGREEN, [0, 1.3, 0])]],
  w_recipe: [1.35, () => [...paper(0.85, 1.05), p(ball(0.11, 0), RED, [0.24, 1.22, 0]), leaf([0.29, 1.34, 0], [0, 0, 0.5], 0.6)]],

  // farm
  w_egg: [0.95, () => [...stand(0.35), p(torus(0.42, 0.13), 0xd8b45a, [0, 0.5, 0], [Math.PI / 2, 0, 0]), p(cyl(0.4, 0.4, 0.1, 9), 0xc79a43, [0, 0.45, 0]),
    p(ball(0.25, 2), CREAM, [0.03, 0.82, 0], undefined, [1, 1.35, 1]), p(ball(0.19, 2), 0xf1d9b5, [-0.27, 0.68, 0.14], [0, 0, 0.5], [1, 1.3, 1])]],
  w_milk: [1.3, () => [p(cyl(0.34, 0.4, 0.8, 10), 0xc9d2dc, [0, 0.4, 0]), p(cyl(0.19, 0.34, 0.24, 10), 0xc9d2dc, [0, 0.92, 0]),
    p(cyl(0.24, 0.2, 0.16, 10), STEEL, [0, 1.11, 0]), p(box(0.5, 0.36, 0.05), WHITE, [0, 0.45, 0.39]), p(ball(0.08, 0), BLUE, [0, 0.45, 0.42], undefined, [1, 1.3, 0.3]),
    ...[-1, 1].map((s) => p(torus(0.12, 0.035), STEEL, [s * 0.34, 0.86, 0]))]],
  w_cow: [1.5, () => [...quadruped({ body: WHITE, head: WHITE, leg: WHITE, w: 0.78, h: 0.66, l: 1.2, legH: 0.48, t: 0.2 }),
    p(box(0.8, 0.3, 0.38), INK, [0, 1.02, -0.18]), p(box(0.4, 0.3, 0.1), INK, [0.2, 0.7, 0.57]), p(box(0.46, 0.22, 0.2), PINK, [0, 0.96, 1.04]),
    ...[-1, 1].flatMap((s) => [p(cone(0.07, 0.24, 5), 0xd8c3a0, [s * 0.22, 1.5, 0.72], [0, 0, -s * 0.5]), p(box(0.22, 0.1, 0.12), INK, [s * 0.38, 1.3, 0.7])]),
    p(box(0.3, 0.14, 0.3), PINK, [0, 0.43, -0.2]), p(cyl(0.025, 0.025, 0.6, 5), INK, [0, 0.78, -0.64], [0.25, 0, 0])]],
  w_pig: [1, () => [...quadruped({ body: PINK, head: PINK, leg: 0xe0849c, w: 0.72, h: 0.58, l: 0.95, legH: 0.24, t: 0.18 }),
    p(cyl(0.15, 0.15, 0.14, 8), 0xe0849c, [0, 0.77, 0.89], [Math.PI / 2, 0, 0]), ...[-1, 1].map((s) => p(ball(0.028, 0), INK, [s * 0.055, 0.77, 0.965])),
    ...[-1, 1].map((s) => p(cone(0.11, 0.22, 4), 0xe0849c, [s * 0.2, 1.1, 0.62], [0.3, 0, -s * 0.3])),
    p(torus(0.1, 0.03, Math.PI * 1.6), 0xe0849c, [0, 0.66, -0.55])]],
  w_duck: [1.05, () => fowl(YELLOW, ORANGE, false)],
  w_chicken: [1.15, () => fowl(CREAM, ORANGE, true)],
  w_flower: [1.25, () => [p(cyl(0.045, 0.06, 1, 6), GREEN, [0, 0.5, 0]), leaf([0.22, 0.38, 0], [0, 0, 0.5], 1.3), leaf([-0.22, 0.55, 0], [0, 0, -0.5], 1.3),
    ...ring(6, 0.28, (x, y, a) => p(ball(0.2, 1), PINK, [x, 1.15 + y, 0], [0, 0, a], [1.2, 0.8, 0.45])), p(ball(0.16, 1), YELLOW, [0, 1.15, 0.08])]],
  w_honey: [1.1, () => [...stand(), p(ball(0.4, 1), 0xe59b1c, [0, 0.86, 0], undefined, [1, 1.05, 1]), p(cyl(0.26, 0.29, 0.16, 10), CREAM, [0, 1.27, 0]),
    p(cyl(0.3, 0.3, 0.07, 10), RED, [0, 1.38, 0]), p(box(0.4, 0.24, 0.05), PAPER, [0, 0.86, 0.39]), p(ball(0.07, 0), GOLD, [0, 0.86, 0.42], undefined, [1, 1, 0.3])]],
  w_carrot: [1.3, () => [p(cone(0.3, 1.05, 8), ORANGE, [0, 0.55, 0], [Math.PI, 0, 0]), ...[-0.35, 0, 0.35].map((r) => p(cone(0.11, 0.55, 5), GREEN, [r * 0.5, 1.3, 0], [0, 0, -r])),
    ...[0.45, 0.68, 0.9].map((y) => p(box(0.2, 0.025, 0.04), 0xc96a12, [0.03, y, y * 0.27], [0, 0, 0.15])), p(ball(0.3, 0), 0x8a5a3a, [0, 0, 0], undefined, [1.5, 0.45, 1.5])]],
  w_potato: [0.9, () => [...stand(), p(ball(0.36, 1), 0xc59a5f, [0.05, 0.85, 0], [0, 0, 0.3], [1.35, 0.95, 1]), p(ball(0.22, 1), 0xb4884e, [-0.37, 0.7, 0.2], undefined, [1.2, 0.9, 1]),
    ...([[0.2, 0.95, 0.33], [-0.1, 0.78, 0.35], [0.32, 0.75, 0.29]] as const).map((at) => p(ball(0.035, 0), DARKWOOD, [...at]))]],
  w_tomato: [1, () => [...stand(), p(ball(0.42, 2), 0xe63b2e, [0, 0.88, 0], undefined, [1.1, 0.95, 1.1]),
    ...ring(5, 0.14, (x, z, a) => p(cone(0.07, 0.28, 4), DARKGREEN, [x, 1.28, z], [0, -a, -Math.PI / 2])), p(cyl(0.03, 0.04, 0.16, 5), DARKGREEN, [0, 1.37, 0])]],
  w_corn: [1.4, () => [p(cyl(0.2, 0.27, 0.85, 8), YELLOW, [0, 0.72, 0]), p(cone(0.2, 0.35, 8), YELLOW, [0, 1.31, 0]),
    ...range(20).map((i) => p(ball(0.07, 0), 0xf5b81e, [Math.cos(i * 2.4) * 0.23, 0.55 + i * 0.033, Math.sin(i * 2.4) * 0.23])),
    ...[-1, 1].map((s) => p(cone(0.22, 1.05, 4), GREEN, [s * 0.25, 0.55, 0], [0, 0, -s * 0.28], [1, 1, 0.45]))]],
  w_strawberry: [1.05, () => [...stand(), p(cone(0.42, 0.62, 9), RED, [0, 0.83, 0], [Math.PI, 0, 0]), p(ball(0.42, 1), RED, [0, 1.12, 0], undefined, [1, 0.5, 1]),
    ...range(12).map((i) => p(ball(0.028, 0), YELLOW, [Math.sin(i * 1.9) * (0.19 + (i % 3) * 0.08), 0.76 + (i % 3) * 0.14, Math.cos(i * 1.9) * (0.19 + (i % 3) * 0.08)])),
    ...ring(6, 0.17, (x, z, a) => p(cone(0.08, 0.3, 4), DARKGREEN, [x, 1.34, z], [0, -a, -Math.PI / 2]))]],
  w_horse: [1.8, () => [p(box(0.6, 0.6, 1.15), 0xa0602f, [0, 0.98, 0]), ...legs(0.21, 0.45, 0.72, 0.17, 0x87502a),
    p(box(0.3, 0.75, 0.36), 0xa0602f, [0, 1.45, 0.55], [0.5, 0, 0]), p(box(0.32, 0.34, 0.62), 0xa0602f, [0, 1.76, 0.86], [0.2, 0, 0]),
    p(box(0.1, 0.72, 0.18), INK, [0, 1.58, 0.38], [0.5, 0, 0]), ...eyes(0.17, 1.83, 0.86),
    ...[-1, 1].map((s) => p(cone(0.08, 0.22, 4), 0x87502a, [s * 0.11, 2.02, 0.68])), p(cone(0.15, 0.75, 6), INK, [0, 0.88, -0.7], [0.55 + Math.PI, 0, 0])]],
  w_sheep: [1.2, () => [p(ball(0.55, 1), CREAM, [0, 0.72, 0], undefined, [1, 0.95, 1.2]),
    ...ring(7, 0.4, (x, z, _, i) => p(ball(0.28, 0), CREAM, [x, 0.85 + (i % 2) * 0.12, z * 1.25])),
    ...legs(0.25, 0.35, 0.38, 0.13, 0x3a3333), p(box(0.36, 0.4, 0.34), 0x3a3333, [0, 0.98, 0.72]), p(ball(0.19, 0), CREAM, [0, 1.23, 0.66]),
    ...[-1, 1].flatMap((s) => [p(box(0.2, 0.09, 0.13), 0x3a3333, [s * 0.27, 1.05, 0.68]), p(ball(0.055, 0), WHITE, [s * 0.11, 1.03, 0.9]), p(ball(0.03, 0), INK, [s * 0.11, 1.03, 0.945])])]],
  w_rabbit: [1.2, () => [p(ball(0.36, 1), 0xe9e4df, [0, 0.4, -0.1], undefined, [1, 1.05, 1.2]), p(ball(0.27, 1), 0xe9e4df, [0, 0.85, 0.18]),
    ...[-1, 1].flatMap((s) => [p(ball(0.11, 1), 0xe9e4df, [s * 0.13, 1.32, 0.12], [0, 0, -s * 0.18], [1, 2.8, 0.7]),
      p(ball(0.065, 0), PINK, [s * 0.13, 1.32, 0.19], [0, 0, -s * 0.18], [1, 3.4, 0.4]), p(box(0.14, 0.12, 0.3), WHITE, [s * 0.17, 0.06, 0.2])]),
    p(ball(0.045, 0), PINK, [0, 0.85, 0.45]), ...eyes(0.11, 0.93, 0.4), p(ball(0.15, 0), WHITE, [0, 0.45, -0.55])]],
  w_bee: [1.2, () => [p(cyl(0.02, 0.02, 0.6, 5), GREEN, [0, 0.3, 0]), p(ball(0.2, 0), WHITE, [0, 0.58, 0], undefined, [1.5, 0.4, 1.5]),
    p(ball(0.33, 1), YELLOW, [0, 1.08, 0], undefined, [1, 1, 1.35]), ...[-0.12, 0.14].map((z) => p(cyl(0.335, 0.335, 0.1, 10), INK, [0, 1.08, z], [Math.PI / 2, 0, 0])),
    p(ball(0.22, 1), INK, [0, 1.12, 0.48]), ...[-1, 1].flatMap((s) => [p(ball(0.065, 0), WHITE, [s * 0.1, 1.18, 0.66]),
      p(ball(0.26, 1), SKY, [s * 0.3, 1.45, -0.05], [0, 0, s * 0.6], [1.2, 0.18, 0.75]), p(cyl(0.012, 0.012, 0.25, 4), INK, [s * 0.09, 1.38, 0.55], [0, 0, -s * 0.4])]),
    p(cone(0.07, 0.18, 5), INK, [0, 1.08, -0.52], [-Math.PI / 2, 0, 0])]],
  w_flour: [1.15, () => [p(cyl(0.36, 0.46, 0.8, 9), 0xe8dcc0, [0, 0.4, 0]), p(cyl(0.22, 0.36, 0.18, 9), 0xe8dcc0, [0, 0.88, 0]),
    p(torus(0.23, 0.05), DARKWOOD, [0, 0.97, 0], [Math.PI / 2, 0, 0]), p(cyl(0.3, 0.2, 0.16, 9), 0xf3ead4, [0, 1.06, 0]),
    ...[-0.1, 0, 0.1].map((x) => p(ball(0.055, 0), GOLD, [x, 0.45 + Math.abs(x), 0.44], [0, 0, x * 5], [0.8, 1.8, 0.5])),
    p(cyl(0.015, 0.015, 0.35, 4), GOLD, [0, 0.32, 0.45]), p(ball(0.22, 0), WHITE, [0.45, 0.03, 0.25], undefined, [1.4, 0.4, 1])]],
  w_pumpkin: [1, () => [...ring(8, 0.26, (x, z, a) => p(ball(0.42, 1), ORANGE, [x, 0.46, z], [0, -a, 0], [1, 1.1, 0.75])),
    p(cyl(0.07, 0.11, 0.3, 6), DARKGREEN, [0.03, 1, 0], [0, 0, -0.25]), leaf([0.28, 0.93, 0.05], [0, 0, -0.2], 1.3)]],
  w_barn: [1.6, () => [p(box(1.3, 0.85, 1), 0xb4433a, [0, 0.43, 0]), p(cyl(0.78, 0.78, 1.1, 6), 0x5a4a42, [0, 0.85, 0], [Math.PI / 2, Math.PI / 2, 0], [0.8, 1, 1]),
    p(box(0.6, 0.65, 0.04), CREAM, [0, 0.33, 0.51]), p(box(0.5, 0.58, 0.05), 0x8c2f28, [0, 0.3, 0.52]),
    ...[-1, 1].map((s) => p(box(0.72, 0.06, 0.05), CREAM, [0, 0.3, 0.55], [0, 0, s * 0.85])), p(box(0.22, 0.22, 0.05), YELLOW, [0, 1.05, 0.56])]],
  w_seed: [0.95, () => [...stand(), p(ball(0.3, 1), 0x8a5a3a, [-0.14, 0.82, 0], [0, 0, 0.5], [0.85, 1.35, 0.7]),
    p(ball(0.22, 1), 0xb07d48, [0.27, 0.72, 0.15], [0, 0, -0.8], [0.8, 1.3, 0.7]), p(cyl(0.025, 0.025, 0.25, 5), GREEN, [-0.3, 1.27, 0], [0, 0, 0.3]),
    leaf([-0.45, 1.4, 0], [0, 0, -0.4], 0.8), leaf([-0.24, 1.43, 0], [0, 0, 0.6], 0.8)]],
  w_plant: [1.25, () => [p(cyl(0.42, 0.3, 0.5, 9), 0xc4673f, [0, 0.25, 0]), p(cyl(0.48, 0.46, 0.12, 9), 0xd97c50, [0, 0.52, 0]), p(cyl(0.38, 0.38, 0.04, 9), 0x5a3a28, [0, 0.58, 0]),
    p(cyl(0.035, 0.05, 0.6, 5), DARKGREEN, [0, 0.88, 0]),
    ...range(6).map((i) => leaf([Math.cos(i * 2.2) * 0.25, 0.75 + i * 0.11, Math.sin(i * 2.2) * 0.25], [0, -i * 2.2, 0.45], 1.4, i % 2 ? GREEN : DARKGREEN))]],
  w_harvest: [1.1, () => [...basket(), p(ball(0.27, 1), ORANGE, [-0.22, 0.66, 0.05]), p(ball(0.23, 1), RED, [0.25, 0.65, 0.18]),
    p(ball(0.22, 1), 0x8a4fa0, [0.18, 0.63, -0.24]), p(cone(0.13, 0.65, 6), YELLOW, [0, 0.9, -0.1], [0, 0, 0.3]), p(cone(0.1, 0.55, 6), ORANGE, [0.38, 0.85, -0.02], [0, 0, -0.6]),
    leaf([-0.2, 0.93, 0]), leaf([0.45, 1.1, -0.02], [0, 0, 0.8])]],
  w_ladder: [1.8, () => [...[-1, 1].map((s) => p(box(0.1, 1.85, 0.1), WOOD, [s * 0.36, 0.9, 0], [-0.22, 0, 0])),
    ...range(5).map((i) => p(box(0.68, 0.08, 0.1), 0xc79a63, [0, 0.22 + i * 0.35, 0.19 - i * 0.078])),
    ...[-1, 1].map((s) => p(box(0.08, 1.85, 0.08), DARKWOOD, [s * 0.36, 0.9, -0.42], [0.22, 0, 0]))]],
  w_bucket: [1, () => [p(cyl(0.48, 0.34, 0.68, 10), 0xa9b4c0, [0, 0.34, 0]), p(cyl(0.43, 0.43, 0.02, 10), 0x4fb3cf, [0, 0.69, 0]),
    p(torus(0.48, 0.045), STEEL, [0, 0.68, 0], [Math.PI / 2, 0, 0]), p(torus(0.48, 0.03, Math.PI), DARKWOOD, [0, 0.68, 0]),
    ...[0, 1].map((i) => p(ball(0.08 - i * 0.02, 0), SKY, [0.15 - i * 0.25, 0.75 + i * 0.05, 0.1]))]],

  // forest
  w_bird: [1.25, () => [p(cyl(0.05, 0.08, 0.6, 5), DARKWOOD, [0, 0.3, 0]), p(cyl(0.06, 0.06, 0.8, 5), WOOD, [0, 0.6, 0], [0, 0, Math.PI / 2]),
    p(ball(0.3, 1), BLUE, [0, 0.95, 0], undefined, [1, 1, 1.15]), p(ball(0.22, 1), BLUE, [0, 1.28, 0.2]), p(ball(0.2, 1), CREAM, [0, 0.88, 0.16]),
    p(cone(0.08, 0.22, 4), ORANGE, [0, 1.25, 0.49], [Math.PI / 2, 0, 0]), ...eyes(0.11, 1.34, 0.37, 0.04),
    p(box(0.2, 0.07, 0.55), 0x2f6fa0, [0, 0.95, -0.52], [0.35, 0, 0]), ...[-1, 1].map((s) => p(ball(0.2, 0), 0x2f6fa0, [s * 0.29, 0.98, -0.05], undefined, [0.3, 0.75, 1.3])),
    leaf([-0.45, 0.7, 0])]],
  w_tree: [1.8, () => tree(0x7a5230)],
  w_forest: [1.6, () => [...tree(0x7a5230, -0.55, 0.15, 0.75), ...tree(0x7a5230, 0.05, -0.3, 1), ...tree(0x7a5230, 0.6, 0.2, 0.65)]],
  w_frog: [0.95, () => [p(cyl(0.75, 0.75, 0.08, 11), DARKGREEN, [0, 0.04, 0]), p(ball(0.4, 1), 0x78c043, [0, 0.4, 0], undefined, [1.15, 0.85, 1.1]),
    p(ball(0.3, 1), 0xd6ee9a, [0, 0.33, 0.2], undefined, [1, 0.8, 0.8]), p(box(0.44, 0.035, 0.05), 0x2f5a20, [0, 0.47, 0.46]),
    ...[-1, 1].flatMap((s) => [p(ball(0.16, 1), 0x78c043, [s * 0.22, 0.75, 0.18]), p(ball(0.1, 0), WHITE, [s * 0.22, 0.79, 0.29]), p(ball(0.055, 0), INK, [s * 0.22, 0.8, 0.385]),
      p(ball(0.2, 0), 0x66a836, [s * 0.46, 0.24, -0.1], undefined, [1, 0.7, 1.4]), p(box(0.2, 0.08, 0.24), 0x66a836, [s * 0.3, 0.1, 0.4])])]],
  w_mushroom: [1.15, () => [p(cyl(0.18, 0.26, 0.65, 8), CREAM, [0, 0.33, 0]), p(cone(0.66, 0.45, 10), RED, [0, 0.84, 0]), p(cyl(0.6, 0.66, 0.08, 10), PAPER, [0, 0.6, 0]),
    ...ring(6, 0.34, (x, z) => p(ball(0.075, 0), WHITE, [x, 0.87, z])), p(ball(0.08, 0), WHITE, [0, 1.06, 0]),
    p(cyl(0.08, 0.12, 0.3, 6), CREAM, [0.55, 0.15, 0.3]), p(cone(0.27, 0.24, 8), RED, [0.55, 0.4, 0.3])]],
  w_bridge: [0.95, () => [...range(7).map((i) => p(box(0.25, 0.08, 0.9), 0x8d6240, [-0.78 + i * 0.26, 0.15 + Math.sin((i / 6) * Math.PI) * 0.35, 0])),
    ...[-0.43, 0.43].flatMap((z) => [...[-0.78, 0, 0.78].map((x) => p(box(0.08, 0.5, 0.08), DARKWOOD, [x, 0.4 + (x === 0 ? 0.35 : 0), z])),
      p(torus(1.02, 0.045, Math.PI * 0.55), DARKWOOD, [0, -0.04, z], [0, 0, Math.PI * 0.225])]), p(box(1.6, 0.03, 0.75), 0x4fb3cf, [0, 0.02, 0])]],
  w_campfire: [1.05, () => [...ring(7, 0.55, (x, z) => p(ball(0.17, 0), STONE, [x, 0.1, z])),
    ...[0, 2.1, 4.2].map((a) => p(cyl(0.08, 0.08, 0.85, 6), DARKWOOD, [0, 0.18, 0], [0, a, Math.PI / 2 - 0.15])),
    p(cone(0.32, 0.8, 6), 0xff8a2a, [0, 0.6, 0]), p(cone(0.2, 0.55, 5), YELLOW, [0.05, 0.5, 0.18]), p(cone(0.15, 0.4, 5), RED, [-0.25, 0.42, 0])]],
  w_map: [1.2, () => [...range(3).map((i) => p(box(0.45, 0.85, 0.05), i === 1 ? 0xe9d9a8 : PAPER, [-0.43 + i * 0.43, 0.8, i === 1 ? -0.05 : 0], [0, (i - 1) * -0.25, 0])),
    ...range(5).map((i) => p(ball(0.035, 0), DARKWOOD, [-0.45 + i * 0.17, 0.6 + i * 0.09 + (i % 2) * 0.06, 0.07])),
    ...[-1, 1].map((s) => p(box(0.22, 0.055, 0.03), RED, [0.36, 1.05, 0.08], [0, 0, s * Math.PI / 4])), p(cone(0.14, 0.22, 4), GREEN, [-0.35, 0.98, 0.07]),
    ...[-0.4, 0.4].map((x) => p(box(0.08, 0.4, 0.08), DARKWOOD, [x, 0.2, -0.05]))]],
  w_torch: [1.4, () => [p(cyl(0.11, 0.07, 0.9, 7), DARKWOOD, [0, 0.45, 0]), p(cyl(0.2, 0.14, 0.22, 8), 0x4a5160, [0, 0.98, 0]),
    p(cone(0.22, 0.55, 6), 0xff8a2a, [0, 1.33, 0]), p(ball(0.19, 0), 0xff8a2a, [0, 1.13, 0]), p(cone(0.13, 0.35, 5), YELLOW, [0.03, 1.27, 0.12]),
    p(cyl(0.3, 0.35, 0.14, 8), STONE, [0, 0.07, 0])]],
  w_footprint: [0.8, () => [p(cyl(0.8, 0.85, 0.12, 11), 0x8a6a48, [0, 0.06, 0]),
    ...([[-0.25, 0.25, -0.15], [0.25, -0.25, 0.15]] as const).flatMap(([x, z, r]) => [
      p(ball(0.17, 1), DARKWOOD, [x, 0.13, z], [0, r, 0], [1, 0.25, 1.6]),
      ...range(4).map((i) => p(ball(0.055, 0), DARKWOOD, [x - 0.15 + i * 0.1, 0.13, z - 0.35 - Math.sin((i / 3) * Math.PI) * 0.06], undefined, [1, 0.4, 1]))]),
    p(cone(0.12, 0.5, 4), GREEN, [0.55, 0.3, 0.35]), p(cone(0.1, 0.38, 4), GREEN, [-0.62, 0.25, -0.15])]],
  w_leaf: [1.2, () => [p(ball(0.55, 1), GREEN, [0, 0.85, 0], [0, 0, 0.55], [0.75, 1.25, 0.2]), p(cyl(0.022, 0.035, 1.35, 5), DARKGREEN, [0.05, 0.75, 0.11], [0, 0, 0.55]),
    ...[-1, 1].flatMap((s) => [0.75, 1].map((y) => p(box(0.32, 0.025, 0.025), DARKGREEN, [-(y - 0.75) * 0.6 + s * 0.12, y + 0.03 - s * 0.07, 0.13], [0, 0, s > 0 ? 1 : 0]))),
    p(cyl(0.3, 0.35, 0.1, 8), STONE, [0.4, 0.05, 0])]],
  w_stone: [0.9, () => [p(ball(0.55, 0), STONE, [0, 0.4, 0], [0.3, 0.5, 0], [1.15, 0.85, 1]), p(ball(0.3, 0), 0x84878f, [0.62, 0.18, 0.2], [0, 1, 0]),
    p(ball(0.2, 0), 0xb0b0a8, [-0.6, 0.12, 0.28]), p(ball(0.22, 0), 0x6ea84a, [-0.2, 0.78, 0], undefined, [1.4, 0.35, 1.2])]],
  w_fox: [1.15, () => [p(ball(0.34, 1), ORANGE, [0, 0.55, -0.1], undefined, [1, 1, 1.4]), ...legs(0.18, 0.28, 0.35, 0.12, 0x4a2f22),
    p(ball(0.3, 1), ORANGE, [0, 0.93, 0.35]), p(cone(0.17, 0.36, 5), CREAM, [0, 0.85, 0.7], [Math.PI / 2, 0, 0]), p(ball(0.055, 0), INK, [0, 0.86, 0.9]),
    ...eyes(0.13, 1.02, 0.61), ...[-1, 1].map((s) => p(cone(0.12, 0.34, 4), 0x4a2f22, [s * 0.19, 1.26, 0.32], [0, 0, -s * 0.15])),
    p(ball(0.22, 1), CREAM, [0, 0.58, 0.28]), p(ball(0.25, 1), ORANGE, [0, 0.72, -0.72], [0.6, 0, 0], [1, 1, 1.9]), p(ball(0.17, 1), CREAM, [0, 0.98, -1.06])]],
  w_owl: [1.35, () => [p(cyl(0.28, 0.34, 0.4, 7), DARKWOOD, [0, 0.2, 0]), p(ball(0.42, 1), 0x8a6444, [0, 0.82, 0], undefined, [1, 1.2, 0.9]),
    p(ball(0.3, 1), 0xd8bd94, [0, 0.72, 0.18], undefined, [1, 1.15, 0.8]), p(ball(0.38, 1), 0x8a6444, [0, 1.3, 0.02], undefined, [1.1, 0.9, 0.9]),
    ...[-1, 1].flatMap((s) => [p(ball(0.17, 1), CREAM, [s * 0.17, 1.34, 0.29], undefined, [1, 1, 0.55]), p(ball(0.085, 0), YELLOW, [s * 0.17, 1.34, 0.39]),
      p(ball(0.045, 0), INK, [s * 0.17, 1.34, 0.465]), p(cone(0.11, 0.28, 4), DARKWOOD, [s * 0.27, 1.66, 0], [0, 0, -s * 0.45]),
      p(ball(0.25, 0), 0x6e4c32, [s * 0.4, 0.82, -0.02], [0, 0, s * 0.2], [0.35, 1.4, 1]), p(box(0.14, 0.07, 0.18), ORANGE, [s * 0.13, 0.42, 0.24])]),
    p(cone(0.07, 0.18, 4), ORANGE, [0, 1.21, 0.4], [Math.PI - 0.5, 0, 0])]],
  w_deer: [1.8, () => [p(box(0.52, 0.52, 0.95), 0xb9774a, [0, 0.95, 0]), ...legs(0.18, 0.37, 0.72, 0.12, 0x9a5f38),
    p(box(0.24, 0.62, 0.26), 0xb9774a, [0, 1.35, 0.45], [0.35, 0, 0]), p(box(0.3, 0.3, 0.46), 0xb9774a, [0, 1.65, 0.65]), p(ball(0.065, 0), INK, [0, 1.62, 0.9]), ...eyes(0.16, 1.73, 0.75),
    p(box(0.38, 0.3, 0.05), CREAM, [0, 0.93, 0.48]), p(cone(0.1, 0.25, 5), CREAM, [0, 1.15, -0.53], [-0.8, 0, 0]),
    ...[-1, 1].flatMap((s) => [p(cyl(0.03, 0.04, 0.55, 5), PAPER, [s * 0.2, 2.02, 0.55], [0, 0, -s * 0.45]), p(cyl(0.022, 0.03, 0.3, 4), PAPER, [s * 0.34, 2.12, 0.55], [0, 0, -s * 1.3]),
      p(ball(0.11, 0), 0x9a5f38, [s * 0.24, 1.76, 0.55], [0, 0, s * 0.5], [1.5, 0.6, 0.6]), p(ball(0.05, 0), CREAM, [s * 0.27, 1.05, -0.1])])]],

  // town
  w_book: [0.95, () => book(0xb8433a, true)],
  w_diary: [0.95, () => [...book(0x7a4a8a, false), p(box(0.06, 0.02, 0.55), RED, [-0.1, 0.5, 0.55], [0.4, 0, 0])]],
  w_clock: [1.5, () => [p(box(0.6, 0.5, 0.35), DARKWOOD, [0, 0.25, 0]), p(cyl(0.58, 0.58, 0.3, 14), WOOD, [0, 1.02, 0], [Math.PI / 2, 0, 0]),
    p(cyl(0.47, 0.47, 0.32, 14), CREAM, [0, 1.02, 0.01], [Math.PI / 2, 0, 0]), p(box(0.06, 0.32, 0.03), INK, [0, 1.16, 0.19]), p(box(0.24, 0.055, 0.03), INK, [0.1, 1.02, 0.19]),
    ...ring(12, 0.39, (x, y) => p(ball(0.022, 0), INK, [x, 1.02 + y, 0.18])), p(ball(0.1, 0), GOLD, [0, 1.66, 0])]],
  w_bell: [1.4, () => [...[-1, 1].map((s) => p(box(0.14, 1.4, 0.16), DARKWOOD, [s * 0.6, 0.7, 0])), p(box(1.45, 0.14, 0.2), WOOD, [0, 1.42, 0]),
    p(cyl(0.22, 0.42, 0.55, 10), GOLD, [0, 0.93, 0]), p(ball(0.23, 1), GOLD, [0, 1.19, 0], undefined, [1, 0.7, 1]), p(torus(0.42, 0.055), 0xc8982e, [0, 0.66, 0], [Math.PI / 2, 0, 0]),
    p(ball(0.11, 0), 0x8a6a20, [0, 0.56, 0]), p(cyl(0.025, 0.025, 0.15, 4), STEEL, [0, 1.33, 0])]],
  w_library: [1.5, () => [p(box(1.1, 1.3, 0.45), DARKWOOD, [0, 0.65, -0.05]), ...[0.08, 0.5, 0.92].map((y) => p(box(1, 0.06, 0.55), WOOD, [0, y, 0])),
    ...range(18).map((i) => p(box(0.11, 0.26 + (i % 3) * 0.04, 0.3), [RED, BLUE, GREEN, YELLOW, 0x7a4a8a, CREAM][(i * 5) % 6], [-0.38 + (i % 6) * 0.15, 0.25 + Math.floor(i / 6) * 0.42, 0.1])),
    p(box(1.3, 0.14, 0.65), WOOD, [0, 1.36, 0])]],
  w_town_hall: [1.6, () => [p(box(1.6, 0.14, 1.1), STONE, [0, 0.07, 0]), p(box(1.35, 0.75, 0.7), 0xe9e2d0, [0, 0.51, -0.1]),
    ...[-0.56, -0.19, 0.19, 0.56].map((x) => p(cyl(0.07, 0.08, 0.75, 8), WHITE, [x, 0.51, 0.35])),
    p(box(1.55, 0.12, 0.95), 0x40618c, [0, 0.94, 0.02]), p(cone(0.95, 0.45, 4), 0x40618c, [0, 1.22, 0.02], [0, Math.PI / 4, 0], [1.1, 1, 0.65]),
    p(box(0.3, 0.45, 0.05), DARKWOOD, [0, 0.37, 0.26]), p(cyl(0.015, 0.015, 0.4, 4), INK, [0, 1.62, 0]), p(box(0.26, 0.16, 0.02), RED, [0.14, 1.73, 0])]],
  w_tower: [1.8, () => [p(box(0.75, 1.5, 0.75), 0xc9b596, [0, 0.75, 0]), p(box(0.92, 0.2, 0.92), 0xb29d7d, [0, 1.58, 0]),
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => p(box(0.22, 0.24, 0.22), 0xc9b596, [x * 0.34, 1.78, z * 0.34])),
    p(cone(0.45, 0.65, 4), RED, [0, 2.15, 0], [0, Math.PI / 4, 0]), p(box(0.26, 0.4, 0.05), DARKWOOD, [0, 0.2, 0.39]),
    ...[0.75, 1.2].map((y) => p(box(0.16, 0.24, 0.05), INK, [0, y, 0.39]))]],
  w_statue: [1.8, () => [p(box(0.85, 0.45, 0.85), 0x84878f, [0, 0.22, 0]), p(box(0.7, 0.12, 0.7), STONE, [0, 0.5, 0]), p(cyl(0.2, 0.38, 0.8, 8), 0xaeb4bc, [0, 0.95, 0]),
    p(ball(0.22, 1), 0xaeb4bc, [0, 1.55, 0]), p(cyl(0.07, 0.07, 0.55, 6), 0xaeb4bc, [0.3, 1.42, 0], [0, 0, -0.7]), p(ball(0.09, 0), 0xaeb4bc, [0.48, 1.63, 0]),
    p(cyl(0.07, 0.07, 0.5, 6), 0xaeb4bc, [-0.26, 1.08, 0.05], [0, 0, 0.3]), p(box(0.3, 0.16, 0.04), GOLD, [0, 0.25, 0.44])]],
  w_newspaper: [1.25, () => [...paper(1, 0.9, 0xe4e4dc, 0), p(box(0.82, 0.13, 0.02), INK, [0, 1.03, 0.02], [-0.15, 0, 0]),
    p(box(0.35, 0.3, 0.02), STEEL, [-0.22, 0.74, 0.065], [-0.15, 0, 0]),
    ...range(4).map((i) => p(box(0.36, 0.035, 0.02), 0x6c6f80, [0.22, 0.86 - i * 0.09, 0.05 + i * 0.013], [-0.15, 0, 0])),
    ...range(2).map((i) => p(box(0.8, 0.035, 0.02), 0x6c6f80, [0, 0.5 - i * 0.09, 0.103 + i * 0.013], [-0.15, 0, 0]))]],
  w_envelope: [1.1, () => [...paper(1.1, 0.75, 0xe2c391, 0), ...[-1, 1].map((s) => p(box(0.66, 0.035, 0.02), CRUST, [s * 0.27, 0.84, 0.005], [-0.15, 0, s * 0.55])),
    p(box(0.2, 0.2, 0.03), BLUE, [0.34, 0.85, 0.01], [-0.15, 0, 0]), p(cyl(0.1, 0.1, 0.05, 10), 0xa03030, [0, 0.66, 0.085], [Math.PI / 2 - 0.15, 0, 0])]],
  w_lantern: [1.5, () => [...stand(0.35), ...lanternBody(RED, GOLD), p(cyl(0.02, 0.05, 0.2, 5), YELLOW, [0, 0.45, 0])]],

  // lighthouse
  w_lamp: [1.45, () => [p(cyl(0.33, 0.4, 0.14, 10), 0x40618c, [0, 0.07, 0]), p(cyl(0.05, 0.05, 0.85, 6), GOLD, [0, 0.55, 0]), p(ball(0.16, 1), 0xfff1b8, [0, 1.02, 0]),
    p(cyl(0.25, 0.55, 0.48, 10), 0xffd27a, [0, 1.22, 0]), p(cyl(0.27, 0.27, 0.06, 10), 0x40618c, [0, 1.49, 0])]],
  w_compass: [1.1, () => [...stand(), p(cyl(0.6, 0.6, 0.18, 14), GOLD, [0, 0.82, 0], [0.55, 0, 0]), p(cyl(0.5, 0.5, 0.2, 14), CREAM, [0, 0.825, 0.005], [0.55, 0, 0]),
    ...[[RED, -1], [INK, 1]].map(([c, s]) => p(cone(0.1, 0.4, 4), c, [0, 0.925 - s * 0.104, 0.064 + s * 0.17], [0.55 + s * Math.PI / 2, 0, 0], [1, 1, 0.3])),
    p(ball(0.06, 0), GOLD, [0, 0.945, 0.075]), p(torus(0.12, 0.035), GOLD, [0, 1.2, -0.38])]],
  w_abandoned: [1.3, () => [p(box(0.8, 0.45, 1.5), 0x7b6a5c, [0, 0.22, 0], [0, 0, 0.28]), p(cone(0.45, 0.6, 4), 0x6b5a4e, [0, 0.22, 1], [Math.PI / 2, Math.PI / 4, 0], [1.2, 1, 0.6]),
    p(cyl(0.05, 0.06, 1.1, 6), DARKWOOD, [-0.2, 0.9, 0], [0, 0, 0.45]), p(box(0.02, 0.45, 0.4), 0xbdb8a8, [-0.3, 1, 0.22], [0.2, 0, 0.45]),
    ...[-0.4, 0.15, 0.5].map((z, i) => p(box(0.04, 0.12, 0.25), INK, [0.4 - i * 0.02, 0.33, z], [0, 0, 0.28])),
    ...[-0.55, 0.6].map((x) => p(cone(0.12, 0.55, 4), 0x8a9a4a, [x, 0.25, 0.6]))]],
  w_beacon: [1.7, () => [p(cyl(0.4, 0.55, 0.3, 8), STONE, [0, 0.15, 0]), ...range(4).map((i) => p(cyl(0.24 - i * 0.025, 0.265 - i * 0.025, 0.26, 8), i % 2 ? CREAM : RED, [0, 0.43 + i * 0.26, 0])),
    p(cyl(0.3, 0.3, 0.08, 10), 0x40618c, [0, 1.38, 0]), p(cyl(0.18, 0.18, 0.28, 8), YELLOW, [0, 1.55, 0]), p(cone(0.3, 0.26, 8), 0x40618c, [0, 1.82, 0]),
    ...ring(6, 0.48, (x, z, a) => p(box(0.26, 0.035, 0.035), YELLOW, [x, 1.55, z], [0, -a, 0]))]],
  w_logbook: [0.95, () => [...book(0x2f5a6a, true), p(cyl(0.02, 0.02, 0.6, 5), DARKWOOD, [0.45, 0.83, 0.15], [1.3, 0, 0.5]), p(cone(0.07, 0.3, 4), CREAM, [0.62, 0.92, -0.18], [-1.1, 0, -0.5], [1, 1, 0.3])]],
  w_spyglass: [1.3, () => [...[0, 2.1, 4.2].map((a) => p(cyl(0.035, 0.035, 0.85, 5), DARKWOOD, [Math.sin(a) * 0.17, 0.4, Math.cos(a) * 0.17], [-Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4])),
    ...[[0.2, -0.3, DARKWOOD], [0.15, 0.1, GOLD], [0.11, 0.45, DARKWOOD]].map(([r, x, c]) => p(cyl(r, r, 0.45, 9), c, [x, 0.95 + x * 0.33, 0], [0, 0, -Math.PI / 2 + 0.32])),
    p(cyl(0.23, 0.23, 0.08, 9), GOLD, [-0.52, 0.778, 0], [0, 0, -Math.PI / 2 + 0.32]), p(ball(0.1, 0), SKY, [0.68, 1.175, 0])]],
  w_palimpsest: [1.3, () => [p(box(0.9, 0.95, 0.05), 0xe2cf9c, [0, 0.82, 0]), ...[0.3, 1.34].map((y) => p(cyl(0.11, 0.11, 1.15, 8), PAPER, [0, y, 0], [0, 0, Math.PI / 2])),
    ...[0.3, 1.34].flatMap((y) => [-1, 1].map((s) => p(ball(0.1, 0), DARKWOOD, [s * 0.62, y, 0]))),
    ...range(5).map((i) => p(box(0.66, 0.035, 0.02), 0xb8a578, [0.03, 1.1 - i * 0.13, 0.035], [0, 0, 0.09])),
    ...range(4).map((i) => p(box(0.6 - (i === 3 ? 0.25 : 0), 0.045, 0.02), 0x5a3a28, [i === 3 ? -0.12 : 0, 1.05 - i * 0.15, 0.04])),
    p(box(0.3, 0.2, 0.25), STONE, [0, 0.1, 0])]],
};

const cache = new Map<string, THREE.BufferGeometry>();

function build(height: number, parts: Parts): THREE.BufferGeometry {
  const g = bakeGeometry(parts);
  g.computeBoundingBox();
  const { min, max } = g.boundingBox!;
  g.translate(0, -min.y, 0);
  const s = height / (max.y - min.y);
  g.scale(s, s, s);
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

/**
 * A low-poly model of a word: origin on the ground, 0.8–1.8 units tall, facing +z, one mesh.
 * Returns null for words without a model (abstract words, or words that never appear in a zone).
 */
export function wordModel(wordId: string): THREE.Group | null {
  if (!Object.hasOwn(MODELS, wordId)) return null;
  let g = cache.get(wordId);
  if (!g) {
    const [height, parts] = MODELS[wordId];
    cache.set(wordId, (g = build(height, parts())));
  }
  const group = new THREE.Group();
  group.add(bakedMesh(g));
  return group;
}

let page: THREE.BufferGeometry | undefined;

/** A lost page: one shared mesh instead of three boxes each. Centred on its origin. */
export function pageModel(): THREE.Group {
  page ??= bakeGeometry([
    mesh(box(0.6, 0.8, 0.06), 0xfff1cf),
    mesh(box(0.7, 0.12, 0.14), 0xc9863f, 0, 0.42, 0),
    mesh(box(0.7, 0.12, 0.14), 0xc9863f, 0, -0.42, 0),
  ]);
  const group = new THREE.Group();
  group.add(bakedMesh(page));
  return group;
}
