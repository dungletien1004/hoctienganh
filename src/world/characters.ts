import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ball, box, cone, cyl, group, mesh } from './kit';
import { bakeGeometry, bakedMesh } from './models';
import { NPCS } from '../content/npcs';
import type { Npc } from '../content/types';

export interface Character {
  root: THREE.Group;
  /** speed in units per second; drives the walk cycle, idle breathing when 0. */
  animate(dt: number, speed: number): void;
  wave(): void;
  /** a happy hop with both arms up */
  cheer(): void;
}

type Look = Npc['look'] | { skin: string; hair: string; top: string; bottom: string; hat?: string };
type M = THREE.Mesh;

function at(m: M, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  return m;
}

// ---------- the ten people of the island ----------

/** joint angles of one frame; a role's `work` overrides what it needs while standing still */
interface Pose { armLx: number; armLz: number; armRx: number; armRz: number; lean: number; twist: number; headX: number; headY: number; lift: number; }

interface Role {
  /** body proportions: the silhouette that tells people apart from far away */
  size: [number, number, number];
  /** replaces the hat in the content data */
  hat?: string;
  head?: () => M[];
  torso?: () => M[];
  /** held in the hand, kept upright whatever the arm does (origin = grip) */
  right?: () => M[];
  left?: () => M[];
  work(p: Pose, t: number): void;
}

const WOOD = '#8d6240', DARK = '#3a2b22', WHITE = '#fff6e5', GOLD = '#f2c14e', RED = '#d9483f', STEEL = '#aab3bf', PAPER = '#f6ecd2';
const skirt = (color: string, flare = 0.62, len = 0.75) => mesh(cyl(0.4, flare, len, 9), color, 0, 0.95 - len / 2 + 0.1, 0);
const apron = (color: string) => [mesh(box(0.55, 0.8, 0.06), color, 0, 1.08, 0.43), mesh(box(0.3, 0.3, 0.06), color, 0, 1.58, 0.37)];
const pulse = (t: number, every: number, length: number) => Math.max(0, Math.sin((Math.min(t % every, length) / length) * Math.PI));

