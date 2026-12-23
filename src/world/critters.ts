/**
 * Small animals and bobbing things that belong to each area. One InstancedMesh per kind, hidden
 * when the player is far away, so only the neighbourhood costs draw calls.
 */
import * as THREE from 'three';
import { ball, box, cone, cyl, mesh } from './kit';
import { bakedMesh, bakeGeometry } from './models';
import { clamp, mulberry32 } from '../core/util';

type M = THREE.Mesh;
const WHITE = 0xfff6e5, INK = 0x1d1d28, ORANGE = 0xf2922b, RED = 0xd9483f;

function scaled(m: M, sx: number, sy: number, sz: number, rx = 0, rz = 0) {
  m.scale.set(sx, sy, sz);
  m.rotation.set(rx, 0, rz);
  return m;
}
const legs = (x: number, z: number, h: number, t: number, color: number) =>
  [[-x, -z], [x, -z], [-x, z], [x, z]].map(([px, pz]) => mesh(box(t, h, t), color, px, h / 2, pz));
const eyes = (x: number, y: number, z: number, r = 0.035) => [mesh(ball(r, 0), INK, -x, y, z), mesh(ball(r, 0), INK, x, y, z)];

/** all face +z with their feet on y = 0 */
const SHAPES = {
  pigeon: (): M[] => [scaled(mesh(ball(0.2, 1), 0x8e9bb5, 0, 0.26, 0), 1, 0.9, 1.4), mesh(ball(0.12, 1), 0x5f6f8f, 0, 0.48, 0.18), scaled(mesh(cone(0.05, 0.14, 4), ORANGE, 0, 0.47, 0.34), 1, 1, 1, Math.PI / 2),
    ...eyes(0.07, 0.52, 0.27, 0.025), scaled(mesh(cone(0.1, 0.25, 4), 0x44506a, 0, 0.28, -0.36), 1, 1, 0.5, -Math.PI / 2), mesh(box(0.04, 0.12, 0.04), ORANGE, -0.07, 0.06, 0), mesh(box(0.04, 0.12, 0.04), ORANGE, 0.07, 0.06, 0)],
  hen: (): M[] => [scaled(mesh(ball(0.3, 1), WHITE, 0, 0.4, 0), 1, 0.95, 1.25), mesh(ball(0.18, 1), WHITE, 0, 0.72, 0.26), scaled(mesh(cone(0.07, 0.18, 4), ORANGE, 0, 0.7, 0.48), 1, 1, 1, Math.PI / 2),
    mesh(ball(0.08, 0), RED, 0, 0.92, 0.26), ...eyes(0.1, 0.77, 0.39, 0.03), scaled(mesh(cone(0.17, 0.35, 4), 0xe6dcc4, 0, 0.56, -0.38), 1, 1, 0.6, -1.0),
    mesh(box(0.06, 0.2, 0.06), ORANGE, -0.1, 0.09, 0), mesh(box(0.06, 0.2, 0.06), ORANGE, 0.1, 0.09, 0)],
  sheep: (): M[] => [scaled(mesh(ball(0.5, 1), WHITE, 0, 0.72, 0), 1, 0.95, 1.3), mesh(ball(0.28, 0), WHITE, 0.25, 0.9, -0.3), mesh(ball(0.3, 0), WHITE, -0.22, 0.88, 0.2),
    ...legs(0.24, 0.35, 0.4, 0.13, 0x3a3333), mesh(box(0.34, 0.38, 0.34), 0x3a3333, 0, 0.95, 0.72), mesh(ball(0.17, 0), WHITE, 0, 1.19, 0.66), ...eyes(0.1, 1.02, 0.9, 0.04)],
  dog: (): M[] => [mesh(box(0.42, 0.38, 0.8), 0xc58a52, 0, 0.5, 0), ...legs(0.14, 0.3, 0.34, 0.12, 0xa8703f), mesh(box(0.4, 0.36, 0.36), 0xc58a52, 0, 0.83, 0.45), mesh(box(0.22, 0.16, 0.2), WHITE, 0, 0.75, 0.7),
    mesh(ball(0.05, 0), INK, 0, 0.83, 0.81), ...eyes(0.11, 0.92, 0.64), scaled(mesh(box(0.1, 0.3, 0.18), 0x6b4226, -0.24, 0.9, 0.4), 1, 1, 1, 0, -0.3), scaled(mesh(box(0.1, 0.3, 0.18), 0x6b4226, 0.24, 0.9, 0.4), 1, 1, 1, 0, 0.3),
    scaled(mesh(cyl(0.04, 0.07, 0.42, 5), 0xc58a52, 0, 0.82, -0.45), 1, 1, 1, -0.7)],
  rabbit: (): M[] => [scaled(mesh(ball(0.24, 1), 0xd8cdbf, 0, 0.27, 0), 1, 1, 1.25), mesh(ball(0.18, 1), 0xd8cdbf, 0, 0.52, 0.24), scaled(mesh(ball(0.07, 0), 0xd8cdbf, -0.08, 0.82, 0.2), 1, 3, 0.7), scaled(mesh(ball(0.07, 0), 0xd8cdbf, 0.08, 0.82, 0.2), 1, 3, 0.7),
    ...eyes(0.08, 0.57, 0.39, 0.03), mesh(ball(0.1, 0), WHITE, 0, 0.32, -0.32)],
  deer: (): M[] => [mesh(box(0.5, 0.5, 0.95), 0xb9774a, 0, 0.95, 0), ...legs(0.18, 0.36, 0.72, 0.12, 0x8a5434), scaled(mesh(box(0.22, 0.6, 0.24), 0xb9774a, 0, 1.36, 0.46), 1, 1, 1, 0.35),
    mesh(box(0.3, 0.3, 0.46), 0xb9774a, 0, 1.66, 0.66), mesh(ball(0.06, 0), INK, 0, 1.63, 0.91), ...eyes(0.16, 1.74, 0.76), mesh(box(0.36, 0.28, 0.05), WHITE, 0, 0.92, -0.49),
    ...[-1, 1].flatMap((s) => [scaled(mesh(cyl(0.03, 0.04, 0.5, 5), WHITE, s * 0.2, 2.0, 0.55), 1, 1, 1, 0, -s * 0.45), scaled(mesh(cyl(0.022, 0.03, 0.28, 4), WHITE, s * 0.34, 2.1, 0.55), 1, 1, 1, 0, -s * 1.3)])],
  crab: (): M[] => [scaled(mesh(ball(0.26, 1), RED, 0, 0.22, 0), 1.3, 0.6, 1), ...eyes(0.09, 0.45, 0.16, 0.05), mesh(box(0.03, 0.14, 0.03), RED, -0.09, 0.36, 0.14), mesh(box(0.03, 0.14, 0.03), RED, 0.09, 0.36, 0.14),
    ...[-1, 1].flatMap((s) => [mesh(ball(0.13, 0), 0xf26b4a, s * 0.45, 0.3, 0.2), ...[0, 1, 2].map((i) => scaled(mesh(box(0.26, 0.05, 0.05), RED, s * 0.38, 0.14, -0.14 + i * 0.13), 1, 1, 1, 0, -s * 0.5))])],
  buoy: (): M[] => [mesh(cyl(0.45, 0.6, 0.7, 9), RED, 0, 0.35, 0), mesh(cyl(0.3, 0.45, 0.45, 9), WHITE, 0, 0.92, 0), mesh(cyl(0.06, 0.06, 0.8, 5), INK, 0, 1.5, 0), mesh(ball(0.18, 0), 0xffd24a, 0, 1.95, 0)],
  drop: (): M[] => [scaled(mesh(ball(0.17, 0), 0xe8fbff, 0, 0, 0), 1, 2.2, 0.6)],
  whale: (): M[] => [scaled(mesh(ball(1.6, 1), 0x3d5f86, 0, 0, 0), 1, 0.75, 2.2), scaled(mesh(ball(1.35, 1), 0xdfe9f2, 0, -0.35, 0.5), 0.92, 0.6, 2),
    ...eyes(1.42, 0.2, 2.1, 0.17), scaled(mesh(cone(0.55, 2.2, 5), 0x3d5f86, 0, 0.3, -3.8), 1, 1, 0.7, -1.25),
    ...[-1, 1].flatMap((s) => [scaled(mesh(cone(0.6, 1.5, 4), 0x3d5f86, s * 0.8, 1, -4.8), 1, 1, 0.3, 0, -s * 1.15), scaled(mesh(cone(0.5, 1.6, 4), 0x3d5f86, s * 1.8, -0.4, 0.6), 1, 1, 0.3, 0, -s * 1.9)]),
    ...[0, 1, 2, 3, 4].map((i) => mesh(ball(0.3 - i * 0.02, 0), 0xf2fdff, Math.sin(i * 2) * 0.35 * (i / 3), 1.5 + i * 0.5, 1.6))],
};

