/**
 * The party that closes the story: sky lanterns, fireworks and a rainbow over the island.
 * Four draw calls, nothing is shown or computed until start().
 */
import * as THREE from 'three';
import { SPOT_POS } from './layout';
import { clamp, mulberry32 } from '../core/util';

const LANTERNS = 90;
const ROCKETS = 6;
const SPARKS = 90;

function dot() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function rainbowGeometry(radius: number) {
  const bands = [0xff5d5d, 0xff9f43, 0xffe156, 0x5fd068, 0x4db8ff, 0x6c7bff, 0xb177ff];
  const pos: number[] = [], col: number[] = [], index: number[] = [];
  const seg = 56;
  bands.forEach((hex, b) => {
    const c = new THREE.Color(hex), start = pos.length / 3;
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI;
      for (const r of [radius - b * 1.1, radius - (b + 1) * 1.1]) {
        pos.push(Math.cos(a) * r, Math.sin(a) * r, 0);
        col.push(c.r, c.g, c.b);
      }
    }
    for (let i = 0; i < seg; i++) {
      const k = start + i * 2;
      index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(index);
  return g;
}

export function createFinale(scene: THREE.Scene): { start(): void; update(dt: number, focus?: THREE.Vector3): void } {
  const rnd = mulberry32(2024);
  const group = new THREE.Group();
  group.name = 'finale';
  group.visible = false;
  const home = new THREE.Vector3(SPOT_POS.fountain[0], 0, SPOT_POS.fountain[1]);
  const centre = home.clone();

  // ---------- lanterns ----------
  const lanterns = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.34, 0.24, 0.62, 7), new THREE.MeshBasicMaterial({ color: 0xffffff }), LANTERNS);
  lanterns.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  lanterns.frustumCulled = false;
  lanterns.name = 'lanterns';
  const warm = [0xffb347, 0xff8c42, 0xffd36b, 0xff6b6b, 0xff9ecb];
  const floats = Array.from({ length: LANTERNS }, (_, i) => {
    lanterns.setColorAt(i, new THREE.Color(warm[i % warm.length]));
    return { dx: (rnd() - 0.5) * 60, dz: (rnd() - 0.5) * 60, y: 0, speed: 0.9 + rnd() * 1.1, delay: rnd() * 9, phase: rnd() * 20, size: 0.8 + rnd() * 0.6 };
  });
  const texture = dot();
  const haloPos = new THREE.BufferAttribute(new Float32Array(LANTERNS * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const halos = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', haloPos),
    new THREE.PointsMaterial({ map: texture, color: 0xffa640, size: 2.6, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }));
  halos.frustumCulled = false;
  halos.name = 'lanternHalos';

  // ---------- fireworks ----------
  const count = ROCKETS * SPARKS;
  const firePos = new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const fireCol = new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const fire = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', firePos).setAttribute('color', fireCol),
    new THREE.PointsMaterial({ map: texture, size: 1.25, vertexColors: true, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  fire.frustumCulled = false;
  fire.name = 'fireworks';
  const dirs = Array.from({ length: SPARKS }, (_, i) => {
    // evenly spread directions on a sphere
    const y = 1 - (2 * (i + 0.5)) / SPARKS, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(0.75 + (i % 4) * 0.09);
  });
  const rockets = Array.from({ length: ROCKETS }, (_, i) => ({ age: -0.5 - i * 0.55, x: 0, y: 0, z: 0, radius: 6, colour: new THREE.Color() }));
  const aim = (r: (typeof rockets)[number]) => {
    r.x = centre.x + (rnd() - 0.5) * 44;
    r.z = centre.z - 16 - rnd() * 28;
    r.y = 9 + rnd() * 9;
    r.radius = 5 + rnd() * 4;
    r.colour.setHSL(rnd(), 0.95, 0.6);
  };

  // ---------- rainbow ----------
  const rainbowMaterial = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const rainbow = new THREE.Mesh(rainbowGeometry(40), rainbowMaterial);
  rainbow.name = 'rainbow';
  rainbow.position.set(0, -6, -22);

  group.add(lanterns, halos, fire, rainbow);
  scene.add(group);

  const dummy = new THREE.Object3D();
  let time = -1;

  return {
    start() {
      time = 0;
      group.visible = true;
      for (const f of floats) f.y = -f.delay * f.speed;
      rockets.forEach((r, i) => (r.age = -0.5 - i * 0.55));
    },
    update(dt: number, focus?: THREE.Vector3) {
      if (time < 0) return;
      time += dt;
      // ease towards the player so the show stays in view without jumping about
      centre.lerp(focus ?? home, time < dt * 1.5 ? 1 : Math.min(1, dt * 0.5));

      floats.forEach((f, i) => {
        f.y += f.speed * dt;
        if (f.y > 30) f.y = 0;
        const x = centre.x + f.dx + Math.sin(time * 0.5 + f.phase) * 1.4, z = centre.z + f.dz + Math.cos(time * 0.4 + f.phase) * 1.4;
        const s = f.y < 0 ? 0 : f.size * clamp(f.y, 0, 1) * clamp((30 - f.y) / 4, 0, 1);
        dummy.position.set(x, 1 + Math.max(0, f.y), z);
        dummy.rotation.set(0, f.phase, Math.sin(time + f.phase) * 0.12);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        lanterns.setMatrixAt(i, dummy.matrix);
        haloPos.setXYZ(i, x, s > 0 ? dummy.position.y : -50, z);
      });
      lanterns.instanceMatrix.needsUpdate = true;
      haloPos.needsUpdate = true;

      rockets.forEach((r, i) => {
        const before = r.age;
        r.age += dt;
        if ((before < 0 && r.age >= 0) || r.age > 3.4) {
          aim(r);
          r.age = 0;
        }
        const rise = 0.8, t = r.age - rise;
        for (let k = 0; k < SPARKS; k++) {
          const j = i * SPARKS + k;
          let x = r.x, y = -50, z = r.z, light = 0;
          if (r.age >= 0 && t < 0 && k < 6) {
            // the climbing trail
            y = 1 + (r.y - 1) * clamp((r.age - k * 0.035) / rise, 0, 1);
            light = 1 - k / 6;
          } else if (t >= 0) {
            const spread = (1 - Math.exp(-t * 2.6)) * r.radius;
            x += dirs[k].x * spread;
            y = r.y + dirs[k].y * spread - t * t * 0.9;
            z += dirs[k].z * spread;
            light = clamp(1 - t / 2.4, 0, 1) * (t > 1.3 && (k + Math.floor(time * 14)) % 3 === 0 ? 0.25 : 1);
          }
          firePos.setXYZ(j, x, y, z);
          fireCol.setXYZ(j, r.colour.r * light, r.colour.g * light, r.colour.b * light);
        }
      });
      firePos.needsUpdate = true;
      fireCol.needsUpdate = true;

      rainbowMaterial.opacity = clamp((time - 1) / 4, 0, 1) * 0.55;
    },
  };
}
