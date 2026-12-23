/** Ground painting, shoreline, sea, sky dome and night lights. */
import * as THREE from 'three';
import { ISLAND_RADIUS, SPOT_POS, ZONE_INFO, zoneAt } from './layout';
import { clamp, lerp } from '../core/util';
import type { ZoneId } from '../content/types';

// ---------- noise ----------

const hash = (x: number, z: number) => {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
function noise(x: number, z: number) {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  return lerp(lerp(hash(ix, iz), hash(ix + 1, iz), u), lerp(hash(ix, iz + 1), hash(ix + 1, iz + 1), u), v);
}

/** Outer edge of the flat land; never inside ISLAND_RADIUS so walking is unaffected. */
export function coastRadius(angle: number) {
  const x = Math.cos(angle), z = Math.sin(angle);
  return ISLAND_RADIUS + 0.6 + noise(x * 5 + 9, z * 5 + 9) * 3.2 + noise(x * 17, z * 17) * 1.2;
}

// ---------- paths ----------

export const ROADS: [ZoneId, ZoneId][] = [['harbor', 'village'], ['village', 'farm'], ['village', 'forest'], ['village', 'town'], ['town', 'lighthouse'], ['forest', 'lighthouse']];

/** The bend given to road lines; the map (ui/map.ts) uses it to draw the same curves. */
export const roadWarp = (x: number, z: number): [number, number] =>
  [x + (noise(x * 0.09, z * 0.09) - 0.5) * 3.4, z + (noise(x * 0.09 + 31, z * 0.09) - 0.5) * 3.4];

/** The area whose colour the ground takes here: the zone circles with a ragged border. */
export const groundZoneAt = (x: number, z: number) =>
  zoneAt(x + (noise(x * 0.16, z * 0.16) - 0.5) * 6, z + (noise(x * 0.16 + 57, z * 0.16) - 0.5) * 6);

/** Distance to the nearest road, with a gentle wobble so roads are not ruler-straight. */
export function roadDistance(x: number, z: number) {
  const [wx, wz] = roadWarp(x, z);
  let best = Infinity;
  for (const [a, b] of ROADS) {
    const A = ZONE_INFO[a], B = ZONE_INFO[b];
    const dx = B.x - A.x, dz = B.z - A.z;
    const t = clamp(((wx - A.x) * dx + (wz - A.z) * dz) / (dx * dx + dz * dz), 0, 1);
    best = Math.min(best, Math.hypot(wx - A.x - dx * t, wz - A.z - dz * t));
  }
  return best;
}

// ---------- ground ----------

const GROUND: Record<ZoneId, [number, number]> = {
  harbor: [0xe6cf95, 0xd8bd80],
  village: [0x8ecb55, 0x74b847],
  farm: [0xc9c04e, 0xa9b844],
  forest: [0x3f8a52, 0x2e7048],
  town: [0xc0b4a6, 0xa99d94],
  lighthouse: [0x86ab86, 0x9aa39c],
};

function colourAt(x: number, z: number, out: THREE.Color, tmp: THREE.Color): ZoneId | null {
  // wobble the zone borders so areas blend like real ground
  const zone = groundZoneAt(x, z);
  const patch = noise(x * 0.13 + 3, z * 0.13 + 3), grain = noise(x * 0.8, z * 0.8);
  const [a, b] = zone ? GROUND[zone] : [0x7dbb4e, 0x62a344];
  out.set(a).lerp(tmp.set(b), clamp((patch - 0.35) * 2.6, 0, 1));

  if (zone === 'forest' && noise(x * 0.35, z * 0.35) > 0.62) out.lerp(tmp.set(0x8a6a3c), 0.45);
  if (zone === 'farm' && x < -46 && z < 31 && z > 13) out.lerp(tmp.set(0x9a7440), Math.sin(z * 3.4) > 0 ? 0.75 : 0.3); // ploughed rows

  const road = roadDistance(x, z);
  if (road < 3.1) out.lerp(tmp.set(zone === 'town' ? 0x8f8478 : 0xa8854f), clamp((3.1 - road) * 1.4, 0, 1));
  if (road < 2.1) out.lerp(tmp.set(zone === 'town' ? 0xd9cfbf : 0xe3c58c), clamp((2.1 - road) * 1.8, 0, 1));

  // paved squares
  const square = (cx: number, cz: number, r: number, light: number, dark: number) => {
    const d = Math.hypot(x - cx, z - cz);
    if (d > r) return;
    const ring = Math.floor(d / 1.4), tile = Math.floor((Math.atan2(z - cz, x - cx) + Math.PI) * (ring + 1) * 0.9);
    out.set((ring + tile) % 2 ? light : dark);
    if (d > r - 1.1) out.set(0x8f8478);
  };
  square(...SPOT_POS.fountain, 8.6, 0xe9dcc2, 0xd6c3a1);
  square(-22, -34, 11, 0xd8cfc4, 0xbfb3a6);

  // beach and wet sand
  const d = Math.hypot(x, z);
  const beach = d - (ISLAND_RADIUS - 7 + (noise(x * 0.2, z * 0.2) - 0.5) * 5);
  if (beach > 0) out.lerp(tmp.set(0xf4dfa6), clamp(beach * 0.6, 0, 1));
  const wet = d - coastRadius(Math.atan2(z, x));
  if (wet > -0.6) out.lerp(tmp.set(0xb89c6a), clamp((wet + 0.6) * 0.8, 0, 1));
  out.offsetHSL(0, 0, (grain - 0.5) * 0.07);
  return zone;
}

export function buildGround(high: boolean) {
  const seg = high ? 144 : 96;
  const g = new THREE.PlaneGeometry(200, 200, seg, seg).rotateX(-Math.PI / 2);
  g.deleteAttribute('uv');
  const p = g.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(p.count * 3);
  const zones = new Array<ZoneId | null>(p.count);
  const c = new THREE.Color(), tmp = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    zones[i] = colourAt(x, z, c, tmp);
    c.toArray(colors, i * 3);
    const over = Math.hypot(x, z) - coastRadius(Math.atan2(z, x));
    p.setY(i, over > 0 ? -Math.min(5, over * 1.1) : 0);
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  g.computeVertexNormals();
  // drop the triangles that lie wholly deep under the sea; vertices stay, so zones[i] still lines up
  const index = g.index!.array, kept: number[] = [];
  for (let i = 0; i < index.length; i += 3)
    if (Math.max(p.getY(index[i]), p.getY(index[i + 1]), p.getY(index[i + 2])) > -4.5) kept.push(index[i], index[i + 1], index[i + 2]);
  g.setIndex(kept);
  const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  mesh.receiveShadow = true;
  mesh.name = 'ground';
  return { mesh, zones, base: colors.slice() };
}

// ---------- sea ----------

/** A band of triangles around the island; `radius(angle, ring)` shapes it. */
function annulus(segments: number, rings: number, radius: (angle: number, ring: number) => number, colour: (ring: number) => THREE.Color) {
  const pos: number[] = [], col: number[] = [], index: number[] = [];
  for (let j = 0; j < rings; j++) {
    const c = colour(j);
    for (let i = 0; i <= segments; i++) {
      const a = ((i % segments) / segments) * Math.PI * 2;
      const r = radius(a, j);
      pos.push(Math.cos(a) * r, 0, Math.sin(a) * r);
      col.push(c.r, c.g, c.b);
    }
  }
  for (let j = 0; j < rings - 1; j++)
    for (let i = 0; i < segments; i++) {
      const a = j * (segments + 1) + i, b = a + segments + 1;
      index.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

export function buildSea(high: boolean) {
  const time = { value: 0 };
  const radii = [60, 84, 88, 91, 94, 98, 103, 110, 120, 134, 155, 190, 250, 430];
  const colours = [0x7fe3cf, 0x7fe3cf, 0x72dccd, 0x5fd0cd, 0x4cc2cd, 0x3fb2cc, 0x36a3c8, 0x3096c2, 0x2b8abc, 0x277fb4, 0x2474ac, 0x2269a2, 0x215f98, 0x20588f];
  const water = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  water.onBeforeCompile = (shader) => {
    shader.uniforms.time = time;
    shader.vertexShader = 'uniform float time;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>
      transformed.y += sin(position.x * 0.31 + time * 1.3) * 0.17 + sin(position.z * 0.23 - time) * 0.17 + sin((position.x + position.z) * 0.11 + time * 0.6) * 0.14;`);
  };
  const sea = new THREE.Mesh(annulus(high ? 160 : 72, radii.length, (_, j) => radii[j], (j) => new THREE.Color(colours[j])), water);
  sea.position.y = -1.3;
  sea.name = 'sea';

  // foam hugging the shore, where the beach slope meets the water
  const foamMaterial = (opacity: number) => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity, depthWrite: false });
  const band = (from: number, to: number, opacity: number, wobble: number) => {
    const m = new THREE.Mesh(annulus(high ? 220 : 110, 2, (a, j) => coastRadius(a) + (j ? to + Math.sin(a * 46) * wobble : from), () => new THREE.Color(1, 1, 1)), foamMaterial(opacity));
    m.position.y = -0.92;
    m.name = 'foam';
    return m;
  };
  const foam = [band(0.3, 1.6, 0.85, 0.45), band(2.6, 3.4, 0.35, 0.6)];

  const group = new THREE.Group();
  group.name = 'seaGroup';
  group.add(sea, ...foam);
  return {
    group,
    update(t: number) {
      time.value = t;
      const s = 1 + Math.sin(t * 1.1) * 0.007;
      foam[0].scale.set(s, 1, s);
      const s2 = 1 + Math.sin(t * 1.1 - 1.4) * 0.011;
      foam[1].scale.set(s2, 1, s2);
      (foam[1].material as THREE.MeshBasicMaterial).opacity = 0.22 + Math.sin(t * 1.1) * 0.16;
    },
  };
}

// ---------- sky ----------

export function buildSky() {
  const uniforms = {
    top: { value: new THREE.Color(0x4f9fe8) },
    horizon: { value: new THREE.Color(0xc4e8f6) },
    sunDir: { value: new THREE.Vector3(0, 1, 0) },
    sunColor: { value: new THREE.Color(0xfff2c0) },
    night: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    fog: false,
    vertexShader: `varying vec3 dir;
      void main() { dir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 top, horizon, sunDir, sunColor; uniform float night; varying vec3 dir;
      float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      void main() {
        vec3 d = normalize(dir);
        vec3 c = mix(horizon, top, smoothstep(0.0, 0.35, d.y));
        float s = max(dot(d, sunDir), 0.0);
        c += sunColor * (smoothstep(0.9985, 0.9993, s) * 0.9 + pow(s, 60.0) * 0.35) * (1.0 - night * 0.6);
        vec3 cell = floor(d * 170.0);
        c += night * step(0.996, hash(cell)) * step(0.02, d.y) * (0.5 + 0.5 * hash(cell + 7.0));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(100, 24, 14), material);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  mesh.name = 'sky';
  return { mesh, uniforms };
}

// ---------- night lights ----------

/** Soft additive halos at lamps and windows, visible only after dark. */
export function buildHalos(points: THREE.Vector3[]) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,230,170,0.9)');
  g.addColorStop(0.3, 'rgba(255,190,90,0.35)');
  g.addColorStop(1, 'rgba(255,170,60,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  const material = new THREE.PointsMaterial({
    map: new THREE.CanvasTexture(c), size: 5.5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0,
  });
  const halos = new THREE.Points(new THREE.BufferGeometry().setFromPoints(points), material);
  halos.name = 'halos';
  halos.add(lightPools(points, material));
  return halos;
}

/** Warm light on the ground under lamps and windows: one instanced draw, fading with the halos. */
function lightPools(points: THREE.Vector3[], halo: THREE.PointsMaterial) {
  const spots: THREE.Vector3[] = [];
  for (const p of points) if (p.y < 6 && spots.every((s) => Math.hypot(s.x - p.x, s.z - p.z) > 3)) spots.push(p);
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,150,45,1)');
  g.addColorStop(0.55, 'rgba(255,115,20,0.35)');
  g.addColorStop(1, 'rgba(255,100,0,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  const material = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2,
  });
  const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(7.5, 7.5).rotateX(-Math.PI / 2), material, spots.length);
  const m = new THREE.Matrix4();
  spots.forEach((s, i) => pools.setMatrixAt(i, m.makeTranslation(s.x, 0.11, s.z)));
  pools.computeBoundingSphere();
  pools.name = 'pools';
  // drawn after the halos' own update each frame, so this always sees tonight's strength
  pools.onBeforeRender = () => { material.opacity = halo.opacity * 0.42; };
  return pools;
}

// ---------- rain ----------

/** Slanting streaks that fall by themselves; move the object to follow the player. One draw call. */
export function buildRain(n = 700) {
  const pos = new Float32Array(n * 6), end = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const x = (Math.random() - 0.5) * 60, y = Math.random() * 30, z = (Math.random() - 0.5) * 60;
    pos.set([x, y, z, x, y, z], i * 6);
    end[i * 2 + 1] = 1;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('end', new THREE.BufferAttribute(end, 1));
  const time = { value: 0 };
  const material = new THREE.ShaderMaterial({
    uniforms: { time },
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute float end; uniform float time;
      void main() {
        vec3 p = position;
        p.y = mod(p.y - time * 26.0, 30.0) + end * 1.1;
        p.x += end * 0.18;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: 'void main() { gl_FragColor = vec4(0.86, 0.93, 1.0, 0.55); }',
  });
  const rain = new THREE.LineSegments(g, material);
  rain.frustumCulled = false;
  rain.name = 'rain';
  rain.visible = false;
  rain.onBeforeRender = () => { time.value = (performance.now() / 1000) % 600; };
  return rain;
}
