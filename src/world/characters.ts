import * as THREE from 'three';
import { ball, box, cone, cyl, group, mesh } from './kit';
import { bakeGeometry, bakedMesh } from './models';
import type { Npc } from '../content/types';

export interface Character {
  root: THREE.Group;
  /** speed in units per second; drives the walk cycle, idle breathing when 0. */
  animate(dt: number, speed: number): void;
  wave(): void;
}

type Look = Npc['look'] | { skin: string; hair: string; top: string; bottom: string; hat?: string };

/** Static parts are baked once per look: 7 draw calls a character, and no leak when the look changes. */
const looks = new Map<string, ReturnType<typeof bakeCharacter>>();

function bakeCharacter(look: Look) {
  const at = (m: THREE.Mesh, sx: number, sy: number, sz: number, rz = 0) => {
    m.scale.set(sx, sy, sz);
    m.rotation.z = rz;
    return m;
  };
  const leg = bakeGeometry([
    mesh(cyl(0.15, 0.12, 0.72, 6), look.bottom, 0, -0.36, 0),
    mesh(box(0.27, 0.17, 0.42), '#3a2b22', 0, -0.76, 0.07),
  ]);
  /** side: -1 left, 1 right (decides which way the thumb points) */
  const arm = (side: number) => bakeGeometry([
    mesh(ball(0.17, 0), look.top, 0, -0.02, 0),
    mesh(cyl(0.14, 0.12, 0.45, 6), look.top, 0, -0.22, 0),
    mesh(cyl(0.085, 0.08, 0.24, 6), look.skin, 0, -0.55, 0),
    at(mesh(ball(0.14, 1), look.skin, 0, -0.71, 0), 0.9, 1.1, 1),
    mesh(ball(0.06, 0), look.skin, -side * 0.11, -0.68, 0.07),
  ]);
  const torso = bakeGeometry([
    mesh(cyl(0.34, 0.46, 0.95, 8), look.top, 0, 1.28, 0),
    mesh(cyl(0.465, 0.47, 0.13, 8), look.bottom, 0, 0.84, 0),
    mesh(cyl(0.13, 0.15, 0.18, 8), look.skin, 0, 1.79, 0),
    at(mesh(cone(0.11, 0.2, 4), '#fff6e5', 0, 1.66, 0.31), 1.4, 1, 0.5, Math.PI),
  ]);

  const face: THREE.Mesh[] = [
    mesh(ball(0.46, 2), look.skin, 0, 0, 0),
    mesh(ball(0.5, 1), look.hair, 0, 0.13, -0.09),
    mesh(ball(0.07, 0), look.skin, 0, -0.08, 0.45),
    mesh(box(0.17, 0.035, 0.04), '#9c4a45', 0, -0.23, 0.41),
  ];
  for (const s of [-1, 1]) {
    face.push(
      mesh(box(0.04, 0.05, 0.04), '#9c4a45', s * 0.1, -0.208, 0.405),
      at(mesh(ball(0.08, 0), '#f0938c', s * 0.25, -0.12, 0.365), 1.1, 0.7, 0.45),
      at(mesh(box(0.15, 0.035, 0.04), look.hair, s * 0.155, 0.14, 0.445), 1, 1, 1, -s * 0.08),
      at(mesh(ball(0.1, 1), look.skin, s * 0.46, -0.02, 0), 0.6, 1, 0.8),
    );
  }
  if (look.hat === 'cap') face.push(mesh(cyl(0.45, 0.5, 0.26, 10), '#2f6fb0', 0, 0.46, 0), mesh(box(0.5, 0.08, 0.4), '#2f6fb0', 0, 0.36, 0.5));
  if (look.hat === 'straw') face.push(mesh(cyl(0.85, 0.85, 0.07, 12), '#e3c56a', 0, 0.38, 0), mesh(cyl(0.34, 0.45, 0.34, 10), '#e3c56a', 0, 0.55, 0), mesh(cyl(0.455, 0.47, 0.09, 10), '#b8433a', 0, 0.45, 0));
  if (look.hat === 'wizard') face.push(mesh(cyl(0.8, 0.8, 0.07, 12), '#5b4b9a', 0, 0.36, 0), mesh(cone(0.46, 1.1, 10), '#5b4b9a', 0, 0.9, 0), mesh(ball(0.09, 0), '#ffd24a', 0, 0.7, 0.34));
  if (look.hat === 'bun') face.push(mesh(ball(0.24, 1), look.hair, 0, 0.55, -0.2));

  const eyes = bakeGeometry([-1, 1].flatMap((s) => [
    at(mesh(ball(0.065, 1), '#1d1d28', s * 0.155, 0, 0), 1, 1.15, 0.7),
    mesh(ball(0.022, 0), '#ffffff', s * 0.155 + 0.022, 0.028, 0.045),
  ]));
  return { leg, armL: arm(-1), armR: arm(1), torso, head: bakeGeometry(face), eyes };
}

