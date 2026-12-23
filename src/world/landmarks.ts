/**
 * The big shapes that tell each area apart from far away. Everything is built from kit meshes so
 * World.mergeStatic can bake it; only the windmill sails move.
 */
import * as THREE from 'three';
import { ball, box, cone, cyl, glassMesh, group, house, mesh, sprite, stall } from './kit';
import { bakeGeometry, bakedMesh } from './models';

export interface Placed { obj: THREE.Object3D; x: number; z: number; rot?: number; /** [dx, dz, r] in local space */ solid?: [number, number, number][]; }

const WOOD = 0x9c6b43, DARKWOOD = 0x6b4226, CREAM = 0xfff6e5, RED = 0xd9483f, BLUE = 0x2f6fa8, STONE = 0xb8b0a2, ROCK = 0x8f96a3, GOLD = 0xf2c14e;

function at(m: THREE.Mesh, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  return m;
}

const hemi = new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2);

function flag(color: number, x: number, y: number, z: number) {
  return group(mesh(cyl(0.07, 0.07, 2, 5), DARKWOOD, x, y + 1, z), mesh(box(1.3, 0.75, 0.06), color, x + 0.68, y + 1.6, z));
}

// ---------- harbor ----------

/** hull, deck and two masts of striped sails; floats with its origin at sea level */
function ship() {
  const g = group(
    mesh(box(4.6, 2, 10), 0x7a3b30, 0, 0.5, 0), mesh(box(4.9, 0.4, 10.3), GOLD, 0, 1.45, 0), mesh(box(4.1, 0.3, 9.4), 0xd9a066, 0, 1.75, 0),
    at(mesh(cone(2.3, 3.4, 4), 0x7a3b30, 0, 0.5, 6.6), Math.PI / 2, Math.PI / 4, 0, 1, 1, 0.62),
    mesh(box(4.2, 1.9, 2.4), 0x9a4b3c, 0, 2.7, -3.9), mesh(box(4.5, 0.3, 2.7), DARKWOOD, 0, 3.75, -3.9),
    at(mesh(cyl(0.1, 0.14, 4, 6), DARKWOOD, 0, 2.8, 7.4), 1.1),
  );
  for (const [z, h] of [[2, 11], [-1.8, 9]]) {
    g.add(mesh(cyl(0.16, 0.22, h, 7), DARKWOOD, 0, 1.8 + h / 2, z));
    for (let i = 0; i < 2; i++) {
      const w = 5.4 - i * 1.6, sh = h * 0.3, y = 1.8 + h * (0.38 + i * 0.36);
      for (let s = 0; s < 5; s++) g.add(mesh(box(w / 5, sh, 0.16), s % 2 ? RED : CREAM, -w / 2 + (w / 5) * (s + 0.5), y, z + 0.35 - Math.abs(s - 2) * 0.12));
      g.add(mesh(box(w + 0.5, 0.14, 0.14), DARKWOOD, 0, y + sh / 2 + 0.05, z + 0.25));
    }
    g.add(flag(RED, 0, 1.4 + h, z));
  }
  for (let i = -3; i <= 3; i++) for (const x of [-2.32, 2.32]) g.add(mesh(ball(0.22, 0), 0x3a2b22, x, 0.8, i * 1.3));
  return g;
}

function rowboat(color: number) {
  return group(mesh(box(1.6, 0.6, 3), color, 0, 0.2, 0), at(mesh(cone(0.8, 1.2, 4), color, 0, 0.2, 2), Math.PI / 2, Math.PI / 4, 0, 1, 1, 0.55),
    mesh(box(1.3, 0.14, 2.7), 0xd9a066, 0, 0.55, 0), mesh(box(1.5, 0.14, 0.4), DARKWOOD, 0, 0.68, -0.3));
}

/** tall timber crane with a crate on its hook: the harbor's silhouette */
function crane() {
  const g = group(mesh(cyl(1.5, 1.8, 0.8, 8), STONE, 0, 0.4, 0));
  for (const x of [-0.7, 0.7]) g.add(at(mesh(box(0.4, 9, 0.4), DARKWOOD, x * 0.6, 5, 0), 0, 0, x * 0.11));
  for (let y = 2; y < 9; y += 2) g.add(mesh(box(1.3, 0.2, 0.3), WOOD, 0, y, 0));
  g.add(mesh(box(0.45, 0.45, 9), WOOD, 0, 9.5, 2.4), at(mesh(box(0.2, 0.2, 5.2), DARKWOOD, 0, 8.1, 2), -0.62), mesh(box(1.4, 1.2, 1.4), 0x5a4a42, 0, 9.4, -2),
    mesh(cyl(0.05, 0.05, 4.4, 4), 0x2b2b30, 0, 7.2, 6.6), mesh(box(1.5, 1.3, 1.5), 0xb07d48, 0, 4.4, 6.6), mesh(box(1.6, 0.2, 1.6), DARKWOOD, 0, 4.4, 6.6),
    mesh(cone(0.9, 1.1, 4), BLUE, 0, 10.5, 0), flag(GOLD, 0, 10.6, 0));
  return g;
}

function warehouse() {
  const g = group(mesh(box(7, 3.6, 5), 0xd98a4f, 0, 1.8, 0), at(mesh(cyl(3, 3, 7.4, 3), BLUE, 0, 4.35, 0), 0, 0, Math.PI / 2, 0.55, 1, 1),
    mesh(box(2.2, 2.6, 0.2), DARKWOOD, 0, 1.3, 2.5), glassMesh(box(1, 1, 0.14), -2.4, 2.2, 2.52), glassMesh(box(1, 1, 0.14), 2.4, 2.2, 2.52),
    mesh(box(2.8, 0.7, 0.16), CREAM, 0, 3.15, 2.56), at(mesh(ball(0.32, 0), BLUE, 0, 3.15, 2.68), 0, 0, 0, 1.8, 0.8, 0.4));
  for (const [x, z] of [[-4.2, 1.8], [-4.3, 0.4], [4.2, 2]]) g.add(mesh(cyl(0.6, 0.6, 1.3, 9), 0x8d6240, x, 0.65, z), mesh(cyl(0.63, 0.63, 0.16, 9), 0x4a5160, x, 0.95, z));
  return g;
}

