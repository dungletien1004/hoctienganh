/**
 * The echo race on the water: boat, wake, buoys, gates and the chasing camera. It only draws what
 * game/race.ts has worked out. Everything it makes is freed by `dispose`.
 */
import * as THREE from 'three';
import type { Stage } from './world';
import { boat as sailboat, box, cone, cyl, ball, group, mesh } from './kit';
import { bakeGeometry, bakedMesh } from './models';
import { makeCharacter, makePet } from './characters';
import { clamp, lerp, mulberry32 } from '../core/util';
import { HALF, LOOP, TOTAL, place, trackAt, wayMiddle, type Choice, type Helm, type Race, type RaceEvent } from '../game/race';

const WATER = -1.3;
/** the same swell as the sea shader in scenery.ts, so things ride on the water that is drawn */
const swell = (x: number, z: number, t: number) =>
  Math.sin(x * 0.31 + t * 1.3) * 0.17 + Math.sin(z * 0.23 - t) * 0.17 + Math.sin((x + z) * 0.11 + t * 0.6) * 0.14;

/** left, middle, right: the same colours stand on the screen's answer cards */
export const WAY_COLOURS = { 2: ['#2f7fd6', '#e0559a'], 3: ['#2f7fd6', '#d98a10', '#e0559a'] } as Record<number, string[]>;

const SPARKS = 150, TRAIL = 46;

function bake(...parts: THREE.Object3D[]) {
  const g = group(...parts);
  g.updateMatrixWorld(true);
  return bakeGeometry([g]);
}
const turned = (m: THREE.Mesh, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); return m; };

