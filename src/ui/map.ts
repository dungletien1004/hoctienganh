/**
 * The island as a hand-drawn chart, painted on a 2D canvas. Coast, roads, area borders and spot
 * positions come from the same functions the 3D world is built with, so the two always agree.
 */
import './map.css';
import { ZONES, type ZoneId } from '../content/types';
import { openZones } from '../game/rules';
import { mulberry32 } from '../core/util';
import { ISLAND_RADIUS, SPOT_POS, ZONE_INFO, wordsTo, zoneAt } from '../world/layout';
import { ARCADE } from '../world/landmarks';
import { coastRadius, groundZoneAt, roadDistance, roadWarp, ROADS } from '../world/scenery';
import { h, modal } from './dom';
import type { Ctx } from './context';
import { LEVEL_NAMES } from './panels';

type G = CanvasRenderingContext2D;
type Pt = [number, number];

/** half of the side of the chart, in world units: the outermost sea stacks still fit */
const HALF = 99;
const INK = '#4a3628', PAPER = '#fbf1d8';
const SERIF = 'Cambria, "Palatino Linotype", Georgia, serif';
const WASH: Record<ZoneId, [number, number, number]> = {
  harbor: [236, 208, 146], village: [160, 204, 104], farm: [222, 198, 90],
  forest: [86, 148, 96], town: [208, 192, 172], lighthouse: [150, 186, 160],
};

// ---------- shapes ----------

function path(g: G, pts: readonly Pt[], close = true) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  if (close) g.closePath();
}

/** fill, then ink the outline */
function inked(g: G, fill: string, width = 0.45, stroke = INK) {
  g.fillStyle = fill;
  g.fill();
  g.lineWidth = width;
  g.strokeStyle = stroke;
  g.stroke();
}

function poly(g: G, fill: string, ...n: number[]) {
  const pts: Pt[] = [];
  for (let i = 0; i < n.length; i += 2) pts.push([n[i], n[i + 1]]);
  path(g, pts);
  inked(g, fill);
}

const rect = (g: G, fill: string, x: number, y: number, w: number, h_: number) => { g.beginPath(); g.rect(x, y, w, h_); inked(g, fill); };
const disc = (g: G, fill: string, x: number, y: number, r: number, width = 0.45) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); inked(g, fill, width); };
const oval = (g: G, fill: string, x: number, y: number, rx: number, ry: number, stroke = INK) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); inked(g, fill, 0.45, stroke); };
const line = (g: G, color: string, width: number, ...n: number[]) => {
  g.beginPath();
  g.moveTo(n[0], n[1]);
  for (let i = 2; i < n.length; i += 2) g.lineTo(n[i], n[i + 1]);
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
};

// ---------- pictures: each stands on (0, 0), about as big as the thing on the island ----------

type Draw = (g: G) => void;