function pier() {
  const g = group();
  for (let i = 0; i < 10; i++) {
    g.add(mesh(box(4.4, 0.24, 1.32), i % 3 ? WOOD : 0xb07d48, 0, 0.05, 73 + i * 1.45));
    if (i % 2) for (const x of [-2.3, 2.3]) g.add(mesh(cyl(0.2, 0.22, 3.2, 7), DARKWOOD, x, -0.5, 73 + i * 1.45), mesh(ball(0.24, 0), CREAM, x, 1.2, 73 + i * 1.45));
  }
  return g;
}

/** welcome arch over the dock with a golden fish */
function dockArch() {
  const g = group();
  for (const x of [-3.3, 3.3]) g.add(mesh(cyl(0.3, 0.38, 6, 8), CREAM, x, 3, 0), mesh(cyl(0.45, 0.45, 0.7, 8), RED, x, 1, 0), flag(BLUE, x, 6, 0));
  g.add(mesh(box(7.4, 1.1, 0.4), BLUE, 0, 5.6, 0), at(mesh(ball(0.6, 1), GOLD, 0.2, 6.75, 0), 0, 0, 0, 1.6, 1, 0.5),
    at(mesh(cone(0.55, 0.8, 4), GOLD, -1.05, 6.75, 0), 0, 0, -Math.PI / 2, 1, 1, 0.4), mesh(ball(0.1, 0), 0x1d1d28, 0.75, 6.9, 0.3));
  for (let i = -3; i <= 3; i++) g.add(mesh(ball(0.2, 0), CREAM, i * 0.95, 5.6, 0.24));
  return g;
}

/** The visitors' ferry, baked into one mesh: white hull, a deck house and a red funnel. Bow towards +z. */
export function ferry() {
  const g = group(
    mesh(box(4.4, 1.6, 8.4), 0xf4f1ea, 0, 0.8, -0.4), mesh(box(4.6, 0.4, 8.6), RED, 0, 0.35, -0.4),
    at(mesh(cone(2.2, 2.6, 4), 0xf4f1ea, 0, 0.8, 5.1), Math.PI / 2, Math.PI / 4, 0, 1, 1, 0.52),
    mesh(box(3.9, 0.2, 8), 0xd9a066, 0, 1.7, -0.4), mesh(box(3, 1.9, 3.8), CREAM, 0, 2.75, -1.4), mesh(box(3.3, 0.25, 4.1), BLUE, 0, 3.8, -1.4),
    mesh(cyl(0.55, 0.65, 1.9, 9), RED, 0, 4.8, -2.2), mesh(cyl(0.6, 0.6, 0.35, 9), DARKWOOD, 0, 5.75, -2.2), flag(GOLD, 0, 2.6, 3.4),
  );
  for (const z of [-2.6, -1.4, -0.2]) for (const x of [-1.52, 1.52]) g.add(mesh(box(0.08, 0.7, 0.75), 0x6fb8d8, x, 2.9, z, false));
  for (const x of [-2.25, 2.25]) {
    g.add(mesh(box(0.1, 0.1, 6.4), DARKWOOD, x * 0.92, 2.45, 0.6));
    for (let z = -2.4; z <= 4; z += 1.6) g.add(mesh(box(0.1, 0.75, 0.1), DARKWOOD, x * 0.92, 2.1, z, false));
    g.add(at(mesh(new THREE.TorusGeometry(0.42, 0.13, 5, 10), RED, x * 1.03, 1.05, 1.4), 0, Math.PI / 2));
  }
  g.updateMatrixWorld(true);
  const parts: THREE.Mesh[] = [];
  g.traverse((o) => o instanceof THREE.Mesh && parts.push(o));
  return bakedMesh(bakeGeometry(parts));
}

// ---------- village ----------

function chapel() {
  const g = group(
    mesh(box(5, 3.6, 4.4), CREAM, 0.6, 1.8, -0.4), at(mesh(cyl(2.7, 2.7, 5.4, 3), 0xe8743b, 0.6, 4.3, -0.4), 0, 0, Math.PI / 2, 0.6, 1, 1),
    mesh(box(2.6, 8.4, 2.6), 0xf6e3b4, -2.4, 4.2, 0.6), mesh(box(3, 0.35, 3), DARKWOOD, -2.4, 8.5, 0.6),
    at(mesh(cone(2.15, 4.6, 4), 0xe8743b, -2.4, 10.9, 0.6), 0, Math.PI / 4), mesh(ball(0.28, 0), GOLD, -2.4, 13.4, 0.6),
    mesh(box(1.2, 2.1, 0.2), DARKWOOD, -2.4, 1.05, 1.92), at(mesh(cyl(0.6, 0.6, 0.2, 12), GOLD, -2.4, 4.6, 1.9), Math.PI / 2),
    glassMesh(box(0.9, 1.5, 0.12), -2.4, 6.6, 1.94), glassMesh(box(0.8, 1.4, 0.12), 0.6, 2.1, 1.82), glassMesh(box(0.8, 1.4, 0.12), 2.3, 2.1, 1.82),
  );
  return g;
}

/** four poles with strings of little flags: the village square reads from across the island */
function bunting(half: number) {
  const g = group();
  const corners = [[-half, -half], [half, -half], [half, half], [-half, half]];
  const colours = [RED, GOLD, BLUE, 0x58a84a, 0xff7aa2];
  corners.forEach(([x, z], i) => {
    g.add(mesh(cyl(0.11, 0.15, 5.6, 6), CREAM, x, 2.8, z), mesh(ball(0.24, 0), GOLD, x, 5.7, z));
    const [bx, bz] = corners[(i + 1) % 4];
    const yaw = Math.atan2(-(bz - z), bx - x);
    for (let k = 1; k < 12; k++) {
      const t = k / 12;
      g.add(at(mesh(cone(0.34, 0.75, 3), colours[k % 5], x + (bx - x) * t, 5.1 - Math.sin(t * Math.PI) * 1.1, z + (bz - z) * t, false), Math.PI, yaw, 0, 1, 1, 0.2));
    }
  });
  return g;
}

function flowerBed(color: number) {
  const g = group(mesh(box(2.4, 0.35, 1), WOOD, 0, 0.18, 0), mesh(box(2.2, 0.12, 0.8), 0x6b4a32, 0, 0.36, 0));
  for (let i = 0; i < 9; i++) g.add(mesh(ball(0.2, 0), i % 4 === 3 ? CREAM : color, -0.95 + i * 0.24, 0.55 + (i % 2) * 0.1, (i % 3 - 1) * 0.22, false));
  return g;
}