const ROLES: Record<string, Role> = {
  // old ferryman: stout, white captain's cap and beard, a long oar
  n_marlo: {
    size: [1.18, 1.06, 1.15], hat: 'none',
    head: () => [
      mesh(cyl(0.56, 0.48, 0.26, 12), WHITE, 0, 0.5, 0), mesh(cyl(0.5, 0.5, 0.12, 12), '#1d2c48', 0, 0.35, 0), at(mesh(box(0.55, 0.07, 0.34), '#14141c', 0, 0.31, 0.48), 0.2),
      mesh(ball(0.09, 0), GOLD, 0, 0.5, 0.52),
      at(mesh(ball(0.33, 1), WHITE, 0, -0.34, 0.25), 0, 0, 0, 1.2, 1, 0.75), mesh(cone(0.2, 0.42, 6), WHITE, 0, -0.62, 0.24).rotateX(Math.PI),
    ],
    torso: () => [skirt('#24476b', 0.56, 0.6), ...[1.55, 1.32, 1.1].map((y) => mesh(ball(0.05, 0), GOLD, 0.12, y, 0.43))],
    right: () => [mesh(cyl(0.06, 0.06, 3, 6), WOOD, 0, 0.35, 0), at(mesh(box(0.42, 0.9, 0.08), '#c79a63', 0, 2.2, 0))],
    work(p, t) { // shades his eyes and searches the sea, then taps the oar
      const look = pulse(t, 9, 4);
      p.armLx = -2.5 * look; p.armLz = 0.45 * look - 0.1;
      p.headY = Math.sin(t * 0.6) * 0.6 * look;
      p.armRx = -0.25; p.armRz = 0.35;
      p.lift = pulse(t + 5, 9, 0.5) * 0.04;
    },
  },
  // little would-be detective: half height, backwards cap, a big notebook and pencil
  n_pip: {
    size: [0.82, 0.74, 0.82], hat: 'none',
    head: () => [mesh(cyl(0.48, 0.52, 0.26, 10), RED, 0, 0.44, 0), at(mesh(box(0.5, 0.08, 0.45), RED, 0, 0.36, -0.55), -0.2), mesh(ball(0.08, 0), WHITE, 0, 0.6, 0),
      mesh(box(0.14, 0.09, 0.04), '#f6a48a', 0.24, -0.06, 0.41)],
    torso: () => [at(mesh(box(0.14, 1.05, 0.06), DARK, 0, 1.33, 0.42), 0, 0, 0.7), mesh(box(0.34, 0.36, 0.22), WOOD, 0.45, 0.95, 0.1)],
    left: () => [mesh(box(0.55, 0.68, 0.09), '#f2a93b', 0, 0.1, 0.05), mesh(box(0.46, 0.58, 0.04), PAPER, 0, 0.1, 0.11),
      ...[0, 1, 2].map((i) => mesh(box(0.3, 0.035, 0.02), '#6c6f80', 0, 0.25 - i * 0.13, 0.14))],
    right: () => [at(mesh(cyl(0.05, 0.05, 0.6, 6), GOLD, 0, 0.12, 0), 0.5), at(mesh(cone(0.05, 0.14, 6), DARK, 0, -0.22, -0.18), Math.PI + 0.5)],
    work(p, t) { // scribbles, then hops with a new idea
      const hop = pulse(t, 6.5, 0.6);
      p.armLx = -1.15; p.armLz = 0.15;
      p.armRx = -1.25 - hop * 1.4 + Math.sin(t * 16) * 0.08 * (1 - hop); p.armRz = -0.35 + Math.sin(t * 9) * 0.1;
      p.headX = 0.25 * (1 - hop); p.lift = hop * 0.5;
    },
  },
  // fishmonger: red headscarf, striped apron, waving a big fish at customers
  n_suri: {
    size: [1.02, 0.98, 1.02],
    head: () => [mesh(cyl(0.46, 0.53, 0.3, 10), RED, 0, 0.34, -0.03), at(mesh(cone(0.14, 0.4, 4), RED, 0.32, 0.3, -0.42), -1.9, 0, -0.5), mesh(ball(0.09, 0), GOLD, -0.47, -0.2, 0.02), mesh(ball(0.09, 0), GOLD, 0.47, -0.2, 0.02)],
    torso: () => [skirt('#4b3a2a', 0.55), ...apron(WHITE), ...[1.3, 1.02, 0.76].map((y) => mesh(box(0.56, 0.1, 0.02), '#3f88c5', 0, y, 0.47))],
    right: () => [at(mesh(ball(0.3, 1), '#5aa9d6', 0.1, 0.05, 0.05), 0, 0, 0, 1.9, 0.8, 0.55), at(mesh(cone(0.27, 0.36, 4), '#3f88c5', -0.55, 0.05, 0.05), 0, 0, -Math.PI / 2, 1, 1, 0.3),
      mesh(ball(0.07, 0), '#1d1d28', 0.45, 0.12, 0.2)],
    work(p, t) { // holds the catch high and calls out
      const call = pulse(t, 5, 2.4);
      p.armRx = -1.2 - call * 1.3 + Math.sin(t * 9) * 0.12 * call; p.armRz = 0.25 + call * 0.3;
      p.armLx = -call * 0.3; p.armLz = -0.45 - call * 0.6;
      p.lean = -0.08 * call; p.twist = Math.sin(t * 1.3) * 0.25; p.lift = Math.abs(Math.sin(t * 7)) * 0.06 * call;
    },
  },
  // café owner: round, long white apron, a tray with cake and pot
  n_nana: {
    size: [1.18, 0.93, 1.18],
    head: () => [mesh(ball(0.3, 1), '#b8b8c0', 0, 0.55, -0.15), ...[-1, 1].map((s) => at(mesh(new THREE.TorusGeometry(0.11, 0.018, 4, 10), '#7a5230', s * 0.16, 0.02, 0.48)))],
    torso: () => [skirt('#5b4a68', 0.66, 0.85), ...apron(WHITE), at(mesh(box(0.2, 0.16, 0.1), '#f7a1b5', 0.26, 1.7, 0.3))],
    right: () => [mesh(cyl(0.55, 0.5, 0.07, 12), '#c79a63', -0.3, 0.02, 0.12), mesh(cyl(0.22, 0.22, 0.18, 10), '#f7a1b5', -0.52, 0.14, 0.12), mesh(cyl(0.23, 0.23, 0.06, 10), WHITE, -0.52, 0.26, 0.12),
      mesh(ball(0.05, 0), RED, -0.52, 0.32, 0.12), mesh(ball(0.17, 1), '#7db8a0', -0.08, 0.2, 0.12), at(mesh(cyl(0.03, 0.06, 0.24, 5), '#7db8a0', 0.12, 0.24, 0.12), 0, 0, -0.9)],
    work(p, t) { // sways, then offers the tray
      const offer = pulse(t, 7, 3);
      p.armRx = -1.15 - offer * 0.4; p.armRz = -0.1;
      p.armLx = -0.9 - offer * 0.5; p.armLz = 0.35;
      p.lean = offer * 0.14; p.twist = Math.sin(t * 1.1) * 0.12; p.headY = Math.sin(t * 0.8) * 0.2;
    },
  },
  // farmer: wide straw hat, dungarees, pitchfork
  n_rosa: {
    size: [1.08, 1, 1.05],
    torso: () => [mesh(box(0.56, 0.5, 0.08), '#3d5a80', 0, 1.2, 0.42), ...[-1, 1].map((s) => mesh(box(0.1, 0.55, 0.06), '#3d5a80', s * 0.22, 1.58, 0.37)),
      mesh(cyl(0.48, 0.49, 0.3, 8), '#3d5a80', 0, 0.95, 0), mesh(box(0.42, 0.18, 0.14), RED, 0, 1.78, 0.2)],
    right: () => [mesh(cyl(0.055, 0.055, 2.3, 6), WOOD, 0, 0.1, 0), mesh(box(0.55, 0.09, 0.08), STEEL, 0, 1.28, 0), ...[-1, 0, 1].map((i) => mesh(cyl(0.028, 0.02, 0.45, 4), STEEL, i * 0.24, 1.52, 0))],
    work(p, t) { // forks hay: bend, lift, toss
      const c = (t % 3) / 3;
      const dig = c < 0.45 ? Math.sin((c / 0.45) * Math.PI) : 0, toss = c >= 0.45 && c < 0.8 ? Math.sin(((c - 0.45) / 0.35) * Math.PI) : 0;
      p.lean = dig * 0.45 - toss * 0.1;
      p.armRx = -0.5 - dig * 0.5 - toss * 1.6; p.armRz = 0.1;
      p.armLx = -0.7 - dig * 0.5 - toss * 1.2; p.armLz = 0.5;
      p.twist = toss * 0.4;
    },
  },
  // ranger: pointed hood, cloak, backpack with bedroll, listens to the forest
  n_fern: {
    size: [0.98, 1.05, 0.98], hat: 'none',
    head: () => [mesh(ball(0.56, 1), '#2f5b3f', 0, 0.12, -0.14), at(mesh(cone(0.42, 0.75, 6), '#2f5b3f', 0, 0.55, -0.3), -0.7), mesh(cone(0.05, 0.5, 4), RED, 0.3, 0.62, -0.15).rotateZ(-0.6)],
    torso: () => [at(mesh(cone(0.66, 1.35, 7), '#24472f', 0, 1.15, -0.14), 0, 0, 0, 1, 1, 0.75), mesh(box(0.55, 0.62, 0.34), '#8a6a3c', 0, 1.32, -0.55),
      at(mesh(cyl(0.16, 0.16, 0.75, 8), '#b8433a', 0, 1.72, -0.55), 0, 0, Math.PI / 2), mesh(cyl(0.47, 0.48, 0.1, 8), DARK, 0, 1.0, 0)],
    right: () => [mesh(cyl(0.05, 0.065, 2.4, 6), '#6b4a32', 0, 0.2, 0), mesh(ball(0.13, 0), '#9fe3f0', 0, 1.46, 0), at(mesh(cone(0.09, 0.25, 4), '#58a84a', 0.14, 1.2, 0), 0, 0, -1.2)],
    work(p, t) { // hand to ear, then crouches over a track
      const hear = pulse(t, 11, 4), crouch = pulse(t + 5.5, 11, 3.5);
      p.armLx = -0.4 * hear - 0.7 * crouch; p.armLz = -0.1 - 2.3 * hear;
      p.armRx = -0.2; p.armRz = 0.3;
      p.headY = 0.5 * hear; p.headX = 0.35 * crouch; p.lean = 0.45 * crouch; p.lift = -0.14 * crouch;
    },
  },
  // librarian: tall and thin, round glasses, a stack of books and one open
  n_quill: {
    size: [0.88, 1.14, 0.88],
    head: () => [...[-1, 1].map((s) => mesh(new THREE.TorusGeometry(0.13, 0.025, 4, 12), '#14141c', s * 0.16, 0.02, 0.49)), mesh(box(0.08, 0.03, 0.03), '#14141c', 0, 0.02, 0.5),
      mesh(ball(0.13, 0), '#4a4a4a', 0.05, 0.66, 0), at(mesh(box(0.28, 0.07, 0.05), '#4a4a4a', 0, -0.17, 0.44))],
    torso: () => [skirt('#2e2e3a', 0.46, 0.55), mesh(box(0.2, 0.2, 0.06), RED, 0, 1.68, 0.37), mesh(box(0.16, 0.5, 0.04), PAPER, 0, 1.42, 0.41)],
    left: () => ['#b8433a', '#3f88c5', '#58a84a', '#8a5a9e'].map((c, i) => at(mesh(box(0.62 - i * 0.04, 0.14, 0.45), c, 0, 0.02 + i * 0.15, 0.1), 0, i * 0.3 - 0.4)),
    right: () => [-1, 1].flatMap((s) => [at(mesh(box(0.3, 0.42, 0.05), '#6b3e2e', s * 0.15, 0.05, 0.08), 0, -s * 0.3), at(mesh(box(0.26, 0.36, 0.03), PAPER, s * 0.14, 0.05, 0.12), 0, -s * 0.3)]),
    work(p, t) { // reads, turns a page, peers over his glasses
      const peer = pulse(t, 8, 2);
      p.armLx = -0.85; p.armLz = -0.15;
      p.armRx = -1.35 + peer * 0.3; p.armRz = -0.25 + pulse(t, 4, 0.5) * 0.4;
      p.headX = 0.3 - peer * 0.35; p.headY = peer * 0.45;
    },
  },
  // mayor: top hat, long purple robe, gold chain and a proclamation scroll
  n_odile: {
    size: [1, 1.1, 1],  hat: 'none',
    head: () => [mesh(cyl(0.62, 0.62, 0.07, 14), '#22202c', 0, 0.4, 0), mesh(cyl(0.38, 0.36, 0.7, 12), '#22202c', 0, 0.75, 0), mesh(cyl(0.39, 0.39, 0.12, 12), GOLD, 0, 0.5, 0),
      mesh(ball(0.07, 0), GOLD, -0.47, -0.18, 0.03), mesh(ball(0.07, 0), GOLD, 0.47, -0.18, 0.03)],
    torso: () => [skirt('#4a3b78', 0.6, 0.9), at(mesh(box(0.22, 1.15, 0.05), RED, 0, 1.3, 0.43), 0, 0, -0.62), mesh(new THREE.TorusGeometry(0.3, 0.04, 4, 14), GOLD, 0, 1.55, 0.36), mesh(cyl(0.12, 0.12, 0.05, 10), GOLD, 0, 1.24, 0.43).rotateX(Math.PI / 2),
      ...[-1, 1].map((s) => at(mesh(ball(0.2, 0), GOLD, s * 0.42, 1.68, 0), 0, 0, 0, 1.2, 0.5, 1))],
    right: () => [mesh(cyl(0.13, 0.13, 0.8, 8), PAPER, 0, 0.15, 0.05), mesh(cyl(0.15, 0.15, 0.07, 8), RED, 0, 0.58, 0.05), mesh(cyl(0.15, 0.15, 0.07, 8), RED, 0, -0.28, 0.05)],
    work(p, t) { // rehearses a speech with big gestures
      const say = pulse(t, 6, 3.5);
      p.armRx = -0.6 - say * 0.3; p.armRz = 0.2;
      p.armLx = -say * (1.5 + Math.sin(t * 5) * 0.3); p.armLz = -0.1 - say * 0.6;
      p.lean = -0.07 * say; p.twist = Math.sin(t * 0.9) * 0.3 * say; p.headX = -0.12 * say;
    },
  },
  // clockmaker: hunched, leather cap with a loupe, winding a big brass gear
  n_bram: {
    size: [1.05, 0.92, 1.05], hat: 'none',
    head: () => [mesh(cyl(0.42, 0.53, 0.26, 10), '#6b4a32', 0, 0.42, -0.04), mesh(cyl(0.5, 0.5, 0.08, 12), DARK, 0, 0.3, -0.02),
      mesh(cyl(0.13, 0.13, 0.2, 10), GOLD, 0.17, 0.05, 0.52).rotateX(Math.PI / 2), mesh(cyl(0.09, 0.09, 0.22, 10), '#9fe3f0', 0.17, 0.05, 0.525).rotateX(Math.PI / 2),
      at(mesh(box(0.34, 0.1, 0.07), WHITE, 0, -0.18, 0.44)), mesh(cone(0.17, 0.3, 6), WHITE, 0, -0.45, 0.3).rotateX(Math.PI)],
    torso: () => [...apron('#6b4a32'), mesh(box(0.14, 0.14, 0.06), GOLD, -0.16, 1.1, 0.47), mesh(box(0.05, 0.3, 0.04), STEEL, 0.14, 1.2, 0.47)],
    right: () => [mesh(cyl(0.34, 0.34, 0.1, 14), GOLD, 0, 0.05, 0.1).rotateX(Math.PI / 2), mesh(cyl(0.1, 0.1, 0.14, 8), DARK, 0, 0.05, 0.1).rotateX(Math.PI / 2),
      ...Array.from({ length: 8 }, (_, i) => at(mesh(box(0.13, 0.13, 0.09), GOLD, Math.cos(i * 0.785) * 0.38, 0.05 + Math.sin(i * 0.785) * 0.38, 0.1), 0, 0, i * 0.785))],
    work(p, t) { // hunched over the gear, winding it
      p.lean = 0.28; p.headX = 0.15 - pulse(t, 7, 1.5) * 0.5;
      p.armRx = -1.25; p.armRz = -0.2;
      p.armLx = -1.3 + Math.sin(t * 5) * 0.28; p.armLz = 0.4 + Math.cos(t * 5) * 0.2;
    },
  },
  // lighthouse keeper: floor-length coat, long grey hair, a lantern on a tall pole
  n_ione: {
    size: [0.95, 1.12, 0.95],
    head: () => [at(mesh(ball(0.42, 1), '#8c8c98', 0, -0.25, -0.26), 0, 0, 0, 1.1, 1.6, 0.6), mesh(box(0.1, 0.5, 0.12), '#8c8c98', -0.45, -0.25, 0.08), mesh(box(0.1, 0.5, 0.12), '#8c8c98', 0.45, -0.25, 0.08)],
    torso: () => [skirt('#1e3a4c', 0.62, 1), mesh(cyl(0.3, 0.42, 0.22, 9), '#2f6fa8', 0, 1.74, 0), ...[1.5, 1.25, 1].map((y) => mesh(ball(0.055, 0), GOLD, 0, y, 0.45))],
    right: () => [mesh(cyl(0.05, 0.05, 2.7, 6), '#4a5160', 0, 0.35, 0), mesh(box(0.5, 0.05, 0.05), '#4a5160', 0.2, 1.68, 0), mesh(box(0.34, 0.42, 0.34), '#ffe38a', 0.42, 1.38, 0),
      mesh(cone(0.32, 0.22, 4), '#4a5160', 0.42, 1.7, 0).rotateY(Math.PI / 4), mesh(box(0.38, 0.06, 0.38), '#4a5160', 0.42, 1.15, 0)],
    work(p, t) { // lifts the lantern and searches the dark slowly
      const raise = pulse(t, 9, 5);
      p.armRx = -0.2 - raise * 1.0; p.armRz = 0.3 + raise * 0.35;
      p.armLx = 0.15; p.armLz = -0.1;
      p.headY = Math.sin(t * 0.55) * 0.7; p.twist = Math.sin(t * 0.55) * 0.2; p.headX = -0.15 * raise;
    },
  },
};

