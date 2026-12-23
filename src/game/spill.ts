/** A chance event: a cart tips over, four things roll out, and its owner says which one they need. */
import type { Level } from '../content/types';
import { LEVELS } from '../content/types';

export const KINDS = ['box', 'ball'] as const;
export const COLOURS = ['red', 'blue', 'green', 'yellow'] as const;
export interface Drop { kind: (typeof KINDS)[number]; colour: (typeof COLOURS)[number]; big: boolean }
export interface Spill { drops: Drop[]; target: number; say: string; vi: string; point: string; level: Level }

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const VI = { box: 'cái hộp', ball: 'quả bóng', red: 'đỏ', blue: 'xanh dương', green: 'xanh lá', yellow: 'vàng' };
type Clue = { point: string; en: string; vi: string; test: (d: Drop) => boolean };

/** Ways to point at `t`, by band: Pre-A1–A1, A2, B1, B2 and up. */
function clues(t: Drop, band: number, other: Drop['colour']): Clue[] {
  const size = t.big ? 'big' : 'small', opposite = t.big ? 'small' : 'big', sizeVi = t.big ? 'to' : 'nhỏ';
  const otherKind = t.kind === 'box' ? 'ball' : 'box';
  const same = (d: Drop) => d.kind === t.kind;
  return [
    [
      { point: 'adjective', en: `I need the ${t.colour} ${t.kind}!`, vi: `Tôi cần ${VI[t.kind]} ${VI[t.colour]}!`, test: (d: Drop) => same(d) && d.colour === t.colour },
      { point: 'adjective', en: `Get the ${size} ${t.kind}, please!`, vi: `Lấy giúp ${VI[t.kind]} ${sizeVi}!`, test: (d: Drop) => same(d) && d.big === t.big },
    ],
    [
      { point: 'adjective', en: `Can you pick up the ${size} ${t.colour} ${t.kind}?`, vi: `Nhặt giúp ${VI[t.kind]} ${VI[t.colour]} ${sizeVi} được không?`, test: (d: Drop) => same(d) && d.colour === t.colour && d.big === t.big },
      { point: 'negation', en: `Not the ${opposite} one! I want the other ${t.kind}.`, vi: `Không phải cái ${t.big ? 'nhỏ' : 'to'}! Tôi muốn ${VI[t.kind]} kia.`, test: (d: Drop) => same(d) && d.big === t.big },
    ],
    [
      { point: 'relative', en: `I’m looking for the ${t.kind} that isn’t ${other}.`, vi: `Tôi tìm ${VI[t.kind]} không phải màu ${VI[other]}.`, test: (d: Drop) => same(d) && d.colour !== other },
      { point: 'conjunction', en: `It’s ${size}, but it isn’t a ${otherKind}.`, vi: `Nó ${sizeVi}, nhưng không phải ${VI[otherKind]}.`, test: (d: Drop) => same(d) && d.big === t.big },
    ],
    [
      { point: 'conjunction', en: `The one I need is neither ${other} nor ${opposite}.`, vi: `Cái tôi cần không phải màu ${VI[other]}, cũng không ${t.big ? 'nhỏ' : 'to'}.`, test: (d: Drop) => d.colour !== other && d.big === t.big },
      { point: 'conditional', en: `Any ${t.kind} will do, as long as it isn’t ${other}.`, vi: `${cap(VI[t.kind])} nào cũng được, miễn không phải màu ${VI[other]}.`, test: (d: Drop) => same(d) && d.colour !== other },
    ],
  ][band];
}

export function makeSpill(levelIndex: number, rand: () => number = Math.random): Spill {
  const pick = <T>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
  const band = levelIndex <= 1 ? 0 : Math.min(3, levelIndex - 1);
  for (;;) {
    const drops = Array.from({ length: 4 }, (): Drop => ({ kind: pick(KINDS), colour: pick(COLOURS), big: rand() < 0.5 }));
    if (new Set(drops.map((d) => JSON.stringify(d))).size < 4) continue;
    const target = Math.floor(rand() * 4), t = drops[target];
    const clue = pick(clues(t, band, pick(COLOURS.filter((c) => c !== t.colour))));
    // exactly one thing fits, and another one nearly does
    if (drops.filter(clue.test).length !== 1 || !drops.some((d) => d !== t && (d.kind === t.kind || d.colour === t.colour))) continue;
    // a colour that is ruled out has to be there to be ruled out
    const named = COLOURS.find((c) => c !== t.colour && clue.en.includes(c));
    if (named && !drops.some((d) => d.colour === named && (d.kind === t.kind || clue.en.includes('neither')))) continue;
    return { drops, target, say: clue.en, vi: clue.vi, point: clue.point, level: LEVELS[Math.max(1, Math.min(4, levelIndex))] };
  }
}

export const nameOf = (d: Drop) => `the ${d.big ? 'big' : 'small'} ${d.colour} ${d.kind}`;
export const nameVi = (d: Drop) => `${VI[d.kind]} ${VI[d.colour]} ${d.big ? 'to' : 'nhỏ'}`;