/** where the game corner stands, just off the fountain square */
export const ARCADE: [number, number] = [11, 9.4];

/** The game corner: a striped booth with a giant die on the roof, a turning prize wheel, cards and lamps. Faces +z. */
function arcade() {
  const PURPLE = 0x7a4fb5, TEAL = 0x2fae9a, PINK = 0xff6f91;
  const g = group(
    // plank floor, counter and back wall
    mesh(box(5.4, 0.18, 3.8), WOOD, 0, 0.09, 0.2, false), mesh(box(3.6, 1.05, 0.8), PURPLE, 0, 0.7, 1.1), mesh(box(3.9, 0.16, 1.05), CREAM, 0, 1.3, 1.1),
    mesh(box(4.6, 3, 0.25), 0x4a3670, 0, 1.6, -1.35),
  );
  for (const x of [-2.3, 2.3]) for (const z of [-1.35, 1.45]) g.add(mesh(cyl(0.13, 0.16, 3.5, 6), CREAM, x, 1.75, z), mesh(ball(0.2, 0), GOLD, x, 3.95, z));
  // striped awning with a scalloped edge
  for (let i = 0; i < 8; i++) {
    const x = -2.45 + i * 0.7, c = i % 2 ? GOLD : PURPLE;
    g.add(at(mesh(box(0.7, 0.14, 3.6), c, x, 3.72, 0.1), 0.13), at(mesh(cone(0.36, 0.55, 3), c, x, 3.2, 1.9, false), Math.PI, 0, 0, 1, 1, 0.25));
  }
  // the sign anyone can read without words: a great die, tipped so three faces show
  const die = group(mesh(box(1.7, 1.7, 1.7), CREAM, 0, 0, 0));
  const pips = (spots: [number, number][], place: (u: number, v: number) => [number, number, number], color: number) =>
    spots.forEach(([u, v]) => die.add(mesh(ball(0.17, 0), color, ...place(u * 0.48, v * 0.48), false)));
  pips([[-1, -1], [-1, 1], [0, 0], [1, -1], [1, 1]], (u, v) => [u, v, 0.83], RED);
  pips([[-1, -1], [0, 0], [1, 1]], (u, v) => [0.83, v, -u], PURPLE);
  pips([[-1, 1], [1, -1]], (u, v) => [u, 0.83, v], TEAL);
  die.position.set(0, 5.35, 0);
  die.rotation.set(0.12, -0.55, 0.2);
  g.add(die, mesh(cyl(0.16, 0.2, 0.8, 6), DARKWOOD, 0, 4.2, 0));
  // cards on the counter and two big ones on the wall
  for (const [i, c] of [RED, BLUE, GOLD, TEAL].entries()) g.add(at(mesh(box(0.45, 0.05, 0.65), c, -1.2 + i * 0.6, 1.41, 1.15, false), 0, (i - 1.5) * 0.2));
  for (const [x, c, tilt] of [[1.1, RED, -0.12], [1.75, BLUE, 0.16]] as const) {
    g.add(at(mesh(box(0.75, 1.05, 0.08), CREAM, x, 2.3, -1.18, false), 0, 0, tilt), at(mesh(box(0.3, 0.3, 0.06), c, x, 2.3, -1.12, false), 0, 0, tilt + Math.PI / 4));
  }
  // prize wheel
  const slices: THREE.Mesh[] = [];
  const colours = [RED, GOLD, BLUE, CREAM, PINK, TEAL, GOLD, PURPLE];
  colours.forEach((c, i) => {
    const slice = new THREE.Mesh(new THREE.CircleGeometry(0.85, 3, (i * Math.PI) / 4, Math.PI / 4));
    slice.material = mesh(box(0.01, 0.01, 0.01), c, 0, 0, 0).material;
    slice.updateMatrixWorld(true);
    slices.push(slice);
  });
  slices.push(at(mesh(cyl(0.16, 0.16, 0.16, 8), DARKWOOD, 0, 0, 0.06), Math.PI / 2));
  for (const m of slices) m.updateMatrixWorld(true);
  const wheel = group(bakedMesh(bakeGeometry(slices)));
  wheel.name = 'spin';
  wheel.position.set(-3.5, 2, 1.75);
  g.add(wheel, mesh(box(0.2, 2, 0.16), DARKWOOD, -3.5, 1, 1.6), mesh(box(1.3, 0.16, 0.7), DARKWOOD, -3.5, 0.08, 1.6), mesh(cone(0.18, 0.38, 3), DARKWOOD, -3.5, 3.02, 1.8, false));
  // lamps: unlit, so they stay bright and get a halo at night
  for (const x of [-2.3, -0.8, 0.8, 2.3]) g.add(glow(ball(0.2, 0), 0xffd27a, x, 3.05, 1.72));
  // a pennant pole on the far side from the wheel, strung to the roof
  g.add(mesh(cyl(0.09, 0.12, 4.4, 6), DARKWOOD, 3.4, 2.2, 1.6), flag(PINK, 3.4, 3.4, 1.6), glow(ball(0.22, 0), 0xffd27a, 3.4, 4.55, 1.6));
  for (let k = 1; k < 5; k++) g.add(at(mesh(cone(0.18, 0.42, 3), colours[k], 3.4 - k * 0.22, 3.9 - Math.sin((k / 5) * Math.PI) * 0.35, 1.62, false), Math.PI, 0, 0, 1, 1, 0.25));
  const name = sprite('🎲 Games', { size: 4.2 });
  name.position.y = 7.3;
  g.add(name);
  return g;
}

// ---------- farm ----------