const lookKey = (l: Look) => [l.skin, l.hair, l.top, l.bottom].join('|');
/** NPC looks are unique, so the role follows from the look without any change to callers. */
const roleOfLook = new Map(NPCS.map((n) => [lookKey(n.look), ROLES[n.id]]));

// ---------- building ----------

/** Static parts are baked once per look: few draw calls a character, and no leak when the look changes. */
const looks = new Map<string, ReturnType<typeof bakeCharacter>>();

function bakeCharacter(look: Look, role: Role | undefined) {
  const hat = role?.hat ?? look.hat;
  const leg = bakeGeometry([
    mesh(cyl(0.15, 0.12, 0.72, 6), look.bottom, 0, -0.36, 0),
    mesh(box(0.27, 0.17, 0.42), DARK, 0, -0.76, 0.07),
  ]);
  /** side: -1 left, 1 right (decides which way the thumb points) */
  const arm = (side: number) => bakeGeometry([
    mesh(ball(0.17, 0), look.top, 0, -0.02, 0),
    mesh(cyl(0.14, 0.12, 0.45, 6), look.top, 0, -0.22, 0),
    mesh(cyl(0.085, 0.08, 0.24, 6), look.skin, 0, -0.55, 0),
    at(mesh(ball(0.14, 1), look.skin, 0, -0.71, 0), 0, 0, 0, 0.9, 1.1, 1),
    mesh(ball(0.06, 0), look.skin, -side * 0.11, -0.68, 0.07),
  ]);
  const torso = bakeGeometry([
    mesh(cyl(0.34, 0.46, 0.95, 8), look.top, 0, 1.28, 0),
    mesh(cyl(0.465, 0.47, 0.13, 8), look.bottom, 0, 0.84, 0),
    mesh(cyl(0.13, 0.15, 0.18, 8), look.skin, 0, 1.79, 0),
    ...(role?.torso ? role.torso() : [at(mesh(cone(0.11, 0.2, 4), WHITE, 0, 1.66, 0.31), 0, 0, Math.PI, 1.4, 1, 0.5)]),
  ]);

  const face: M[] = [
    mesh(ball(0.46, 2), look.skin, 0, 0, 0),
    mesh(ball(0.5, 1), look.hair, 0, 0.13, -0.09),
    mesh(ball(0.07, 0), look.skin, 0, -0.08, 0.45),
    mesh(box(0.17, 0.035, 0.04), '#9c4a45', 0, -0.23, 0.41),
  ];
  for (const s of [-1, 1]) {
    face.push(
      mesh(box(0.04, 0.05, 0.04), '#9c4a45', s * 0.1, -0.208, 0.405),
      at(mesh(ball(0.08, 0), '#f0938c', s * 0.25, -0.12, 0.365), 0, 0, 0, 1.1, 0.7, 0.45),
      at(mesh(box(0.15, 0.035, 0.04), look.hair, s * 0.155, 0.14, 0.445), 0, 0, -s * 0.08),
      at(mesh(ball(0.1, 1), look.skin, s * 0.46, -0.02, 0), 0, 0, 0, 0.6, 1, 0.8),
    );
  }
  if (hat === 'cap') face.push(mesh(cyl(0.45, 0.5, 0.26, 10), '#2f6fb0', 0, 0.46, 0), mesh(box(0.5, 0.08, 0.4), '#2f6fb0', 0, 0.36, 0.5));
  if (hat === 'straw') face.push(mesh(cyl(0.85, 0.85, 0.07, 12), '#e3c56a', 0, 0.38, 0), mesh(cyl(0.34, 0.45, 0.34, 10), '#e3c56a', 0, 0.55, 0), mesh(cyl(0.455, 0.47, 0.09, 10), '#b8433a', 0, 0.45, 0));
  if (hat === 'wizard') face.push(mesh(cyl(0.8, 0.8, 0.07, 12), '#5b4b9a', 0, 0.36, 0), mesh(cone(0.46, 1.1, 10), '#5b4b9a', 0, 0.9, 0), mesh(ball(0.09, 0), '#ffd24a', 0, 0.7, 0.34));
  if (hat === 'chef') face.push(mesh(cyl(0.42, 0.42, 0.3, 12), '#f7f7f2', 0, 0.5, 0), mesh(ball(0.5, 1), '#ffffff', 0, 0.86, 0));
  if (hat === 'pirate') face.push(mesh(box(1.25, 0.34, 0.16), '#2b2630', 0, 0.52, 0.34), mesh(cyl(0.44, 0.5, 0.34, 10), '#2b2630', 0, 0.5, 0), mesh(ball(0.1, 1), '#f4f0e4', 0, 0.55, 0.45));
  if (hat === 'flower') for (let i = 0; i < 8; i++) face.push(mesh(ball(0.13, 0), ['#f27aa8', '#ffd24a', '#ffffff', '#b48af0'][i % 4], Math.sin(i * Math.PI / 4) * 0.5, 0.36, Math.cos(i * Math.PI / 4) * 0.5));
  if (hat === 'crown') { face.push(mesh(cyl(0.47, 0.45, 0.2, 10), '#f0bd2e', 0, 0.45, 0)); for (let i = 0; i < 6; i++) face.push(mesh(cone(0.1, 0.26, 4), '#f0bd2e', Math.sin(i * Math.PI / 3) * 0.42, 0.66, Math.cos(i * Math.PI / 3) * 0.42)); }
  if (hat === 'bun') face.push(mesh(ball(0.24, 1), look.hair, 0, 0.55, -0.2));
  if (role?.head) face.push(...role.head());

  const eyes = bakeGeometry([-1, 1].flatMap((s) => [
    at(mesh(ball(0.065, 1), '#1d1d28', s * 0.155, 0, 0), 0, 0, 0, 1, 1.15, 0.7),
    mesh(ball(0.022, 0), '#ffffff', s * 0.155 + 0.022, 0.028, 0.045),
  ]));
  const parts = {
    leg, armL: arm(-1), armR: arm(1), torso, head: bakeGeometry(face), eyes,
    right: role?.right && bakeGeometry(role.right()),
    left: role?.left && bakeGeometry(role.left()),
  };
  return { ...parts, stand: standing(parts.leg), far: farFigure(parts, role) };
}