export function makeCharacter(look: Look): Character {
  const key = [look.skin, look.hair, look.top, look.bottom, look.hat].join('|');
  let parts = looks.get(key);
  if (!parts) looks.set(key, (parts = bakeCharacter(look)));

  const limb = (x: number, y: number, geometry: THREE.BufferGeometry) => {
    const pivot = group(bakedMesh(geometry));
    pivot.position.set(x, y, 0);
    return pivot;
  };
  const legL = limb(-0.2, 0.85, parts.leg);
  const legR = limb(0.2, 0.85, parts.leg);
  const armL = limb(-0.5, 1.6, parts.armL);
  const armR = limb(0.5, 1.6, parts.armR);
  const eyes = bakedMesh(parts.eyes, false);
  eyes.position.set(0, 0.02, 0.43);
  const head = group(bakedMesh(parts.head), eyes);
  head.position.y = 2.08;
  const body = group(bakedMesh(parts.torso), head, armL, armR);
  const root = group(body, legL, legR);

  let t = Math.random() * 6;
  let idle = Math.random() * 10;
  let waving = 0;
  return {
    root,
    wave() { waving = 1.6; },
    animate(dt, speed) {
      const moving = speed > 0.1;
      t += dt * (moving ? Math.min(13, 4 + speed) : 2);
      idle += dt;
      const swing = moving ? Math.sin(t) * 0.75 : 0;
      legL.rotation.x = swing;
      legR.rotation.x = -swing;
      armL.rotation.x = -swing * 0.8;
      armR.rotation.x = swing * 0.8;
      const breathe = moving ? 0 : Math.sin(t) * 0.025;
      armL.rotation.z = -0.1 - breathe;
      armR.rotation.z = 0.1 + breathe;
      if (waving > 0) {
        waving -= dt;
        armR.rotation.x = 0;
        armR.rotation.z = 2.5 + Math.sin(waving * 16) * 0.3;
      }
      body.position.y = moving ? Math.abs(Math.sin(t)) * 0.08 : breathe;
      body.rotation.x = moving ? Math.min(0.12, speed * 0.012) : 0;
      body.rotation.y = moving ? Math.sin(t) * 0.08 : 0;
      head.rotation.x = -body.rotation.x * 0.6;
      // standing still: tilt and glance around now and then; blink every few seconds
      head.rotation.y = moving || waving > 0 ? 0 : Math.sin(idle * 0.37) * Math.max(0, Math.sin(idle * 0.23)) * 0.45;
      head.rotation.z = waving > 0 ? 0.12 : moving ? 0 : Math.sin(t * 0.5) * 0.05;
      eyes.scale.y = idle % 3.7 < 0.13 ? 0.12 : 1;
    },
  };
}

/** Momo, the echo bird who repeats English back. */
export function makePet(color: number | string = 0x45c4b0) {
  const wingL = group(mesh(box(0.5, 0.08, 0.34), color, -0.25, 0, 0));
  const wingR = group(mesh(box(0.5, 0.08, 0.34), color, 0.25, 0, 0));
  wingL.position.x = -0.25;
  wingR.position.x = 0.25;
  const beak = mesh(cone(0.11, 0.26, 4), 0xf2a93b, 0, 0, 0.42);
  beak.rotation.x = Math.PI / 2;
  const tail = mesh(box(0.16, 0.05, 0.36), 0xf25f8a, 0, 0.02, -0.42);
  tail.rotation.x = 0.4;
  const body = bakedMesh(bakeGeometry([mesh(ball(0.34, 1), color), mesh(ball(0.22, 1), 0xfff6e5, 0, -0.08, 0.17), beak, tail,
    mesh(ball(0.065, 1), 0x1d1d28, -0.13, 0.1, 0.3), mesh(ball(0.065, 1), 0x1d1d28, 0.13, 0.1, 0.3),
    mesh(ball(0.022, 0), 0xffffff, -0.11, 0.125, 0.355), mesh(ball(0.022, 0), 0xffffff, 0.15, 0.125, 0.355),
    mesh(cone(0.09, 0.3, 4), 0xf25f8a, 0, 0.4, 0)]));
  const root = group(body, wingL, wingR);
  return {
    root,
    flap(t: number) { wingL.rotation.z = Math.sin(t * 11) * 0.6; wingR.rotation.z = -Math.sin(t * 11) * 0.6; },
  };
}

/** A wisp of the Hush: bumping into one starts a quick-recall encounter. */
export function makeWisp() {
  const body = new THREE.Mesh(ball(0.75, 1), new THREE.MeshLambertMaterial({ color: 0x4a4766, transparent: true, opacity: 0.82, flatShading: true, emissive: 0x1a1830 }));
  const eye = new THREE.MeshBasicMaterial({ color: 0xbfe8ff });
  const l = new THREE.Mesh(ball(0.11, 0), eye);
  const r = new THREE.Mesh(ball(0.11, 0), eye);
  l.position.set(-0.22, 0.12, 0.66);
  r.position.set(0.22, 0.12, 0.66);
  return group(body, l, r);
}
