/** Low-poly building blocks. Every model in the game is generated here: no third-party assets. */
import * as THREE from 'three';

const materials = new Map<number, THREE.MeshLambertMaterial>();
export function mat(color: number | string): THREE.MeshLambertMaterial {
  const key = new THREE.Color(color).getHex();
  let m = materials.get(key);
  if (!m) materials.set(key, (m = new THREE.MeshLambertMaterial({ color: key, flatShading: true })));
  return m;
}

const geos = new Map<string, THREE.BufferGeometry>();
function geo(key: string, make: () => THREE.BufferGeometry) {
  let g = geos.get(key);
  if (!g) geos.set(key, (g = make()));
  return g;
}

export const box = (w: number, h: number, d: number) => geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
export const cyl = (rt: number, rb: number, h: number, s = 8) => geo(`c${rt},${rb},${h},${s}`, () => new THREE.CylinderGeometry(rt, rb, h, s));
export const cone = (r: number, h: number, s = 7) => geo(`n${r},${h},${s}`, () => new THREE.ConeGeometry(r, h, s));
export const ball = (r: number, d = 1) => geo(`s${r},${d}`, () => new THREE.IcosahedronGeometry(r, d));

export function mesh(g: THREE.BufferGeometry, color: number | string, x = 0, y = 0, z = 0, shadow = true): THREE.Mesh {
  const m = new THREE.Mesh(g, mat(color));
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
}

export function group(...children: THREE.Object3D[]) {
  const g = new THREE.Group();
  if (children.length) g.add(...children);
  return g;
}

/** Window panes share one unlit material so they can light up together after dark. */
export const glass = new THREE.MeshBasicMaterial({ color: 0x9fd4ee });
export function glassMesh(g: THREE.BufferGeometry, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(g, glass);
  m.position.set(x, y, z);
  return m;
}

export function house(wall: number, roof: number, w = 6, d = 5) {
  const g = group(
    mesh(box(w, 3.4, d), wall, 0, 1.7, 0),
    mesh(box(1.1, 2, 0.15), 0x6b4226, 0, 1, d / 2),
    glassMesh(box(1, 1, 0.12), -w / 3.2, 2, d / 2),
    glassMesh(box(1, 1, 0.12), w / 3.2, 2, d / 2),
    mesh(box(1.25, 0.16, 0.3), 0x8a5a44, -w / 3.2, 1.45, d / 2),
    mesh(box(1.25, 0.16, 0.3), 0x8a5a44, w / 3.2, 1.45, d / 2),
    mesh(box(w + 0.15, 0.35, d + 0.15), 0x9a8f84, 0, 0.17, 0),
    mesh(box(0.6, 1.6, 0.6), 0x8a5a44, w / 4, 5, -d / 5),
  );
  const top = mesh(cone(Math.hypot(w, d) / 2 + 0.5, 2.4, 4), roof, 0, 4.6, 0);
  top.rotation.y = Math.PI / 4;
  top.scale.set(1, 1, (d / w) * 1.05);
  g.add(top);
  return g;
}

export function stall(awning: number) {
  const g = group(mesh(box(4, 1, 1.8), 0x9c6b43, 0, 0.5, 0));
  for (const x of [-1.9, 1.9]) for (const z of [-0.8, 0.8]) g.add(mesh(cyl(0.09, 0.09, 3), 0x6b4226, x, 1.5, z));
  for (let i = 0; i < 6; i++) g.add(mesh(box(0.72, 0.16, 2.5), i % 2 ? 0xfff6e5 : awning, -1.8 + i * 0.72, 3.05, 0));
  for (let i = 0; i < 7; i++) g.add(mesh(ball(0.22, 0), [0xe8484a, 0xf2a93b, 0x7cb342][i % 3], -1.4 + i * 0.47, 1.18, 0.2));
  return g;
}