const house = (wall: string, roof: string, w = 7): Draw => (g) => {
  rect(g, wall, -w / 2, -3.6, w, 3.8);
  poly(g, roof, -w / 2 - 1, -3.4, 0, -7.4, w / 2 + 1, -3.4);
  rect(g, '#6b4226', -0.9, -2.2, 1.8, 2.4);
  rect(g, '#bfe3f2', -w / 2 + 0.8, -2.6, 1.4, 1.3);
  rect(g, '#bfe3f2', w / 2 - 2.2, -2.6, 1.4, 1.3);
};
const hall = (wall: string, roof: string): Draw => (g) => {
  rect(g, wall, -4.6, -4.6, 9.2, 4.8);
  poly(g, roof, -5.6, -4.4, 0, -8, 5.6, -4.4);
  for (let x = -3.4; x <= 3.5; x += 2.25) line(g, '#fffaf0', 0.9, x, -3.8, x, -0.4);
};
const tall = (wall: string, roof: string, ht: number): Draw => (g) => {
  rect(g, wall, -1.8, -ht, 3.6, ht + 0.2);
  poly(g, roof, -2.4, -ht, 0, -ht - 3.2, 2.4, -ht);
  for (let y = -ht + 1.2; y < -2; y += 2.4) rect(g, '#bfe3f2', -0.7, y, 1.4, 1.2);
};
const clock: Draw = (g) => {
  tall('#e8d5a8', '#40618c', 10)(g);
  disc(g, '#fffaf0', 0, -8, 1.4);
  line(g, INK, 0.4, 0, -9, 0, -8, 0.8, -8);
};
const chapel: Draw = (g) => {
  house('#fff6e5', '#e8743b', 7.5)(g);
  rect(g, '#f6e3b4', -5.4, -8, 3, 8.2);
  poly(g, '#e8743b', -6, -8, -3.9, -12.4, -1.8, -8);
  line(g, INK, 0.5, -3.9, -13.8, -3.9, -12.2);
  line(g, INK, 0.5, -4.6, -13.2, -3.2, -13.2);
};
const barn: Draw = (g) => {
  poly(g, '#c4473a', -5, 0.2, -5, -4, -3, -7, 0, -8, 3, -7, 5, -4, 5, 0.2);
  rect(g, '#fff6e5', -2, -3.4, 4, 3.6);
  line(g, '#c4473a', 0.6, -2, -3.4, 2, 0.2);
  line(g, '#c4473a', 0.6, 2, -3.4, -2, 0.2);
};
const windmill: Draw = (g) => {
  poly(g, '#fff6e5', -3, 0.2, -1.8, -7.5, 1.8, -7.5, 3, 0.2);
  poly(g, '#c4473a', -2.3, -7.3, 0, -10, 2.3, -7.3);
  for (let i = 0; i < 4; i++) {
    g.save();
    g.translate(0, -7);
    g.rotate(i * Math.PI / 2 + 0.7);
    rect(g, '#fff0cf', 0, -0.3, 6, 1.7);
    line(g, INK, 0.45, 0, -0.3, 6.4, -0.3);
    g.restore();
  }
  disc(g, '#c4473a', 0, -7, 0.9);
};
const silo: Draw = (g) => {
  rect(g, '#d8d2c4', -2, -6.5, 4, 6.7);
  g.beginPath();
  g.arc(0, -6.5, 2.2, Math.PI, 0);
  g.closePath();
  inked(g, '#c4473a');
  line(g, INK, 0.3, -2, -3.4, 2, -3.4);
};
const lighthouse: Draw = (g) => {
  g.fillStyle = 'rgba(255,226,130,.55)';
  for (const s of [-1, 1]) { path(g, [[0, -14.5], [s * 15, -18.5], [s * 15, -10.5]]); g.fill(); }
  oval(g, '#b7b0a4', 0, 0, 5.4, 1.9);
  poly(g, '#fffaf0', -3, 0, -1.9, -12.5, 1.9, -12.5, 3, 0);
  poly(g, '#d9483f', -2.7, -3, -2.45, -5.8, 2.45, -5.8, 2.7, -3);
  poly(g, '#d9483f', -2.25, -8.2, -2.05, -10.6, 2.05, -10.6, 2.25, -8.2);
  rect(g, '#ffd966', -1.6, -15.5, 3.2, 3);
  poly(g, '#d9483f', -2.4, -15.3, 0, -18.4, 2.4, -15.3);
};
const stall = (cloth: string): Draw => (g) => {
  line(g, INK, 0.5, -2.4, 0, -2.4, -3);
  line(g, INK, 0.5, 2.4, 0, 2.4, -3);
  rect(g, '#b07d48', -2.6, -1.4, 5.2, 1.6);
  poly(g, cloth, -3.2, -2.8, -2.2, -4.8, 2.2, -4.8, 3.2, -2.8);
  for (const x of [-1.1, 1.1]) line(g, '#fffaf0', 0.8, x * 0.8, -4.6, x, -3);
};
const fountain: Draw = (g) => {
  oval(g, '#c9c2b2', 0, 0, 3.8, 1.9);
  oval(g, '#7fd0e4', 0, -0.2, 2.9, 1.3);
  rect(g, '#c9c2b2', -0.6, -3, 1.2, 2.8);
  g.strokeStyle = '#3a9fc0';
  g.lineWidth = 0.55;
  g.beginPath(); g.moveTo(-2.2, -1.4); g.quadraticCurveTo(-1.6, -5.4, 0, -3.4); g.quadraticCurveTo(1.6, -5.4, 2.2, -1.4); g.stroke();
};
const well: Draw = (g) => {
  rect(g, '#b8b0a2', -1.6, -1.6, 3.2, 1.8);
  line(g, INK, 0.45, -1.4, -1.6, -1.4, -3.4);
  line(g, INK, 0.45, 1.4, -1.6, 1.4, -3.4);
  poly(g, '#8a4f3d', -2.2, -3.2, 0, -5, 2.2, -3.2);
};
const gate = (stone: string, roof: string): Draw => (g) => {
  for (const x of [-4.6, 4.6]) { rect(g, stone, x - 1.4, -6, 2.8, 6.2); poly(g, roof, x - 2, -5.8, x, -9, x + 2, -5.8); }
  rect(g, stone, -3.4, -6, 6.8, 1.8);
};
const cabin: Draw = (g) => {
  house('#9c6b43', '#5e8a4a', 7)(g);
  for (const y of [-2.8, -1.4]) line(g, '#6b4226', 0.3, -3.5, y, -1.2, y);
};
const greatTree: Draw = (g) => {
  poly(g, '#7a5236', -2.4, 0.4, -1.2, -6, 1.2, -6, 2.4, 0.4);
  for (const [x, y, r, c] of [[-4, -8.5, 4, '#3f8f4f'], [4.2, -8.8, 3.8, '#2f7d5a'], [0, -12, 5.2, '#4a9a52'], [1, -15.5, 3.2, '#7cb342']] as const) disc(g, c, x, y, r);
  for (const [x, y] of [[-3, -9], [2, -13], [4, -8]]) disc(g, '#ffd966', x, y, 0.7, 0.25);
};
const mushroom = (s: number): Draw => (g) => {
  rect(g, '#fff6e5', -0.8 * s, -3 * s, 1.6 * s, 3.2 * s);
  g.beginPath();
  g.ellipse(0, -2.8 * s, 3 * s, 2.6 * s, 0, Math.PI, 0);
  g.closePath();
  inked(g, '#d9483f');
  for (const [x, y] of [[-1.4, -3.7], [0.8, -4.4], [1.8, -3.4]]) disc(g, '#fff6e5', x * s, y * s, 0.4 * s, 0.2);
};
const campfire: Draw = (g) => {
  line(g, '#6b4226', 0.9, -2, 0.3, 2, -0.5);
  line(g, '#6b4226', 0.9, -2, -0.5, 2, 0.3);
  poly(g, '#ff9b30', -1.4, -0.4, -0.6, -2.4, 0, -1.6, 0.6, -4, 1.5, -0.4);
};
const bridge: Draw = (g) => {
  g.save();
  g.rotate(-0.4);
  g.beginPath();
  g.moveTo(-4.4, 0.6); g.quadraticCurveTo(0, -3.4, 4.4, 0.6); g.lineTo(4.4, 2); g.quadraticCurveTo(0, -1.4, -4.4, 2);
  g.closePath();
  inked(g, '#b07d48');
  for (let x = -3; x <= 3; x += 1.5) line(g, INK, 0.3, x, -1.2 + x * x * 0.12, x, -2.6 + x * x * 0.12);
  g.restore();
};
const stones: Draw = (g) => {
  oval(g, 'rgba(255,250,240,.35)', 0, -0.6, 4.6, 2.6, 'rgba(74,54,40,.35)');
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + 0.3, x = Math.cos(a) * 3.8, y = Math.sin(a) * 2.2 - 0.6;
    rect(g, '#a2a9b4', x - 0.6, y - 2.2, 1.2, 2.4);
  }
};
const rockArch: Draw = (g) => {
  g.beginPath();
  g.arc(0, 0.2, 6, Math.PI, 0);
  g.lineTo(3.4, 0.2);
  g.arc(0, 0.2, 3.4, 0, Math.PI, true);
  g.closePath();
  inked(g, '#949baa');
};
const wreck: Draw = (g) => {
  poly(g, '#8a5a3c', -5, -1.4, 4.4, -0.2, 2.6, 1.8, -3.4, 1);
  line(g, INK, 0.6, -0.6, -0.8, 2.6, -7.5);
  poly(g, '#e6dfcc', 1, -4.4, 2.5, -7, 4.6, -3.6);
};
const stack = (s: number): Draw => (g) => {
  oval(g, 'rgba(255,255,255,.85)', 0, 0.2, 3.8 * s, 1.3 * s, 'rgba(255,255,255,.4)');
  poly(g, '#8f96a3', -2.6 * s, 0, -0.6 * s, -7.5 * s, 0.6 * s, -4.4 * s, 1.4 * s, -6 * s, 2.8 * s, 0);
};
/** a ledge of grey rock with a face that drops away */
const cliff: Draw = (g) => {
  poly(g, '#8f96a3', -5, 1.6, -3.8, -3.2, 3.6, -3.8, 5.2, 1.6);
  poly(g, '#b9c0c9', -3.8, -3.2, -1.6, -5, 2, -5.2, 3.6, -3.8);
  for (const x of [-2, 1.4]) line(g, INK, 0.35, x, -3, x - 0.6, 1);
};
/** the same ledge with water pouring over it into the stream */
const falls: Draw = (g) => {
  cliff(g);
  rect(g, '#72c7dd', -1.3, -4.6, 2.6, 6.2);
  for (const x of [-0.5, 0.6]) line(g, '#fff', 0.4, x, -4, x, 0.6);
  for (const x of [-1.6, 0, 1.6]) disc(g, '#f4fdff', x, 1.6, 0.9, 0.2);
};
/** the game corner: striped booth under a great die */
const gameBooth: Draw = (g) => {
  rect(g, '#4a3670', -4, -4, 8, 4.2);
  rect(g, '#fff6e5', -3.4, -1.8, 6.8, 2);
  for (let i = 0; i < 6; i++) rect(g, i % 2 ? '#f2c14e' : '#7a4fb5', -4.8 + i * 1.6, -5.6, 1.6, 2);
  g.save();
  g.translate(0, -8.4);
  g.rotate(0.2);
  rect(g, '#fffaf0', -2.4, -2.4, 4.8, 4.8);
  for (const [x, y] of [[-1.2, -1.2], [1.2, -1.2], [0, 0], [-1.2, 1.2], [1.2, 1.2]]) disc(g, '#d9483f', x, y, 0.55, 0.15);
  g.restore();
};
const warehouse: Draw = (g) => { house('#d98a4f', '#2f6fa8', 9)(g); };
const crane: Draw = (g) => {
  line(g, '#6b4226', 1.1, -1.2, 0, 0, -10, 1.2, 0);
  line(g, '#6b4226', 0.9, -2.4, -9.6, 6, -9.6);
  line(g, INK, 0.3, 5.6, -9.6, 5.6, -4.6);
  rect(g, '#b07d48', 4.4, -4.6, 2.4, 2.2);
  poly(g, '#2f6fa8', -1, -10, 0, -12, 1, -10);
};
const ship: Draw = (g) => {
  oval(g, 'rgba(255,255,255,.7)', 0, 0.6, 9, 1.6, 'rgba(255,255,255,0)');
  for (const [x, ht] of [[-2.2, 11], [2.6, 9]]) {
    line(g, '#6b4226', 0.6, x, -2, x, -ht - 1);
    poly(g, '#fff6e5', x - 2.8, -ht + 0.6, x + 2.8, -ht + 0.6, x + 2.2, -3.6, x - 2.2, -3.6);
    line(g, '#d9483f', 1, x, -ht + 1, x, -4);
    poly(g, '#d9483f', x, -ht - 1, x + 2.4, -ht - 0.4, x, -ht + 0.2);
  }
  poly(g, '#8a4236', -7.5, -3, 7.5, -3, 5.4, 0.8, -5.4, 0.8);
  line(g, '#f2c14e', 0.6, -7, -1.9, 7, -1.9);
};
const boat = (color: string): Draw => (g) => {
  poly(g, color, -3.2, -1.4, 3.2, -1.4, 2, 0.8, -2, 0.8);
  line(g, '#fffaf0', 0.45, -2.6, -0.6, 2.6, -0.6);
};
const umbrella = (color: string): Draw => (g) => {
  line(g, INK, 0.35, 0, 0, 0, -3);
  g.beginPath();
  g.arc(0, -2.8, 2.3, Math.PI, 0);
  g.closePath();
  inked(g, color);
};
const pine = (color: string): Draw => (g) => {
  line(g, '#6b4a32', 0.9, 0, 0, 0, -1.2);
  poly(g, color, -2.3, -0.8, -0.9, -3, -1.6, -2.9, 0, -6, 1.6, -2.9, 0.9, -3, 2.3, -0.8);
};
const round = (color: string): Draw => (g) => {
  line(g, '#6b4a32', 0.9, 0, 0, 0, -1.6);
  disc(g, color, 0, -3.2, 2.2);
  g.fillStyle = 'rgba(255,255,255,.3)';
  g.beginPath(); g.arc(-0.6, -3.9, 0.8, 0, 7); g.fill();
};
const palm: Draw = (g) => {
  g.strokeStyle = '#8a6a44'; g.lineWidth = 0.9;
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-0.4, -3, 1, -5); g.stroke();
  for (const [x, y] of [[-3, -0.2], [-2.2, -2.4], [0.4, -3], [2.6, -2], [3, 0.4]]) {
    g.beginPath(); g.moveTo(1, -5); g.quadraticCurveTo(1 + x * 0.5, -5.6 + y, 1 + x, -4.6 + y * 0.6);
    g.strokeStyle = '#3f9247'; g.lineWidth = 1.1; g.stroke();
  }
};