/** a small racing skiff, bow towards +z: a few cross-sections joined up, plus the fittings */
function hull() {
  const RED = 0xe8544a, CREAM = 0xfff6e5, WOOD = 0xd9a066, GOLD = 0xf2c14e, DARK = 0x3a2b22;
  // [z, half width at the keel, half width at the rim, keel height, rim height]
  const ribs = [[-2.5, 0.72, 1.02, -0.05, 0.78], [-0.6, 0.78, 1.14, -0.1, 0.78], [1.3, 0.66, 1.08, -0.06, 0.88], [2.8, 0.34, 0.72, 0.16, 1.08], [4, 0.02, 0.06, 0.62, 1.34]];
  const shell = (colour: number, line: (r: number[]) => [number, number][]) => {
    const pos: number[] = [];
    for (let i = 0; i < ribs.length - 1; i++) {
      const a = line(ribs[i]), b = line(ribs[i + 1]), za = ribs[i][0], zb = ribs[i + 1][0];
      for (let j = 0; j < a.length - 1; j++) for (const [p, q, z1, z2, z3] of [[[a[j], a[j + 1]], b[j + 1], za, za, zb], [[a[j], b[j + 1]], b[j], za, zb, zb]] as [[number, number][], [number, number], number, number, number][])
        pos.push(...p[0], z1, ...p[1], z2, ...q, z3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return mesh(g, colour);
  };
  const parts = [
    // keel to rim and over the top, going round from port to starboard
    shell(RED, ([, k, r, y0, y1]) => [[-r * 0.97, y1 - 0.2], [-k, y0], [k, y0], [r * 0.97, y1 - 0.2]]),
    shell(CREAM, ([, , r, , y1]) => [[-r * 0.8, y1 + 0.06], [-r * 1.04, y1 + 0.02], [-r * 0.97, y1 - 0.2]]), shell(CREAM, ([, , r, , y1]) => [[r * 0.97, y1 - 0.2], [r * 1.04, y1 + 0.02], [r * 0.8, y1 + 0.06]]),
    shell(WOOD, ([, , r, , y1]) => [[r * 0.82, y1 - 0.02], [-r * 0.82, y1 - 0.02]]),
    mesh(box(2, 0.84, 0.1), RED, 0, 0.36, -2.5), mesh(box(1.5, 0.35, 0.5), WOOD, 0, 0.95, -1.75),
    turned(mesh(box(1.7, 0.62, 0.07), 0x9fe3f0, 0, 1.25, 1.25), -0.5), mesh(box(0.55, 0.6, 0.6), DARK, 0, 1.05, -2.75), mesh(box(0.58, 0.14, 0.64), GOLD, 0, 1.12, -2.75), mesh(cyl(0.14, 0.1, 1, 6), DARK, 0, 0.4, -2.85),
    mesh(cyl(0.05, 0.05, 1.5, 5), DARK, 0.8, 1.5, -2.2), turned(mesh(cone(0.36, 0.95, 3), GOLD, 0.8, 2.02, -2.68), -Math.PI / 2, 0, 0, 0.2, 1, 1),
  ];
  const baked = bake(...parts);
  for (const p of parts.slice(0, 4)) p.geometry.dispose();
  return baked;
}

/** a sandy islet with two palms and a rock */
function islet() {
  const parts: THREE.Mesh[] = [turned(mesh(ball(3.4, 1), 0xe6cf95, 0, -0.5, 0), 0, 0, 0, 1, 0.42, 0.85), turned(mesh(ball(2.2, 1), 0x7fc05a, -0.3, 0.35, 0), 0, 0, 0, 1, 0.34, 0.8), mesh(ball(0.9, 0), 0x8a8f9b, 2, 0.5, 0.8)];
  for (const [x, z, h, lean] of [[-0.4, 0.2, 5, 0.16], [0.7, -0.5, 3.8, -0.22]]) {
    parts.push(turned(mesh(cyl(0.17, 0.26, h, 6), 0x9c7a50, x - Math.sin(lean) * h * 0.5, 0.8 + h / 2, z), 0, 0, lean));
    for (let i = 0; i < 6; i++) {
      const leaf = turned(mesh(cone(0.42, 2.5, 4), i % 2 ? 0x3fa34d : 0x58b94f), 0, (i * Math.PI) / 3, 0);
      const a = (i * Math.PI) / 3;
      leaf.rotation.set(0, 0, 0);
      leaf.scale.set(1, 1, 0.25);
      leaf.lookAt(Math.sin(a), -0.35, Math.cos(a));
      leaf.rotateX(Math.PI / 2);
      leaf.position.set(x - Math.sin(lean) * h + Math.sin(a) * 1.1, 0.65 + h, z + Math.cos(a) * 1.1);
      parts.push(leaf);
    }
  }
  return bake(...parts);
}

/** a soft round dot for spray and sparks */
function dotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d')!, g = x.createRadialGradient(16, 16, 4, 16, 16, 15);
  g.addColorStop(0, '#fff');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
}

/** the answer boards: one canvas each, redrawn for every gate */
class Board {
  readonly mesh: THREE.Sprite;
  private canvas = document.createElement('canvas');
  private texture: THREE.CanvasTexture;
  constructor() {
    this.canvas.width = 384;
    this.canvas.height = 192;
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.mesh = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.texture, transparent: true, fog: false }));
  }
  draw(choice: Choice, colour: string, width: number) {
    const x = this.canvas.getContext('2d')!;
    x.clearRect(0, 0, 384, 192);
    x.fillStyle = colour;
    x.beginPath(); x.roundRect(4, 4, 376, 184, 40); x.fill();
    x.fillStyle = '#fffaf0';
    x.beginPath(); x.roundRect(18, 18, 348, 156, 28); x.fill();
    x.fillStyle = '#23304a';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    if (choice.icon) {
      x.font = '124px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
      x.fillText(choice.icon, 192, 104);
    } else {
      // one line if it fits at a good size, otherwise two
      const words = choice.label.split(' ');
      let lines = [choice.label];
      const size = (px: number) => { x.font = `800 ${px}px "Segoe UI", system-ui, sans-serif`; return Math.max(...lines.map((l) => x.measureText(l).width)); };
      if (words.length > 1 && size(64) > 330) {
        const cut = words.map((_, i) => i).slice(1).sort((a, b) => Math.abs(words.slice(0, a).join(' ').length - choice.label.length / 2) - Math.abs(words.slice(0, b).join(' ').length - choice.label.length / 2))[0];
        lines = [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
      }
      let px = lines.length > 1 ? 66 : 84;
      while (px > 24 && size(px) > 330) px -= 4;
      lines.forEach((l, i) => x.fillText(l, 192, 98 + (i - (lines.length - 1) / 2) * px * 1.05));
    }
    this.texture.needsUpdate = true;
    this.mesh.scale.set(width, width / 2, 1);
  }
  dispose() { this.texture.dispose(); this.mesh.material.dispose(); }
}

export interface RaceLook { skin: string; hair: string; top: string; bottom: string; hat?: string }