function windmill() {
  const g = group(
    mesh(cyl(1.9, 3, 9, 8), CREAM, 0, 4.5, 0), mesh(cyl(3.15, 3.15, 0.4, 8), DARKWOOD, 0, 2.4, 0), mesh(cone(2.6, 2.8, 8), RED, 0, 10.4, 0),
    mesh(box(1.3, 2.1, 0.3), DARKWOOD, 0, 1.05, 2.9), glassMesh(box(0.8, 0.9, 0.3), 0, 4.6, 2.35), glassMesh(box(0.7, 0.8, 0.3), 0, 6.8, 2.05),
  );
  const parts: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const arm = group(mesh(box(0.22, 6, 0.14), DARKWOOD, 0, 3.1, 0), mesh(box(1.5, 4.4, 0.08), 0xfff0cf, 0.78, 3.7, 0));
    for (let k = 0; k < 5; k++) arm.add(mesh(box(1.6, 0.1, 0.12), WOOD, 0.75, 1.6 + k * 1.05, 0.03));
    arm.rotation.z = (i * Math.PI) / 2;
    arm.updateMatrixWorld(true);
    arm.traverse((o) => o instanceof THREE.Mesh && parts.push(o));
  }
  parts.push(at(mesh(cyl(0.55, 0.55, 0.9, 8), RED, 0, 0, -0.1), Math.PI / 2));
  const sails = group(bakedMesh(bakeGeometry(parts)));
  sails.name = 'spin';
  sails.position.set(0, 8.4, 2.9);
  g.add(sails);
  return g;
}

function silo() {
  const g = group(mesh(cyl(1.8, 1.8, 7, 12), 0xd8d2c4, 0, 3.5, 0), mesh(hemi, RED, 0, 7, 0));
  (g.children[1] as THREE.Mesh).scale.set(1.9, 1.7, 1.9);
  for (const y of [1.4, 3.4, 5.4]) g.add(mesh(cyl(1.86, 1.86, 0.22, 12), 0x8b929c, 0, y, 0));
  g.add(mesh(ball(0.25, 0), GOLD, 0, 8.8, 0));
  return g;
}

function wheatField(w: number, d: number) {
  const g = group(mesh(box(w + 0.6, 0.08, d + 0.6), 0x8a6a3c, 0, 0.02, 0, false));
  const nx = Math.floor(w / 0.75), nz = Math.floor(d / 1);
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++)
      g.add(mesh(cone(0.2, 1, 4), (i + j) % 3 ? 0xf2c14e : 0xe0a93a, -w / 2 + i * 0.75 + (j % 2) * 0.3, 0.5, -d / 2 + j + 0.5, false));
  return g;
}

function scarecrow() {
  return group(mesh(cyl(0.1, 0.12, 2.4, 6), DARKWOOD, 0, 1.2, 0), mesh(box(2.2, 0.14, 0.14), DARKWOOD, 0, 1.8, 0), mesh(box(0.8, 0.9, 0.4), BLUE, 0, 1.55, 0),
    mesh(ball(0.38, 1), 0xe3c56a, 0, 2.35, 0), mesh(cyl(0.65, 0.65, 0.08, 10), 0xb8433a, 0, 2.62, 0), mesh(cone(0.38, 0.6, 8), 0xb8433a, 0, 2.95, 0));
}

function hayBale() {
  const g = group(at(mesh(cyl(0.9, 0.9, 1.3, 10), 0xe3c56a, 0, 0.9, 0), 0, 0, Math.PI / 2), at(mesh(cyl(0.93, 0.93, 0.14, 10), 0xc79a43, 0, 0.9, 0), 0, 0, Math.PI / 2));
  return g;
}

// ---------- forest ----------

function greatTree() {
  const g = group(mesh(cyl(1.5, 2.3, 9, 9), 0x6b4a32, 0, 4.5, 0));
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05;
    g.add(at(mesh(cone(0.75, 3.4, 5), 0x6b4a32, Math.cos(a) * 2.3, 0.7, Math.sin(a) * 2.3), Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2));
  }
  const crown: [number, number, number, number, number][] = [
    [0, 13.5, 0, 5.2, 0x2f7d5a], [4, 11.5, 1, 3.4, 0x3f8f4f], [-4, 11.8, -0.5, 3.6, 0x58a84a], [0.5, 11.2, 4, 3, 0x58a84a],
    [-0.5, 11.5, -4, 3.2, 0x3f8f4f], [1, 17, -0.5, 3.4, 0x7cb342], [-2.4, 15.6, 2, 2.6, 0x3f8f4f],
  ];
  for (const [x, y, z, r, c] of crown) g.add(mesh(ball(r, 1), c, x, y, z));
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4;
    g.add(mesh(ball(0.26, 0), 0xffe38a, Math.cos(a) * (3.5 + (i % 3)), 8.6 + (i % 4) * 0.6, Math.sin(a) * (3.5 + (i % 3)), false),
      mesh(cyl(0.02, 0.02, 1.4, 4), DARKWOOD, Math.cos(a) * (3.5 + (i % 3)), 9.5 + (i % 4) * 0.6, Math.sin(a) * (3.5 + (i % 3)), false));
  }
  // tree-house
  g.add(mesh(cyl(3, 3, 0.3, 9), WOOD, 0, 6.2, 0), mesh(box(1.9, 1.7, 1.6), 0xc79a63, 0, 7.2, 1.9), at(mesh(cone(1.7, 1.3, 4), RED, 0, 8.7, 1.9), 0, Math.PI / 4),
    glassMesh(box(0.6, 0.6, 0.1), 0, 7.3, 2.72));
  for (const x of [-0.35, 0.35]) g.add(mesh(box(0.1, 6.4, 0.1), DARKWOOD, x, 3.1, 2.75));
  for (let y = 0.6; y < 6; y += 0.7) g.add(mesh(box(0.8, 0.09, 0.09), WOOD, 0, y, 2.75));
  return g;
}

function cabin() {
  const g = house(0x8d6240, 0x3f6b46, 5.6, 4.4);
  for (const y of [0.6, 1.4, 2.2, 3]) g.add(mesh(box(5.75, 0.14, 4.55), 0x6b4a32, 0, y, 0));
  return g;
}

function giantMushroom(s: number) {
  const g = group(mesh(cyl(0.45 * s, 0.65 * s, 2.2 * s, 8), CREAM, 0, 1.1 * s, 0), mesh(cone(1.9 * s, 1.3 * s, 10), RED, 0, 2.7 * s, 0),
    mesh(cyl(1.75 * s, 1.9 * s, 0.14 * s, 10), 0xf6ecd2, 0, 2.02 * s, 0));
  for (let i = 0; i < 6; i++) g.add(mesh(ball(0.2 * s, 0), CREAM, Math.cos(i) * 1.05 * s, 2.7 * s, Math.sin(i) * 1.05 * s));
  return g;
}

/** an unlit mesh: World.mergeStatic keeps it bright at night and gives it a halo */
function glow(g: THREE.BufferGeometry, color: number, x: number, y: number, z: number) {
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color }));
  m.position.set(x, y, z);
  return m;
}