export function lamp() {
  const g = group(mesh(cyl(0.1, 0.14, 3.2), 0x3a3f4b, 0, 1.6, 0));
  const glow = new THREE.Mesh(ball(0.32, 1), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
  glow.position.y = 3.4;
  glow.name = 'glow';
  g.add(glow);
  return g;
}

export function crate() {
  return group(mesh(box(1.2, 1.2, 1.2), 0xb07d48, 0, 0.6, 0), mesh(box(1.25, 0.18, 1.25), 0x7a5230, 0, 0.6, 0));
}

export function boat() {
  const g = group(mesh(box(3, 1.1, 7), 0x9a4b3c, 0, 0.3, 0), mesh(box(2.5, 0.3, 6.2), 0xd9a066, 0, 0.95, 0));
  const bow = mesh(cone(1.5, 2.2, 4), 0x9a4b3c, 0, 0.3, 4.4);
  bow.rotation.x = Math.PI / 2;
  g.add(bow, mesh(cyl(0.12, 0.12, 6), 0x6b4226, 0, 3.8, 0), mesh(box(0.1, 3.2, 2.6), 0xfff6e5, 0, 4.6, 1.4));
  return g;
}

export function fence(length: number) {
  const g = group(mesh(box(length, 0.14, 0.12), 0xc79a63, 0, 0.75, 0), mesh(box(length, 0.14, 0.12), 0xc79a63, 0, 0.4, 0));
  for (let i = 0; i <= length; i += 1.5) g.add(mesh(box(0.18, 1, 0.18), 0x9c6b43, i - length / 2, 0.5, 0));
  return g;
}

export function barn() {
  const g = house(0xb4433a, 0x5a4a42, 8, 6);
  g.add(mesh(box(2.6, 2.6, 0.2), 0xfff6e5, 0, 1.3, 3.02), mesh(box(2.2, 2.3, 0.24), 0x8c2f28, 0, 1.15, 3.04));
  return g;
}

export function clockTower() {
  const g = group(mesh(box(3.6, 11, 3.6), 0xd8c3a0, 0, 5.5, 0), mesh(cone(3, 3.4, 4), 0x40618c, 0, 12.7, 0));
  g.children[1].rotation.y = Math.PI / 4;
  const face = mesh(cyl(1.1, 1.1, 0.15, 24), 0xfffbe8, 0, 9, 1.85);
  face.rotation.x = Math.PI / 2;
  g.add(face, mesh(box(0.1, 0.8, 0.08), 0x222222, 0, 9.35, 1.95), mesh(box(0.55, 0.1, 0.08), 0x222222, 0.22, 9, 1.95));
  return g;
}

export function columnsHall(wall: number, roof: number) {
  const g = group(mesh(box(9, 0.5, 6.5), 0xb8ae9c, 0, 0.25, 0), mesh(box(8, 4, 5), wall, 0, 2.5, -0.3), mesh(box(9, 0.6, 6.5), roof, 0, 4.8, 0));
  for (const x of [-3.6, -1.6, 1.6, 3.6]) g.add(mesh(cyl(0.3, 0.34, 4), 0xf2ede2, x, 2.5, 2.7));
  const gable = mesh(cone(4.6, 1.8, 4), roof, 0, 6, 0);
  gable.rotation.y = Math.PI / 4;
  gable.scale.set(1, 1, 0.7);
  g.add(gable, mesh(box(1.6, 2.6, 0.2), 0x6b4226, 0, 1.8, 2.25));
  return g;
}

export function lighthouseModel() {
  const g = group();
  for (let i = 0; i < 6; i++) g.add(mesh(cyl(2.4 - i * 0.22, 2.62 - i * 0.22, 2.6, 12), i % 2 ? 0xe8544a : 0xfff6e5, 0, 1.3 + i * 2.6, 0));
  const lantern = new THREE.Mesh(cyl(1.1, 1.1, 1.6, 10), new THREE.MeshBasicMaterial({ color: 0xffe38a }));
  lantern.position.y = 16.4;
  g.add(lantern, mesh(cone(1.7, 1.6, 10), 0x40618c, 0, 18, 0));
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(3, 26, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false }),
  );
  beam.rotation.z = Math.PI / 2;
  beam.position.set(13, 0, 0);
  const pivot = group(beam);
  pivot.position.y = 16.4;
  pivot.name = 'beam';
  g.add(pivot);
  return g;
}

export function well() {
  const g = group(mesh(cyl(1.2, 1.2, 1, 10), 0x9a9a94, 0, 0.5, 0), mesh(cyl(0.9, 0.9, 1.02, 10), 0x29506b, 0, 0.52, 0));
  for (const x of [-1, 1]) g.add(mesh(box(0.18, 2.4, 0.18), 0x6b4226, x, 1.7, 0));
  g.add(mesh(cone(1.7, 1, 4), 0xb4533f, 0, 3.3, 0));
  return g;
}

export function fountain() {
  return group(
    mesh(cyl(3, 3.2, 0.7, 16), 0xcfc8ba, 0, 0.35, 0), mesh(cyl(2.6, 2.6, 0.74, 16), 0x5ec2d6, 0, 0.37, 0),
    mesh(cyl(0.4, 0.55, 2, 10), 0xcfc8ba, 0, 1.6, 0), mesh(cyl(1.2, 0.5, 0.4, 12), 0xcfc8ba, 0, 2.7, 0),
    mesh(ball(0.45, 1), 0x9fe3f0, 0, 3.2, 0),
  );
}