// ---------- what stands where (mirrors world.ts and landmarks.ts) ----------

const at = (spot: keyof typeof SPOT_POS, dx = 0, dz = 0): Pt => [SPOT_POS[spot][0] + dx, SPOT_POS[spot][1] + dz];

interface Mark { p: Pt; draw: Draw; /** English name; higher rank is placed first and survives on small screens */ name?: string; rank?: number; /** how far the picture reaches up, so lettering can stay off it */ tall?: number; /** half its width */ half?: number; }

const MARKS: Mark[] = [
  // harbor
  { p: [-17, 93], draw: ship, tall: 12, half: 9 }, { p: [8, 91], draw: boat('#2f6fa8') }, { p: [25, 87], draw: boat('#f2a93b') }, { p: at('boat', 6, 1), draw: boat('#d9483f') },
  { p: [0, 79], draw: gate('#fff6e5', '#2f6fa8'), tall: 9, name: 'Dock', rank: 6 }, { p: [-16, 57], draw: crane, tall: 12, half: 5 }, { p: [19, 65], draw: warehouse, half: 6, name: 'Warehouse', rank: 2 },
  { p: at('fish_stall', 0, -1), draw: stall('#3f88c5'), name: 'Fish Stall', rank: 3 }, { p: [-19, 70], draw: umbrella('#2f6fa8') }, { p: [-16, 47], draw: umbrella('#d9483f') }, { p: [16, 48], draw: umbrella('#f2a93b') },
  // village
  { p: at('fountain', 0, 1), draw: fountain, tall: 5, name: 'Fountain', rank: 7 }, { p: [9.5, 0], draw: chapel, tall: 13, name: 'Chapel', rank: 4 },
  { p: at('cafe', -3, -1), draw: house('#f3d9b1', '#8a5a9e', 8), name: 'Café', rank: 5 }, { p: at('red_house', -2, 4), draw: house('#f0a08a', '#b8433a') },
  { p: at('blue_house', 3, -1), draw: house('#bcd9ee', '#3f6fa8') }, { p: [-15.5, 2], draw: house('#fbe3a2', '#e8743b', 6) }, { p: [13, 34], draw: house('#d9ecc2', '#c4573f', 6) },
  { p: at('market_stall', 1, -1), draw: stall('#e8544a'), name: 'Market', rank: 4 }, { p: at('well', 0, -1), draw: well, tall: 5, name: 'Well', rank: 2 },
  { p: ARCADE, draw: gameBooth, tall: 12, name: 'Games', rank: 8 },
  // farm
  { p: [-55.5, 31], draw: windmill, tall: 15, name: 'Windmill', rank: 6 }, { p: at('barn', -2, -1), draw: barn, name: 'Barn', rank: 7 }, { p: [-60, 8], draw: silo },
  { p: at('apple_tree', 0, -1), draw: (g) => { round('#5f9e47')(g); for (const [x, y] of [[-1, -3], [0.9, -4], [0.8, -2.2]]) disc(g, '#e8484a', x, y, 0.55, 0.2); }, name: 'Apple Tree', rank: 2 },
  // forest
  { p: at('forest_gate'), draw: gate('#8d6240', '#5e8a4a'), tall: 9, name: 'Forest Gate', rank: 3 }, { p: [35, -4], draw: greatTree, tall: 19, name: 'Great Tree', rank: 4 },
  { p: [58.5, 18], draw: cabin, name: 'Cabin', rank: 3 }, { p: [31.5, 28], draw: mushroom(1) }, { p: [58, 4], draw: mushroom(0.75) }, { p: [50.5, 33], draw: falls, name: 'Waterfall', rank: 5 },
  { p: at('campfire', 0, 1), draw: campfire, tall: 4, name: 'Campfire', rank: 5 }, { p: at('old_bridge'), draw: bridge, tall: 3, name: 'Old Bridge', rank: 4 },
  // old town
  { p: [-12.6, -11], draw: gate('#c2b9a8', '#8a3f55'), tall: 9, name: 'Town Gate', rank: 3 }, { p: [-30, -52], draw: (g) => { rect(g, '#f2ede2', -3, -3, 6, 3.2); g.beginPath(); g.ellipse(0, -3, 3.4, 3.6, 0, Math.PI, 0); g.closePath(); inked(g, '#3fae9a'); line(g, '#d9a520', 0.8, 0, -6.6, 0, -8.4); } },
  { p: [-41.5, -39], draw: house('#c4573f', '#4a5a70', 8), name: 'School', rank: 4 }, { p: at('library', -3, -1), draw: hall('#d9b98c', '#8a4f3d'), name: 'Library', rank: 6 },
  { p: at('clock_tower', 0, -2), draw: clock, tall: 13, name: 'Clock Tower', rank: 7 }, { p: at('town_hall', 0, -3), draw: hall('#e9e2d0', '#40618c'), name: 'Town Hall', rank: 4 },
  { p: [-6.5, -43], draw: tall('#f2a07b', '#8a3f55', 6) }, { p: [-3, -40], draw: tall('#f6e3b4', '#3f6fa8', 7.4) }, { p: [0, -36], draw: tall('#9fc7d9', '#8a3f55', 5.4) },
  { p: [-28, -17], draw: stall('#8a5a9e') }, { p: [-34, -20], draw: stall('#3fae9a') }, { p: [-39, -24], draw: stall('#f2a93b') },
  // lighthouse
  { p: at('lighthouse', 1, -2), draw: lighthouse, tall: 18, half: 5 }, { p: [30, -64], draw: house('#fff6e5', '#d9483f', 6) }, { p: [19, -66], draw: rockArch, name: 'Rock Arch', rank: 2 },
  { p: [58, -56], draw: wreck, tall: 8, name: 'Shipwreck', rank: 5 }, { p: at('stone_circle'), draw: stones, tall: 4, name: 'Stone Circle', rank: 6 }, { p: at('cliff', 4, 1), draw: cliff, tall: 5, name: 'Cliff', rank: 3 },
  { p: [60, -74], draw: stack(1.3) }, { p: [69, -65], draw: stack(0.8) }, { p: [47, -84], draw: stack(1) },
];