/** a mossy cliff with a waterfall feeding the pond; faces +z. The falling drops live in critters.ts */
function waterfall() {
  const g = group();
  const rock = (x: number, y: number, z: number, r: number, c: number) => g.add(at(mesh(ball(r, 0), c, x, y, z), x, y * 2, 0, 1, 1.15, 0.85));
  for (const [x, y, r] of [[-3.6, 1.4, 2.4], [3.6, 1.6, 2.6], [-2.6, 4.4, 2], [2.7, 4.8, 2.1], [0, 3, 2.6], [-1.5, 7, 1.5], [1.6, 7.4, 1.6], [-5.4, 0.8, 1.6], [5.6, 0.9, 1.7]])
    rock(x, y, -1.6, r, (x + y) % 2 > 0 ? ROCK : 0x6f7b80);
  for (const [x, y] of [[-3, 6.2], [3, 6.7], [-4.8, 2.9], [4.9, 3.1], [-1.4, 8.3], [1.9, 8.7]]) g.add(mesh(ball(0.75, 0), 0x5da84a, x, y, -1.2));
  // the water itself: a wide ribbon, lighter streaks and a foaming pool
  g.add(mesh(box(2.4, 7, 0.4), 0x58c4e4, 0, 3.5, 0.55, false), mesh(box(2.8, 0.5, 2.4), 0x58c4e4, 0, 7, -0.5, false));
  for (const [x, w] of [[-0.75, 0.22], [0.1, 0.34], [0.8, 0.18]]) g.add(mesh(box(w, 6.8, 0.1), 0xd8f6ff, x, 3.5, 0.78, false));
  g.add(mesh(cyl(2.6, 2.6, 0.12, 14), 0x4fb3cf, 0, 0.08, 1.6, false));
  for (let i = 0; i < 9; i++) g.add(mesh(ball(0.34 - (i % 3) * 0.07, 0), 0xf2fdff, -1.4 + i * 0.35, 0.25, 1 + (i % 2) * 0.3, false));
  return g;
}

/** a ring of tall mushrooms that light up the forest after dark */
function glowCaps() {
  const g = group();
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9, r = i ? 1.7 : 0, h = i ? 0.8 + (i % 3) * 0.45 : 2.4;
    g.add(mesh(cyl(0.09, 0.14, h, 6), 0xe8f4ee, Math.cos(a) * r, h / 2, Math.sin(a) * r),
      glow(cone(i ? 0.42 : 0.9, i ? 0.36 : 0.7, 8), i % 2 ? 0x7ff0d8 : 0x8fc8ff, Math.cos(a) * r, h + 0.1, Math.sin(a) * r));
  }
  return g;
}

/** a natural stone arch over the road: the doorway to the headland */
function rockArch() {
  const g = group();
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * Math.PI;
    const thick = 1.25 + Math.abs(Math.cos(a)) * 0.75;
    g.add(at(mesh(ball(thick, 0), i % 3 ? ROCK : 0x767d8c, Math.cos(a) * 5.4, Math.sin(a) * 6.6 + 0.6, Math.sin(i * 7) * 0.25), i, i * 2.1, 0, 1, 1, 0.8));
  }
  g.add(mesh(ball(0.8, 0), 0x6ea84a, -1.2, 8.2, 0), mesh(ball(0.6, 0), 0x6ea84a, 1.6, 7.9, 0.2), flag(RED, 0, 8.2, 0));
  for (const x of [-3.6, 3.6]) g.add(mesh(box(0.1, 1.2, 0.1), DARKWOOD, x, 4.6, 0.9), glow(box(0.45, 0.6, 0.45), 0xffd27a, x, 3.8, 0.9));
  return g;
}

/** ribs, keel and a leaning mast of a ship that did not make it past the rocks */
function wreck() {
  const g = group(at(mesh(box(0.5, 0.5, 8), DARKWOOD, 0, 0.3, 0)));
  for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) {
    const h = 2.4 - Math.abs(i) * 0.3 - (s > 0 && i % 2 ? 0.8 : 0);
    g.add(at(mesh(box(0.24, h, 0.3), WOOD, s * 1.25, h / 2, i * 1.1), 0, 0, -s * 0.35));
  }
  g.add(at(mesh(box(2.6, 1.8, 0.3), 0x7a3b30, 0, 1.1, -3.8), -0.2), at(mesh(cyl(0.14, 0.2, 6, 6), DARKWOOD, 0.7, 2.6, 0.5), 0, 0, -0.55),
    at(mesh(box(2.2, 1.6, 0.06), 0xd8d2c0, 1.9, 3.7, 0.5), 0, 0, -0.55));
  return g;
}

// ---------- dressing: the small things that keep open ground from looking empty ----------

/** posts joined by a sagging string with pennants and lamps; runs along +x from the origin */
function lanternLine(spans: number, step = 7) {
  const g = group();
  const colours = [RED, GOLD, BLUE, 0x58a84a, 0xff7aa2];
  for (let i = 0; i <= spans; i++) g.add(mesh(cyl(0.1, 0.13, 3.6, 6), DARKWOOD, i * step, 1.8, 0), mesh(ball(0.18, 0), GOLD, i * step, 3.7, 0));
  for (let i = 0; i < spans; i++) for (let k = 1; k < 8; k++) {
    const t = k / 8, x = (i + t) * step, y = 3.45 - Math.sin(t * Math.PI) * 0.75;
    if (k % 2) g.add(at(mesh(cone(0.24, 0.55, 3), colours[(i * 3 + k) % 5], x, y - 0.25, 0, false), Math.PI, 0, 0, 1, 1, 0.2));
    else if (k === 4) g.add(glow(ball(0.24, 0), 0xffd27a, x, y - 0.2, 0));
  }
  return g;
}

const posts = (spans: number, step = 7): [number, number, number][] => Array.from({ length: spans + 1 }, (_, i) => [i * step, 0, 0.2]);

function lanternPost() {
  return group(mesh(cyl(0.09, 0.13, 2.4, 6), DARKWOOD, 0, 1.2, 0), mesh(box(0.7, 0.1, 0.1), DARKWOOD, 0.28, 2.4, 0),
    glow(box(0.34, 0.42, 0.34), 0xffd27a, 0.55, 2.05, 0), mesh(cone(0.34, 0.24, 4), DARKWOOD, 0.55, 2.4, 0));
}

