/** Signboards standing round the island. The fog left a mistake on each; mended, it shows the right sentence. */
import * as THREE from 'three';
import * as kit from './kit';
import { ZONE_INFO } from './layout';
import type { ZoneId } from '../content/types';

export interface SignPost { id: string; zone: ZoneId; broken: string; right: string }
interface Spot extends SignPost { x: number; z: number; fixed: boolean; board: THREE.Sprite | null; drawn: boolean }

const W = 384, H = 192;

function lines(x: CanvasRenderingContext2D, text: string, width: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && x.measureText(next).width > width) { out.push(line); line = word; } else line = next;
  }
  return [...out, line];
}

/** A board with its sentence written on it: grey and marked while broken, warm wood once mended. */
function boardTexture(text: string, fixed: boolean) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d')!;
  x.fillStyle = fixed ? '#f6e2b3' : '#b9b6c2';
  x.strokeStyle = fixed ? '#8a5a2b' : '#6f6c7a';
  x.lineWidth = 10;
  x.beginPath();
  x.roundRect(8, 8, W - 16, H - 16, 18);
  x.fill();
  x.stroke();
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillStyle = fixed ? '#3b2a20' : '#55525f';
  let size = 40, rows: string[] = [];
  // shrink until the sentence fits on three rows
  for (; size >= 20; size -= 4) {
    x.font = `700 ${size}px system-ui, sans-serif`;
    rows = lines(x, text, W - 56);
    if (rows.length <= 3) break;
  }
  const top = H / 2 - ((rows.length - 1) * size * 1.15) / 2 + (fixed ? 0 : 20);
  rows.forEach((row, i) => x.fillText(row, W / 2, top + i * size * 1.15));
  if (!fixed) {
    // somebody who does not know the right sentence must not take this one for it
    x.fillStyle = '#b3352b';
    x.fillRect(12, 12, W - 24, 38);
    x.fillStyle = '#fff';
    x.font = '700 26px system-ui, sans-serif';
    x.fillText('✗ CÂU SAI, SỬA GIÚP', W / 2, 32);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class SignField {
  readonly group = new THREE.Group();
  private spots: Spot[] = [];

  /** `free` says whether a spot of ground is clear of buildings, word-things and pages. */
  constructor(list: readonly SignPost[], fixed: ReadonlySet<string>, free: (x: number, z: number) => boolean) {
    const inZone: Partial<Record<ZoneId, number>> = {};
    const total: Partial<Record<ZoneId, number>> = {};
    for (const s of list) total[s.zone] = (total[s.zone] ?? 0) + 1;
    for (const s of list) {
      const i = (inZone[s.zone] = (inZone[s.zone] ?? 0) + 1) - 1, n = total[s.zone]!;
      const zone = ZONE_INFO[s.zone];
      let x = zone.x, z = zone.z;
      // past the first eighty, the whole zone is searched: a board inside a wall can never be mended
      for (let tries = 0; tries < 400; tries++) {
        const a = (i / n) * Math.PI * 2 + zone.z * 0.07 + tries * 0.37;
        const r = tries < 80 ? zone.r * (0.46 + (i % 3) * 0.14) + (tries % 5) * 1.1 : 3 + ((tries * 0.73) % (zone.r - 5));
        x = zone.x + Math.cos(a) * r;
        z = zone.z + Math.sin(a) * r;
        if (Math.hypot(x - zone.x, z - zone.z) < zone.r - 2 && free(x, z) && this.spots.every((o) => Math.hypot(x - o.x, z - o.z) > 4)) break;
      }
      this.spots.push({ ...s, x, z, fixed: fixed.has(s.id), board: null, drawn: false });
    }
    const posts = new THREE.InstancedMesh(kit.cyl(0.11, 0.14, 2.1, 6), kit.mat(0x7a6246), this.spots.length);
    const m = new THREE.Matrix4();
    this.spots.forEach((s, i) => posts.setMatrixAt(i, m.makeTranslation(s.x, 1.05, s.z)));
    posts.castShadow = true;
    posts.computeBoundingSphere();
    this.group.add(posts);
  }

  private draw(s: Spot) {
    if (s.board) {
      s.board.material.map?.dispose();
      s.board.material.map = boardTexture(s.fixed ? s.right : s.broken, s.fixed);
      s.board.material.needsUpdate = true;
    } else {
      s.board = new THREE.Sprite(new THREE.SpriteMaterial({ map: boardTexture(s.fixed ? s.right : s.broken, s.fixed), transparent: true }));
      s.board.scale.set(2.8, 1.4, 1);
      s.board.position.set(s.x, 2.55, s.z);
      this.group.add(s.board);
    }
    s.drawn = true;
  }

  /** Boards are drawn only near the player, and forgotten again far away: 48 textures would be a lot for a phone. */
  /** hidden until the player has learned to walk and talk: a new player reads them as the thing to do */
  shown = true;

  update(px: number, pz: number) {
    for (const s of this.spots) {
      const d = Math.hypot(s.x - px, s.z - pz);
      if (d < 30 && !s.drawn) this.draw(s);
      if (d > 55 && s.board) {
        this.group.remove(s.board);
        s.board.material.map?.dispose();
        s.board.material.dispose();
        s.board = null;
        s.drawn = false;
      }
      if (s.board) s.board.visible = d < 24;
    }
  }

  /** Brings the boards in line with the save: a sign mended anywhere is mended here. */
  setFixed(fixed: ReadonlySet<string>): string[] {
    const changed: string[] = [];
    for (const s of this.spots) {
      if (s.fixed === fixed.has(s.id)) continue;
      s.fixed = fixed.has(s.id);
      if (s.drawn) this.draw(s);
      changed.push(s.id);
    }
    return changed;
  }

  /** the broken sign within reach, if any */
  near(px: number, pz: number): string | null {
    if (!this.shown) return null;
    const d = (s: Spot) => Math.hypot(s.x - px, s.z - pz);
    return this.spots.filter((s) => !s.fixed && d(s) < 2.8).sort((a, b) => d(a) - d(b))[0]?.id ?? null;
  }

  positions() { return this.spots.map((s) => ({ id: s.id, zone: s.zone, x: s.x, z: s.z, fixed: s.fixed })); }
}