export function bench() {
  return group(mesh(box(2.4, 0.2, 0.8), 0xa9713f, 0, 0.6, 0), mesh(box(2.4, 0.7, 0.16), 0xa9713f, 0, 1.15, -0.36),
    mesh(box(0.18, 0.6, 0.7), 0x3a3f4b, -1, 0.3, 0), mesh(box(0.18, 0.6, 0.7), 0x3a3f4b, 1, 0.3, 0));
}

export function campfire() {
  const g = group();
  for (let i = 0; i < 7; i++) g.add(mesh(ball(0.3, 0), 0x8b8b86, Math.cos(i * 0.9) * 0.9, 0.15, Math.sin(i * 0.9) * 0.9));
  const flame = new THREE.Mesh(cone(0.5, 1.2, 6), new THREE.MeshBasicMaterial({ color: 0xff8a2a }));
  flame.position.y = 0.7;
  flame.name = 'flame';
  g.add(flame, mesh(cyl(0.13, 0.13, 1.4), 0x6b4226, 0, 0.15, 0));
  g.children.at(-1)!.rotation.z = Math.PI / 2;
  return g;
}

export function bridge() {
  const g = group();
  for (let i = 0; i < 9; i++) g.add(mesh(box(0.7, 0.2, 3), 0x8d6240, -3.2 + i * 0.8, 0.25 + Math.sin((i / 8) * Math.PI) * 0.6, 0));
  for (const z of [-1.5, 1.5]) g.add(mesh(box(7, 0.14, 0.14), 0x6b4226, 0, 1.6, z));
  return g;
}

export function stoneCircle() {
  const g = group();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const s = mesh(box(0.9, 2.4 + (i % 3) * 0.5, 0.6), 0x8f96a3, Math.cos(a) * 3.6, 1.2, Math.sin(a) * 3.6);
    s.rotation.y = -a + Math.PI / 2;
    g.add(s);
  }
  return g;
}

export function plant(stage: number, thirsty: boolean) {
  const leaf = thirsty ? 0xa89548 : 0x58a84a;
  const bloom = thirsty ? 0x9b8f7a : [0xffffff, 0xffffff, 0xffd24a, 0xff7aa2, 0xb38cff][stage];
  const h = 0.25 + stage * 0.2;
  const g = group(mesh(cyl(0.05, 0.07, h, 5), leaf, 0, h / 2, 0, false), mesh(ball(0.14, 0), leaf, 0.12, h * 0.5, 0, false));
  if (stage >= 2) g.add(mesh(ball(0.12 + stage * 0.035, 0), bloom, 0, h + 0.08, 0, false));
  if (thirsty) g.rotation.z = 0.35;
  return g;
}

/** Sprite drawing an emoji and/or short text; `grey` removes all colour until the word is restored. */
export function sprite(text: string, opts: { grey?: boolean; size?: number; bubble?: boolean; font?: number } = {}) {
  const c = document.createElement('canvas');
  const wide = !opts.bubble;
  c.width = wide ? 512 : 256;
  c.height = wide ? 128 : 256;
  const x = c.getContext('2d')!;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  if (opts.bubble) {
    x.fillStyle = 'rgba(255,255,255,0.85)';
    x.beginPath();
    x.arc(128, 128, 118, 0, Math.PI * 2);
    x.fill();
    x.font = `${opts.font ?? 140}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
    x.fillStyle = '#333';
    x.fillText(text, 128, 138);
  } else {
    x.font = `800 ${opts.font ?? 56}px system-ui, sans-serif`;
    x.lineWidth = 12;
    x.strokeStyle = 'rgba(20,28,45,0.85)';
    x.strokeText(text, 256, 64);
    x.fillStyle = '#fff';
    x.fillText(text, 256, 64);
  }
  if (opts.grey) {
    const d = x.getImageData(0, 0, c.width, c.height);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = d.data[i] * 0.3 + d.data[i + 1] * 0.59 + d.data[i + 2] * 0.11;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v * 0.72;
    }
    x.putImageData(d, 0, 0);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  const size = opts.size ?? 2;
  s.scale.set(size, wide ? size / 4 : size, 1);
  return s;
}

export function disposeSprite(s: THREE.Sprite) {
  s.material.map?.dispose();
  s.material.dispose();
}