function umbrella(color: number) {
  const g = group(mesh(cyl(0.07, 0.07, 2.8, 5), CREAM, 0, 1.4, 0), mesh(cone(1.9, 0.8, 8), color, 0, 2.9, 0), mesh(ball(0.14, 0), GOLD, 0, 3.4, 0),
    mesh(box(1.3, 0.07, 2.3), CREAM, 1.3, 0.05, 0.3, false));
  for (let i = 0; i < 3; i++) g.add(mesh(box(1.3, 0.09, 0.3), color, 1.3, 0.06, -0.4 + i * 0.7, false));
  return g;
}

/** fishing nets hung with the morning's catch */
function dryingRack() {
  const g = group(mesh(box(3.6, 0.12, 0.12), DARKWOOD, 0, 2.1, 0), mesh(box(3.6, 0.1, 0.1), WOOD, 0, 1.3, 0));
  for (const x of [-1.8, 1.8]) g.add(mesh(cyl(0.1, 0.12, 2.3, 6), DARKWOOD, x, 1.15, 0));
  for (let i = 0; i < 6; i++) g.add(at(mesh(ball(0.2, 0), i % 2 ? 0x8fb8d0 : 0xb8d0dc, -1.4 + i * 0.56, 1.75, 0), 0, 0, 0, 0.6, 1.7, 0.4), mesh(cone(0.15, 0.22, 4), 0x6f93ab, -1.4 + i * 0.56, 2, 0));
  return g;
}

function sandcastle() {
  const sand = 0xd9b56f;
  const g = group(mesh(box(1.8, 0.5, 1.8), sand, 0, 0.25, 0), mesh(box(0.8, 0.5, 0.8), sand, 0, 0.75, 0), mesh(cone(0.55, 0.5, 4), sand, 0, 1.25, 0), flag(RED, 0, 0.4, 0));
  for (const x of [-0.9, 0.9]) for (const z of [-0.9, 0.9]) g.add(mesh(cyl(0.32, 0.38, 0.9, 8), sand, x, 0.45, z), mesh(cone(0.4, 0.4, 8), sand, x, 1.1, z));
  return g;
}

function anchor() {
  const iron = 0x4a5160;
  return group(mesh(box(0.24, 2.2, 0.2), iron, 0, 1.2, 0), mesh(box(1.1, 0.18, 0.18), iron, 0, 1.9, 0), mesh(new THREE.TorusGeometry(0.28, 0.07, 5, 10), iron, 0, 2.55, 0),
    at(mesh(new THREE.TorusGeometry(0.85, 0.13, 5, 10, Math.PI), iron, 0, 1, 0), Math.PI), mesh(cone(0.24, 0.45, 4), iron, -0.85, 1.15, 0), mesh(cone(0.24, 0.45, 4), iron, 0.85, 1.15, 0));
}

function barrels() {
  const g = group();
  for (const [x, y, z] of [[0, 0, 0], [1.3, 0, 0.2], [0.65, 1.2, 0.1], [0.3, 0, 1.3]])
    g.add(mesh(cyl(0.55, 0.55, 1.2, 9), 0x8d6240, x, y + 0.6, z), mesh(cyl(0.59, 0.59, 0.14, 9), 0x4a5160, x, y + 0.9, z), mesh(cyl(0.59, 0.59, 0.14, 9), 0x4a5160, x, y + 0.3, z));
  return g;
}

/** starfish, shells and pebbles strewn flat on the ground: nothing to bump into */
function strewn(radius: number, n: number, colours: number[]) {
  const g = group();
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996, r = radius * Math.sqrt((i + 0.5) / n), x = Math.cos(a) * r, z = Math.sin(a) * r, c = colours[i % colours.length];
    if (i % 4) g.add(at(mesh(ball(0.14 + (i % 3) * 0.05, 0), c, x, 0.06, z, false), i, i * 2, 0, 1, 0.5, 1));
    else for (let k = 0; k < 5; k++) g.add(at(mesh(cone(0.1, 0.45, 4), c, x + Math.sin(k * 1.2566) * 0.2, 0.06, z + Math.cos(k * 1.2566) * 0.2, false), Math.PI / 2, k * 1.2566, 0, 1, 1, 0.4));
  }
  return g;
}

/** planks laid across the sand */
function boardwalk(length: number) {
  const g = group();
  for (let i = 0; i * 0.95 < length; i++) g.add(at(mesh(box(3.2 + (i % 3) * 0.2, 0.08, 0.92), i % 3 ? WOOD : 0xb07d48, 0, 0.04, i * 0.95, false), 0, (i % 5 - 2) * 0.008));
  return g;
}

function pumpkins() {
  const g = group(mesh(box(4.6, 0.06, 3.4), 0x8a6a3c, 0, 0.02, 0, false));
  for (let i = 0; i < 11; i++) {
    const x = -1.9 + (i % 4) * 1.25 + (i % 3) * 0.15, z = -1.1 + Math.floor(i / 4) * 1.1, r = 0.3 + (i % 3) * 0.09;
    g.add(at(mesh(ball(r, 1), i % 5 ? 0xf2922b : 0xf2c14e, x, r * 0.75, z), 0, i, 0, 1, 0.75, 1), mesh(box(0.08, 0.2, 0.08), 0x4f7a3a, x, r * 1.55, z),
      mesh(cone(0.22, 0.08, 5), 0x5f9e47, x + 0.42, 0.08, z + 0.2, false));
  }
  return g;
}

/** a tub with a clipped tree and blooms, for paved squares */
function planter(bloom: number) {
  const g = group(mesh(box(1.5, 0.7, 1.5), 0x9a9284, 0, 0.35, 0), mesh(box(1.65, 0.14, 1.65), STONE, 0, 0.75, 0), mesh(cyl(0.11, 0.15, 1.2, 5), DARKWOOD, 0, 1.35, 0),
    mesh(ball(0.75, 1), 0x4f9457, 0, 2.3, 0));
  for (let i = 0; i < 6; i++) g.add(mesh(ball(0.16, 0), bloom, Math.cos(i * 1.05) * 0.55, 0.9, Math.sin(i * 1.05) * 0.55, false));
  return g;
}

// ---------- old town ----------

