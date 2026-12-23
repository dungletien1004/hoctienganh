import type { Drop } from '../game/spill';
import { SignField, type SignPost } from './signs';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as kit from './kit';
import { bakeGeometry, bakedMesh, setModelGrey, wordModel, pageModel } from './models';
import { ARCADE, ferry, landmarks } from './landmarks';
import type { Actor } from '../ui/activity';
import { buildGround, buildHalos, buildSea, buildSky, roadDistance, buildRain } from './scenery';
import { createLife } from './life';
import { makeCharacter, makePet, makeWisp, type Character } from './characters';
import { ISLAND_RADIUS, SPOT_POS, ZONE_INFO, zoneAt } from './layout';
import { ringPositions } from '../game/place';
import { createFinale } from './finale';
import { findPath } from './path';
import { clamp, lerp, mulberry32 } from '../core/util';
import { ZONES, type Npc, type SpotId, type Word, type ZoneId } from '../content/types';

export interface Near { kind: 'npc' | 'word' | 'garden' | 'arcade' | 'tower' | 'boat' | 'boss' | 'page' | 'sign' | 'momo'; id: string; }
export interface MoveInput { x: number; y: number; }
/** A game with a scene of its own, such as the boat race: it moves the camera, the island goes on living round `focus`. */
export interface Stage { readonly focus: THREE.Vector3; update(dt: number, clock: number, camera: THREE.PerspectiveCamera): void; }

interface WordObj { word: Word; node: THREE.Group; model: THREE.Group | null; icon: THREE.Sprite; label: THREE.Sprite | null; awake: boolean; x: number; z: number;
  /** how close is close enough, and how high its bubble floats; larger for the big things below */
  reach: number; top: number; }
interface NpcObj { npc: Npc; ch: Character; mark: THREE.Sprite; markText: string; badge?: THREE.Sprite; badgeText?: string; x: number; z: number; home: [number, number]; block: { x: number; z: number; r: number }; }
interface Wisp { node: THREE.Group; zone: ZoneId; x: number; z: number; phase: number; cooldown: number; }
interface Collider { x: number; z: number; r: number; }

/** Words whose thing already stands on the island: the bubble goes there, not over a small copy somewhere else. */
const REAL: Record<string, { at: SpotId; dx?: number; dz?: number; reach: number; top: number }> = {
  w_boat: { at: 'boat', reach: 5, top: 3 },
  w_box: { at: 'harbor_crates', dx: -1, dz: 0.5, reach: 3.8, top: 2.6 },
  w_fountain: { at: 'fountain', reach: 5.6, top: 5.4 },
  w_barn: { at: 'barn', dx: -2, dz: -2, reach: 7, top: 8 },
  w_campfire: { at: 'campfire', reach: 3.6, top: 3 },
  w_bridge: { at: 'old_bridge', reach: 4, top: 3.4 },
  w_library: { at: 'library', dx: -3, dz: -2, reach: 7.4, top: 9 },
  w_tower: { at: 'clock_tower', dz: -3, reach: 5.2, top: 8 },
};

/** a whole day and night; long enough that the first quests are done in daylight */
const DAY_SECONDS = 900;
const SPEED = 9;


export class World {
  readonly renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(52, 1, 0.5, 420);
  private sun = new THREE.DirectionalLight(0xfff2d8, 2.4);
  private hemi = new THREE.HemisphereLight(0xcfe9ff, 0x7a6a50, 1.25);
  private player!: Character;
  private pet = makePet();
  private petColor = '#45c4b0';
  private colliders: Collider[] = [];
  private words: WordObj[] = [];
  private npcs: NpcObj[] = [];
  private wisps: Wisp[] = [];
  private barriers = new Map<ZoneId, THREE.Group>();
  private unlocked = new Set<ZoneId>(['harbor']);
  private sat: Record<ZoneId, number> = { harbor: 0, village: 0, farm: 0, forest: 0, town: 0, lighthouse: 0 };
  private ground!: THREE.Mesh;
  private groundBase!: Float32Array;
  private groundZone!: (ZoneId | null)[];
  private foliage: { mesh: THREE.InstancedMesh; base: THREE.Color[]; zones: (ZoneId | null)[] }[] = [];
  private sea!: ReturnType<typeof buildSea>;
  private sky = buildSky();
  /** a warm lantern round the player after dark: the near ground turns amber while the rest stays moonlit */
  private lantern: THREE.PointLight | null = null;
  private warmed = false;
  private halos!: THREE.Points;
  /** baked landmarks, one mesh per area so they can be culled and drained of colour */
  private statics: { geometry: THREE.BufferGeometry; base: Float32Array; zone: ZoneId | null }[] = [];
  private glowSpots: THREE.Vector3[] = [];
  private labelsOn = true;
  private calling = new Set<string>();
  private signs: SignField | null = null;
  /** grey words to make hop: the ones a waking round is asking for */
  setCalling(ids: readonly string[]) { this.calling = new Set(ids); }
  private tmp = new THREE.Color();
  private gardenGroup = new THREE.Group();
  private bosses = new Map<ZoneId, THREE.Group>();
  private life: ReturnType<typeof createLife>;
  private pages = new Map<string, THREE.Group>();
  /** 0 = day, 1 = deep night */
  night = 0;
  private animated: { flames: THREE.Object3D[]; beams: THREE.Object3D[]; spins: THREE.Object3D[] } = { flames: [], beams: [], spins: [] };
  private marker: THREE.Group;
  private markerTarget: [number, number] | null = null;
  private rain: THREE.LineSegments;
  private rainLeft = 0;
  private nextRain = 150;
  private bursts: { pts: THREE.Points; vel: THREE.Vector3[]; life: number }[] = [];

  pos = new THREE.Vector3(0, 0, 58);
  private heading = Math.PI;
  camYaw = 0;
  camPitch = 0.66;
  camDist = 15;
  time = DAY_SECONDS * 0.18;
  frozen = false;
  onWisp: (zone: ZoneId) => void = () => {};
  onBlocked: (zone: ZoneId) => void = () => {};
  private blockedAt = 0;
  private clock = 0;