export class RaceScene implements Stage {
  readonly focus = new THREE.Vector3();
  /** the race being sailed; null while the boat waits at the line */
  race: Race;
  helm: Helm = { steer: 0, brake: false, turbo: false };
  running = false;
  onEvent: (e: RaceEvent) => void = () => {};

  private root = new THREE.Group();
  private boat = new THREE.Group();
  private hull: THREE.Mesh;
  private ghost: THREE.Mesh;
  private ghostMat = new THREE.MeshBasicMaterial({ color: 0xd8f4ff, transparent: true, opacity: 0.34, depthWrite: false });
  private rider;
  private pet;
  private boards = [new Board(), new Board(), new Board()];
  private posts: THREE.InstancedMesh;
  private edges: THREE.InstancedMesh;
  private rocks: THREE.InstancedMesh;
  private foam: THREE.InstancedMesh;
  private pearls: THREE.InstancedMesh;
  private ramps: THREE.InstancedMesh;
  private sparks: THREE.Points;
  private spark: { v: THREE.Vector3; life: number; colour: THREE.Color }[] = [];
  private nextSpark = 0;
  private wake: THREE.Mesh;
  private trail: { x: number; z: number; nx: number; nz: number; power: number; far: number }[] = [];
  private own: { dispose(): void }[] = [];
  private drawnGate = -1;
  private clock = 0;
  private roll = 0;
  private pitch = 0;
  private bob = 0;
  private lead = 0;
  private wide = 0;
  private shake = 0;
  private spin = 0;
  private eye = new THREE.Vector3();
  private cut = true;
  private dummy = new THREE.Object3D();
  private tint = new THREE.Color();
  private readonly calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private scene: THREE.Scene, race: Race, look: RaceLook, petColour: string) {
    this.race = race;
    const keep = <T extends { dispose(): void }>(x: T) => { this.own.push(x); return x; };
    const instanced = (g: THREE.BufferGeometry, m: THREE.Material, n: number) => {
      const o = new THREE.InstancedMesh(keep(g), keep(m), n);
      o.frustumCulled = false;
      o.count = 0;
      this.own.push(o);
      this.root.add(o);
      return o;
    };
    const lambert = (extra: THREE.MeshLambertMaterialParameters = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, ...extra });

    const shape = keep(hull());
    this.hull = bakedMesh(shape);
    this.ghost = new THREE.Mesh(shape, keep(this.ghostMat));
    this.rider = makeCharacter(look);
    this.rider.root.position.set(0, 0.78, -0.75);
    this.rider.root.scale.setScalar(0.82);
    this.pet = makePet(petColour);
    this.boat.add(this.hull, this.rider.root);
    this.root.add(this.boat, this.ghost, this.pet.root);

    // channel markers: red-white on the sea side, green-white on the island side
    this.edges = instanced(bake(mesh(cyl(0.42, 0.5, 0.5, 8), 0xffffff, 0, 0.1, 0), mesh(cone(0.36, 1.1, 8), 0xffffff, 0, 0.85, 0)), lambert(), 48);
    this.posts = instanced(bake(mesh(cyl(0.75, 0.85, 0.6, 10), 0xffffff, 0, 0.15, 0), mesh(cyl(0.2, 0.26, 4.6, 7), 0xfff6e5, 0, 2.5, 0), mesh(ball(0.42, 1), 0xffffff, 0, 4.9, 0)), lambert({ emissive: 0x333333 }), 4);
    this.rocks = instanced(bake(turned(mesh(ball(1, 1), 0x8a8f9b, 0, 0.1, 0), 0.3, 0.5, 0, 1, 1.25, 1), turned(mesh(ball(0.6, 0), 0x767b88, 0.7, 0, 0.4), 0, 1, 0), mesh(ball(0.32, 0), 0x6fae7a, -0.2, 1.1, 0.2)), lambert(), 24);
    this.foam = instanced(new THREE.RingGeometry(1.05, 1.5, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false }), 24);
    this.pearls = instanced(new THREE.IcosahedronGeometry(0.5, 1), new THREE.MeshBasicMaterial({ color: 0xffe37a }), 48);
    this.ramps = instanced(this.rampShape(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, side: THREE.DoubleSide }), 4);
    for (const b of this.boards) { b.mesh.visible = false; this.root.add(b.mesh); keep(b); }

    // islets and a few sails on the open side: without them there is nothing to feel the speed against
    const rnd = mulberry32(11);
    const scenery = (m: THREE.InstancedMesh, near: number, far: number, size: number, y: number) => {
      const n = m.instanceMatrix.count;
      for (let i = 0; i < n; i++) this.put(m, ((i + 0.3 + rnd() * 0.5) / n) * LOOP, -HALF - near - rnd() * (far - near), y, size * (0.75 + rnd() * 0.6), rnd() * 7, 0);
      m.instanceMatrix.needsUpdate = true;
    };
    scenery(instanced(islet(), lambert(), 18), 9, 34, 1.15, 0);
    scenery(instanced(bake(sailboat()), lambert(), 6), 22, 60, 1, -0.1);

    // start and finish line, spanning the channel beside the pier
    const arch = keep(this.archShape());
    const line = bakedMesh(arch);
    const at = trackAt(0);
    line.position.set(at.x, WATER, at.z);
    line.rotation.y = Math.atan2(at.tx, at.tz);
    this.root.add(line);

    const pos = new Float32Array(SPARKS * 3).fill(-50), col = new Float32Array(SPARKS * 3);
    const dots = keep(new THREE.BufferGeometry());
    dots.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    dots.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.sparks = new THREE.Points(dots, keep(new THREE.PointsMaterial({ size: 0.42, map: keep(dotTexture()), vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false })));
    this.sparks.frustumCulled = false;
    for (let i = 0; i < SPARKS; i++) this.spark.push({ v: new THREE.Vector3(), life: 0, colour: new THREE.Color() });

    const ribbon = keep(new THREE.BufferGeometry());
    ribbon.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRAIL * 4 * 3), 3));
    ribbon.setAttribute('color', new THREE.BufferAttribute(new Float32Array(TRAIL * 4 * 4), 4));
    const index: number[] = [];
    for (let i = 0; i < TRAIL - 1; i++) for (let j = 0; j < 3; j++) { const a = i * 4 + j; index.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); }
    ribbon.setIndex(index);
    this.wake = new THREE.Mesh(ribbon, keep(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })));
    this.wake.frustumCulled = false;
    this.root.add(this.sparks, this.wake);
    scene.add(this.root);
  }

  /** a glassy swell with two chevrons pointing up it */
  private rampShape() {
    const pos: number[] = [], col: number[] = [];
    const tri = (c: number, ...p: number[]) => { const k = new THREE.Color(c); for (let i = 0; i < 9; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); col.push(k.r, k.g, k.b); } };
    const quad = (c: number, a: number[], b: number[], d: number[], e: number[]) => { tri(c, ...a, ...b, ...d); tri(c, ...a, ...d, ...e); };
    const W = 3.2, y = (z: number) => 0.05 + 1.35 * ((z + 4) / 4) ** 1.6;
    for (let i = 0; i < 4; i++) {
      const z0 = -4 + i, z1 = z0 + 1;
      quad(i % 2 ? 0x5fd0e6 : 0x86e2ee, [-W, y(z0), z0], [W, y(z0), z0], [W, y(z1), z1], [-W, y(z1), z1]);
    }
    quad(0xe9fbff, [-W, y(0), 0], [W, y(0), 0], [W * 0.9, -0.4, 1.3], [-W * 0.9, -0.4, 1.3]);
    for (const z of [-2.6, -1.3]) for (const s of [-1, 1]) quad(0xffffff, [0, y(z + 0.9) + 0.06, z + 0.9], [s * 1.7, y(z) + 0.06, z], [s * 1.7, y(z - 0.5) + 0.06, z - 0.5], [0, y(z + 0.4) + 0.06, z + 0.4]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return g;
  }

  private archShape() {
    const parts: THREE.Mesh[] = [];
    for (const s of [-1, 1]) parts.push(mesh(cyl(0.9, 1.05, 0.9, 10), 0xe8544a, s * (HALF + 0.8), 0.2, 0), mesh(cyl(0.32, 0.4, 10.4, 8), 0xfff6e5, s * (HALF + 0.8), 5.4, 0), mesh(ball(0.6, 1), 0xf2c14e, s * (HALF + 0.8), 10.9, 0));
    const n = 16, w = (2 * HALF + 1.6) / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) parts.push(mesh(box(w, 0.8, 0.3), (i + j) % 2 ? 0x23304a : 0xfffaf0, -HALF - 0.8 + w * (i + 0.5), 9.7 + j * 0.8, 0));
    return bake(...parts);
  }

  /** Put the boat back on the line for a new race. */
  restart(race: Race) {
    this.race = race;
    this.running = false;
    this.drawnGate = -1;
    this.trail = [];
    this.roll = this.pitch = this.lead = this.wide = this.shake = 0;
    this.cut = true;
    this.helm = { steer: 0, brake: false, turbo: false };
    for (const b of this.boards) b.mesh.visible = false;
  }

  /** The look back at the boat before the start and after the finish. */
  private orbit = 0;
  showOff = true;

  update(dt: number, clock: number, camera: THREE.PerspectiveCamera) {
    this.clock = clock;
    if (this.running) for (const e of this.race.step(dt, this.helm)) { this.react(e); this.onEvent(e); }
    this.moveBoat(dt);
    this.moveThings();
    this.moveGate();
    this.moveSparks(dt);
    this.drawWake();
    this.moveCamera(dt, camera);
  }

  private react(e: RaceEvent) {
    const at = this.boat.position;
    if (e.type === 'gate') {
      this.burst(at.x, at.y + 1.6, at.z, e.ok ? 46 : 14, e.ok ? [0xffe37a, 0x7fe0a8, 0xffffff] : [0x9aa4b5], e.ok ? 8 : 4);
      if (e.ok && e.streak >= 3) this.rider.cheer();
      if (e.ok) this.pet.cheer();
      else this.shake = Math.max(this.shake, 0.25);
    } else if (e.type === 'pearl') this.burst(at.x, at.y + 1.2, at.z, 6, [0xffe37a], 3);
    else if (e.type === 'rock') { this.burst(at.x, at.y + 0.8, at.z, 34, [0xffffff, 0xbfe9f5, 0x8a8f9b], 7); this.shake = 0.7; }
    else if (e.type === 'edge') { this.burst(at.x, at.y + 0.6, at.z, 14, [0xffffff], 5); this.shake = Math.max(this.shake, 0.3); }
    else if (e.type === 'land') { this.burst(at.x, at.y + 0.3, at.z, 40, [0xffffff, 0xbfe9f5], 6); this.shake = Math.max(this.shake, 0.35); this.bob = -0.5; }
    else if (e.type === 'jump') this.burst(at.x, at.y + 0.3, at.z, 20, [0xffffff, 0xbfe9f5], 4);
    else if (e.type === 'finish') { this.rider.cheer(); this.pet.cheer(); this.burst(at.x, at.y + 3, at.z, 90, [0xffe37a, 0xff7aa2, 0x7fe0a8, 0x6fd0ff], 11); }
  }

  private burst(x: number, y: number, z: number, n: number, colours: number[], power: number) {
    const p = this.sparks.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < n; i++) {
      const k = this.nextSpark = (this.nextSpark + 1) % SPARKS, s = this.spark[k];
      p.setXYZ(k, x + (Math.random() - 0.5) * 1.6, y, z + (Math.random() - 0.5) * 1.6);
      s.v.set((Math.random() - 0.5) * power, Math.random() * power * 0.8 + 1, (Math.random() - 0.5) * power);
      // sparks keep some of the boat's way, or they would be behind the camera at once
      const b = this.race.boat, t = trackAt(b.s);
      s.v.x += t.tx * b.v * 0.75;
      s.v.z += t.tz * b.v * 0.75;
      s.life = 0.5 + Math.random() * 0.5;
      s.colour.set(colours[i % colours.length]);
    }
  }

  private moveSparks(dt: number) {
    const p = this.sparks.geometry.attributes.position as THREE.BufferAttribute, c = this.sparks.geometry.attributes.color as THREE.BufferAttribute;
    this.spark.forEach((s, i) => {
      if (s.life <= 0) return;
      s.life -= dt;
      s.v.y -= 13 * dt;
      if (s.life <= 0) p.setXYZ(i, 0, -50, 0);
      else p.setXYZ(i, p.getX(i) + s.v.x * dt, p.getY(i) + s.v.y * dt, p.getZ(i) + s.v.z * dt);
      c.setXYZ(i, s.colour.r, s.colour.g, s.colour.b);
    });
    p.needsUpdate = c.needsUpdate = true;
  }

  private moveBoat(dt: number) {
    const b = this.race.boat, t = trackAt(b.s), [x, z] = place(b.s, b.lat);
    const course = Math.atan2(t.tx, t.tz), yaw = course - b.yaw;
    const water = WATER + swell(x, z, this.clock);
    // the bow lifts under power and dips when the boat slows; the hull leans into every turn
    const fast = b.v / 20, power = b.boost || b.turboOn ? 1 : 0;
    const wantRoll = b.helm * 0.42 * Math.min(1, fast * 1.3) + b.slide * 0.012, wantPitch = b.y > 0.05 ? -b.vy * 0.055 : -0.05 * fast - 0.1 * power + (this.helm.brake || b.drag ? 0.09 : 0);
    this.roll += (wantRoll - this.roll) * Math.min(1, dt * 7);
    this.pitch += (wantPitch - this.pitch) * Math.min(1, dt * 5);
    this.bob += (0 - this.bob) * Math.min(1, dt * 6);
    const chop = Math.sin(this.clock * 7 + b.s * 0.4) * 0.05 * Math.min(1, fast);
    this.boat.position.set(x, water - 0.12 + b.y + this.bob * 0.6 + chop + fast * 0.12, z);
    this.boat.rotation.set(this.pitch + (swell(x + t.tx * 2, z + t.tz * 2, this.clock) - swell(x - t.tx * 2, z - t.tz * 2, this.clock)) * -0.22 + chop * 0.5, yaw, this.roll, 'YXZ');
    this.focus.set(x, 0, z);
    // blink after a hit, boat and rider together: a sailor left standing on the water looked like a fault
    this.boat.visible = !(b.safe > 0 && Math.floor(b.safe * 8) % 2);
    this.rider.animate(dt, 0);
    const side = place(b.s + 3.4 + Math.sin(this.clock * 0.9) * 0.6, b.lat + 2.3 + Math.sin(this.clock * 1.4) * 0.5);
    this.pet.root.position.set(side[0], water + 2.9 + b.y * 0.6 + Math.sin(this.clock * 3) * 0.2, side[1]);
    this.pet.root.rotation.y = yaw;
    this.pet.flap(this.clock);

    if (this.running && b.y < 0.05) {
      // bow spray, more of it when turning hard or under power
      this.spray += dt * (6 + b.v * 1.1 + Math.abs(b.helm) * 26 + power * 40);
      const p = this.sparks.geometry.attributes.position as THREE.BufferAttribute;
      while (this.spray > 1) {
        this.spray--;
        const k = this.nextSpark = (this.nextSpark + 1) % SPARKS, s = this.spark[k], out = Math.random() < 0.5 - b.helm * 0.3 ? -1 : 1;
        const back = power && Math.random() < 0.6;
        const [px, pz] = place(b.s + (back ? -3 : 1.6), b.lat + (back ? (Math.random() - 0.5) * 0.8 : out * 1.1));
        p.setXYZ(k, px, water + 0.25, pz);
        const push = back ? 0 : out * (2.4 + Math.random() * 2.4);
        s.v.set(-t.tz * push + t.tx * b.v * 0.45, 1.8 + Math.random() * 2.4, t.tx * push + t.tz * b.v * 0.45);
        s.life = 0.3 + Math.random() * 0.35;
        s.colour.set(back ? 0xffe9a0 : 0xffffff);
      }
      const last = this.trail[0];
      const [sx, sz] = place(b.s - 2.4, b.lat);
      if (!last || Math.hypot(last.x - sx, last.z - sz) > 0.9) {
        this.trail.unshift({ x: sx, z: sz, nx: -t.tz, nz: t.tx, power: clamp(b.v / 18, 0.2, 1.3) + power * 0.4, far: b.s });
        if (this.trail.length > TRAIL) this.trail.pop();
      }
    } else if (this.running && this.trail[0]) this.trail[0].power = 0; // no wake while in the air

    const g = this.running || this.race.over ? this.race.ghost() : null;
    this.ghost.visible = g !== null && Math.abs(g - b.s) > 2.5 && Math.abs(g - b.s) < 130 && g < TOTAL + 30;
    if (this.ghost.visible) {
      const gt = trackAt(g!), [gx, gz] = place(g!, Math.sin(g! * 0.03) * 4);
      this.ghost.position.set(gx, WATER + swell(gx, gz, this.clock), gz);
      this.ghost.rotation.y = Math.atan2(gt.tx, gt.tz);
      this.ghostMat.opacity = 0.4 * clamp((Math.abs(g! - b.s) - 2.5) / 6, 0, 1);
    }
  }
  private spray = 0;

  /** a V of foam that spreads and fades: outer edges bright, the middle flat */
  private drawWake() {
    const p = this.wake.geometry.attributes.position as THREE.BufferAttribute, c = this.wake.geometry.attributes.color as THREE.BufferAttribute;
    for (let i = 0; i < TRAIL; i++) {
      const q = this.trail[Math.min(i, this.trail.length - 1)];
      if (!q) { for (let j = 0; j < 4; j++) { p.setXYZ(i * 4 + j, 0, -50, 0); c.setXYZW(i * 4 + j, 1, 1, 1, 0); } continue; }
      const age = i / TRAIL, half = 0.55 + age * 3.4, y = WATER + swell(q.x, q.z, this.clock) + 0.09;
      const fade = i >= this.trail.length - 1 ? 0 : (1 - age) ** 1.5 * Math.min(1, q.power) * Math.min(1, i / 3);
      const across = [-half, -half * 0.55, half * 0.55, half], light = [0.5, 0.07, 0.07, 0.5];
      for (let j = 0; j < 4; j++) {
        p.setXYZ(i * 4 + j, q.x + q.nx * across[j], y, q.z + q.nz * across[j]);
        c.setXYZW(i * 4 + j, 1, 1, 1, fade * (age < 0.12 ? lerp(0.45, light[j], age / 0.12) : light[j]));
      }
    }
    p.needsUpdate = c.needsUpdate = true;
  }

  private put(m: THREE.InstancedMesh, s: number, lat: number, y: number, scale = 1, spin?: number, wave = 1) {
    if (m.count >= m.instanceMatrix.count) return;
    const [x, z] = place(s, lat), t = trackAt(s);
    this.dummy.position.set(x, WATER + swell(x, z, this.clock) * wave + y, z);
    this.dummy.rotation.y = spin ?? Math.atan2(t.tx, t.tz);
    this.dummy.scale.setScalar(scale);
    this.dummy.updateMatrix();
    m.setMatrixAt(m.count++, this.dummy.matrix);
  }

  /** Only what lies just ahead is drawn: two laps share the same water. */
  private moveThings() {
    const s = this.race.boat.s, all = [this.edges, this.rocks, this.foam, this.pearls, this.ramps];
    for (const m of all) m.count = 0;
    for (let k = Math.ceil((s - 24) / 9); k * 9 < s + 180; k++) for (const side of [-1, 1]) {
      const i = this.edges.count;
      this.put(this.edges, k * 9, side * (HALF + 0.8), 0);
      if (i < this.edges.count) this.edges.setColorAt(i, this.tint.set(k % 2 ? 0xfff6e5 : side < 0 ? 0xff6a55 : 0x4fc27a));
    }
    if (this.edges.instanceColor) this.edges.instanceColor.needsUpdate = true;
    for (const t of this.race.course) {
      if (t.gone || t.s < s - 14 || t.s > s + 150) continue;
      // things rise out of the water in the distance instead of popping up
      const near = clamp((150 - (t.s - s)) / 25, 0, 1);
      if (t.kind === 'rock') {
        this.put(this.rocks, t.s, t.lat, -0.25 - (1 - near) * 3, t.r, t.s, 0.3);
        this.put(this.foam, t.s, t.lat, 0.1, t.r * near * (1 + Math.sin(this.clock * 2 + t.s) * 0.06));
      } else if (t.kind === 'pearl') this.put(this.pearls, t.s, t.lat, t.y + 0.55 + Math.sin(this.clock * 3 + t.s) * 0.12, near, this.clock * 2);
      else this.put(this.ramps, t.s, t.lat, -(1 - near) * 2);
    }
    for (const m of all) m.instanceMatrix.needsUpdate = true;
  }

  /** The boards of the next gate appear with its question. After the gate the right one stays a moment. */
  private moveGate() {
    const race = this.race;
    this.posts.count = 0;
    if (race.question && this.drawnGate !== race.gate) {
      this.drawnGate = race.gate;
      const n = race.question.choices.length;
      race.question.choices.forEach((c, i) => this.boards[i].draw(c, WAY_COLOURS[n][i], n === 2 ? 7.6 : 6.2));
      this.boards.forEach((b, i) => (b.mesh.visible = i < n));
    }
    if (!race.question) {
      for (const b of this.boards) b.mesh.visible = false;
      return;
    }
    const n = race.question.choices.length, s = race.gateS;
    for (let i = 0; i <= n; i++) {
      this.put(this.posts, s, -HALF + (i * 2 * HALF) / n, 0);
      this.posts.setColorAt(i, this.tint.set(i === 0 || i === n ? '#fff6e5' : '#ffe37a'));
    }
    this.posts.instanceMatrix.needsUpdate = true;
    if (this.posts.instanceColor) this.posts.instanceColor.needsUpdate = true;
    // boards far away are drawn larger than life so that they can be read sooner
    const far = clamp((s - race.boat.s - 30) / 70, 0, 1);
    for (let i = 0; i < n; i++) {
      const [x, z] = place(s, wayMiddle(i, n));
      const w = (n === 2 ? 7.6 : 6.2) * (1 + far * (n === 2 ? 0.25 : 0.05));
      this.boards[i].mesh.position.set(x, WATER + 5.7 + swell(x, z, this.clock), z);
      this.boards[i].mesh.scale.set(w, w / 2, 1);
    }
  }

  private moveCamera(dt: number, camera: THREE.PerspectiveCamera) {
    const b = this.race.boat, tall = camera.aspect < 1;
    const power = b.boost || b.turboOn ? 1 : 0;
    this.wide += ((this.calm ? 0 : clamp((b.v - 13) / 14, 0, 1) * 7 + power * 6) - this.wide) * Math.min(1, dt * 3);
    camera.fov = (tall ? 66 : 56) + this.wide;
    camera.updateProjectionMatrix();
    this.shake = Math.max(0, this.shake - dt * 1.6);

    const at = this.boat.position;
    if (this.showOff) {
      // slowly round the waiting boat
      this.orbit += dt * 0.22;
      const t = trackAt(b.s), a = Math.atan2(t.tx, t.tz) + 0.7 + this.orbit, d = tall ? 13 : 10.5;
      const want = this.eye.set(at.x + Math.sin(a) * d, at.y + 4.2, at.z + Math.cos(a) * d);
      camera.position.copy(want);
      // the card covers the lower half: keep the boat above it
      camera.lookAt(at.x, at.y + (tall ? -2.6 : -0.6), at.z);
      this.cut = true;
    } else {
      // behind the boat, swinging out a little late in every turn
      this.lead += (b.yaw - this.lead) * Math.min(1, dt * 2.6);
      const back = tall ? 12.5 : 10.5, t = trackAt(b.s - 2);
      const a = Math.atan2(t.tx, t.tz) - this.lead * 0.45;
      const [mx, mz] = place(b.s, b.lat * 0.86);
      const want = new THREE.Vector3(mx - Math.sin(a) * back, WATER + (tall ? 7.4 : 5.9) + b.y * 0.45, mz - Math.cos(a) * back);
      if (this.cut) { camera.position.copy(want); this.cut = false; }
      else {
        // tight along the course so that speed is felt, loose sideways so that turns are
        camera.position.lerp(want, 1 - Math.exp(-dt * 12));
      }
      const [lx, lz] = place(b.s + 13, b.lat * 0.72 + (tall ? 0.6 : 2.4));
      camera.lookAt(lx, WATER + 1.9 + b.y * 0.3, lz);
      if (!this.calm) {
        camera.rotateZ(-this.roll * 0.16);
        if (this.shake > 0) {
          this.spin += dt * 47;
          camera.position.x += Math.sin(this.spin) * this.shake * 0.28;
          camera.position.y += Math.sin(this.spin * 1.3) * this.shake * 0.28;
        }
      }
    }
    camera.updateMatrixWorld();
  }

  dispose() {
    this.scene.remove(this.root);
    // the rider's parts are cached for the player everywhere; Momo was baked just for this
    this.pet.root.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
    for (const o of this.own) o.dispose();
  }
}

/** how much of the race is done, for the progress line */
export const progress = (race: Race) => clamp(race.boat.s / race.length, 0, 1);
