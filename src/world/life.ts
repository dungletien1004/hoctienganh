/**
 * Ambient life: clouds, butterflies, birds, jumping fish and fireflies.
 * Every kind is one InstancedMesh or Points object (6 draw calls, plus the nearby animals of critters.ts).
 */
import * as THREE from 'three';
import { createCritters } from './critters';
import { ISLAND_RADIUS, SPOT_POS, ZONE_INFO } from './layout';
import type { ZoneId } from '../content/types';
import { clamp, mulberry32 } from '../core/util';

const WATER_Y = -1.3;

/** Two wings hinged on the z axis; tips sit at y = 1 so instance scale.y sets the flap angle. */
function wingGeometry(span: number, front: number, back: number, lift: number) {
  const pos: number[] = [];
  for (const s of [-1, 1]) {
    pos.push(0, 0, front * 0.5, s * span, lift, front, 0, 0, -back * 0.3);
    pos.push(0, 0, -back * 0.3, s * span, lift, front, s * span * 0.65, lift * 0.65, -back);
  }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

function instanced(geometry: THREE.BufferGeometry, material: THREE.Material, count: number, name: string) {
  const m = new THREE.InstancedMesh(geometry, material, count);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.frustumCulled = false; // instances move all over the island
  m.name = name; // named meshes are left alone by World.mergeStatic
  return m;
}

function dotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.9)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function createLife(quality: 'high' | 'low'): { group: THREE.Group; update(dt: number, t: number, player: THREE.Vector3, night: number): void } {
  const high = quality === 'high';
  const rnd = mulberry32(1234);
  const group = new THREE.Group();
  group.name = 'life';
  const dummy = new THREE.Object3D();
  dummy.rotation.order = 'YXZ';
  const color = new THREE.Color();
  const put = (mesh: THREE.InstancedMesh, i: number) => {
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  };
  /** random point inside a zone */
  const inZone = (id: ZoneId, spread = 0.85) => {
    const z = ZONE_INFO[id], a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * z.r * spread;
    return { x: z.x + Math.cos(a) * r, z: z.z + Math.sin(a) * r };
  };

  // ---------- clouds ----------
  const clouds = Array.from({ length: high ? 16 : 9 }, () => ({
    x: (rnd() - 0.5) * 320, z: (rnd() - 0.5) * 320, y: 24 + rnd() * 14, s: 2.2 + rnd() * 2.4, v: 0.5 + rnd() * 0.8,
  }));
  const PUFFS: [number, number, number, number][] = [[0, 0, 0, 1.5], [1.5, -0.2, 0.2, 1.1], [-1.5, -0.25, -0.1, 1.15], [0.6, 0.5, -0.3, 1], [-0.6, 0.35, 0.4, 0.9]];
  const cloudMesh = instanced(
    new THREE.IcosahedronGeometry(1, 1),
    new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true, emissive: 0x555a66, fog: false, transparent: true, opacity: 0.92 }),
    clouds.length * PUFFS.length, 'clouds',
  );

  // ---------- butterflies ----------
  const BUTTERFLY_HOMES: ZoneId[] = ['village', 'farm', 'village', 'farm', 'forest', 'harbor'];
  const butterflies = Array.from({ length: high ? 42 : 18 }, (_, i) => {
    const home = inZone(BUTTERFLY_HOMES[i % BUTTERFLY_HOMES.length]);
    return { ...home, phase: rnd() * 20, speed: 0.5 + rnd() * 0.6, ox: 0, oz: 0 };
  });
  const butterflyMesh = instanced(
    wingGeometry(0.24, 0.17, 0.16, 0.2),
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
    butterflies.length, 'butterflies',
  );
  butterflies.forEach((_, i) => butterflyMesh.setColorAt(i, color.set([0xffd24a, 0xff7aa2, 0xffffff, 0xb38cff, 0x6fd0ff, 0xff9b45][i % 6])));

  // ---------- birds ----------
  const flocks: { x: number; z: number; y: number; r: number; v: number }[] = [
    { x: ZONE_INFO.harbor.x, z: ZONE_INFO.harbor.z + 20, y: 9, r: 17, v: 0.22 },
    { x: ZONE_INFO.lighthouse.x + 6, z: ZONE_INFO.lighthouse.z - 8, y: 15, r: 13, v: -0.28 },
    { x: ZONE_INFO.forest.x, z: ZONE_INFO.forest.z, y: 11, r: 15, v: 0.18 },
    { x: ZONE_INFO.village.x, z: ZONE_INFO.village.z, y: 13, r: 22, v: -0.14 },
  ];
  const birds = Array.from({ length: high ? 20 : 10 }, (_, i) => ({
    flock: flocks[i % flocks.length], a: rnd() * 1.2 + (i % flocks.length), dr: (rnd() - 0.5) * 5, dy: (rnd() - 0.5) * 2.5, phase: rnd() * 6,
  }));
  const birdMesh = instanced(
    wingGeometry(0.85, 0.12, 0.3, 0.45),
    new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide, flatShading: true }),
    birds.length, 'birds',
  );
  birds.forEach((b, i) => birdMesh.setColorAt(i, color.set(b.flock === flocks[2] ? 0x5a4a5e : 0xf4f6fa)));

  // ---------- jumping fish ----------
  const pond = { x: SPOT_POS.pond[0] + 1, z: SPOT_POS.pond[1] + 2 };
  const fishSpot = (i: number) => {
    if (i % 4 === 3) return { x: pond.x + (rnd() - 0.5) * 4, z: pond.z + (rnd() - 0.5) * 4, y: 0.05, reach: 1.2 };
    // open sea just off the shore, mostly around the harbor (+z)
    const a = Math.PI / 2 + (rnd() - 0.5) * (i % 4 === 2 ? Math.PI * 2 : 1.3), r = ISLAND_RADIUS + 5 + rnd() * 9;
    let x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (z > 0 && Math.abs(x) < 6) x += x < 0 ? -8 : 8; // not through the dock
    return { x, z, y: WATER_Y, reach: 2.6 };
  };
  const fish = Array.from({ length: high ? 9 : 5 }, (_, i) => ({ i, ...fishSpot(i), wait: rnd() * 4, age: -1, dir: rnd() * Math.PI * 2 }));
  const fishGeo = (() => {
    const body = new THREE.OctahedronGeometry(0.3).scale(0.55, 0.8, 1.7);
    const tail = [0, 0, -0.4, 0, 0.28, -0.82, 0, -0.28, -0.82];
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([...body.attributes.position.array, ...tail], 3));
    g.computeVertexNormals();
    body.dispose();
    return g;
  })();
  const fishMesh = instanced(fishGeo, new THREE.MeshLambertMaterial({ color: 0xb8d8ee, flatShading: true, side: THREE.DoubleSide }), fish.length, 'fish');
  const rippleMesh = instanced(
    new THREE.RingGeometry(0.75, 1, 14).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false }),
    fish.length, 'ripples',
  );

  // ---------- fireflies ----------
  const FIRE_HOMES: ZoneId[] = ['forest', 'forest', 'forest', 'village', 'farm', 'harbor', 'town', 'lighthouse'];
  const flies = Array.from({ length: high ? 220 : 90 }, (_, i) => ({ ...inZone(FIRE_HOMES[i % FIRE_HOMES.length], 0.95), y: 0.5 + rnd() * 2.6, phase: rnd() * 100 }));
  const flyGeo = new THREE.BufferGeometry();
  const flyPos = new THREE.BufferAttribute(new Float32Array(flies.length * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const flyCol = new THREE.BufferAttribute(new Float32Array(flies.length * 3), 3).setUsage(THREE.DynamicDrawUsage);
  flyGeo.setAttribute('position', flyPos).setAttribute('color', flyCol);
  const fireflies = new THREE.Points(flyGeo, new THREE.PointsMaterial({
    map: dotTexture(), size: 0.55, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  fireflies.frustumCulled = false;
  fireflies.name = 'fireflies';

  const critters = createCritters(high);
  group.add(cloudMesh, butterflyMesh, birdMesh, fishMesh, rippleMesh, fireflies, critters.group);

  function update(dt: number, t: number, player: THREE.Vector3, night: number) {
    const day = clamp(1 - night, 0, 1);
    critters.update(dt, t, player);

    clouds.forEach((c, i) => {
      c.x += c.v * dt;
      if (c.x > 170) c.x -= 340;
      PUFFS.forEach(([px, py, pz, r], j) => {
        dummy.position.set(c.x + px * c.s, c.y + py * c.s, c.z + pz * c.s);
        dummy.rotation.set(0, i + j, 0);
        dummy.scale.set(r * c.s, r * c.s * 0.62, r * c.s);
        put(cloudMesh, i * PUFFS.length + j);
      });
    });
    cloudMesh.instanceMatrix.needsUpdate = true;
    // Unfogged so they stay visible far away: dim them by hand at night.
    const cm = cloudMesh.material as THREE.MeshLambertMaterial;
    cm.emissive.setHex(0x555a66).multiplyScalar(day);
    cm.color.setScalar(0.25 + 0.75 * day);

    butterflyMesh.visible = day > 0.25;
    if (butterflyMesh.visible) {
      butterflies.forEach((b, i) => {
        const k = t * b.speed + b.phase;
        const x = b.x + Math.sin(k) * 2.2 + Math.sin(k * 2.3) * 0.7;
        const z = b.z + Math.cos(k * 0.8) * 2.2 + Math.cos(k * 1.9) * 0.6;
        // flutter away from the player, then drift home
        const dx = x + b.ox - player.x, dz = z + b.oz - player.z, d = Math.hypot(dx, dz) || 1;
        if (d < 3) { b.ox += (dx / d) * (3 - d) * dt * 4; b.oz += (dz / d) * (3 - d) * dt * 4; }
        const home = Math.max(0, 1 - dt * 0.5);
        b.ox *= home;
        b.oz *= home;
        dummy.position.set(x + b.ox, 1 + Math.sin(k * 3.1) * 0.35 + (i % 3) * 0.25 + Math.min(2, Math.hypot(b.ox, b.oz)), z + b.oz);
        // heading = direction of travel
        dummy.rotation.set(0, Math.atan2(Math.cos(k) * 2.2 + Math.cos(k * 2.3) * 1.6, -Math.sin(k * 0.8) * 1.76 - Math.sin(k * 1.9) * 1.14), 0);
        const s = clamp((day - 0.25) * 3, 0, 1);
        dummy.scale.set(s, s * Math.sin(t * 17 + b.phase * 5) * 1.3, s);
        put(butterflyMesh, i);
      });
      butterflyMesh.instanceMatrix.needsUpdate = true;
    }

    birdMesh.visible = day > 0.15;
    if (birdMesh.visible) {
      birds.forEach((b, i) => {
        const f = b.flock;
        b.a += f.v * dt;
        const r = f.r + b.dr;
        dummy.position.set(f.x + Math.cos(b.a) * r, f.y + b.dy + Math.sin(t * 0.7 + b.phase), f.z + Math.sin(b.a) * r);
        dummy.rotation.set(0, f.v > 0 ? -b.a : Math.PI - b.a, f.v > 0 ? -0.2 : 0.2);
        // alternate flapping and gliding
        const flapping = Math.sin(t * 0.6 + b.phase) > -0.2;
        dummy.scale.set(1, flapping ? Math.sin(t * 9 + b.phase) : 0.25, 1);
        put(birdMesh, i);
      });
      birdMesh.instanceMatrix.needsUpdate = true;
    }

    fish.forEach((f) => {
      const DURATION = 1.1;
      if (f.age < 0) {
        f.wait -= dt;
        if (f.wait <= 0) f.age = 0;
      } else {
        f.age += dt;
        if (f.age > DURATION + 0.4) {
          Object.assign(f, fishSpot(f.i), { age: -1, wait: 1 + rnd() * 5, dir: rnd() * Math.PI * 2 });
        }
      }
      const k = f.age / DURATION;
      const jumping = f.age >= 0 && k <= 1;
      const along = (k - 0.5) * f.reach;
      dummy.position.set(f.x + Math.sin(f.dir) * along, f.y - 0.3 + Math.sin(clamp(k, 0, 1) * Math.PI) * (f.reach * 0.75), f.z + Math.cos(f.dir) * along);
      dummy.rotation.set((k - 0.5) * 2.4, f.dir, 0);
      dummy.scale.setScalar(jumping ? (f.y > WATER_Y ? 0.65 : 1) : 0);
      put(fishMesh, f.i);
      // splash ring where it leaves, then where it lands
      const landed = k > 0.85;
      const ripple = f.age < 0 ? 1 : landed ? (f.age - DURATION * 0.85) / (DURATION * 0.15 + 0.4) : k / 0.45;
      const end = landed ? f.reach * 0.5 : -f.reach * 0.5;
      dummy.position.set(f.x + Math.sin(f.dir) * end, f.y + 0.14, f.z + Math.cos(f.dir) * end);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(ripple >= 0 && ripple < 1 ? 0.25 + ripple * (f.y > WATER_Y ? 0.6 : 1.1) : 0);
      put(rippleMesh, f.i);
    });
    fishMesh.instanceMatrix.needsUpdate = true;
    rippleMesh.instanceMatrix.needsUpdate = true;

    const glow = clamp((night - 0.35) * 2, 0, 1);
    fireflies.visible = glow > 0;
    if (fireflies.visible) {
      flies.forEach((f, i) => {
        const k = t * 0.45 + f.phase;
        flyPos.setXYZ(i, f.x + Math.sin(k) * 1.4 + Math.sin(k * 2.7) * 0.4, f.y + Math.sin(k * 1.7) * 0.45, f.z + Math.cos(k * 1.3) * 1.4);
        // additive blending: brightness doubles as opacity
        const b = glow * (0.35 + 0.65 * Math.max(0, Math.sin(t * 2.2 + f.phase * 3)));
        flyCol.setXYZ(i, b * 0.95, b, b * 0.35);
      });
      flyPos.needsUpdate = true;
      flyCol.needsUpdate = true;
    }
  }

  update(0, 0, new THREE.Vector3(1e6, 0, 1e6), 0);
  return { group, update };
}