const WHEAT: [number, number, number, number][] = [[-45, 38, 13, 6], [-56, 20, 7, 9]];
const GARDEN = at('garden');
const POND: Pt = at('pond', 1, 2);

/** trees follow the same rules as the island's, on a jittered grid so none of them pile up */
const TREES: Mark[] = (() => {
  const rnd = mulberry32(42), out: Mark[] = [];
  const pick = <T>(list: T[]) => list[Math.floor(rnd() * list.length)];
  const pines = ['#3f8a58', '#4a9a52', '#2f7458'].map(pine), leafy = ['#72b84a', '#8ac656', '#5aa444', '#eea4ba'].map(round), autumn = ['#e8842f', '#d9603a', '#eeb23d'].map(round);
  for (let gz = -ISLAND_RADIUS; gz < ISLAND_RADIUS; gz += 5.4)
    for (let gx = -ISLAND_RADIUS; gx < ISLAND_RADIUS; gx += 5.4) {
      const x = gx + (rnd() - 0.5) * 3.4, z = gz + (rnd() - 0.5) * 3.4, d = Math.hypot(x, z), zone = zoneAt(x, z), dice = rnd();
      if (d > ISLAND_RADIUS - 5 || roadDistance(x, z) < 4.2 || (Math.abs(x) < 6 && z > 10) || (Math.abs(z - 16) < 5 && Math.abs(x) < 46)) continue;
      if (Object.values(SPOT_POS).some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 7)) continue;
      // nothing may hide a building: keep clear of it and of the ground it is drawn over
      if (MARKS.some((m) => Math.abs(x - m.p[0]) < 7 && z - m.p[1] > -9 && z - m.p[1] < 7)) continue;
      if (WHEAT.some(([wx, wz, w, dp]) => Math.abs(x - wx) < w / 2 + 3 && Math.abs(z - wz) < dp / 2 + 5)) continue;
      if (Math.hypot(x - GARDEN[0], z - GARDEN[1]) < 10 || Math.hypot(x - POND[0], z - POND[1]) < 8) continue;
      let draw: Draw | null = null;
      if (zone === 'forest') draw = dice < 0.8 ? pick(pines) : null;
      else if (zone === 'harbor') draw = d > ISLAND_RADIUS - 15 && z > 30 && dice < 0.45 ? palm : null;
      else if (zone === 'town') draw = Math.hypot(x + 22, z + 34) > 17 && dice < 0.6 ? pick(autumn) : null;
      else if (zone === 'village' || zone === 'farm') draw = dice < 0.26 ? pick(leafy) : null;
      else if (zone === 'lighthouse') draw = dice < 0.08 ? pick(pines) : null;
      else draw = dice < 0.42 ? pick(pines) : dice < 0.56 ? pick(leafy) : null;
      if (draw) out.push({ p: [x, z], draw });
    }
  return out;
})();