function townGate() {
  const g = group();
  for (const x of [-5, 5]) {
    g.add(mesh(cyl(1.5, 1.7, 7, 8), STONE, x, 3.5, 0), mesh(cyl(1.85, 1.85, 0.5, 8), 0x9a9284, x, 7.1, 0), mesh(cone(2.1, 2.8, 8), 0x8a3f55, x, 8.7, 0),
      flag(GOLD, x, 9.6, 0), glassMesh(box(0.5, 0.9, 0.3), x, 4.6, 1.5), mesh(box(1.1, 2.4, 0.12), 0x8a3f55, x, 3, 1.7), mesh(ball(0.28, 0), GOLD, x, 3.4, 1.8));
  }
  g.add(mesh(box(7.4, 1.5, 1.4), STONE, 0, 6, 0), mesh(box(3, 0.9, 0.2), CREAM, 0, 6, 0.75));
  for (let i = -3; i <= 3; i++) g.add(mesh(box(0.55, 0.6, 1.4), STONE, i * 1.1, 7.05, 0));
  return g;
}

function dome() {
  const g = group(mesh(cyl(2.1, 2.1, 1.6, 12), 0xf2ede2, 0, 0.8, 0), mesh(hemi, 0x3fae9a, 0, 1.6, 0), mesh(cyl(0.45, 0.45, 0.9, 8), 0xf2ede2, 0, 4.1, 0),
    mesh(cone(0.6, 1.6, 8), GOLD, 0, 5.3, 0));
  (g.children[1] as THREE.Mesh).scale.set(2.3, 2.4, 2.3);
  for (let i = 0; i < 8; i++) g.add(glassMesh(box(0.5, 0.9, 0.2), Math.cos(i * 0.785) * 2.1, 0.8, Math.sin(i * 0.785) * 2.1));
  return g;
}

function school() {
  const g = group(mesh(box(8, 4.2, 4.6), 0xc4573f, 0, 2.1, 0), at(mesh(cyl(2.9, 2.9, 8.4, 3), 0x4a5a70, 0, 5, 0), 0, 0, Math.PI / 2, 0.55, 1, 1),
    mesh(box(8.2, 0.3, 4.8), CREAM, 0, 4.2, 0), mesh(box(2.4, 6.6, 1), 0xf6e3b4, 0, 3.3, 2.1), at(mesh(cone(1.9, 2, 4), 0x4a5a70, 0, 7.6, 2.1), 0, Math.PI / 4, 0, 1, 1, 0.55),
    mesh(box(1.3, 2.2, 0.16), DARKWOOD, 0, 1.1, 2.64), at(mesh(cyl(0.7, 0.7, 0.16, 14), CREAM, 0, 5.3, 2.66), Math.PI / 2),
    mesh(box(0.08, 0.5, 0.05), 0x222222, 0, 5.5, 2.76), mesh(box(0.36, 0.08, 0.05), 0x222222, 0.14, 5.3, 2.76), flag(RED, 0, 8.4, 2.1));
  for (const x of [-3, -1.9, 1.9, 3]) for (const y of [1.4, 3]) g.add(glassMesh(box(0.75, 0.9, 0.12), x, y, 2.33));
  return g;
}

/** narrow tall houses with stepped colours */
function townhouse(wall: number, roof: number, h: number) {
  const g = group(mesh(box(3, h, 3), wall, 0, h / 2, 0), at(mesh(cone(2.3, 2, 4), roof, 0, h + 1, 0), 0, Math.PI / 4), mesh(box(0.9, 1.6, 0.14), DARKWOOD, 0, 0.8, 1.52),
    mesh(box(3.2, 0.2, 3.2), CREAM, 0, 2.2, 0));
  for (let y = 3; y < h - 0.3; y += 1.6) for (const x of [-0.75, 0.75]) g.add(glassMesh(box(0.7, 0.9, 0.12), x, y, 1.52));
  return g;
}

// ---------- lighthouse ----------

function rocks(radius: number, n: number, size: number, y = 0.3) {
  const g = group();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    g.add(at(mesh(ball(size, 0), i % 3 ? ROCK : 0x767d8c, Math.cos(a) * radius, y, Math.sin(a) * radius), i, i * 2, 0, 1, 0.7 + (i % 3) * 0.25, 1));
  }
  return g;
}

function seaStack(h: number) {
  return group(at(mesh(cone(h * 0.28, h, 6), ROCK, 0, h / 2 - 1.5, 0), 0, 0.4), at(mesh(cone(h * 0.2, h * 0.65, 5), 0x767d8c, h * 0.22, h * 0.32 - 1.5, 0.4), 0, 1),
    mesh(cone(h * 0.09, h * 0.14, 6), CREAM, 0, h * 0.95 - 1.5, 0));
}

function placed(obj: THREE.Object3D, x: number, z: number, rot = 0, solid?: [number, number, number][]): Placed {
  return { obj, x, z, rot, solid };
}