/** `geometry` copies moved into place and merged into one. */
function assembled(pieces: [THREE.BufferGeometry, THREE.Matrix4][]) {
  const moved = pieces.map(([g, m]) => g.clone().applyMatrix4(m));
  const merged = mergeGeometries(moved);
  moved.forEach((g) => g.dispose());
  return merged;
}

const move = (x: number, y: number, z = 0) => new THREE.Matrix4().makeTranslation(x, y, z);

/** Both legs as one mesh, shown instead of the two swinging ones while not walking. */
const standing = (leg: THREE.BufferGeometry) => assembled([[leg, move(-0.2, 0)], [leg, move(0.2, 0)]]);

/** The whole person frozen in their working stance: one draw call, used when far from the camera. */
function farFigure(parts: { leg: THREE.BufferGeometry; armL: THREE.BufferGeometry; armR: THREE.BufferGeometry; torso: THREE.BufferGeometry; head: THREE.BufferGeometry; eyes: THREE.BufferGeometry; right?: THREE.BufferGeometry; left?: THREE.BufferGeometry }, role: Role | undefined) {
  const p: Pose = { armLx: 0, armLz: -0.1, armRx: 0, armRz: 0.1, lean: 0, twist: 0, headX: 0, headY: 0, lift: 0 };
  role?.work(p, 0);
  const turn = (x: number, y: number, z: number) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(x, y, z));
  const body = move(0, p.lift).multiply(turn(p.lean, p.twist, 0));
  const head = body.clone().multiply(move(0, 2.08)).multiply(turn(p.headX, p.headY, 0));
  const pieces: [THREE.BufferGeometry, THREE.Matrix4][] = [
    [parts.leg, move(-0.2, 0.85)], [parts.leg, move(0.2, 0.85)], [parts.torso, body], [parts.head, head], [parts.eyes, head.clone().multiply(move(0, 0.02, 0.43))],
  ];
  for (const [geometry, prop, x, rx, rz] of [[parts.armL, parts.left, -0.5, p.armLx, p.armLz], [parts.armR, parts.right, 0.5, p.armRx, p.armRz]] as const) {
    const arm = body.clone().multiply(move(x, 1.6)).multiply(turn(rx, 0, rz));
    pieces.push([geometry, arm]);
    if (prop) pieces.push([prop, arm.clone().multiply(move(0, -0.71)).multiply(turn(-rx - p.lean, 0, -rz * 0.7))]);
  }
  return assembled(pieces);
}