  constructor(canvas: HTMLCanvasElement, private high: boolean) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: high, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, high ? 1.75 : 1));
    this.renderer.shadowMap.enabled = high;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene.fog = new THREE.Fog(0xbfe3f2, 75, 240);
    this.scene.background = new THREE.Color(0xbfe3f2);

    this.sun.castShadow = high;
    this.sun.shadow.mapSize.set(1024, 1024);
    const s = this.sun.shadow.camera;
    s.left = s.bottom = -35; s.right = s.top = 35; s.far = 140;
    this.sun.shadow.bias = -0.002;
    this.scene.add(this.sun, this.sun.target, this.hemi, this.pet.root, this.gardenGroup, this.sky.mesh);

    // high quality only: a point light costs every lit pixel, though no extra draw call
    if (high) this.scene.add((this.lantern = new THREE.PointLight(0xffa04a, 0, 19, 1.2)));
    this.buildTerrain();
    this.buildLandmarks();
    this.mergeStatic();
    this.buildNature();
    this.life = createLife(high ? 'high' : 'low');
    this.scene.add(this.life.group);
    this.marker = this.buildMarker();
    this.rain = buildRain();
    this.scene.add(this.rain);
    this.setPlayerLook({ skin: '#f2c49b', hair: '#3b2a20', top: '#e8684a', bottom: '#3d5a80' });
    this.resize();
  }

  // ---------- construction ----------

  private buildTerrain() {
    const ground = buildGround(this.high);
    this.ground = ground.mesh;
    this.groundZone = ground.zones;
    this.groundBase = ground.base;
    this.sea = buildSea(this.high);
    this.scene.add(this.ground, this.sea.group);
  }

  private place(obj: THREE.Object3D, x: number, z: number, radius = 0, rot = 0) {
    obj.position.set(x, obj.position.y, z);
    obj.rotation.y = rot;
    this.scene.add(obj);
    if (radius) this.colliders.push({ x, z, r: radius });
    obj.traverse((o) => {
      if (o.name === 'flame') this.animated.flames.push(o);
      if (o.name === 'beam') this.animated.beams.push(o);
      if (o.name === 'spin') this.animated.spins.push(o);
    });
  }

  private things = new Map<string, THREE.Group>();
  private placeThing(wordId: string, parts: THREE.Object3D[]) {
    const g = new THREE.Group();
    g.add(bakedMesh(bakeGeometry(parts)));
    this.things.set(wordId, g);
    return g;
  }

  private buildLandmarks() {
    const at = (s: SpotId, dx = 0, dz = 0) => [SPOT_POS[s][0] + dx, SPOT_POS[s][1] + dz] as const;
    // harbor
    for (const l of landmarks()) {
      this.place(l.obj, l.x, l.z, 0, l.rot);
      const sin = Math.sin(l.rot ?? 0), cos = Math.cos(l.rot ?? 0);
      for (const [dx, dz, r] of l.solid ?? []) this.colliders.push({ x: l.x + dx * cos + dz * sin, z: l.z - dx * sin + dz * cos, r });
    }
    // the first two things named in the game: grey until their word comes back, so they are kept out of the bake
    const boat = this.placeThing('w_boat', [kit.boat()]);
    this.place(boat, ...at('boat'), 2, -0.3);
    const crates = [[0, 0], [1.4, 0.3], [0.4, 1.4]].map(([dx, dz]) => { const c = kit.crate(); c.position.set(dx - 1.5, 0, dz); c.rotation.y = dx; return c; });
    this.place(this.placeThing('w_box', crates), ...at('harbor_crates'));
    for (const [dx, dz] of [[0, 0], [1.4, 0.3], [0.4, 1.4]]) this.colliders.push({ x: SPOT_POS.harbor_crates[0] + dx - 1.5, z: SPOT_POS.harbor_crates[1] + dz, r: 0.9 });
    this.place(kit.stall(0x3f88c5), ...at('fish_stall', 0, -2.5), 2, -0.4);
    // village
    this.place(kit.fountain(), ...at('fountain'), 3.3);
    this.place(kit.stall(0xe8544a), ...at('market_stall', 1, -2), 2, -0.5);
    this.place(kit.house(0xf3d9b1, 0x8a5a9e, 7, 5), ...at('cafe', -3, -2), 3.8, 0.6);
    this.place(kit.house(0xf0a08a, 0xb8433a), ...at('red_house', -2, 3), 3.4, 2.2);
    this.place(kit.house(0xbcd9ee, 0x3f6fa8), ...at('blue_house', 3, -2), 3.4, -0.8);
    this.place(kit.bench(), ...at('bench', 0, 1), 1.1, Math.PI);
    this.place(kit.well(), ...at('well', 0, -1.5), 1.4);
    // farm
    this.place(kit.barn(), ...at('barn', -2, -2), 4.6, 0.7);
    this.place(kit.fence(12), ...at('garden', 0, -5.5));
    this.place(kit.fence(12), ...at('garden', 0, 6.5));
    const appleTree = kit.group(kit.mesh(kit.cyl(0.35, 0.5, 2.4), 0x7a5230, 0, 1.2, 0), kit.mesh(kit.ball(2.2, 1), 0x5f9e47, 0, 3.8, 0));
    for (let i = 0; i < 9; i++) appleTree.add(kit.mesh(kit.ball(0.24, 0), 0xe8484a, Math.cos(i * 2.4) * 1.9, 3 + (i % 4) * 0.55, Math.sin(i * 2.4) * 1.9));
    this.place(appleTree, ...at('apple_tree', 0, -2), 0.8);
    // forest
    const arch = kit.group(kit.mesh(kit.box(0.8, 5, 0.8), 0x6b4a32, -2.6, 2.5, 0), kit.mesh(kit.box(0.8, 5, 0.8), 0x6b4a32, 2.6, 2.5, 0), kit.mesh(kit.box(6.8, 0.8, 0.9), 0x8d6240, 0, 5.2, 0));
    this.place(arch, ...at('forest_gate'), 0, Math.PI / 2.4);
    this.place(kit.campfire(), ...at('campfire'), 1.1);
    this.place(kit.bridge(), ...at('old_bridge'), 0, 0.4);
    const pond = new THREE.Mesh(new THREE.CircleGeometry(4.5, 20).rotateX(-Math.PI / 2), kit.mat(0x4fb3cf));
    pond.position.y = 0.05;
    this.place(pond, ...at('pond', 1, 2), 4);
    // town
    this.place(kit.columnsHall(0xd9b98c, 0x8a4f3d), ...at('library', -3, -2), 4.8, 0.8);
    this.place(kit.clockTower(), ...at('clock_tower', 0, -3), 2.6);
    this.place(kit.columnsHall(0xe9e2d0, 0x40618c), ...at('town_hall', 0, -4), 4.8, 0.2);
    // lighthouse
    const tower = kit.lighthouseModel();
    tower.scale.setScalar(1.3);
    this.place(tower, ...at('lighthouse', 1, -3), 3.4);
    for (let i = 0; i < 7; i++) this.place(kit.group(kit.mesh(kit.ball(1.4, 0), 0x8f96a3, 0, 0.5, 0)), ...at('cliff', 3 + Math.sin(i * 2) * 3, -3 + i), 1.4);
    this.place(kit.stoneCircle(), ...at('stone_circle'));
    for (const [x, z] of [[-3, 66], [4, 45], [-6, 24], [8, 12], [-20, -24], [-26, -40], [-12, -28], [28, -36]]) this.place(kit.lamp(), x, z, 0.3);
    // signposts naming each area in English
    for (const id of ZONES) {
      const z = ZONE_INFO[id];
      const sign = kit.sprite(z.en, { size: 6.5 });
      sign.position.set(z.x, 10, z.z);
      this.bigSigns.push(sign);
      this.scene.add(sign);
    }
  }

  /**
   * Landmarks never move: bake them into one vertex-coloured mesh per area (plus one for all the
   * window panes and one for all the lamps) to save draw calls on phones.
   */
  private mergeStatic() {
    const areas = new Map<ZoneId | null, THREE.Mesh[]>();
    const unlit: THREE.Mesh[] = [], panes: THREE.Mesh[] = [];
    const where = new THREE.Vector3();
    this.scene.updateMatrixWorld(true);
    this.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || (o.name && o.name !== 'glow') || o instanceof THREE.InstancedMesh) return;
      const m = o.material as THREE.Material;
      if (m.transparent || !(m instanceof THREE.MeshLambertMaterial || m instanceof THREE.MeshBasicMaterial)) return;
      for (let p = o.parent; p; p = p.parent) if (p === this.pet.root || p.name === 'beam' || p.name === 'spin') return;
      o.getWorldPosition(where);
      if (m === kit.glass) {
        panes.push(o);
        this.glowSpots.push(where.clone());
      } else if (m instanceof THREE.MeshBasicMaterial) {
        unlit.push(o);
        this.glowSpots.push(where.clone());
      } else {
        const zone = zoneAt(where.x, where.z);
        areas.set(zone, [...(areas.get(zone) ?? []), o]);
      }
    });
    // bake before detaching: detached meshes would lose their parents' transforms
    const baked = [...areas].map(([zone, meshes]) => ({ zone, geometry: bakeGeometry(meshes), meshes }));
    const glow = unlit.length ? bakeGeometry(unlit) : null;
    const glassGeometry = panes.length ? bakeGeometry(panes) : null;
    for (const m of [...unlit, ...panes, ...baked.flatMap((b) => b.meshes)]) m.removeFromParent();
    for (const { zone, geometry } of baked) {
      const mesh = bakedMesh(geometry);
      mesh.material = (this.wallMat ??= this.windowed((mesh.material as THREE.Material).clone()));
      this.scene.add(mesh);
      this.statics.push({ geometry, zone, base: (geometry.attributes.color.array as Float32Array).slice() });
    }
    if (glow) this.scene.add(new THREE.Mesh(glow, new THREE.MeshBasicMaterial({ vertexColors: true })));
    if (glassGeometry) this.scene.add(new THREE.Mesh(glassGeometry, kit.glass));
    this.halos = buildHalos(this.glowSpots);
    this.scene.add(this.halos);
  }

  private buildNature() {
    const rnd = mulberry32(42);
    const spots = Object.values(SPOT_POS);
    const solid = [...this.colliders];
    const free = (x: number, z: number, gap: number) =>
      Math.hypot(x, z) < ISLAND_RADIUS - 5 &&
      spots.every(([sx, sz]) => Math.hypot(x - sx, z - sz) > gap) &&
      solid.every((c) => Math.hypot(x - c.x, z - c.z) > c.r + 1.2) &&
      // keep roads, the straight walking lanes, the squares and the wheat fields open
      roadDistance(x, z) > 2.8 && !(Math.abs(x) < 4 && z > 10 && z < 90) && !(Math.abs(z - 16) < 4 && Math.abs(x) < 46) &&
      Math.hypot(x, z - 17) > 9 && !(x > -53 && x < -37 && z > 34 && z < 42);
    type Item = { x: number; z: number; s: number; zone: ZoneId | null };
    const scatter = (n: number, gap: number, accept: (zone: ZoneId | null, x: number, z: number) => number) => {
      const out: Item[] = [];
      for (let tries = 0; out.length < n && tries < n * 60; tries++) {
        const x = (rnd() - 0.5) * 2 * ISLAND_RADIUS, z = (rnd() - 0.5) * 2 * ISLAND_RADIUS;
        const zone = zoneAt(x, z);
        if (rnd() < accept(zone, x, z) && free(x, z, gap)) out.push({ x, z, s: 0.7 + rnd() * 0.7, zone });
      }
      return out;
    };
    const dummy = new THREE.Object3D();
    const instanced = (geom: THREE.BufferGeometry, items: Item[], y: number, palette: number[], shadow: boolean, vertexColors = false) => {
      const leaves = new THREE.MeshLambertMaterial({ flatShading: true, vertexColors });
      // trees and palms (not rocks, grass or flowers) also duck out of the way
      this.seeThrough(leaves, y === 0 || y >= 1);
      const m = new THREE.InstancedMesh(geom, leaves, items.length);
      const base: THREE.Color[] = [];
      items.forEach((it, i) => {
        dummy.position.set(it.x, y * it.s, it.z);
        dummy.scale.setScalar(it.s);
        dummy.rotation.y = it.x * 7;
        dummy.updateMatrix();
        m.setMatrixAt(i, dummy.matrix);
        base.push(new THREE.Color(palette[(i * 7) % palette.length]));
        m.setColorAt(i, base[i]);
      });
      m.castShadow = shadow;
      m.receiveShadow = true;
      this.scene.add(m);
      this.foliage.push({ mesh: m, base, zones: items.map((i) => i.zone) });
    };
    const solidTrees = (items: Item[], r: number) => {
      for (const t of items) this.colliders.push({ x: t.x, z: t.z, r: r * t.s });
    };
    const merged = (...parts: THREE.BufferGeometry[]) => {
      const g = mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)));
      parts.forEach((p) => p.dispose());
      return g;
    };
    const trunk = () => new THREE.CylinderGeometry(0.22, 0.34, 2, 5);

    // pines: dense and tall in the forest, a belt of woodland between areas
    const pines = scatter(this.high ? 225 : 130, 6.5, (z) => (z === 'forest' ? 0.85 : z === null ? 0.4 : z === 'lighthouse' ? 0.06 : 0));
    for (const t of pines) if (t.zone === 'forest') t.s *= 1.1;
    instanced(trunk(), pines, 1, [0x7a5230], false);
    instanced(merged(new THREE.ConeGeometry(1.6, 2.4, 7).translate(0, -0.6, 0), new THREE.ConeGeometry(1.25, 2.2, 7).translate(0, 0.55, 0),
      new THREE.ConeGeometry(0.85, 1.8, 7).translate(0, 1.6, 0)), pines, 3.2, [0x2f7d5a, 0x3f8f4f, 0x24694d, 0x58a84a], true);
    solidTrees(pines, 0.45);

    // round broadleaf trees for the village and farm, autumn colours in the old town
    const crown = () => merged(new THREE.IcosahedronGeometry(1.35, 1), new THREE.IcosahedronGeometry(0.95, 0).translate(0.95, -0.35, 0.2),
      new THREE.IcosahedronGeometry(0.9, 0).translate(-0.9, -0.25, -0.2), new THREE.IcosahedronGeometry(0.85, 0).translate(0.1, 0.95, -0.1));
    const round = scatter(this.high ? 75 : 48, 6.5, (z) => (z === 'village' || z === 'farm' ? 0.35 : z === null ? 0.2 : 0));
    instanced(trunk(), round, 1, [0x8a5f3a], false);
    instanced(crown(), round, 2.9, [0x6fbf45, 0x86cc4e, 0x55a83f, 0xf2a0b8], true);
    solidTrees(round, 0.45);
    // autumn trees ring the old town but leave its square clear
    const autumn = scatter(this.high ? 24 : 16, 6, (z, x, zz) => (z === 'town' && Math.hypot(x + 22, zz + 34) > 15 ? 0.6 : 0));
    instanced(trunk(), autumn, 1, [0x6b4a32], false);
    instanced(crown(), autumn, 2.9, [0xe8842f, 0xd9542f, 0xf2b33d], true);
    solidTrees(autumn, 0.45);

    // palms along the harbor beach
    const frond = (i: number) => new THREE.ConeGeometry(0.42, 2.6, 4).scale(1, 1, 0.18).rotateX(Math.PI / 2 + 0.35).translate(0, 0, 1.2).rotateY((i * Math.PI) / 3);
    const painted = (g: THREE.BufferGeometry, color: number) => {
      const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) c.toArray(a, i * 3);
      g.deleteAttribute('uv');
      return g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    };
    const palmParts = [
      ...[0, 1, 2, 3].map((i) => painted(new THREE.CylinderGeometry(0.2 - i * 0.015, 0.26 - i * 0.015, 1.15, 6).translate(i * i * 0.07, 0.55 + i * 1.05, 0), i % 2 ? 0x8a6a44 : 0x9c7a50)),
      ...[0, 1, 2, 3, 4, 5].map((i) => painted(frond(i).translate(0.65, 4.45, 0), i % 2 ? 0x3fa34d : 0x58b94f)),
      painted(new THREE.IcosahedronGeometry(0.3, 0).translate(0.65, 4.25, 0), 0x7a5230),
    ];
    // palms stay near the water so the middle of the harbor is open
    const palms = scatter(this.high ? 18 : 12, 5, (z, x, zz) => (Math.hypot(x, zz) > ISLAND_RADIUS - 14 && zz > 30 ? 0.9 : 0));
    instanced(merged(...palmParts), palms, 0, [0xffffff], true, true);
    solidTrees(palms, 0.35);

    instanced(new THREE.IcosahedronGeometry(0.6, 0), scatter(this.high ? 130 : 60, 4, (z, x, zz) => (Math.hypot(x, zz) > ISLAND_RADIUS - 14 || z === 'lighthouse' ? 0.9 : 0.25)), 0.25, [0x9a9a94, 0x84878f, 0xb0aca0], true);
    instanced(new THREE.ConeGeometry(0.2, 0.65, 4), scatter(this.high ? 1100 : 320, 2.5, (z) => (z === 'town' || z === 'harbor' ? 0.06 : 0.8)), 0.28, [0x6ea84a, 0x8fc15c, 0x54994a], false);
    instanced(new THREE.IcosahedronGeometry(0.19, 0), scatter(this.high ? 420 : 140, 2.5, (z) => (z === 'village' ? 1 : z === 'town' || z === 'forest' || z === 'harbor' ? 0.1 : 0.55)), 0.32, [0xffd24a, 0xff7aa2, 0xffffff, 0xb38cff, 0xff8a5c], false);
  }

  private buildMarker() {
    const m = new THREE.Mesh(kit.cone(0.6, 1.3, 4), new THREE.MeshBasicMaterial({ color: 0xffd23f }));
    m.rotation.x = Math.PI;
    const g = kit.group(m);
    g.visible = false;
    this.scene.add(g);
    return g;
  }


  // ---------- content ----------

  setPlayerLook(look: { skin: string; hair: string; top: string; bottom: string; hat?: string }) {
    if (this.player) this.scene.remove(this.player.root);
    this.player = makeCharacter(look);
    this.scene.add(this.player.root);
  }

  setPetColor(color: string) {
    if (color === this.petColor) return;
    this.petColor = color;
    const next = makePet(color);
    next.root.position.copy(this.pet.root.position);
    this.scene.remove(this.pet.root);
    this.scene.add(next.root);
    this.pet = next;
  }

  addNpcs(list: readonly Npc[]) {
    for (const npc of list) {
      const [sx, sz] = SPOT_POS[npc.spot];
      const x = sx + 2.2, z = sz + 1.2;
      const ch = makeCharacter(npc.look);
      ch.root.position.set(x, 0, z);
      const name = kit.sprite(npc.name, { size: 3.6, font: 52 });
      name.position.y = 3.1;
      name.name = 'npcName';
      const mark = kit.sprite('', { bubble: true, size: 1.2 });
      mark.position.y = 4.1;
      mark.visible = false;
      ch.root.add(name, mark);
      this.scene.add(ch.root);
      const block = { x, z, r: 0.7 };
      this.colliders.push(block);
      this.npcs.push({ npc, ch, mark, markText: '', x, z, home: [x, z], block });
    }
  }

  setNpcMarks(marks: Record<string, string>) {
    for (const n of this.npcs) {
      const text = marks[n.npc.id] ?? '';
      if (text === n.markText) continue;
      n.markText = text;
      n.mark.visible = !!text && !n.badgeText;
      if (!text) continue;
      const fresh = kit.sprite(text, { bubble: true, size: 1.2, font: 170 });
      n.mark.material.map?.dispose();
      n.mark.material.map = fresh.material.map;
      n.mark.material.needsUpdate = true;
    }
  }

  private guest: { key: string; ch: Character; block: Collider; follow: boolean } | null = null;
  private boat: THREE.Object3D | null = null;
  /** when the ferry set off; -1 while it still waits for someone to come and see it */
  private boatSince = -1;
  /** the one short look out to sea as it arrives */
  private glance: { from: number; quit: number } | null = null;

  private skipGlance() {
    if (this.glance) this.glance.quit = Math.min(this.glance.quit, this.clock);
  }

  /**
   * How far the view has slid from the player towards the ferry, 0..1. It only slides, never
   * turns: out, hold, back in under five seconds, and any input brings it home at once.
   */
  private glanceAmount() {
    const g = this.glance;
    if (!g) return 0;
    const t = this.clock - g.from, ease = (v: number) => THREE.MathUtils.smoothstep(v, 0, 1);
    const k = ease(t / 1.5) * (1 - ease((t - 3.2) / 1.4)) * (1 - ease((this.clock - g.quit) / 0.35));
    if (t > 4.6 || this.clock - g.quit > 0.35) this.glance = null;
    return k;
  }

  /** What a running game shows in the world; an empty list clears it all away. */
  setActors(list: readonly Actor[]) {
    for (const n of this.npcs) {
      const text = list.find((a) => a.npcId === n.npc.id)?.badge ?? '';
      if (text === (n.badgeText ?? '')) continue;
      n.badgeText = text;
      if (n.badge) { n.ch.root.remove(n.badge); kit.disposeSprite(n.badge); n.badge = undefined; }
      if (text) {
        n.badge = kit.sprite(text, { bubble: true, size: 1.4, font: 170 });
        n.badge.position.y = 4.1;
        n.ch.root.add(n.badge);
      }
      n.mark.visible = !!n.markText && !text;
    }

    const visitor = list.find((a) => a.look && a.spot);
    const key = visitor ? `${visitor.name}:${visitor.spot}` : '';
    if (this.guest && this.guest.key !== key) {
      this.scene.remove(this.guest.ch.root);
      this.colliders = this.colliders.filter((c) => c !== this.guest!.block);
      this.guest = null;
    }
    if (visitor && !this.guest) {
      const [sx, sz] = SPOT_POS[visitor.spot!];
      // across the pier from whoever already lives at this spot
      const block = { x: sx - 2, z: sz + 1.2, r: 0.7 };
      const ch = makeCharacter(visitor.look!);
      ch.root.position.set(block.x, 0, block.z);
      const name = kit.sprite(visitor.name ?? '', { size: 3.6, font: 52 });
      name.position.y = 3.1;
      ch.root.add(name);
      ch.wave();
      this.scene.add(ch.root);
      this.colliders.push(block);
      this.guest = { key, ch, block, follow: false };
    }
    if (this.guest && !!visitor!.follow !== this.guest.follow) {
      this.guest.follow = !!visitor!.follow;
      this.colliders = this.colliders.filter((c) => c !== this.guest!.block);
      if (!this.guest.follow) this.colliders.push(this.guest.block);
    }

    if (list.some((a) => a.ferry)) {
      if (!this.boat) {
        this.boat = ferry();
        this.boat.rotation.y = Math.PI;
        this.boatSince = -1;
        this.scene.add(this.boat);
        this.moveActors(0);
      }
    } else if (this.boat) {
      this.scene.remove(this.boat);
      this.boat = null;
      this.skipGlance();
    }
  }

  private moveActors(dt: number) {
    if (this.boat) {
      // in from the open sea, slowing as it reaches the end of the pier
      // it sails in once the player is close enough to the harbour to watch it
      const [dx, dz] = SPOT_POS.dock;
      if (this.boatSince < 0 && !this.frozen && Math.hypot(this.pos.x - dx, this.pos.z - dz) < 24) {
        this.boatSince = this.clock;
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) this.glance = { from: this.clock, quit: Infinity };
      }
      const away = this.boatSince < 0 ? 1 : Math.max(0, 1 - (this.clock - this.boatSince) / 4.5) ** 2;
      this.boat.position.set(0, -0.9 + Math.sin(this.clock * 1.3) * 0.08, 93 + away * 15);
    }
    const g = this.guest;
    if (!g) return;
    const at = g.ch.root.position;
    let speed = 0, face = Math.atan2(this.pos.x - at.x, this.pos.z - at.z);
    if (g.follow) {
      // a step behind and well to one side, so the player is not hidden from the camera
      const sin = Math.sin(this.heading), cos = Math.cos(this.heading);
      const dx = this.pos.x - sin * 1.2 - cos * 2.2 - at.x, dz = this.pos.z - cos * 1.2 + sin * 2.2 - at.z;
      const gap = Math.hypot(dx, dz);
      // after a jump across the island the visitor is simply there too
      if (gap > 20) at.set(at.x + dx, 0, at.z + dz);
      else if (gap > 0.6) {
        speed = Math.min(SPEED * 1.1, gap * 4);
        at.x += (dx / gap) * speed * dt;
        at.z += (dz / gap) * speed * dt;
        face = Math.atan2(dx, dz);
      }
    }
    const diff = Math.atan2(Math.sin(face - g.ch.root.rotation.y), Math.cos(face - g.ch.root.rotation.y));
    g.ch.root.rotation.y += diff * Math.min(1, dt * 6);
    g.ch.animate(dt, speed);
  }

  /** Grey word-bubbles scattered round each zone, at positions stable across sessions. */
  addWords(list: readonly Word[], awakened: ReadonlySet<string>) {
    const byZone = new Map<ZoneId, Word[]>();
    for (const w of list) if (w.zone && w.icon) byZone.set(w.zone, [...(byZone.get(w.zone) ?? []), w]);
    for (const [zoneId, words] of byZone) {
      const zone = ZONE_INFO[zoneId];
      const rnd = mulberry32(zoneId.length * 977 + words.length);
      words.forEach((word, i) => {
        const real = REAL[word.id];
        let x = zone.x, z = zone.z;
        if (real) { x = SPOT_POS[real.at][0] + (real.dx ?? 0); z = SPOT_POS[real.at][1] + (real.dz ?? 0); }
        else for (let tries = 0; tries < 60; tries++) {
          const a = i * 2.39996 + tries * 0.7;
          const r = zone.r * (0.28 + 0.66 * Math.sqrt((i + 0.5) / words.length)) - (tries % 5) + rnd();
          x = zone.x + Math.cos(a) * r;
          z = zone.z + Math.sin(a) * r;
          const clear = this.colliders.every((c) => Math.hypot(x - c.x, z - c.z) > c.r + 1.2) &&
            this.words.every((o) => Math.hypot(x - o.x, z - o.z) > 3.2) &&
            // a thing beside a neighbour takes the button away from them (they stroll a step or two as well)
            this.npcs.every((n) => Math.hypot(x - n.home[0], z - n.home[1]) > 5.5);
          if (clear) break;
        }
        const node = kit.group();
        node.position.set(x, 0, z);
        const awake = awakened.has(word.id);
        const model = real ? this.things.get(word.id) ?? null : wordModel(word.id);
        const icon = kit.sprite(word.icon, { bubble: true, grey: !awake, size: model && !real ? 0.8 : 1.6 });
        const top = real?.top ?? (model ? 2.3 : 1.6);
        icon.position.y = top;
        if (real) { if (model) setModelGrey(model, !awake); } else if (model) {
          setModelGrey(model, !awake);
          node.add(model);
        }
        node.add(icon);
        const obj: WordObj = { word, node, model, icon, label: null, awake, x, z, reach: real?.reach ?? 2.6, top };
        if (awake) this.labelWord(obj);
        this.scene.add(node);
        this.words.push(obj);
      });
    }
    const small = this.words.filter((w) => !REAL[w.word.id]);
    const rings = new THREE.InstancedMesh(kit.cyl(0.75, 0.9, 0.18, 12), kit.mat(0xcfc9da), small.length);
    const m = new THREE.Matrix4();
    small.forEach((w, i) => rings.setMatrixAt(i, m.makeTranslation(w.x, 0.09, w.z)));
    rings.receiveShadow = true;
    rings.computeBoundingSphere();
    this.scene.add(rings);
  }

  /** The island's signboards. Call after the words are placed, so they keep clear of them. */
  addSigns(list: readonly SignPost[], fixed: ReadonlySet<string>) {
    const far = (x: number, z: number, o: { x: number; z: number }, by: number) => Math.hypot(x - o.x, z - o.z) > by;
    this.signs = new SignField(list, fixed, (x, z) => Math.hypot(x, z) < ISLAND_RADIUS - 5 &&
      this.colliders.every((c) => far(x, z, c, c.r + 1.6)) && this.words.every((o) => far(x, z, o, 3.4)) && this.npcs.every((n) => far(x, z, n, 4.5)) &&
      Object.values(SPOT_POS).every(([sx, sz]) => far(x, z, { x: sx, z: sz }, 4)));
    this.scene.add(this.signs.group);
  }

  /** Mended signs light up; returns nothing new when the save and the island already agree. */
  setSigns(fixed: ReadonlySet<string>) {
    if (!this.signs) return;
    const changed = this.signs.setFixed(fixed);
    for (const p of this.signs.positions()) if (changed.includes(p.id) && p.fixed) this.burst(p.x, 2.6, p.z);
  }

  signPositions() { return this.signs?.positions() ?? []; }

  private labelWord(o: WordObj) {
    o.label = kit.sprite(o.word.en, { size: 3.4 });
    o.label.position.y = o.top + (REAL[o.word.id] || !o.model ? 1.25 : 0.65);
    o.node.add(o.label);
  }

  awaken(wordId: string) {
    const o = this.words.find((w) => w.word.id === wordId);
    if (!o || o.awake) return;
    o.awake = true;
    o.node.remove(o.icon);
    kit.disposeSprite(o.icon);
    o.icon = kit.sprite(o.word.icon, { bubble: true, size: o.model && !REAL[wordId] ? 0.8 : 1.6 });
    o.icon.position.y = o.top;
    if (o.model) setModelGrey(o.model, false);
    o.node.add(o.icon);
    this.labelWord(o);
    this.burst(o.x, 1.6, o.z);
  }

  burst(x: number, y: number, z: number) {
    const n = 90, a = new Float32Array(n * 3), col = new Float32Array(n * 3), vel: THREE.Vector3[] = [];
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      a.set([x, y, z], i * 3);
      c.setHSL(Math.random(), 0.9, 0.62);
      col.set([c.r, c.g, c.b], i * 3);
      vel.push(new THREE.Vector3((Math.random() - 0.5) * 8, Math.random() * 8, (Math.random() - 0.5) * 8));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.28, vertexColors: true, transparent: true }));
    this.scene.add(pts);
    this.bursts.push({ pts, vel, life: 1.4 });
  }

  setGarden(plants: { stage: number; thirsty: boolean }[]) {
    this.gardenGroup.clear();
    const [gx, gz] = SPOT_POS.garden;
    plants.slice(0, 60).forEach((p, i) => {
      const node = kit.plant(p.stage, p.thirsty);
      node.position.set(gx - 5 + (i % 10) * 1.1, 0, gz - 3.5 + Math.floor(i / 10) * 1.5);
      this.gardenGroup.add(node);
    });
  }

  /** `open` lists walkable zones, `sat` how much colour each has regained (0..1). */
  setZones(open: ReadonlySet<ZoneId>, sat: Record<ZoneId, number>) {
    this.unlocked = new Set(open);
    this.sat = { ...sat };
    this.recolor();
    for (const id of ZONES) {
      if (open.has(id)) {
        const b = this.barriers.get(id);
        if (b) this.scene.remove(b);
        this.barriers.delete(id);
        if (id !== 'harbor' && !this.wisps.some((w) => w.zone === id)) this.spawnWisps(id);
      } else if (!this.barriers.has(id)) {
        this.barriers.set(id, this.makeBarrier(id));
      }
    }
    if (open.has('harbor') && !this.wisps.some((w) => w.zone === 'harbor')) this.spawnWisps('harbor');
  }

  private makeBarrier(id: ZoneId) {
    const z = ZONE_INFO[id];
    const wall = new THREE.Mesh(
      new THREE.CylinderGeometry(z.r, z.r, 5, 40, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x8d86b8, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, forceSinglePass: true }),
    );
    wall.position.y = 2.5;
    const lock = kit.sprite(`🔒 ${z.vi}`, { size: 10, font: 52 });
    lock.position.y = 5.5;
    this.bigSigns.push(lock);
    const g = kit.group(wall, lock);
    g.position.set(z.x, 0, z.z);
    this.scene.add(g);
    return g;
  }

  private spawnWisps(zone: ZoneId) {
    const z = ZONE_INFO[zone];
    for (let i = 0; i < 2; i++) {
      const node = makeWisp();
      const a = i * 3 + z.x;
      const x = z.x + Math.cos(a) * z.r * 0.6, zz = z.z + Math.sin(a) * z.r * 0.6;
      this.scene.add(node);
      this.wisps.push({ node, zone, x, z: zz, phase: a, cooldown: 4 });
    }
  }

  /** Lost pages lie near the edge of their zone, away from the paths. */
  setPages(list: readonly { id: string; zone: ZoneId }[], collected: ReadonlySet<string>) {
    const index: Partial<Record<ZoneId, number>> = {};
    for (const page of list) {
      const i = (index[page.zone] = (index[page.zone] ?? 0) + 1);
      let node = this.pages.get(page.id);
      if (!node) {
        const zone = ZONE_INFO[page.zone];
        let x = zone.x, z = zone.z;
        for (let tries = 0; tries < 40; tries++) {
          const a = i * 1.9 + zone.x * 0.13 + tries * 0.55;
          const r = zone.r * (0.82 - (tries % 4) * 0.09);
          x = zone.x + Math.cos(a) * r;
          z = zone.z + Math.sin(a) * r;
          if (Math.hypot(x, z) < ISLAND_RADIUS - 4 && this.colliders.every((c) => Math.hypot(x - c.x, z - c.z) > c.r + 1) &&
            this.words.every((o) => Math.hypot(x - o.x, z - o.z) > 3) &&
            // a sign within reach would take the button away from the page
            this.signPositions().every((o) => Math.hypot(x - o.x, z - o.z) > 4.5)) break;
        }
        node = pageModel();
        node.position.set(x, 1.1, z);
        this.scene.add(node);
        this.pages.set(page.id, node);
      }
      node.userData.lost = !collected.has(page.id);
      node.visible = node.userData.lost;
    }
  }

  pagePositions() { return [...this.pages].map(([id, n]) => ({ id, x: n.position.x, z: n.position.z })); }

  get raining() { return this.rainLeft > 0; }

  /** The great wisps still waiting in fully restored zones. */
  setBosses(zones: ReadonlySet<ZoneId>) {
    for (const [id, node] of this.bosses) {
      if (zones.has(id)) continue;
      this.burst(node.position.x, 3, node.position.z);
      this.scene.remove(node);
      this.bosses.delete(id);
    }
    for (const id of zones) {
      if (this.bosses.has(id)) continue;
      const z = ZONE_INFO[id];
      const node = makeWisp();
      node.scale.setScalar(2);
      node.position.set(z.x + z.r * 0.3, 4.6, z.z + z.r * 0.3);
      const name = kit.sprite('Sương Chúa', { size: 2.4 });
      name.position.y = 1.4;
      node.add(name);
      this.bigSigns.push(name);
      this.scene.add(node);
      this.bosses.set(id, node);
    }
  }

  /** A wave of colour bursts across a zone that has just opened. */
  celebrate(zone: ZoneId) {
    const z = ZONE_INFO[zone];
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4, r = z.r * ((i % 5) / 6);
      setTimeout(() => this.burst(z.x + Math.cos(a) * r, 2 + (i % 3), z.z + Math.sin(a) * r), i * 180);
    }
  }

  graceWisps(seconds: number) {
    for (const w of this.wisps) w.cooldown = Math.max(w.cooldown, seconds);
  }

  /** Send the wisps of a zone away for a while after an encounter. */
  calmWisps(zone: ZoneId, seconds = 60) {
    for (const w of this.wisps) if (w.zone === zone) w.cooldown = seconds;
  }

  private recolor() {
    const c = new THREE.Color();
    const fade = (base: THREE.Color, zone: ZoneId | null) => {
      const s = zone ? 0.55 + 0.45 * this.sat[zone] : 0.95;
      const grey = base.r * 0.3 + base.g * 0.59 + base.b * 0.11;
      return c.setRGB(lerp(grey, base.r, s), lerp(grey, base.g, s), lerp(grey, base.b, s));
    };
    const attr = this.ground.geometry.attributes.color as THREE.BufferAttribute;
    const base = new THREE.Color();
    for (let i = 0; i < attr.count; i++) {
      base.fromArray(this.groundBase, i * 3);
      fade(base, this.groundZone[i]);
      attr.setXYZ(i, c.r, c.g, c.b);
    }
    attr.needsUpdate = true;
    for (const s of this.statics) {
      const a = s.geometry.attributes.color as THREE.BufferAttribute;
      for (let i = 0; i < a.count; i++) {
        fade(base.fromArray(s.base, i * 3), s.zone);
        a.setXYZ(i, c.r, c.g, c.b);
      }
      a.needsUpdate = true;
    }
    for (const f of this.foliage) {
      f.base.forEach((b, i) => f.mesh.setColorAt(i, fade(b, f.zones[i])));
      f.mesh.instanceColor!.needsUpdate = true;
    }
  }

  setMarker(target: { spot: SpotId } | { npc: string } | { x: number; z: number } | null) {
    if (!target) this.markerTarget = null;
    else if ('x' in target) this.markerTarget = [target.x, target.z];
    else if ('spot' in target) this.markerTarget = SPOT_POS[target.spot];
    else {
      const n = this.npcs.find((o) => o.npc.id === target.npc);
      this.markerTarget = n ? [n.x, n.z] : null;
    }
    // an arrow meant for somebody goes to where they are, not to the spot they live by: they stroll about
    const at = this.markerTarget, thing = !!at && this.words.some((w) => w.x === at[0] && w.z === at[1]);
    this.follow = at && !thing ? this.npcs.find((n) => Math.hypot(n.home[0] - at[0], n.home[1] - at[1]) < 3.2) ?? null : null;
    if (this.follow) this.markerTarget = [this.follow.x, this.follow.z];
    this.marker.visible = !!this.markerTarget;
  }
  private follow: NpcObj | null = null;

  get target() { return this.markerTarget; }

  /**
   * Where the target shows on the screen (-1..1, y up) and how far off it is, for the pointer at the edge.
   * `seen` is false when it is behind the camera; x and y then still say which way to turn.
   */
  aim(): { x: number; y: number; seen: boolean; metres: number } | null {
    if (!this.markerTarget) return null;
    const [tx, tz] = this.markerTarget;
    const v = new THREE.Vector3(tx, 1.4, tz).applyMatrix4(this.camera.matrixWorldInverse);
    const seen = v.z < -0.5;
    const metres = Math.hypot(tx - this.pos.x, tz - this.pos.z);
    if (!seen) return { x: v.x, y: -Math.abs(v.z), seen, metres };
    v.applyMatrix4(this.camera.projectionMatrix);
    return { x: v.x, y: v.y, seen, metres };
  }

  /** dots on the ground along the way to the target */
  trail = false;
  private dots: THREE.InstancedMesh | null = null;
  private trailAt = { t: 0, key: '' };
  private updateTrail() {
    const on = this.trail && !!this.markerTarget && !this.stage;
    if (this.dots) this.dots.visible = on;
    if (!on) return;
    const [tx, tz] = this.markerTarget!, key = `${Math.round(tx)},${Math.round(tz)},${Math.round(this.pos.x)},${Math.round(this.pos.z)}`;
    if (key === this.trailAt.key || this.clock < this.trailAt.t) return;
    this.trailAt = { t: this.clock + 0.35, key };
    if (!this.dots) {
      this.dots = new THREE.InstancedMesh(new THREE.CircleGeometry(0.22, 10).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.9, depthWrite: false }), 16);
      this.dots.frustumCulled = false;
      this.dots.name = 'trail';
      this.scene.add(this.dots);
    }
    const path = findPath(this.pos, { x: tx, z: tz }, (a, b) => this.free(a, b)) ?? [], m = new THREE.Matrix4();
    let n = 0, at: { x: number; z: number } = this.pos, left = 1.6;
    for (const p of path) {
      const len = Math.hypot(p.x - at.x, p.z - at.z);
      for (; left < len && n < 16; left += 1.5) this.dots.setMatrixAt(n++, m.makeTranslation(at.x + ((p.x - at.x) * left) / len, 0.16, at.z + ((p.z - at.z) * left) / len));
      left -= len;
      at = p;
    }
    this.dots.count = n;
    this.dots.instanceMatrix.needsUpdate = true;
  }

  showSigns(on: boolean) { if (this.signs) this.signs.shown = this.signs.group.visible = on; }

  /** Turn the player and the camera towards a point: the first thing to do should be the first thing seen. */
  face(x: number, z: number) {
    this.heading = Math.atan2(x - this.pos.x, z - this.pos.z);
    this.camYaw = this.heading + Math.PI;
    this.updateCamera(1);
  }

  private distWide = 0;
  /** Step back on a narrow screen while something as wide as four rings has to be seen; `false` comes closer again. */
  widen(on: boolean) {
    if (on && !this.distWide && this.camera.aspect < 1) { this.distWide = this.camDist; this.camDist = Math.max(this.camDist, 22); }
    else if (!on && this.distWide) { this.camDist = this.distWide; this.distWide = 0; }
  }

  /** Written names give the answer away during a hunt. */
  setWordLabels(visible: boolean) {
    this.labelsOn = visible;
  }

  wordPositions() { return this.words.map((w) => ({ id: w.word.id, x: w.x, z: w.z, awake: w.awake, zone: w.word.zone!, reach: w.reach })); }
  npcPositions() { return this.npcs.map((n) => ({ x: n.x, z: n.z, id: n.npc.id })); }

  teleport(x: number, z: number) {
    this.skipGlance();
    this.pos.set(x, 0, z);
    this.pet.root.position.set(x + 1, 2.4, z);
  }

  waveNpc(id: string) {
    const n = this.npcs.find((o) => o.npc.id === id);
    n?.ch.wave();
    if (n) this.heading = Math.atan2(n.x - this.pos.x, n.z - this.pos.z);
  }

  near(): Near | null {
    const d = (x: number, z: number) => Math.hypot(x - this.pos.x, z - this.pos.z);
    const npc = this.npcs.filter((n) => d(n.x, n.z) < 3.4).sort((a, b) => d(a.x, a.z) - d(b.x, b.z))[0];
    const words = this.words.filter((w) => d(w.x, w.z) < w.reach).sort((a, b) => d(a.x, a.z) - d(b.x, b.z));
    // a big thing already awake steps back: the race starts at the boat, the games at the square
    const word = words.find((w) => !w.awake || !REAL[w.word.id]);
    // a grey word the player is standing closer to wins over a neighbour a few steps off
    // (beside one of the big things, which reach far, whoever is within arm's length comes first)
    if (npc && !(word && !word.awake && d(word.x, word.z) < d(npc.x, npc.z) && !(REAL[word.word.id] && d(npc.x, npc.z) < 2.6))) return { kind: 'npc', id: npc.npc.id };
    if (word) return { kind: 'word', id: word.word.id };
    const sign = this.signs?.near(this.pos.x, this.pos.z);
    if (sign) return { kind: 'sign', id: sign };
    if (d(...ARCADE) < 4.8) return { kind: 'arcade', id: 'arcade' };
    if (d(...SPOT_POS.boat) < 5) return { kind: 'boat', id: 'boat' };
    for (const [id, b] of this.bosses) if (d(b.position.x, b.position.z) < 5.5) return { kind: 'boss', id };
    for (const [id, p] of this.pages) if (p.visible && d(p.position.x, p.position.z) < 2.6) return { kind: 'page', id };
    if (d(...SPOT_POS.lighthouse) < 8) return { kind: 'tower', id: 'tower' };
    if (d(...SPOT_POS.garden) < 8) return { kind: 'garden', id: 'garden' };
    if (words[0]) return { kind: 'word', id: words[0].word.id };
    return null;
  }

  // ---------- per frame ----------

  private blocked(x: number, z: number): boolean {
    if (Math.hypot(x, z) > ISLAND_RADIUS - 1.5 && !(Math.abs(x) < 2 && z > 0 && z < 86)) return true;
    const zone = zoneAt(x, z);
    if (zone && !this.unlocked.has(zone) && zoneAt(this.pos.x, this.pos.z) !== zone) {
      if (this.clock - this.blockedAt > 3) { this.blockedAt = this.clock; this.onBlocked(zone); }
      return true;
    }
    return this.colliders.some((c) => {
      const d = Math.hypot(x - c.x, z - c.z);
      // never trap a player who is already inside a collider: allow moving outwards
      return d < c.r + 0.45 && d < Math.hypot(this.pos.x - c.x, this.pos.z - c.z);
    });
  }

  /** open ground, whoever asks: unlike `blocked` it does not depend on which way the player is going */
  private free(x: number, z: number): boolean {
    if (Math.hypot(x, z) > ISLAND_RADIUS - 1.5 && !(Math.abs(x) < 2 && z > 0 && z < 86)) return false;
    const zone = zoneAt(x, z);
    if (zone && !this.unlocked.has(zone) && zoneAt(this.pos.x, this.pos.z) !== zone) return false;
    const clear = (c: Collider) => (x - c.x) ** 2 + (z - c.z) ** 2 >= (c.r + 0.5) ** 2;
    return (this.nearby(x, z) ?? []).every(clear) && this.npcs.every((n) => clear(n.block));
  }

  /** Solid things by eight-metre square, since a search asks about thousands of points. People move, so they are looked at apart. */
  private squares: { of: Collider[]; n: number; map: Map<number, Collider[]> } | null = null;
  private nearby(x: number, z: number): Collider[] | undefined {
    const S = 8, key = (i: number, j: number) => (i + 64) * 256 + j + 64;
    if (this.squares?.of !== this.colliders || this.squares.n !== this.colliders.length) {
      const people = new Set<Collider>(this.npcs.map((n) => n.block)), map = new Map<number, Collider[]>();
      for (const c of this.colliders) {
        if (people.has(c)) continue;
        const by = c.r + 0.5;
        for (let i = Math.floor((c.x - by) / S); i <= Math.floor((c.x + by) / S); i++) for (let j = Math.floor((c.z - by) / S); j <= Math.floor((c.z + by) / S); j++) {
          const list = map.get(key(i, j));
          if (list) list.push(c); else map.set(key(i, j), [c]);
        }
      }
      this.squares = { of: this.colliders, n: this.colliders.length, map };
    }
    return this.squares.map.get(key(Math.floor(x / S), Math.floor(z / S)));
  }

  private goal: { x: number; z: number; stuck: number } | null = null;
  /** the corners still to pass, where the walk is heading in the end, and how near to that is near enough */
  private route: { x: number; z: number }[] = [];
  private end = { x: 0, z: 0, reach: 0 };
  /** somebody walked up to: they stroll until the player is near, so the last steps go to where they are then */
  private chase: NpcObj | null = null;
  get walking() { return !!this.goal; }

  /** Set off towards a point, round whatever is in between. False when there is no way. */
  walkTowards(x: number, z: number, reach = 0): boolean {
    if (this.frozen) return false;
    this.skipGlance();
    const path = findPath(this.pos, { x, z }, (a, b) => this.free(a, b));
    if (!path) return false;
    this.stopWalking();
    if (!path.length) return true;
    this.goal = { ...path[0], stuck: 0 };
    this.route = path.slice(1);
    this.end = { x, z, reach };
    this.chase = reach && this.follow && Math.hypot(this.follow.x - x, this.follow.z - z) < 1 ? this.follow : null;
    return true;
  }
  private goalRing: THREE.Mesh | null = null;

  /** Walk to the spot of ground under a tap, or as near to it as one can stand. */
  walkTo(clientX: number, clientY: number) {
    if (this.frozen) return;
    // a tap during the look out to sea only ends it
    if (this.glance) return this.skipGlance();
    // the word over a ring is part of the ring: the ground behind it is not what was meant
    const meant = this.answers.find((a) => {
      const p = new THREE.Vector3(a.node.position.x, 1.5, a.node.position.z).project(this.camera);
      return p.z < 1 && Math.abs(((p.x + 1) / 2) * window.innerWidth - clientX) < 48 && Math.abs(((1 - p.y) / 2) * window.innerHeight - clientY) < 24;
    });
    if (meant && this.walkTowards(meant.node.position.x, meant.node.position.z)) return;
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1), this.camera);
    const hit = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
    if (!hit || Math.hypot(hit.x - this.pos.x, hit.z - this.pos.z) > 45) return;
    // with no way there, walk straight at it and slide along whatever is met
    if (!this.walkTowards(hit.x, hit.z)) {
      this.route = [];
      this.end = { x: hit.x, z: hit.z, reach: 0 };
      this.goal = { x: hit.x, z: hit.z, stuck: 0 };
    }
    if (!this.goalRing) {
      this.goalRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.7, 24), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.9 }));
      this.goalRing.rotation.x = -Math.PI / 2;
      this.scene.add(this.goalRing);
    }
    this.goalRing.position.set(hit.x, 0.12, hit.z);
    this.goalRing.visible = true;
  }

  private lean = 1;

  /** Bend the walking direction around whatever is just ahead. Short-sighted, not a path finder. */
  private steer(dx: number, dz: number, ahead: number): [number, number] {
    for (const turn of [0, 0.6, 1.2, 1.8]) {
      for (const side of turn ? [this.lean, -this.lean] : [1]) {
        const c = Math.cos(turn * side), s = Math.sin(turn * side);
        const x = dx * c - dz * s, z = dx * s + dz * c;
        if (!this.blocked(this.pos.x + x * ahead, this.pos.z + z * ahead) && !this.blocked(this.pos.x + x * ahead * 0.5, this.pos.z + z * ahead * 0.5)) {
          // keep to the same side so the walker does not dither in front of a wall
          if (turn) this.lean = side;
          return [x, z];
        }
      }
    }
    return [dx, dz];
  }

  private stopWalking() {
    this.goal = null;
    this.route = [];
    this.chase = null;
    if (this.goalRing) this.goalRing.visible = false;
  }

  private stage: Stage | null = null;

  /** Hand the picture over to a game; `setStage(null)` brings the player back where they stood. */
  setStage<T extends Stage | null>(make: ((scene: THREE.Scene) => T) | null): T | null {
    const next = make ? make(this.scene) : null;
    this.stage = next;
    this.player.root.visible = this.pet.root.visible = !next;
    this.resize();
    return next;
  }

  private playStage(stage: Stage, dt: number) {
    stage.update(dt, this.clock, this.camera);
    // sun, rain and birds follow the game, while the player's own place stays untouched
    const home = this.pos;
    this.pos = stage.focus;
    this.updateEffects(dt);
    this.updateSky();
    this.life.update(dt, this.clock, this.pos, this.night);
    this.fadeBigSigns();
    this.playerInView.value.set(this.pos.x, 1.4, this.pos.z).applyMatrix4(this.camera.matrixWorldInverse);
    this.pos = home;
  }

  update(dt: number, input: MoveInput) {
    this.clock += dt;
    this.time += dt;
    if (this.stage) return this.playStage(this.stage, dt);
    let speed = 0;
    const mag = Math.min(1, Math.hypot(input.x, input.y));
    if (this.frozen || mag > 0.08) this.stopWalking();
    if (this.frozen || mag > 0.08) this.skipGlance();
    let dx = 0, dz = 0, pace = 0;
    if (!this.frozen && mag > 0.08) {
      const sin = Math.sin(this.camYaw), cos = Math.cos(this.camYaw);
      const len = Math.hypot(input.x, input.y);
      dx = (input.x * cos - input.y * sin) / len;
      dz = (-input.x * sin - input.y * cos) / len;
      pace = mag;
    } else if (this.goal) {
      const who = this.chase;
      if (who && Math.hypot(who.x - this.pos.x, who.z - this.pos.z) < 9.5) {
        // by now they stand still
        this.chase = null;
        if (Math.hypot(who.x - this.end.x, who.z - this.end.z) > 0.3) this.walkTowards(who.x, who.z, this.end.reach);
        this.chase = null;
      }
    }
    if (!this.frozen && mag <= 0.08 && this.goal) {
      const gap = Math.hypot(this.goal.x - this.pos.x, this.goal.z - this.pos.z);
      if (Math.hypot(this.end.x - this.pos.x, this.end.z - this.pos.z) < this.end.reach) this.stopWalking();
      else if (gap < 0.5) {
        const next = this.route.shift();
        if (next) this.goal = { ...next, stuck: 0 };
        else this.stopWalking();
      }
      else {
        [dx, dz] = this.steer((this.goal.x - this.pos.x) / gap, (this.goal.z - this.pos.z) / gap, Math.min(gap, 1.8));
        pace = 1;
      }
    }
    if (pace > 0) {
      const step = SPEED * pace * dt;
      const fromX = this.pos.x, fromZ = this.pos.z;
      const nx = this.pos.x + dx * step, nz = this.pos.z + dz * step;
      if (!this.blocked(nx, nz)) this.pos.set(nx, 0, nz);
      else if (!this.blocked(nx, this.pos.z)) this.pos.x = nx;
      else if (!this.blocked(this.pos.x, nz)) this.pos.z = nz;
      speed = SPEED * pace;
      // give up when something is in the way instead of walking into it for ever
      if (this.goal) {
        this.goal.stuck = Math.hypot(this.pos.x - fromX, this.pos.z - fromZ) < step * 0.25 ? this.goal.stuck + dt : 0;
        if (this.goal.stuck > 0.4) this.stopWalking();
      }
      const want = Math.atan2(dx, dz);
      const diff = Math.atan2(Math.sin(want - this.heading), Math.cos(want - this.heading));
      this.heading += diff * Math.min(1, dt * 14);
    }
    this.player.root.position.copy(this.pos);
    this.player.root.rotation.y = this.heading;
    this.player.animate(dt, speed);

    const goal = new THREE.Vector3(this.pos.x - Math.sin(this.heading) * 1.3 + 1, 2.7 + Math.sin(this.clock * 2) * 0.25, this.pos.z - Math.cos(this.heading) * 1.3);
    this.pet.root.position.lerp(goal, Math.min(1, dt * 3));
    this.pet.root.rotation.y = this.heading;
    this.pet.flap(this.clock);

    for (const n of this.npcs) {
      const d = Math.hypot(n.x - this.pos.x, n.z - this.pos.z);
      // stroll a little around home while nobody is near, stand still to be talked to
      let speed = 0, gx = 0, gz = 0;
      if (d >= 10) {
        const t = this.clock * 0.09 + n.home[0];
        gx = n.home[0] + Math.sin(t) * 1.4 - n.x;
        gz = n.home[1] + Math.sin(t * 1.7) * 1.1 - n.z;
        const gap = Math.hypot(gx, gz);
        if (gap > 0.25) {
          speed = Math.min(1.1, gap);
          n.x += (gx / gap) * speed * dt;
          n.z += (gz / gap) * speed * dt;
          n.ch.root.position.x = n.block.x = n.x;
          n.ch.root.position.z = n.block.z = n.z;
        }
      }
      const want = d < 10 ? Math.atan2(this.pos.x - n.x, this.pos.z - n.z) : speed ? Math.atan2(gx, gz) : n.ch.root.rotation.y;
      const diff = Math.atan2(Math.sin(want - n.ch.root.rotation.y), Math.cos(want - n.ch.root.rotation.y));
      n.ch.root.rotation.y += diff * Math.min(1, dt * 4);
      n.ch.animate(dt, speed);
      n.ch.root.visible = d < 60;
      this.shadowsNear(n.ch.root, d);
      const name = n.ch.root.getObjectByName('npcName');
      if (name) name.visible = d < 26;
    }
    this.moveActors(dt);
    for (const w of this.words) {
      // fog hides distant bubbles anyway: skip drawing them
      const d = Math.hypot(w.x - this.pos.x, w.z - this.pos.z);
      w.node.visible = d < 44;
      if (w.model) this.shadowsNear(w.model, d);
      w.icon.visible = !w.model || d < 24;
      if (w.label) w.label.visible = this.labelsOn && d < 17;
      // the ones being called hop, so the player knows which grey things are in play
      const called = this.calling.has(w.word.id) && !w.awake;
      w.icon.position.y = w.top + (called ? Math.abs(Math.sin(this.clock * 4 + w.x)) * 0.7 : Math.sin(this.clock * 1.8 + w.x) * 0.16);
      if (called) w.icon.visible = true;
    }
    this.signs?.update(this.pos.x, this.pos.z);
    this.updateTrail();
    this.updateWisps(dt);
    for (const b of this.bosses.values()) {
      b.position.y = 4.6 + Math.sin(this.clock * 1.4) * 0.4;
      b.rotation.y = Math.atan2(this.pos.x - b.position.x, this.pos.z - b.position.z);
    }
    this.updateEffects(dt);
    this.updateSky();
    this.life.update(dt, this.clock, this.pos, this.night);
    for (const p of this.pages.values()) {
      // like the word bubbles, far pages are lost in the haze: do not draw them
      p.visible = p.userData.lost && Math.hypot(p.position.x - this.pos.x, p.position.z - this.pos.z) < 44;
      p.rotation.y += dt * 1.5;
      p.position.y = 1.1 + Math.sin(this.clock * 2 + p.position.x) * 0.15;
    }
    this.updateCamera(dt);
  }

  private casters = new WeakMap<THREE.Object3D, { on: boolean; meshes: THREE.Object3D[] }>();

  /** Shadows of small far things are barely seen but cost a draw call each: keep them close by. */
  private shadowsNear(root: THREE.Object3D, d: number) {
    let c = this.casters.get(root);
    if (!c) {
      const meshes: THREE.Object3D[] = [];
      root.traverse((o) => o.castShadow && meshes.push(o));
      this.casters.set(root, (c = { on: true, meshes }));
    }
    const on = d < 22;
    if (on === c.on) return;
    c.on = on;
    for (const m of c.meshes) m.castShadow = on;
  }

  private updateWisps(dt: number) {
    for (const w of this.wisps) {
      w.cooldown -= dt;
      w.node.visible = w.cooldown <= 0 && Math.hypot(this.pos.x - w.x, this.pos.z - w.z) < 40;
      if (w.cooldown > 0 || this.frozen) continue;
      const zone = ZONE_INFO[w.zone];
      const toPlayer = Math.hypot(this.pos.x - w.x, this.pos.z - w.z);
      w.phase += dt * 0.35;
      let tx = zone.x + Math.cos(w.phase) * zone.r * 0.6, tz = zone.z + Math.sin(w.phase * 1.3) * zone.r * 0.6;
      if (toPlayer < 7 && zoneAt(this.pos.x, this.pos.z) === w.zone) { tx = this.pos.x; tz = this.pos.z; }
      const d = Math.hypot(tx - w.x, tz - w.z) || 1;
      const step = Math.min(d, 2.4 * dt);
      w.x += ((tx - w.x) / d) * step;
      w.z += ((tz - w.z) / d) * step;
      w.node.position.set(w.x, 1.5 + Math.sin(this.clock * 3 + w.phase) * 0.3, w.z);
      w.node.rotation.y = Math.atan2(this.pos.x - w.x, this.pos.z - w.z);
      if (toPlayer < 1.5) {
        this.calmWisps(w.zone, 45);
        this.onWisp(w.zone);
        return;
      }
    }
  }

  private updateEffects(dt: number) {
    for (const f of this.animated.flames) f.scale.set(1, 1 + Math.sin(this.clock * 9) * 0.2, 1);
    for (const b of this.animated.beams) b.rotation.y += dt * 0.6;
    for (const s of this.animated.spins) s.rotation.z += dt * 0.7;
    this.sea.update(this.clock);
    if (this.follow) this.markerTarget = [this.follow.x, this.follow.z];
    if (this.markerTarget) {
      this.marker.position.set(this.markerTarget[0], 5.6 + Math.sin(this.clock * 4) * 0.4, this.markerTarget[1]);
      this.marker.rotation.y += dt * 2;
    }
    this.bursts = this.bursts.filter((b) => {
      b.life -= dt;
      const p = b.pts.geometry.attributes.position as THREE.BufferAttribute;
      b.vel.forEach((v, i) => {
        v.y -= 11 * dt;
        p.setXYZ(i, p.getX(i) + v.x * dt, p.getY(i) + v.y * dt, p.getZ(i) + v.z * dt);
      });
      p.needsUpdate = true;
      (b.pts.material as THREE.PointsMaterial).opacity = clamp(b.life, 0, 1);
      if (b.life > 0) return true;
      this.scene.remove(b.pts);
      b.pts.geometry.dispose();
      (b.pts.material as THREE.Material).dispose();
      return false;
    });
    this.nextRain -= dt;
    if (this.nextRain <= 0) { this.rainLeft = 35; this.nextRain = 200 + Math.random() * 200; }
    this.rainLeft -= dt;
    this.rain.visible = this.rainLeft > 0;
    if (this.rain.visible) {
      this.rain.position.set(this.pos.x, 0, this.pos.z);
    }
  }

  private updateSky() {
    const phase = (this.time / DAY_SECONDS) % 1; // 0 dawn, 0.25 noon, 0.5 dusk, 0.75 midnight
    const h = Math.sin(phase * Math.PI * 2);
    const day = clamp(h * 1.6 + 0.45, 0, 1);
    this.night = 1 - day;
    const dusk = clamp(1 - Math.abs(h) * 2.4, 0, 1);
    const rain = this.rainLeft > 0;
    const c = this.tmp;
    /** night → day, then tinted towards the dawn/dusk colour */
    const mix = (out: THREE.Color, night: number, noon: number, golden: number, amount: number) =>
      out.set(night).lerp(c.set(noon), day).lerp(c.set(golden), dusk * amount);

    const { top, horizon, sunDir, sunColor } = this.sky.uniforms;
    mix(top.value, 0x101445, 0x4a9ae6, 0x6a5aa8, 0.85);
    mix(horizon.value, 0x4b3f78, 0xc6e9f7, 0xffab72, 0.9);
    if (rain) {
      top.value.lerp(c.set(0x66758c), 0.6);
      horizon.value.lerp(c.set(0x93a2b4), 0.6);
    }
    this.sky.uniforms.night.value = this.night;
    this.sky.mesh.position.copy(this.camera.position);
    (this.scene.background as THREE.Color).copy(horizon.value);
    this.scene.fog!.color.copy(horizon.value);

    // night is layered: cyan moonlight from the side, violet from the sky, plum bounced off the ground
    mix(this.sun.color, 0x7fd6f0, 0xfff0d2, 0xff8a45, 0.9);
    sunColor.value.copy(this.sun.color);
    this.sun.intensity = (1.7 + 1.0 * day) * (rain ? 0.6 : 1);
    mix(this.hemi.color, 0x7463d6, 0xcde8ff, 0xffb9a0, 0.7);
    mix(this.hemi.groundColor, 0x5a4460, 0x8c7a52, 0x6a4466, 0.7);
    // dark enough to be night, light enough to find an owl in the forest on a phone
    this.hemi.intensity = 1.2 + 1.3 * this.night;

    // the sun crosses the sky so shadows swing and stretch through the day; the moon takes over at night
    const a = phase * Math.PI * 2;
    // the moon hangs lower and to one side, so faces and shadows stay distinct
    this.sun.position.set(this.pos.x + Math.cos(a) * 36 + this.night * 30, 15 + Math.abs(h) * (34 - this.night * 16), this.pos.z + 20 - this.night * 10);
    this.sun.target.position.copy(this.pos);
    // where the disc is drawn: low over the far shore so it can actually be seen
    sunDir.value.set(Math.cos(a) * 0.8, 0.06 + Math.abs(h) * 0.22, -0.75).normalize();

    kit.glass.color.set(0x9fd4ee).lerp(c.set(0xffcf6b), clamp(this.night * 1.6 + dusk * 0.4, 0, 1));
    if (this.lantern) {
      this.lantern.intensity = clamp((this.night - 0.2) * 1.5, 0, 1) * 13 * (1 + Math.sin(this.clock * 7) * 0.03);
      this.lantern.position.set(this.pos.x + 0.6, 3.6, this.pos.z + 0.8);
      // an unlit light still costs every pixel, so it leaves the scene by day
      if (!this.warmed) {
        // build both sets of shaders while the island loads, so dusk does not stutter
        this.warmed = true;
        this.lantern.visible = true;
        this.renderer.compile(this.scene, this.camera);
        this.lantern.visible = false;
        this.renderer.compile(this.scene, this.camera);
      }
      this.lantern.visible = this.lantern.intensity > 0;
    }
    const halo = this.halos.material as THREE.PointsMaterial;
    halo.opacity = clamp((this.night - 0.15) * 1.6, 0, 1);
    this.halos.visible = halo.opacity > 0;
  }

  private yard = new Map<string, THREE.Group>();

  /** The player's own yard by the harbor: bought things stand in two arcs, each with its name. */
  setYard(ids: readonly string[], nameOf: (id: string) => string) {
    ids.forEach((id, i) => {
      if (this.yard.has(id)) return;
      const model = wordModel(id);
      if (!model) return;
      const side = i % 2 ? 1 : -1, row = Math.floor(i / 2);
      model.position.set(side * (7 + (row % 4) * 2.4), 0, 62 - Math.floor(row / 4) * 2.6);
      const name = kit.sprite(nameOf(id), { size: 2.6 });
      name.position.y = 2.6;
      model.add(name);
      this.scene.add(model);
      this.yard.set(id, model);
    });
  }

  /** Drop shadows and extra pixels without rebuilding the island; the rest applies on reload. */
  lighten() {
    this.renderer.setPixelRatio(1);
    this.sun.castShadow = false;
    this.resize();
  }

  private carried: THREE.Group | null = null;
  private carriedId = '';
  private lift = 0;

  /** Show the thing the player is taking somewhere, floating above their head. */
  private rings: THREE.Mesh[] = [];
  private drops: { mesh: THREE.Mesh; i: number }[] = [];

  /** Things rolling out around the player onto open ground; false if there is no room for all of them. */
  private answers: { node: THREE.Group; i: number }[] = [];

  /** Answers on the ground round the player, each a ring with its word over it; `null` clears them. False when there is no room. */
  layAnswers(labels: readonly string[] | null): boolean {
    this.liftAnswer(null);
    if (!labels) {
      if (this.distBefore) this.camDist = this.distBefore;
      this.distBefore = 0;
      return true;
    }
    // on a narrow screen, turn to where there is room for all of them to be seen at once, then step back for more of it
    const eye = this.camera.position.clone(), yaw = this.camYaw, dist = this.distBefore || this.camDist;
    for (const back of [0, 4, 8]) for (const gap of [4, 3.3]) for (const turn of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2, 2.6, -2.6, Math.PI]) {
      this.camYaw = yaw + turn;
      this.camDist = dist + back;
      this.updateCamera(1);
      const spots = this.answerSpots(labels.length, true, gap);
      if (!spots) continue;
      this.distBefore = back ? dist : 0;
      // the picture glides there by itself from where it was
      this.camera.position.copy(eye);
      return this.putAnswers(labels, spots);
    }
    this.camYaw = yaw;
    this.camDist = dist;
    this.distBefore = 0;
    this.camera.position.copy(eye);
    this.updateCamera(0);
    const spots = this.answerSpots(labels.length, false);
    return !!spots && this.putAnswers(labels, spots);
  }

  /** how far the camera stood before it stepped back to show the answers; 0 when it did not */
  private distBefore = 0;

  private answerSpots(n: number, inView: boolean, gap = 4) {
    // Momo's line stands over the lower part of the screen while the first steps are taught
    const line = document.querySelector('.coach:not([hidden])')?.getBoundingClientRect();
    const low = Math.max(this.camera.aspect < 1 ? -0.46 : -1, line ? 1 - (2 * (line.top - 14)) / window.innerHeight : -1);
    // answers have to be read: places on the open part of the screen come first
    this.camera.updateMatrixWorld();
    const p = new THREE.Vector3();
    const seen = (x: number, z: number) => { p.set(x, 1.5, z).project(this.camera); return p.z < 1 && Math.abs(p.x) < 0.72 && p.y < (this.camera.aspect < 1 ? 0.32 : 0.42) && p.y > -0.6 && clearOfThumbs(x, z) && roomy(x, z) && open(x, z); };
    // not under the round pad or the button at the bottom: a tap there would never reach the ground
    const clearOfThumbs = (x: number, z: number) => p.set(x, 0.1, z).project(this.camera).y > low;
    // the whole ring has to be free, not only its middle
    const roomy = (x: number, z: number) => this.colliders.every((c) => Math.hypot(x - c.x, z - c.z) > c.r + 1.7) && this.words.every((w) => Math.hypot(x - w.x, z - w.z) > 2.4);
    // nobody should have to work out a way round a fence to give an answer
    const open = (x: number, z: number) => [0.2, 0.35, 0.5, 0.65, 0.8].every((t) => !this.blocked(this.pos.x + (x - this.pos.x) * t, this.pos.z + (z - this.pos.z) * t));
    if (inView) return this.freeGround(n, gap, seen);
    return this.freeGround(n, 4, (x, z) => roomy(x, z) && open(x, z)) ?? this.freeGround(n, 4, open) ?? this.freeGround(n, 4);
  }

  private putAnswers(labels: readonly string[], free: [number, number][]) {
    this.answers = labels.map((text, i) => {
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.5, 28), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.9, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.12;
      const label = kit.sprite(text, { size: text.length > 12 ? 5.4 : 4.6, font: text.length > 12 ? 52 : 64 });
      // read through whoever happens to stand in front
      label.material.depthTest = false;
      label.renderOrder = 5;
      label.position.y = 1.5;
      const node = kit.group(ring, label);
      node.position.set(free[i][0], 0, free[i][1]);
      this.scene.add(node);
      return { node, i };
    });
    return true;
  }
  /** the answer the player stands on, or -1 */
  answerAt(): number {
    return this.answers.find((a) => Math.hypot(a.node.position.x - this.pos.x, a.node.position.z - this.pos.z) < 1.5)?.i ?? -1;
  }
  answerPositions() { return this.answers.map((a) => ({ i: a.i, x: a.node.position.x, z: a.node.position.z })); }
  liftAnswer(i: number | null) {
    for (const a of this.answers.filter((x) => i === null || x.i === i)) {
      this.scene.remove(a.node);
      const [ring, label] = a.node.children as [THREE.Mesh, THREE.Sprite];
      ring.geometry.dispose();
      (ring.material as THREE.Material).dispose();
      kit.disposeSprite(label);
    }
    this.answers = this.answers.filter((x) => i !== null && x.i !== i);
  }

  /** `n` clear places in front of the player, at least `gap` apart; null when the ground is taken. */
  private freeGround(n: number, gap: number, ok: (x: number, z: number) => boolean = () => true): [number, number][] | null {
    const free: [number, number][] = [];
    // ahead of the player, where a narrow screen shows them all; wider only when that ground is taken
    for (let k = 0; k < 160 && free.length < n; k++) {
      const a = this.camYaw + Math.PI + (Math.random() - 0.5) * (0.9 + k * 0.05), r = 3.5 + Math.random() * (5.5 + k * 0.05);
      const x = this.pos.x + Math.sin(a) * r, z = this.pos.z + Math.cos(a) * r;
      if (!this.blocked(x, z) && zoneAt(x, z) && ok(x, z) && free.every(([fx, fz]) => Math.hypot(fx - x, fz - z) > gap)) free.push([x, z]);
    }
    return free.length < n ? null : free;
  }

  spill(list: readonly Drop[]): boolean {
    this.takeDrop(null);
    const free = this.freeGround(list.length, 3.1);
    if (!free) return false;
    const paint = { red: 0xd9513f, blue: 0x3f7fd0, green: 0x3f9a57, yellow: 0xf0c02e };
    this.drops = list.map((d, i) => {
      const s = d.big ? 1.3 : 0.65;
      const mesh = new THREE.Mesh(d.kind === 'box' ? new THREE.BoxGeometry(s * 1.3, s * 1.3, s * 1.3) : new THREE.IcosahedronGeometry(s * 0.8, 2), new THREE.MeshLambertMaterial({ color: paint[d.colour] }));
      mesh.position.set(free[i][0], s * 0.75, free[i][1]);
      mesh.castShadow = true;
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.4, 28), new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 0.9, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.12 - mesh.position.y;
      mesh.add(ring);
      this.scene.add(mesh);
      return { mesh, i };
    });
    return true;
  }

  dropAt(): number {
    return this.drops.find((d) => Math.hypot(d.mesh.position.x - this.pos.x, d.mesh.position.z - this.pos.z) < 1.5)?.i ?? -1;
  }

  takeDrop(i: number | null) {
    for (const d of this.drops.filter((x) => i === null || x.i === i)) {
      this.scene.remove(d.mesh);
      d.mesh.traverse((o) => { const m = o as THREE.Mesh; m.geometry.dispose(); (m.material as THREE.Material).dispose(); });
    }
    this.drops = this.drops.filter((x) => i !== null && x.i !== i);
  }

  dropPositions() { return this.drops.map((d) => ({ i: d.i, x: d.mesh.position.x, z: d.mesh.position.z })); }

  private ringCentre: [number, number] | null = null;

  /** Four unlabelled rings around a spot: the words, not the screen, say which one. */
  setRings(centre: readonly [number, number] | null) {
    this.ringCentre = centre ? [centre[0], centre[1]] : null;
    if (!this.rings.length) {
      this.rings = [0, 1, 2, 3].map(() => {
        const ring = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.6, 32), new THREE.MeshBasicMaterial({ color: 0x7fe0ff, transparent: true, opacity: 0.85, depthWrite: false }));
        ring.rotation.x = -Math.PI / 2;
        this.scene.add(ring);
        return ring;
      });
    }
    this.rings.forEach((r) => (r.visible = !!centre));
    this.placeRings();
  }

  private placeRings() {
    if (!this.ringCentre) return;
    ringPositions(this.ringCentre[0], this.ringCentre[1], this.camYaw).forEach(([x, z], i) => this.rings[i].position.set(x, 0.14, z));
  }

  /** Which ring the player is standing in, if any. */
  ringAt(): number {
    if (!this.ringCentre) return -1;
    return this.rings.findIndex((r) => Math.hypot(r.position.x - this.pos.x, r.position.z - this.pos.z) < 1.9);
  }

  private finale: ReturnType<typeof createFinale> | null = null;
  private partyUntil = -1;

  /** Lanterns, fireworks and a rainbow, once the last letter has been answered. */
  party() {
    this.partyUntil = this.clock + 30;
    (this.finale ??= createFinale(this.scene)).start();
  }

  setCarry(id: string | null) {
    if ((id ?? '') === this.carriedId) return;
    this.carriedId = id ?? '';
    if (this.carried) this.scene.remove(this.carried);
    this.carried = id ? wordModel(id) : null;
    if (!this.carried) return;
    this.carried.scale.setScalar(0.55);
    this.scene.add(this.carried);
  }

  /** area names and locks: large, so they must not sit in front of the lens */
  private bigSigns: THREE.Sprite[] = [];

  private fadeBigSigns() {
    const at = new THREE.Vector3();
    for (const s of this.bigSigns) {
      const d = s.getWorldPosition(at).distanceTo(this.camera.position);
      s.material.opacity = THREE.MathUtils.clamp((d - 16) / 8, 0, 1);
    }
  }

  /** the player's position as the camera sees it, shared by the foliage shaders */
  private playerInView = { value: new THREE.Vector3() };

  /**
   * Keep the view of the player open: a tree standing between them and the camera shrinks to a
   * sapling, and any leaves still in the way are dithered. (Shadows keep the full height.)
   */
  private seeThrough(mat: THREE.Material, duck: boolean) {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uPlayer = this.playerInView;
      shader.uniforms.uDuck = { value: duck ? 1 : 0 };
      shader.vertexShader = 'uniform vec3 uPlayer;\nuniform float uDuck;\n' + shader.vertexShader.replace('#include <project_vertex>', `
        vec4 placed = instanceMatrix * vec4(transformed, 1.0);
        vec3 root = instanceMatrix[3].xyz;
        vec3 foot = (viewMatrix * vec4(root.x, 1.4, root.z, 1.0)).xyz;
        float nearer = smoothstep(-0.5, 1.8, foot.z - uPlayer.z);
        float aside = abs(foot.x / max(-foot.z, 1.0) - uPlayer.x / -uPlayer.z);
        float k = uDuck * nearer * (1.0 - smoothstep(0.42, 0.6, aside));
        placed.y *= 1.0 - 0.68 * k;
        placed.xz = mix(placed.xz, root.xz, 0.3 * k);
        vec4 mvPosition = modelViewMatrix * placed;
        gl_Position = projectionMatrix * mvPosition;`);
      shader.fragmentShader = 'uniform vec3 uPlayer;\n' + shader.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        vec3 seen = -vViewPosition;
        if (seen.z > uPlayer.z + 1.5 && distance(seen.xy / -seen.z, uPlayer.xy / -uPlayer.z) < 0.22
          && mod(floor(gl_FragCoord.x) + 2.0 * floor(gl_FragCoord.y), 4.0) > 0.5) discard;`);
    };
  }

  private wallMat: THREE.Material | null = null;

  /** Buildings do not duck like trees: the part between the camera and the player is cut open instead, from waist height up. */
  private windowed(mat: THREE.Material) {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uPlayer = this.playerInView;
      shader.vertexShader = 'varying float vHigh;\n' + shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vHigh = (modelMatrix * vec4(transformed, 1.0)).y;');
      shader.fragmentShader = 'uniform vec3 uPlayer;\nvarying float vHigh;\n' + shader.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        vec3 seen = -vViewPosition;
        float off = distance(seen.xy / -seen.z, uPlayer.xy / -uPlayer.z);
        if (vHigh > 1.0 && seen.z > uPlayer.z + 1.5 && (off < 0.13 || (off < 0.2 && mod(floor(gl_FragCoord.x) + 2.0 * floor(gl_FragCoord.y), 4.0) > 0.5))) discard;`);
    };
    return mat;
  }

  private updateCamera(dt: number) {
    this.finale?.update(dt, this.pos);
    this.placeRings();
    this.carried?.position.set(this.pos.x, 2.9 + Math.sin(this.clock * 3) * 0.08, this.pos.z);
    // tall pines hide the ground in the forest: look down a bit more there
    // during the party the camera drops to take in the sky
    const tilt = this.clock < this.partyUntil ? -0.45 : zoneAt(this.pos.x, this.pos.z) === 'forest' ? 0.25 : 0;
    this.lift += (tilt - this.lift) * Math.min(1, dt * 2);
    const pitch = THREE.MathUtils.clamp(this.camPitch + this.lift, 0.22, 1.25);
    const flat = Math.cos(pitch) * this.camDist;
    const want = new THREE.Vector3(
      this.pos.x + Math.sin(this.camYaw) * flat,
      Math.sin(pitch) * this.camDist + 1.5,
      this.pos.z + Math.cos(this.camYaw) * flat,
    );
    const look = new THREE.Vector3(this.pos.x, 1.8, this.pos.z);
    const out = this.glanceAmount();
    if (out > 0) {
      const slide = new THREE.Vector3(0 - this.pos.x, 0, 96 - this.pos.z).multiplyScalar(out);
      want.add(slide);
      look.add(slide);
    }
    this.camera.position.lerp(want, Math.min(1, dt * 9));
    this.camera.lookAt(look);
    this.camera.updateMatrixWorld();
    this.fadeBigSigns();
    this.playerInView.value.set(this.pos.x, 1.4, this.pos.z).applyMatrix4(this.camera.matrixWorldInverse);
  }

  orbit(dx: number, dy: number) {
    this.skipGlance();
    this.camYaw -= dx * 0.006;
    this.camPitch = clamp(this.camPitch + dy * 0.004, 0.18, 1.25);
  }

  zoom(delta: number) { this.skipGlance(); this.camDist = clamp(this.camDist + delta, 7, 30); }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // portrait phones need a wider vertical view to see anything around the player
    this.camera.fov = w < h ? 68 : 52;
    this.camera.updateProjectionMatrix();
  }

  render() { this.renderer.render(this.scene, this.camera); }
}