export function landmarks(): Placed[] {
  const lift = (o: THREE.Object3D, y: number) => ((o.position.y = y), o);
  const townAxis = 0.41; // faces back down the road to the village
  return [
    // harbor
    placed(pier(), 0, 0),
    placed(dockArch(), 0, 78, 0, [[-3.3, 0, 0.45], [3.3, 0, 0.45]]),
    placed(lift(ship(), -1), -17, 93, 1.25),
    placed(lift(rowboat(BLUE), -1.1), 8, 91, 0.7),
    placed(lift(rowboat(0xf2a93b), -1.1), 25, 87, -0.9),
    placed(crane(), -16, 56, 0.7, [[0, 0, 1.8]]),
    placed(warehouse(), 19, 64, -0.7, [[-2, 0, 2.8], [2, 0, 2.8]]),
    // village
    placed(chapel(), 9.5, -1, -0.35, [[-2.4, 0.6, 1.8], [1.2, -0.4, 2.8]]),
    placed(arcade(), ARCADE[0], ARCADE[1], -0.6, [[-1.4, 0, 1.6], [1.4, 0, 1.6], [-3.5, 1.6, 0.6]]),
    placed(bunting(6.2), 0, 17, 0, [[-6.2, -6.2, 0.2], [6.2, -6.2, 0.2], [6.2, 6.2, 0.2], [-6.2, 6.2, 0.2]]),
    placed(flowerBed(0xff7aa2), -5, 22.5, 0.7), placed(flowerBed(0xffd24a), 5, 22.5, -0.7),
    placed(flowerBed(0xb38cff), -5, 11.5, -0.7), placed(flowerBed(0xff9b45), 5, 11.5, 0.7),
    placed(house(0xfbe3a2, 0xe8743b, 4.6, 3.8), -15.5, 2, 0.9, [[0, 0, 2.7]]),
    placed(house(0xd9ecc2, 0xc4573f, 4.6, 3.8), 13, 33, -2.4, [[0, 0, 2.7]]),
    // farm
    placed(windmill(), -55.5, 30, 1.9, [[0, 0, 3]]),
    placed(silo(), -59.5, 6.5, 0, [[0, 0, 2]]),
    placed(wheatField(13, 5), -45, 38),
    placed(wheatField(6, 8), -56, 20),
    placed(scarecrow(), -45, 37.8, 0.3, [[0, 0, 0.4]]),
    placed(hayBale(), -49.5, 13.5, 0.4, [[0, 0, 1]]), placed(hayBale(), -47.5, 11, 1.7, [[0, 0, 1]]), placed(hayBale(), -30, 27, 0.9, [[0, 0, 1]]),
    // forest
    placed(greatTree(), 35, -5, -0.6, [[0, 0, 2.6]]),
    placed(cabin(), 58.5, 17, -1.7, [[0, 0, 3.2]]),
    placed(giantMushroom(1), 31.5, 27, 0, [[0, 0, 0.8]]), placed(giantMushroom(0.65), 33.8, 28.8, 1, [[0, 0, 0.5]]), placed(giantMushroom(1), 57, 4, 2, [[0, 0, 0.7]]),
    placed(waterfall(), 50.5, 31.5, -2.5, [[-3.4, -1.4, 2.4], [3.4, -1.4, 2.4], [0, -1.4, 2.4]]),
    placed(glowCaps(), 29, -1, 0, [[0, 0, 1]]),
    placed(glowCaps(), 61, 7, 1.4, [[0, 0, 1]]),
    // old town
    placed(townGate(), -12.6, -12.2, townAxis, [[-5, 0, 1.7], [5, 0, 1.7]]),
    placed(lift(dome(), 4.9), -30, -53, 0.2),
    placed(school(), -41.5, -40, 0.9, [[-2.2, 0, 2.6], [2.2, 0, 2.6]]),
    placed(townhouse(0xf2a07b, 0x8a3f55, 6), -6.5, -44, -0.5, [[0, 0, 2.1]]),
    placed(townhouse(0xf6e3b4, 0x3f6fa8, 7.4), -3.5, -41, -0.6, [[0, 0, 2.1]]),
    placed(townhouse(0x9fc7d9, 0x8a3f55, 5.4), -0.8, -37.5, -0.7, [[0, 0, 2.1]]),
    placed(stall(0x8a5a9e), -28, -17, 0.4, [[0, 0, 2]]), placed(stall(0x3fae9a), -34, -20, 0.7, [[0, 0, 2]]), placed(stall(0xf2a93b), -39, -24, 0.9, [[0, 0, 2]]),
    // dressing. harbor: a boardwalk to the pier, festive lines beside the lane, beach things at the sides
    placed(boardwalk(11), 0, 61.5),
    placed(lanternLine(3), -6.5, 46, -Math.PI / 2, posts(3)), placed(lanternLine(3), 6.5, 46, -Math.PI / 2, posts(3)),
    placed(umbrella(RED), -16, 47, 0.5, [[0, 0, 0.5]]), placed(umbrella(BLUE), -19, 70, -0.4, [[0, 0, 0.5]]), placed(umbrella(0xf2a93b), 16, 48, 2.6, [[0, 0, 0.5]]),
    placed(dryingRack(), -9.5, 54, 0.9, [[-1, 0, 0.7], [1, 0, 0.7]]), placed(dryingRack(), 11, 72, -0.7, [[-1, 0, 0.7], [1, 0, 0.7]]),
    placed(sandcastle(), -8, 74, 0.4, [[0, 0, 1.3]]),
    placed(anchor(), 8, 48.5, -0.5, [[0, 0, 0.7]]),
    placed(barrels(), 17, 56, 0.6, [[0.6, 0.4, 1.4]]),
    placed(lift(rowboat(RED), 0.15), -18, 57, 2.2, [[0, 0, 1.4]]),
    placed(strewn(6, 26, [0xff8a5c, 0xfff6e5, 0xff7aa2, 0xd8bd80]), -10, 61), placed(strewn(6, 26, [0xfff6e5, 0xff8a5c, 0xb0aca0]), 9, 66), placed(strewn(5, 18, [0xff7aa2, 0xfff6e5]), -6, 40),
    // farm
    placed(pumpkins(), -37, 13, 0.3), placed(pumpkins(), -50, 24, -0.2), placed(lanternPost(), -39, 18, 0, [[0, 0, 0.2]]), placed(lanternPost(), -49, 17, 3.14, [[0, 0, 0.2]]),
    // forest
    placed(lanternPost(), 30, 17, 0.4, [[0, 0, 0.2]]), placed(lanternPost(), 37, 9, 2.6, [[0, 0, 0.2]]), placed(lanternPost(), 50, 9, -2.2, [[0, 0, 0.2]]),
    // old town
    placed(planter(0xff7aa2), -30, -29, 0, [[0, 0, 1]]), placed(planter(0xffd24a), -14, -29, 0, [[0, 0, 1]]), placed(planter(0xb38cff), -29.5, -41.5, 0, [[0, 0, 1]]), placed(planter(0xff9b45), -13.5, -40, 0, [[0, 0, 1]]),
    placed(lanternLine(2, 8), -30, -25.5, 0, posts(2, 8)),
    // lighthouse
    placed(lanternPost(), 27, -51, 0.3, [[0, 0, 0.2]]), placed(lanternPost(), 41, -48, 2.8, [[0, 0, 0.2]]),
    // lighthouse
    placed(rocks(4.3, 11, 1.25), 40, -62),
    placed(house(CREAM, RED, 4.8, 4), 30, -64.5, 0.5, [[0, 0, 2.8]]),
    placed(rockArch(), 19, -66, 0.35, [[-5.4, 0, 1.7], [5.4, 0, 1.7]]),
    placed(wreck(), 58, -56, 0.9, [[0, -2, 1.8], [0, 2, 1.8]]),
    placed(seaStack(13), 60, -74), placed(seaStack(8), 67, -66, 1), placed(seaStack(10), 47, -84, 2),
  ];
}