const STANDING = [...MARKS, ...TREES].sort((a, b) => a.p[1] - b.p[1]);

// ---------- the ground ----------

const shore = (grow: number, step = 1): Pt[] => Array.from({ length: 360 / step }, (_, i) => {
  const a = (i * step * Math.PI) / 180, r = coastRadius(a) + grow;
  return [Math.cos(a) * r, Math.sin(a) * r];
});

/** the road as the ground paints it: the points whose warped position falls on the straight line */
function roadLine(a: ZoneId, b: ZoneId): Pt[] {
  const A = ZONE_INFO[a], B = ZONE_INFO[b], len = Math.hypot(B.x - A.x, B.z - A.z);
  const ux = (B.x - A.x) / len, uz = (B.z - A.z) / len;
  const steps = Math.ceil(len / 2);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * len;
    let x = A.x + ux * t, z = A.z + uz * t;
    for (let k = 0; k < 8; k++) {
      const [wx, wz] = roadWarp(x, z);
      const off = (wx - A.x) * -uz + (wz - A.z) * ux;
      x += uz * off;
      z -= ux * off;
    }
    return [x, z];
  });
}

let washes: HTMLCanvasElement | null = null;
/** area colours with the same ragged borders as the 3D ground; computed once */
function zoneWashes() {
  if (washes) return washes;
  const n = 440, c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d')!, img = g.createImageData(n, n), zones: (ZoneId | null)[] = [];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) zones.push(groundZoneAt((i / n) * HALF * 2 - HALF, (j / n) * HALF * 2 - HALF));
  zones.forEach((zone, p) => {
    if (!zone) return;
    // a darker rim where one area meets another, like a brush stroke drying
    const rim = [p - 3, p + 3, p - 3 * n, p + 3 * n].some((q) => zones[q] !== zone);
    img.data.set([...WASH[zone].map((v) => (rim ? v * 0.86 : v)), 255], p * 4);
  });
  g.putImageData(img, 0, 0);
  return (washes = c);
}

function paintSea(g: G) {
  const sea = g.createRadialGradient(0, 0, 70, 0, 0, HALF * 1.4);
  sea.addColorStop(0, '#9bd6d2');
  sea.addColorStop(1, '#4f9bb4');
  g.fillStyle = sea;
  g.fillRect(-HALF, -HALF, HALF * 2, HALF * 2);
  // depth lines following the coast
  for (const [grow, alpha] of [[2.6, 0.75], [6, 0.4], [10, 0.2]]) {
    path(g, shore(grow, 2));
    g.strokeStyle = `rgba(255,255,255,${alpha})`;
    g.lineWidth = 0.7;
    g.stroke();
  }
  const rnd = mulberry32(7);
  g.strokeStyle = 'rgba(255,255,255,.55)';
  g.lineWidth = 0.55;
  for (let i = 0; i < 170; i++) {
    const x = (rnd() - 0.5) * HALF * 1.96, z = (rnd() - 0.5) * HALF * 1.96;
    if (Math.hypot(x, z) < ISLAND_RADIUS + 14) continue;
    g.beginPath();
    g.moveTo(x - 2.6, z);
    g.quadraticCurveTo(x - 1.3, z - 1.5, x, z);
    g.quadraticCurveTo(x + 1.3, z - 1.5, x + 2.6, z);
    g.stroke();
  }
}

