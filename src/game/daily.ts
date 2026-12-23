/** The daily games: what today's round holds. Same day and level give the same round. */
import { GROUP_PUZZLES, type GroupPuzzle } from '../content/daily';
import { LEVELS, type Level, type Word } from '../content/types';
import { levelIndex } from '../learning/proficiency';

export type GameId = 'secret' | 'order' | 'dictation' | 'pairs' | 'groups' | 'radio' | 'mystery' | 'market' | 'guest' | 'kitchen' | 'journal' | 'lost' | 'race' | 'tower' | 'store' | 'gate' | 'lamp' | 'momo' | 'messenger' | 'tact';
export const GAME_PAY = 15;
/** games a day that earn the bonus: enough for a visit, never the whole list */
export const BONUS_GAMES = 3;
export const DAY_BONUS = 25;

/** A repeatable random stream from a text seed. */
export function seeded(seed: string): () => number {
  let a = 2166136261;
  for (const ch of seed) a = Math.imul(a ^ ch.charCodeAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled<T>(list: readonly T[], rand: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The list in one fixed mixed order, starting a step further on each day: nothing comes back before everything has had its turn. */
export function inTurn<T>(list: readonly T[], day: string, key: string): T[] {
  const [y, m, d] = day.split('-').map(Number);
  const n = Number.isFinite(y + m + d) ? Math.floor(Date.UTC(y, m - 1, d) / 86_400_000) : Math.floor(seeded(`${key}:${day}`)() * list.length);
  const order = shuffled(list, seeded(key)), at = n % list.length;
  return [...order.slice(at), ...order.slice(0, at)];
}

/** What each word game can use, and how many words it takes. Which words is decided by learning/pick.ts. */
export const ROUNDS = {
  secret: { n: 1, fresh: 0, fit: (w: Word) => /^[a-z]{3,6}$/.test(w.en) },
  order: { n: 5, fresh: 0.2, fit: (w: Word) => length(w) >= 3 && length(w) <= 9 },
  dictation: { n: 5, fresh: 0.2, fit: (w: Word) => length(w) <= 8 },
  pairs: { n: 6, fresh: 0.3, fit: () => true },
} as const;

export type Mark = 'hit' | 'near' | 'miss';

/** Green, yellow, grey: a repeated letter is only marked as many times as the answer holds it. */
export function markGuess(guess: string, answer: string): Mark[] {
  const marks: Mark[] = [...guess].map((ch, i) => (answer[i] === ch ? 'hit' : 'miss'));
  const left = [...answer].filter((_, i) => marks[i] !== 'hit');
  [...guess].forEach((ch, i) => {
    const at = left.indexOf(ch);
    if (marks[i] === 'miss' && at >= 0) {
      marks[i] = 'near';
      left.splice(at, 1);
    }
  });
  return marks;
}

export const tokens = (sentence: string) => sentence.trim().split(/\s+/);
/** The sentence as loose pieces: no capital or full stop to give away which piece comes first and last. */
export function loosePieces(sentence: string, words: readonly Word[]): string[] {
  const out = tokens(sentence);
  const first = out[0].toLowerCase();
  // a name keeps its capital: only words seen in lower case inside other sentences lose it
  if (words.some((w) => tokens(w.ex).slice(1).some((t) => t.replace(/[^\w'’]+$/, '') === first.replace(/[^\w'’]+$/, '')))) out[0] = first;
  out[out.length - 1] = out[out.length - 1].replace(/[.!?]+$/, '');
  return out;
}

const length = (w: Word) => tokens(w.ex).length;

/** One puzzle a day from the player's level, or the nearest level below that has any. */
export function groupRound(lv: Level, day: string): GroupPuzzle {
  for (let i = Math.max(0, levelIndex(lv)); i >= 0; i--) {
    // the level below joins in, so that a week does not bring the same baskets back
    const list = GROUP_PUZZLES.filter((p) => p.level === LEVELS[i] || p.level === LEVELS[i - 1]);
    if (list.length) return inTurn(list, day, `groups:${lv}`)[0];
  }
  return GROUP_PUZZLES[0];
}

/** True the first time today an item is answered: reopening a game must not count the same answer again. */
export function firstToday(games: { tried: string[] }, key: string): boolean {
  if (games.tried.includes(key)) return false;
  games.tried.push(key);
  return true;
}

/** Loose match for typed sentences: case, punctuation and spacing do not count. */
export const plain = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