type Kind = keyof typeof SHAPES;
/** peck: walk a little then dip the head; hop: bounding moves; side: crabs walk sideways */
type Gait = 'peck' | 'graze' | 'circle' | 'hop' | 'side' | 'bob' | 'fall' | 'whale';
interface Herd { kind: Kind; gait: Gait; x: number; z: number; spread: number; n: number; size: number; /** flee distance from the player */ shy: number; y?: number; }

const HERDS: Herd[] = [
  // the waterfall's spray: falls in front of the ribbon built in landmarks.ts
  { kind: 'drop', gait: 'fall', x: 49.9, z: 30.7, spread: 1.2, n: 22, size: 1, shy: 0 },
  { kind: 'whale', gait: 'whale', x: 72, z: -70, spread: 20, n: 1, size: 1.3, shy: 0 },
  // kept inside the boat race's channel (game/race.ts) and off the ferry's way in
  { kind: 'buoy', gait: 'bob', x: 1.8, z: 99.5, spread: 14, n: 5, size: 1, shy: 0, y: -1.5 },
  { kind: 'crab', gait: 'side', x: -27, z: 75, spread: 6, n: 6, size: 1, shy: 3 },
  { kind: 'pigeon', gait: 'peck', x: 0, z: 17, spread: 7.5, n: 12, size: 1, shy: 3.5 },
  { kind: 'dog', gait: 'circle', x: 6.5, z: 25.5, spread: 3, n: 1, size: 1, shy: 0 },
  { kind: 'hen', gait: 'peck', x: -47, z: 16.5, spread: 5, n: 8, size: 0.9, shy: 2.5 },
  { kind: 'sheep', gait: 'graze', x: -34, z: 31, spread: 5, n: 4, size: 1, shy: 2 },
  { kind: 'rabbit', gait: 'hop', x: 40, z: 19, spread: 8, n: 6, size: 1, shy: 4 },
  { kind: 'deer', gait: 'graze', x: 50, z: 1, spread: 6, n: 3, size: 1, shy: 5 },
  { kind: 'pigeon', gait: 'peck', x: -22, z: -32, spread: 8, n: 12, size: 1, shy: 3.5 },
  { kind: 'crab', gait: 'side', x: 52, z: -63, spread: 6, n: 6, size: 1.1, shy: 3 },
];