function paintLand(g: G) {
  g.save();
  g.shadowColor = 'rgba(20,60,80,.45)';
  g.shadowBlur = 8;
  path(g, shore(0));
  g.fillStyle = '#f2dca2';
  g.fill();
  g.restore();

  g.save();
  path(g, shore(-0.6));
  g.clip();
  path(g, shore(-5.5));
  g.fillStyle = '#a9cf74';
  g.fill();
  path(g, shore(-4.2));
  g.clip();
  g.globalAlpha = 0.93;
  g.drawImage(zoneWashes(), -HALF, -HALF, HALF * 2, HALF * 2);
  g.globalAlpha = 1;
  // tufts and pebbles, so the flat colour reads as ground
  const rnd = mulberry32(99);
  g.lineWidth = 0.35;
  g.strokeStyle = 'rgba(74,54,40,.3)';
  for (let i = 0; i < 420; i++) {
    const x = (rnd() - 0.5) * ISLAND_RADIUS * 2, z = (rnd() - 0.5) * ISLAND_RADIUS * 2;
    g.beginPath();
    g.moveTo(x - 0.9, z - 0.8); g.lineTo(x, z); g.lineTo(x + 0.9, z - 0.8);
    g.stroke();
  }
  g.restore();

  path(g, shore(0));
  g.strokeStyle = INK;
  g.lineWidth = 0.8;
  g.stroke();
}

function paintFeatures(g: G) {
  // paved squares
  for (const [x, z, r] of [[...SPOT_POS.fountain, 8.6], [-22, -34, 11]]) {
    disc(g, '#eadfca', x, z, r);
    for (const k of [0.66, 0.36]) { g.beginPath(); g.arc(x, z, r * k, 0, 7); g.strokeStyle = 'rgba(74,54,40,.25)'; g.stroke(); }
  }
  // fields
  for (const [x, z, w, d] of [...WHEAT, [-50, 22, 9, 16] as const]) {
    rect(g, '#e9bd45', x - w / 2, z - d / 2, w, d);
    for (let i = 1.4; i < w; i += 1.8) line(g, '#a9782c', 0.45, x - w / 2 + i, z - d / 2 + 0.5, x - w / 2 + i, z + d / 2 - 0.5);
  }
  rect(g, '#a57a4c', GARDEN[0] - 6, GARDEN[1] - 4.5, 12, 9);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) disc(g, '#6fb04c', GARDEN[0] - 4.6 + k * 1.85, GARDEN[1] - 3 + i * 2, 0.6, 0.2);
  // the pond and the stream off the cliff into it
  const stream: Pt[] = [[51, 33], [49.5, 31], [48.5, 29], [47, 28]];
  path(g, stream, false);
  g.strokeStyle = INK; g.lineWidth = 3.2; g.stroke();
  g.strokeStyle = '#72c7dd'; g.lineWidth = 2.4; g.stroke();
  oval(g, '#72c7dd', POND[0], POND[1], 5, 4.4);
  g.strokeStyle = 'rgba(255,255,255,.8)';
  g.lineWidth = 0.45;
  for (const r of [1.4, 2.8]) { g.beginPath(); g.arc(POND[0] - 0.6, POND[1], r, 0.3, 2.2); g.stroke(); }

  const roads = ROADS.map(([a, b]) => roadLine(a, b));
  g.lineJoin = g.lineCap = 'round';
  // every casing first, so that crossings join cleanly
  for (const [color, width] of [['#8a6a44', 4.6], ['#f4e1b4', 3.3]] as const) for (const r of roads) { path(g, r, false); g.strokeStyle = color; g.lineWidth = width; g.stroke(); }
  g.setLineDash([1.6, 2.4]);
  for (const r of roads) { path(g, r, false); g.strokeStyle = 'rgba(138,106,68,.65)'; g.lineWidth = 0.5; g.stroke(); }
  g.setLineDash([]);

  // the pier out to sea
  rect(g, '#b07d48', -2.4, 72, 4.8, 15);
  for (let z = 73.6; z < 87; z += 1.7) line(g, '#6b4226', 0.35, -2.4, z, 2.4, z);
  for (const z of [76, 81, 86]) for (const x of [-2.6, 2.6]) disc(g, '#6b4226', x, z, 0.6, 0.2);
}

/** a locked area lies under a soft bank of fog */
function paintFog(g: G, id: ZoneId) {
  const z = ZONE_INFO[id], rnd = mulberry32(id.length * 31 + z.need);
  const puff = (x: number, y: number, r: number, alpha: number) => {
    const fill = g.createRadialGradient(x, y, r * 0.25, x, y, r);
    fill.addColorStop(0, `rgba(226,224,240,${alpha})`);
    fill.addColorStop(1, 'rgba(226,224,240,0)');
    g.fillStyle = fill;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  };
  puff(z.x, z.z, z.r * 1.12, 0.8);
  for (let i = 0; i < 22; i++) {
    const a = i * 2.4, r = z.r * Math.sqrt((i + 0.5) / 22) * 0.9;
    puff(z.x + Math.cos(a) * r, z.z + Math.sin(a) * r, 6 + rnd() * 4, 0.55);
  }
  g.strokeStyle = 'rgba(255,255,255,.9)';
  g.lineWidth = 0.8;
  for (let i = 0; i < 7; i++) {
    const x = z.x + (rnd() - 0.5) * z.r * 1.3, y = z.z + (rnd() - 0.5) * z.r * 1.3;
    g.beginPath();
    g.arc(x, y, 2.6, Math.PI, 1.8 * Math.PI);
    g.arc(x + 4, y - 0.6, 3.2, 1.15 * Math.PI, 1.9 * Math.PI);
    g.stroke();
  }
  g.setLineDash([2.5, 2.5]);
  g.beginPath(); g.arc(z.x, z.z, z.r, 0, 7);
  g.strokeStyle = 'rgba(92,82,140,.75)'; g.lineWidth = 0.7; g.stroke();
  g.setLineDash([]);
}

function paintCompass(g: G, x: number, y: number) {
  g.save();
  g.translate(x, y);
  disc(g, 'rgba(251,241,216,.92)', 0, 0, 10, 0.6);
  g.beginPath(); g.arc(0, 0, 8.4, 0, 7); g.lineWidth = 0.3; g.stroke();
  for (let i = 0; i < 8; i++) {
    g.save();
    g.rotate((i * Math.PI) / 4);
    const long = i % 2 ? 6.4 : 11.5;
    poly(g, i === 0 ? '#d9483f' : INK, 0, -long, 1.7, -1.7, 0, 0);
    poly(g, i === 0 ? '#f08a80' : PAPER, 0, -long, -1.7, -1.7, 0, 0);
    g.restore();
  }
  disc(g, '#f2c14e', 0, 0, 1.3);
  g.restore();
}

