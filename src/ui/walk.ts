/** What the games walked through the island share: a tracker small enough to see past, and sentences built from pieces. */
import type { SpotId, Word } from '../content/types';
import { loosePieces, plain, seeded, shuffled, tokens } from '../game/daily';
import { lost, newNudge } from '../game/nudge';
import { sfx } from '../audio/audio';
import { SPOT_POS, ZONE_INFO, zoneAt } from '../world/layout';
import { h, toast, type Child } from './dom';

export const zoneName = (spot: SpotId) => { const z = zoneAt(...SPOT_POS[spot]); return z ? ZONE_INFO[z].vi : ''; };
/** "Suri · Bến cảng": a strange name says nothing about where to go */
export const withZone = (name: string, spot: SpotId) => { const z = zoneName(spot); return z ? `${name} · ${z}` : name; };

/** Where the neighbour of a spot stands: a step to its side (world.ts, addNpcs), and an arrow to the spot itself stops short of them. */
export const person = (spot: SpotId) => ({ x: SPOT_POS[spot][0] + 2.2, z: SPOT_POS[spot][1] + 1.2 });

/** One line for the game, one for what to do now, one row of buttons; anything longer belongs behind a button. */
export const slim = (title: string, now: Child | Child[], ...buttons: Child[]): Child[] => [
  h('b', { class: 'act-title' }, title),
  h('div', { class: 'act-now' }, now),
  h('div', { class: 'row act-row' }, ...buttons),
];
/** "Leave" in a game that has got somewhere: the first press says what would be lost, the second one leaves. */
export function leaving(quit: () => void, started: () => boolean) {
  let asked = 0;
  return () => {
    if (!started() || performance.now() - asked < 5000) return quit();
    asked = performance.now();
    toast('Đang chơi dở. Bấm “Thôi” lần nữa để bỏ; lần sau chơi lại từ đầu ván.', 4500);
  };
}
export const small = (label: string, name: string, onclick: () => void, cls = 'ghost') => h('button', { class: `${cls} small`, 'aria-label': name, title: name, onclick }, label);

/** The pieces of a sentence, never already in the right order. */
export function mixed(sentence: string, words: readonly Word[], seed: string): string[] {
  const bank = shuffled(loosePieces(sentence, words), seeded(seed));
  return plain(bank.join(' ')) === plain(sentence) ? [...bank.slice(1), bank[0]] : bank;
}

/** How many of the first pieces are the right ones. */
export function goodStart(given: readonly string[], sentence: string): number {
  const want = tokens(sentence).map(plain);
  let n = 0;
  while (n < given.length && plain(given[n]) === want[n]) n++;
  return n;
}

export interface Pieces {
  /** the whole sentence, as it should be */
  sentence: string;
  bank: readonly string[];
  /** pieces laid down for the player from the start */
  given?: number;
  /** a full sentence was built; true when it will do */
  done(text: string, tries: number): boolean;
  /** what else to say about a miss */
  why?: string;
}

/**
 * Tap to add, tap to take back. A full sentence is judged at once. After a miss the right beginning stays and
 * the first wrong word is named; from the second miss on the next right word is laid down as well.
 */
export function piecesEl({ sentence, bank, given = 0, done, why = '' }: Pieces): HTMLElement {
  const box = h('div', { class: 'pieces' });
  const picks: number[] = [];
  const want = tokens(sentence).map(plain);
  const lay = () => {
    const k = bank.findIndex((w, i) => !picks.includes(i) && plain(w) === want[picks.length]);
    if (k >= 0) picks.push(k);
    return bank[k] ?? '';
  };
  while (picks.length < given) lay();
  let tries = 0;
  const judge = () => {
    const text = picks.map((k) => bank[k]).join(' ');
    if (done(text, ++tries)) return;
    sfx.bad();
    const keep = goodStart(picks.map((k) => bank[k]), sentence), wrong = bank[picks[keep]];
    picks.length = keep;
    const kept = picks.map((k) => bank[k]).join(' ');
    const help = tries >= 2 ? lay() : '';
    draw(h('strong', {}, keep ? `Đúng tới đây: “${kept}”` : 'Từ đầu tiên chưa đúng'),
      h('div', {}, help ? `Tiếp theo là “${help}”, mình đặt giúp rồi.` : keep ? `Tiếp theo không phải “${wrong}”.` : `Câu không bắt đầu bằng “${wrong}”.`),
      why ? h('div', { class: 'why' }, why) : '');
  };
  const draw = (...note: (Node | string)[]) => box.replaceChildren(
    h('div', { class: 'built' }, ...picks.map((k, i) => h('button', { class: 'ghost small', 'aria-label': `Gỡ ${bank[k]}`, onclick: () => { picks.splice(i, 1); draw(); } }, bank[k]))),
    h('div', { class: 'row chips' }, ...bank.map((w, k) => h('button', { class: 'ghost', disabled: picks.includes(k), onclick: () => {
      picks.push(k);
      if (picks.length === bank.length) judge();
      else draw();
    } }, w))),
    h('div', { class: note.length ? 'feedback bad' : 'feedback', 'aria-live': 'polite' }, ...note));
  draw();
  return box;
}

/**
 * True once, when someone has been looking for `goal` for a while without getting nearer. The games whose arrow gives
 * the answer away keep this watch themselves (main.ts has one for the rest), so that a shown answer is marked as helped.
 */
export function watchLost(lv: number, patience = lv <= 2 ? 25 : 60) {
  const nudge = newNudge();
  let last = performance.now();
  return (key: string, x: number, z: number, goal: { x: number; z: number } | null) => {
    const now = performance.now(), dt = Math.min(1, (now - last) / 1000);
    last = now;
    // nobody can walk while a panel is open
    if (!goal || document.querySelector('.overlay')) return false;
    return lost(nudge, key, Math.hypot(goal.x - x, goal.z - z), dt, patience);
  };
}