export function createCritters(high: boolean) {
  const rnd = mulberry32(99);
  const group = new THREE.Group();
  group.name = 'critters';
  const dummy = new THREE.Object3D();
  dummy.rotation.order = 'YXZ';
  const geometries = new Map<Kind, THREE.BufferGeometry>();

  const herds = HERDS.map((h) => {
    let g = geometries.get(h.kind);
    if (!g) geometries.set(h.kind, (g = bakeGeometry(SHAPES[h.kind]())));
    const count = high ? h.n : Math.max(1, Math.ceil(h.n / 2));
    const mesh = new THREE.InstancedMesh(g, bakedMesh(g).material, count);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.castShadow = high;
    // a fixed sphere round the home range: herds out of view cost no draw calls
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(h.x, 2, h.z), h.spread + 10);
    mesh.name = 'critter';
    group.add(mesh);
    const animals = Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + rnd(), r = h.spread * (0.45 + rnd() * 0.55);
      return { x: h.x + Math.cos(a) * r, z: h.z + Math.sin(a) * r, phase: rnd() * 30, dir: rnd() * Math.PI * 2, ox: 0, oz: 0, air: 0 };
    });
    return { ...h, mesh, animals };
  });

  function update(dt: number, t: number, player: THREE.Vector3) {
    for (const h of herds) {
      h.mesh.visible = Math.hypot(player.x - h.x, player.z - h.z) < 46 + h.spread;
      if (!h.mesh.visible) continue;
      h.animals.forEach((c, i) => {
        const k = t + c.phase;
        let x = c.x, z = c.z, y = h.y ?? 0, yaw = c.dir, pitch = 0, roll = 0, stretch = 1;
        if (h.gait === 'peck' || h.gait === 'graze') {
          const slow = h.gait === 'graze';
          const cycle = slow ? 9 : 4.5, walk = 0.45;
          // walk for part of the cycle along a small loop, then stop and feed
          const n = Math.floor(k / cycle), f = k / cycle - n;
          const travelled = n + Math.min(1, f / walk);
          const step = slow ? 0.7 : 1.1, r = slow ? 2.2 : 1.3;
          const a = travelled * step + c.dir;
          x += Math.cos(a) * r; z += Math.sin(a) * r;
          yaw = -a;
          if (f < walk) y += Math.abs(Math.sin(k * (slow ? 6 : 14))) * 0.06;
          else pitch = Math.max(0, Math.sin(k * (slow ? 1.6 : 9))) * (slow ? 0.3 : 0.55);
        } else if (h.gait === 'circle') {
          const a = t * 0.9;
          x = h.x + Math.cos(a) * h.spread; z = h.z + Math.sin(a) * h.spread;
          yaw = -a;
          y = Math.abs(Math.sin(t * 9)) * 0.22;
          pitch = Math.sin(t * 9) * 0.12;
        } else if (h.gait === 'hop') {
          const cycle = 2.4, n = Math.floor(k / cycle), f = Math.min(1, (k / cycle - n) / 0.3);
          const a = (n + f) * 0.8 + c.dir;
          x += Math.cos(a) * 2; z += Math.sin(a) * 2;
          yaw = -a;
          y = Math.sin(f * Math.PI) * 0.55;
          pitch = f < 1 ? (f - 0.5) * 0.8 : 0;
        } else if (h.gait === 'side') {
          const s = Math.sin(k * 0.7) * 1.8;
          x += Math.cos(c.dir) * s; z -= Math.sin(c.dir) * s;
          y += Math.abs(Math.sin(k * 11)) * 0.04;
          roll = Math.sin(k * 11) * 0.08;
        } else if (h.gait === 'fall') {
          // a sheet of falling streaks across the face of the waterfall (which faces -0.6, -0.8)
          const f = (t * 0.9 + i / h.animals.length + (c.phase % 1) * 0.1) % 1;
          const across = (((i * 7) % h.animals.length) / h.animals.length - 0.5) * h.spread * 1.8;
          x = h.x - across * 0.8; z = h.z + across * 0.6;
          y = 7 - f * f * 6.8;
          yaw = -2.5;
          stretch = 0.8;
        } else if (h.gait === 'whale') {
          // surfaces, spouts and slips under again while circling slowly offshore
          const a = t * 0.06;
          x = h.x + Math.cos(a) * 5; z = h.z + Math.sin(a) * 5;
          yaw = -a;
          const up = Math.sin(t * 0.55);
          y = -3.1 + Math.max(0, up) * 3.8;
          pitch = -Math.cos(t * 0.55) * 0.22;
        } else {
          y += Math.sin(t * 1.4 + c.phase) * 0.16;
          roll = Math.sin(t * 1.1 + c.phase) * 0.18;
          pitch = Math.cos(t * 0.9 + c.phase) * 0.12;
        }
        if (h.shy) {
          const dx = x + c.ox - player.x, dz = z + c.oz - player.z, d = Math.hypot(dx, dz) || 1;
          if (d < h.shy) {
            c.ox += (dx / d) * (h.shy - d) * dt * 5;
            c.oz += (dz / d) * (h.shy - d) * dt * 5;
            if (h.kind === 'pigeon') c.air = 1;
          }
          const home = Math.max(0, 1 - dt * 0.35);
          c.ox *= home; c.oz *= home;
          const away = Math.hypot(c.ox, c.oz);
          if (away > 0.3 && h.gait !== 'side') yaw = Math.atan2(c.ox, c.oz);
          if (h.kind === 'pigeon' && c.air > 0) {
            // startled birds flutter up and settle again
            c.air = Math.max(0, c.air - dt * 0.45);
            y += Math.sin(clamp(c.air, 0, 1) * Math.PI) * 2.4;
            stretch = 1 + Math.sin(t * 30 + c.phase) * 0.35 * c.air;
            pitch = -0.3 * c.air;
          } else if (away > 0.3) y += Math.abs(Math.sin(t * 12 + c.phase)) * 0.18;
        }
        dummy.position.set(x + c.ox, y, z + c.oz);
        dummy.rotation.set(pitch, yaw, roll);
        dummy.scale.set(h.size * stretch, h.size, h.size);
        dummy.updateMatrix();
        h.mesh.setMatrixAt(i, dummy.matrix);
      });
      h.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  return { group, update };
}