// ---------- names, player, goal (in screen pixels) ----------

interface Box { x: number; y: number; w: number; h: number; }
const hits = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

export interface MapState { player: Pt; heading: number; target: Pt | null; open: ReadonlySet<ZoneId>; hover: ZoneId | null; /** words still to wake before a zone opens */ toOpen(id: ZoneId): number; }

/** Paint the whole chart into a square of `size` CSS pixels. */
export function drawMap(g: G, size: number, dpr: number, s: MapState) {
  const unit = size / (HALF * 2);
  const px = ([x, z]: Pt): Pt => [(x + HALF) * unit, (z + HALF) * unit];
  const world = () => g.setTransform(dpr * unit, 0, 0, dpr * unit, (dpr * size) / 2, (dpr * size) / 2);
  const screen = () => g.setTransform(dpr, 0, 0, dpr, 0, 0);
  /** small maps get relatively bigger pictures, or they turn into crumbs */
  const grow = Math.min(1.25, Math.max(1, 1.45 - size / 1200));

  world();
  g.lineJoin = g.lineCap = 'round';
  paintSea(g);
  paintLand(g);
  paintFeatures(g);
  for (const m of STANDING) {
    g.save();
    g.translate(m.p[0], m.p[1]);
    g.scale(grow, grow);
    m.draw(g);
    g.restore();
  }
  for (const id of ZONES) if (!s.open.has(id)) paintFog(g, id);
  if (s.hover) {
    const z = ZONE_INFO[s.hover];
    g.beginPath(); g.arc(z.x, z.z, z.r, 0, 7);
    g.fillStyle = 'rgba(255,255,255,.16)'; g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.stroke();
  }
  paintCompass(g, -HALF + 17, -HALF + 17);

  // ---- lettering: everything from here on must not overlap ----
  screen();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  const taken: Box[] = [];
  const free = (b: Box) => b.x >= 2 && b.y >= 2 && b.x + b.w <= size - 2 && b.y + b.h <= size - 2 && !taken.some((t) => hits(t, b));
  const big = Math.max(11, Math.min(17, size / 34)), small = Math.max(9.5, Math.min(12, size / 46));
  taken.push({ x: 0, y: 0, w: 30 * unit, h: 30 * unit });
  const you = px(s.player), goal = s.target ? px(s.target) : null;
  const pin = Math.max(8, size / 46);
  taken.push({ x: you[0] - pin, y: you[1] - pin, w: pin * 2, h: pin * 2 });
  if (goal) taken.push({ x: goal[0] - pin, y: goal[1] - pin * 2.4, w: pin * 2, h: pin * 2.6 });

  // the island's name, in the empty sea at the bottom left
  g.font = `italic 700 ${big * 1.35}px ${SERIF}`;
  const title: Box = { x: 8, y: size - big * 1.9 - 6, w: g.measureText('Echo Isle').width + 16, h: big * 1.9 };
  g.beginPath(); g.roundRect(title.x, title.y, title.w, title.h, 4);
  g.fillStyle = 'rgba(251,241,216,.92)'; g.fill();
  g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
  g.fillStyle = INK;
  g.fillText('Echo Isle', title.x + title.w / 2, title.y + title.h / 2 + 1);
  taken.push(title);

  // where the buildings are, so that lettering hides as few of them as it can
  const built = MARKS.map((m): Box => {
    const [x, y] = px(m.p), half = (m.half ?? 4.5) * unit * grow, up = (m.tall ?? 8) * unit * grow;
    return { x: x - half, y: y - up, w: half * 2, h: up };
  });
  const [pierX, pierY] = px([-3, 72]);
  built.push({ x: pierX, y: pierY, w: 6 * unit, h: 15 * unit });
  const covered = (b: Box) => built.reduce((sum, o) => sum + Math.max(0, Math.min(b.x + b.w, o.x + o.w) - Math.max(b.x, o.x)) * Math.max(0, Math.min(b.y + b.h, o.y + o.h) - Math.max(b.y, o.y)), 0);
  const best = (list: Box[]) => list.filter(free).map((b, i) => [covered(b) + i * 2, b] as const).sort((a, b) => a[0] - b[0])[0]?.[1];

  // area names on ribbons, towards the top of each area so the middle stays visible
  for (const id of ZONES) {
    const z = ZONE_INFO[id], locked = !s.open.has(id);
    const sub = locked ? `🔒 thêm ${s.toOpen(id)} từ` : z.vi;
    g.font = `700 ${big}px ${SERIF}`;
    const w = g.measureText(z.en).width;
    g.font = `600 ${small}px ${SERIF}`;
    const bw = Math.max(w, g.measureText(sub).width) + 14, bh = big + small + 9;
    const [cx, cy] = px([z.x, z.z]);
    const tries = [-0.55, -0.8, 0.55, -0.3, 0.85, -1.05, 0.25, 0].flatMap((dy) => [0, -0.2, 0.2, -0.45, 0.45, -0.75, 0.75].map((dx): Box => ({ x: cx + dx * z.r * unit - bw / 2, y: cy + dy * z.r * unit - bh / 2, w: bw, h: bh })));
    const b = best(tries) ?? tries[0];
    taken.push(b);
    g.save();
    g.shadowColor = 'rgba(40,25,10,.35)'; g.shadowBlur = 4; g.shadowOffsetY = 2;
    g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, 6);
    g.fillStyle = locked ? '#dedbec' : PAPER; g.fill();
    g.restore();
    g.strokeStyle = locked ? '#5c528c' : INK; g.lineWidth = 1.3; g.stroke();
    g.fillStyle = locked ? '#443c6e' : INK;
    g.font = `700 ${big}px ${SERIF}`;
    g.fillText(z.en, b.x + bw / 2, b.y + 4 + big / 2);
    g.font = `600 ${small}px ${SERIF}`;
    g.fillStyle = locked ? '#5c528c' : '#8a5a2b';
    g.fillText(sub, b.x + bw / 2, b.y + 5 + big + small / 2);
  }

  // landmark names: the best known first, and only where there is room
  const named = MARKS.filter((m) => m.name && s.open.has(zoneAt(m.p[0], m.p[1]) ?? 'harbor')).sort((a, b) => b.rank! - a.rank!);
  const least = size < 420 ? 6 : size < 500 ? 4 : 0;
  g.font = `italic 600 ${small}px ${SERIF}`;
  for (const m of named) {
    if (m.rank! < least) continue;
    const [x, y] = px(m.p), w = g.measureText(m.name!).width + 4, hh = small + 3, up = (m.tall ?? 8) * unit * grow, side = 5 * unit * grow;
    const b = best([
      { x: x - w / 2, y: y + 2, w, h: hh },
      { x: x - w / 2, y: y - up - hh, w, h: hh },
      { x: x + side, y: y - hh, w, h: hh },
      { x: x - side - w, y: y - hh, w, h: hh },
    ].filter((o) => covered(o) < o.w * o.h * 0.25));
    if (!b) continue;
    taken.push(b);
    g.strokeStyle = 'rgba(255,248,228,.95)'; g.lineWidth = 3.2;
    g.strokeText(m.name!, b.x + w / 2, b.y + hh / 2);
    g.fillStyle = INK;
    g.fillText(m.name!, b.x + w / 2, b.y + hh / 2);
  }

  if (goal) {
    g.save();
    g.translate(goal[0], goal[1]);
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(-pin * 0.3, -pin * 0.8, -pin, -pin * 0.9, -pin, -pin * 1.5);
    g.arc(0, -pin * 1.5, pin, Math.PI, 0);
    g.bezierCurveTo(pin, -pin * 0.9, pin * 0.3, -pin * 0.8, 0, 0);
    g.fillStyle = '#ffcc2f'; g.fill();
    g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke();
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? pin * 0.27 : pin * 0.65;
      g.lineTo(Math.cos(a) * r, -pin * 1.5 + Math.sin(a) * r);
    }
    g.fillStyle = INK; g.fill();
    g.restore();
  }

  // the player: an arrowhead pointing the way they face
  g.save();
  g.translate(you[0], you[1]);
  g.beginPath(); g.arc(0, 0, pin * 1.35, 0, 7);
  g.fillStyle = 'rgba(232,72,74,.25)'; g.fill();
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.5; g.stroke();
  // facing (sin, cos) in the world is (right, down) on the chart
  g.rotate(Math.PI - s.heading);
  path(g, [[0, -pin * 1.35], [pin * 0.85, pin * 0.85], [0, pin * 0.4], [-pin * 0.85, pin * 0.85]]);
  g.fillStyle = '#e8383f'; g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.stroke();
  g.strokeStyle = INK; g.lineWidth = 0.9; g.stroke();
  g.restore();
}