/** beyond this distance from the camera a person is a few dozen pixels tall */
const FAR = 45;

export function makeCharacter(look: Look): Character {
  const role = roleOfLook.get(lookKey(look));
  const key = lookKey(look) + '|' + look.hat;
  let parts = looks.get(key);
  if (!parts) looks.set(key, (parts = bakeCharacter(look, role)));

  const limb = (x: number, y: number, geometry: THREE.BufferGeometry) => {
    const pivot = group(bakedMesh(geometry));
    pivot.position.set(x, y, 0);
    return pivot;
  };
  const legL = limb(-0.2, 0.85, parts.leg);
  const legR = limb(0.2, 0.85, parts.leg);
  const armL = limb(-0.5, 1.6, parts.armL);
  const armR = limb(0.5, 1.6, parts.armR);
  const held = (arm: THREE.Group, geometry: THREE.BufferGeometry | undefined) => {
    if (!geometry) return undefined;
    const prop = bakedMesh(geometry);
    prop.position.y = -0.71;
    arm.add(prop);
    return prop;
  };
  const propL = held(armL, parts.left);
  const propR = held(armR, parts.right);
  const eyes = bakedMesh(parts.eyes, false);
  eyes.position.set(0, 0.02, 0.43);
  const head = group(bakedMesh(parts.head), eyes);
  head.position.y = 2.08;
  const body = group(bakedMesh(parts.torso), head, armL, armR);
  // the inner group carries the proportions, so callers are free to move and turn the root
  const stand = bakedMesh(parts.stand);
  stand.position.y = 0.85;
  const figure = group(body, legL, legR, stand);
  const far = bakedMesh(parts.far);
  if (role) for (const o of [figure, far]) o.scale.set(...role.size);
  // the renderer picks the level each frame from the camera distance
  const lod = new THREE.LOD();
  lod.addLevel(figure, 0);
  lod.addLevel(far, FAR, 0.05);
  const root = group(lod);

  let t = Math.random() * 6;
  let idle = Math.random() * 10;
  let still = 0;
  let gait = 0;
  let pace = 0;
  let waving = 0;
  let cheering = 0;
  const pose: Pose = { armLx: 0, armLz: 0, armRx: 0, armRz: 0, lean: 0, twist: 0, headX: 0, headY: 0, lift: 0 };
  const shown: Pose = { ...pose };
  const keys = Object.keys(pose) as (keyof Pose)[];

  return {
    root,
    wave() { waving = 1.6; },
    cheer() { cheering = 1.3; },
    animate(dt, speed) {
      const moving = speed > 0.1;
      // ease in and out of walking instead of snapping between the two
      gait += ((moving ? 1 : 0) - gait) * Math.min(1, dt * 9);
      if (moving) pace = speed;
      t += dt * (moving ? Math.min(13, 4 + pace) : 2 + gait * 6);
      idle += dt;
      still = moving ? 0 : still + dt;
      const swing = Math.sin(t) * 0.78 * gait * Math.min(1, 0.45 + pace * 0.09);
      const breathe = Math.sin(idle * 2) * 0.022 * (1 - gait);
      const step = Math.abs(Math.sin(t)) * gait;

      pose.armLx = -swing * 0.85; pose.armRx = swing * 0.85;
      pose.armLz = -0.1 - breathe - gait * 0.08; pose.armRz = 0.1 + breathe + gait * 0.08;
      pose.lean = Math.min(0.16, pace * 0.017) * gait;
      pose.twist = Math.sin(t) * 0.12 * gait;
      pose.headX = -pose.lean * 0.6; pose.headY = 0; pose.lift = 0;

      if (!moving && role) role.work(pose, idle);
      else if (!moving) {
        // the player: glances about, and now and then stretches happily
        pose.headY = Math.sin(idle * 0.37) * Math.max(0, Math.sin(idle * 0.23)) * 0.5;
        const stretch = still > 5 ? pulse(still - 5, 9, 2) : 0;
        pose.armLz -= stretch * 2.4; pose.armRz += stretch * 2.4;
        pose.lean -= stretch * 0.1; pose.headX -= stretch * 0.25; pose.lift = stretch * 0.08;
      }
      if (waving > 0) {
        waving -= dt;
        pose.armRx = 0; pose.armRz = 2.5 + Math.sin(waving * 16) * 0.3; pose.headY = 0;
      }
      let hop = 0, squash = 0;
      if (cheering > 0) {
        cheering -= dt;
        const k = 1.3 - cheering;
        hop = Math.abs(Math.sin(k * 7.2)) * 0.55;
        squash = Math.cos(k * 14.4) * 0.06;
        pose.armLx = pose.armRx = 0;
        pose.armLz = -2.6 + Math.sin(k * 20) * 0.2; pose.armRz = -pose.armLz;
        pose.headX = -0.25; pose.headY = 0;
      }

      const blend = Math.min(1, dt * 12);
      for (const k of keys) shown[k] += (pose[k] - shown[k]) * blend;

      legL.rotation.x = swing - step * 0.05;
      legR.rotation.x = -swing - step * 0.05;
      const planted = Math.abs(swing) < 0.02 && step < 0.02;
      stand.visible = planted;
      legL.visible = legR.visible = !planted;
      armL.rotation.set(shown.armLx, 0, shown.armLz);
      armR.rotation.set(shown.armRx, 0, shown.armRz);
      // held things stay upright
      propL?.rotation.set(-shown.armLx - shown.lean, 0, -shown.armLz * 0.7);
      propR?.rotation.set(-shown.armRx - shown.lean, 0, -shown.armRz * 0.7);
      body.position.y = step * 0.11 + breathe + shown.lift;
      body.rotation.set(shown.lean, shown.twist, Math.sin(t) * 0.035 * gait);
      figure.position.y = hop + Math.min(0, shown.lift);
      body.scale.set(1 + squash * 0.6, 1 - squash + breathe * 0.5, 1 + squash * 0.6);
      head.rotation.set(shown.headX, shown.headY, waving > 0 ? 0.12 : Math.sin(t * 0.5) * 0.05 * (1 - gait));
      eyes.scale.y = cheering > 0 ? 0.3 : idle % 3.7 < 0.13 ? 0.12 : 1;
    },
  };
}

