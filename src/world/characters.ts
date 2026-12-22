import * as THREE from 'three';
import { ball, box, cone, cyl, group, mesh } from './kit';
import type { Npc } from '../content/types';

export interface Character {
  root: THREE.Group;
  /** speed in units per second; drives the walk cycle, idle breathing when 0. */
  animate(dt: number, speed: number): void;
  wave(): void;
}

export function makeCharacter(look: Npc['look'] | { skin: string; hair: string; top: string; bottom: string; hat?: string }): Character {
  const limb = (x: number, y: number, len: number, color: string, end: string) => {
    const pivot = group(mesh(cyl(0.14, 0.12, len, 6), color, 0, -len / 2, 0), mesh(ball(0.15, 0), end, 0, -len, 0));
    pivot.position.set(x, y, 0);
    return pivot;
  };
  const legL = limb(-0.2, 0.85, 0.75, look.bottom, '#3a2b22');
  const legR = limb(0.2, 0.85, 0.75, look.bottom, '#3a2b22');
  const armL = limb(-0.52, 1.55, 0.68, look.top, look.skin);
  const armR = limb(0.52, 1.55, 0.68, look.top, look.skin);
  const head = group(
    mesh(ball(0.46, 2), look.skin, 0, 0, 0),
    mesh(ball(0.5, 1), look.hair, 0, 0.13, -0.09),
    mesh(ball(0.055, 0), '#1d1d28', -0.15, 0.02, 0.44, false),
    mesh(ball(0.055, 0), '#1d1d28', 0.15, 0.02, 0.44, false),
  );
  head.position.y = 2.08;
  if (look.hat === 'cap') head.add(mesh(cyl(0.45, 0.5, 0.26, 10), '#2f6fb0', 0, 0.46, 0), mesh(box(0.5, 0.08, 0.4), '#2f6fb0', 0, 0.36, 0.5));
  if (look.hat === 'straw') head.add(mesh(cyl(0.85, 0.85, 0.07, 12), '#e3c56a', 0, 0.38, 0), mesh(cyl(0.34, 0.45, 0.34, 10), '#e3c56a', 0, 0.55, 0));
  if (look.hat === 'wizard') head.add(mesh(cyl(0.8, 0.8, 0.07, 12), '#5b4b9a', 0, 0.36, 0), mesh(cone(0.46, 1.1, 10), '#5b4b9a', 0, 0.9, 0));
  if (look.hat === 'bun') head.add(mesh(ball(0.24, 1), look.hair, 0, 0.55, -0.2));
  const body = group(mesh(cyl(0.34, 0.46, 0.95, 8), look.top, 0, 1.28, 0), head, armL, armR);
  const root = group(body, legL, legR);

  let t = Math.random() * 6;
  let waving = 0;
  return {
    root,
    wave() { waving = 1.6; },
    animate(dt, speed) {
      t += dt * (speed > 0.1 ? Math.min(13, 4 + speed) : 2);
      const swing = speed > 0.1 ? Math.sin(t) * 0.75 : 0;
      legL.rotation.x = swing;
      legR.rotation.x = -swing;
      armL.rotation.x = -swing * 0.8;
      armR.rotation.x = swing * 0.8;
      armL.rotation.z = -0.08;
      armR.rotation.z = 0.08;
      if (waving > 0) {
        waving -= dt;
        armR.rotation.x = 0;
        armR.rotation.z = 2.5 + Math.sin(waving * 16) * 0.3;
      }
      body.position.y = speed > 0.1 ? Math.abs(Math.sin(t)) * 0.08 : Math.sin(t) * 0.025;
      head.rotation.z = speed > 0.1 ? 0 : Math.sin(t * 0.5) * 0.05;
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
  const root = group(mesh(ball(0.34, 1), color), mesh(ball(0.22, 1), 0xfff6e5, 0, -0.08, 0.17), beak,
    mesh(ball(0.06, 0), 0x1d1d28, -0.13, 0.1, 0.29), mesh(ball(0.06, 0), 0x1d1d28, 0.13, 0.1, 0.29),
    mesh(cone(0.09, 0.3, 4), 0xf25f8a, 0, 0.4, 0), wingL, wingR);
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