/** The area a tap at (x, z) means; a little slack around each circle for fingers. */
export function zoneNear(x: number, z: number): ZoneId | null {
  return zoneAt(x, z) ?? ZONES.find((id) => Math.hypot(x - ZONE_INFO[id].x, z - ZONE_INFO[id].z) < ZONE_INFO[id].r + 6) ?? null;
}

// ---------- the panel ----------

export function map(c: Ctx, player: Pt, target: Pt | null, onTravel: (z: ZoneId) => void, heading = Math.PI) {
  const m = modal('🗺️ Bản đồ', { wide: true });
  m.el.classList.add('map-overlay');
  const state: MapState = { player, heading, target, open: openZones(c.save), hover: null, toOpen: (id) => wordsTo(id, c.save.awakened.length, c.save.placed) };
  const canvas = h('canvas', { class: 'isle-map', role: 'img', 'aria-label': 'Bản đồ đảo Echo. Bấm vào một khu đã mở để đi tới đó.' });
  const g = canvas.getContext('2d')!;
  const note = h('p', { class: 'hint map-note', 'aria-live': 'polite' }, 'Bấm vào một khu trên bản đồ để đi tới đó.');
  const paint = () => {
    const size = canvas.clientWidth;
    if (!size) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(size * dpr)) canvas.width = canvas.height = Math.round(size * dpr);
    drawMap(g, size, dpr, state);
  };
  const zoneUnder = (e: MouseEvent) => {
    const r = canvas.getBoundingClientRect();
    return zoneNear(((e.clientX - r.left) / r.width) * HALF * 2 - HALF, ((e.clientY - r.top) / r.height) * HALF * 2 - HALF);
  };
  const go = (id: ZoneId) => {
    const z = ZONE_INFO[id];
    if (!state.open.has(id)) {
      note.textContent = `🔒 ${z.vi} còn phủ sương: đánh thức thêm ${wordsTo(id, c.save.awakened.length, c.save.placed)} từ hoặc kiểm tra đầu vào đạt ${LEVEL_NAMES[z.level]}.`;
      return;
    }
    m.close();
    onTravel(id);
  };
  canvas.addEventListener('click', (e) => { const id = zoneUnder(e); if (id) go(id); });
  canvas.addEventListener('pointermove', (e) => {
    const id = e.pointerType === 'mouse' ? zoneUnder(e) : null;
    canvas.style.cursor = id ? (state.open.has(id) ? 'pointer' : 'not-allowed') : '';
    if (id !== state.hover) { state.hover = id; paint(); }
  });
  canvas.addEventListener('pointerleave', () => { if (state.hover) { state.hover = null; paint(); } });

  const key = (mark: string, text: string) => h('span', {}, h('i', { class: `key ${mark}` }), text);
  const legend = h('div', { class: 'map-legend' }, key('you', 'Bạn'), target ? key('goal', 'Đích') : null, key('road', 'Đường đi'), key('fog', 'Chưa mở'));
  const travel = h('div', { class: 'map-travel' }, ...ZONES.map((id) => h('button', { class: `ghost${state.open.has(id) ? '' : ' locked'}`, onclick: () => go(id) },
    state.open.has(id) ? `Đến ${ZONE_INFO[id].vi}` : `🔒 ${ZONE_INFO[id].vi} · thêm ${wordsTo(id, c.save.awakened.length, c.save.placed)} từ`)));
  m.body.append(canvas, legend, note, travel);
  const watch = new ResizeObserver(paint);
  watch.observe(canvas);
  void m.closed.then(() => watch.disconnect());
  paint();
}