/** Momo, the echo bird who repeats English back. */
export function makePet(color: number | string = 0x45c4b0) {
  const wing = (side: number) => {
    const tip = bakedMesh(bakeGeometry([
      mesh(box(0.42, 0.07, 0.34), color, side * 0.2, 0, 0),
      at(mesh(box(0.28, 0.06, 0.24), '#f25f8a', side * 0.46, 0, -0.05), 0, side * 0.35),
    ]));
    const g = group(tip);
    g.position.set(side * 0.25, 0.02, 0);
    return g;
  };
  const wingL = wing(-1), wingR = wing(1);
  const beak = at(mesh(cone(0.11, 0.26, 4), 0xf2a93b, 0, -0.02, 0.43), Math.PI / 2);
  const tail = at(mesh(box(0.18, 0.05, 0.4), 0xf25f8a, 0, 0.02, -0.43), 0.4);
  const body = bakedMesh(bakeGeometry([mesh(ball(0.34, 1), color), mesh(ball(0.23, 1), 0xfff6e5, 0, -0.09, 0.17), beak, tail,
    mesh(ball(0.085, 1), 0x1d1d28, -0.13, 0.11, 0.29), mesh(ball(0.085, 1), 0x1d1d28, 0.13, 0.11, 0.29),
    mesh(ball(0.03, 0), 0xffffff, -0.11, 0.14, 0.36), mesh(ball(0.03, 0), 0xffffff, 0.15, 0.14, 0.36),
    at(mesh(cone(0.08, 0.32, 4), 0xf25f8a, 0, 0.41, 0), -0.25), at(mesh(cone(0.06, 0.22, 4), 0xf2c14e, 0.09, 0.37, -0.02), 0, 0, -0.5)]));
  // the inner group does the acrobatics, the root is steered by the world
  const bird = group(body, wingL, wingR);
  const root = group(bird);
  const last = new THREE.Vector3();
  let prev = -1, speed = 0, bank = 0, heading = 0, trick = 0, phase = 0;

  return {
    root,
    /** loop-the-loop with joy */
    cheer() { trick = 1; },
    flap(t: number) {
      const dt = prev < 0 ? 0 : Math.min(0.1, t - prev);
      prev = t;
      if (dt > 0) {
        const v = Math.min(14, Math.hypot(root.position.x - last.x, root.position.z - last.z) / dt);
        speed += (v - speed) * Math.min(1, dt * 5);
        const turn = Math.atan2(Math.sin(root.rotation.y - heading), Math.cos(root.rotation.y - heading)) / dt;
        bank += (clamp(-turn * 0.14, -0.7, 0.7) - bank) * Math.min(1, dt * 6);
        // now and then, while the player rests, Momo shows off
        if (speed < 0.5 && Math.floor(t / 11) !== Math.floor((t - dt) / 11)) trick = 1;
      }
      last.copy(root.position);
      heading = root.rotation.y;
      phase += dt * (9 + speed * 0.8);
      const beat = Math.sin(phase);
      wingL.rotation.z = beat * 0.75 - 0.1;
      wingR.rotation.z = -wingL.rotation.z;
      trick = Math.max(0, trick - dt * 1.1);
      const k = 1 - trick;
      const loop = trick > 0 ? k * k * (3 - 2 * k) * Math.PI * 2 : 0;
      bird.rotation.set(Math.min(0.45, speed * 0.04) - loop, 0, bank);
      bird.position.y = -beat * 0.05 + (trick > 0 ? Math.sin(k * Math.PI) * 0.6 : 0);
      const puff = 1 + Math.sin(t * 3) * 0.025;
      bird.scale.set(puff, 2 - puff, puff);
    },
  };
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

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
