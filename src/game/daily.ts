/** The daily games: what today's round holds. Same day and level give the same round. */
import { GROUP_PUZZLES, type GroupPuzzle } from '../content/daily';
import { LEVELS, type Level, type Word } from '../content/types';
import { blank } from '../learning/challenge';
import { levelIndex } from '../learning/proficiency';

export type GameId = 'secret' | 'order' | 'dictation' | 'pairs' | 'groups' | 'radio' | 'mystery' | 'market' | 'guest' | 'kitchen' | 'journal' | 'lost' | 'race' | 'tower' | 'store' | 'gate' | 'lamp' | 'momo' | 'messenger' | 'tact';

export interface About { name: string; /** the level it first makes sense at */ from: Level; /** roughly how long a round takes */ mins: number; /** a longer round pays more */ pay: number }
export const ABOUT: Record<GameId, About> = {
  guest: { name: '🛳️ Khách chuyến phà', from: 'PreA1', mins: 7, pay: 25 },
  mystery: { name: '🔎 Vụ mất đồ', from: 'A1', mins: 10, pay: 30 },
  radio: { name: '📻 Đài Tiếng Vọng', from: 'PreA1', mins: 5, pay: 20 },
  secret: { name: '🔐 Chữ bí mật', from: 'PreA1', mins: 2, pay: 10 },
  pairs: { name: '🃏 Lật cặp', from: 'PreA1', mins: 2, pay: 10 },
  order: { name: '🧩 Ghép câu', from: 'PreA1', mins: 3, pay: 15 },
  dictation: { name: '🎧 Nghe rồi gõ', from: 'PreA1', mins: 3, pay: 15 },
  groups: { name: '🧺 Bốn giỏ', from: 'PreA1', mins: 3, pay: 15 },
  market: { name: '🛍️ Chợ phiên', from: 'PreA1', mins: 4, pay: 15 },
  kitchen: { name: '🍲 Bếp Nana', from: 'PreA1', mins: 7, pay: 25 },
  journal: { name: '📖 Một câu cho hôm nay', from: 'PreA1', mins: 2, pay: 10 },
  lost: { name: '🌫️ Lạc trong Sương', from: 'PreA1', mins: 5, pay: 20 },
  race: { name: '🚤 Đua thuyền Tiếng Vọng', from: 'PreA1', mins: 3, pay: 15 },
  tower: { name: '🏰 Tháp Sương', from: 'PreA1', mins: 5, pay: 15 },
  store: { name: '🧺 Kho của Rosa', from: 'A1', mins: 4, pay: 15 },
  gate: { name: '⛴️ Trạm gác bến phà', from: 'PreA1', mins: 4, pay: 15 },
  lamp: { name: '🏮 Đèn thời gian', from: 'A1', mins: 4, pay: 15 },
  momo: { name: '🦜 Momo làm theo lời', from: 'PreA1', mins: 4, pay: 15 },
  messenger: { name: '💌 Người đưa lời', from: 'A2', mins: 8, pay: 25 },
  tact: { name: '🎭 Nói sao cho phải', from: 'A2', mins: 3, pay: 15 },
};
/** Having tried and lost still earns a third. */
export const payFor = (id: GameId, won: boolean) => (won ? ABOUT[id].pay : Math.round(ABOUT[id].pay / 3));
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

/**
 * The list in one fixed mixed order, starting a step further on each day: nothing comes back before everything has had its turn.
 * A second round of the same day ("2027-01-05#1") jumps about half the list ahead, so that it is not simply tomorrow's.
 */
export function inTurn<T>(list: readonly T[], day: string, key: string): T[] {
  if (!list.length) return [];
  const [date, again = '0'] = day.split('#');
  const [y, m, d] = date.split('-').map(Number);
  const n = Number.isFinite(y + m + d) ? Math.floor(Date.UTC(y, m - 1, d) / 86_400_000) : Math.floor(seeded(`${key}:${date}`)() * list.length);
  let step = Math.max(1, Math.floor(list.length / 2));
  while (common(step, list.length) > 1) step++;
  const order = shuffled(list, seeded(key)), at = (n + Number(again) * step) % list.length;
  return [...order.slice(at), ...order.slice(0, at)];
}
const common = (a: number, b: number): number => (b ? common(b, a % b) : a);

/** What each word game can use at a level (an index into LEVELS), and how many words it takes. Which words is decided by learning/pick.ts. */
export const ROUNDS = {
  // up to A1 the meaning is given and the word only has to be spelled; from B2 the words are long and not everyday ones
  secret: { n: 1, fresh: 0, fit: (w: Word, lv = 2) => (lv >= 4 ? /^[a-z]{5,9}$/.test(w.en) && levelIndex(w.level) >= 3 : /^[a-z]{3,6}$/.test(w.en) && (lv > 1 || levelIndex(w.level) <= lv)) },
  order: { n: 5, fresh: 0.2, fit: (w: Word, lv = 2) => (lv === 0 ? within(w, 3, 5) && w.level === 'PreA1' : lv === 1 ? within(w, 3, 6) && levelIndex(w.level) <= 1 : lv < 4 ? within(w, lv + 2, 10) : within(w, 7, 14) && levelIndex(w.level) >= 2) },
  dictation: { n: 5, fresh: 0.2, fit: (w: Word, lv = 2) => (lv <= 1 ? within(w, 3, 6) && levelIndex(w.level) <= lv && hidden(w) : lv < 4 ? within(w, 3, 8) : within(w, 6, 13)) },
  pairs: { n: 6, fresh: 0.3, fit: (w: Word, lv = 2) => lv < 3 || (within(w, 3, 9) && hidden(w)) },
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

function within(w: Word, from: number, to: number) { const n = tokens(w.ex).length; return n >= from && n <= to; }
function hidden(w: Word) { return !!blank(w.ex, w.en); }

/** How far a game is moved from the player's own level. Remembered while the game is open and never saved: it says nothing about ability. */
export type Ease = -1 | 0 | 1;
const eases = new Map<GameId, Ease>();
export const easeOf = (id: GameId): Ease => eases.get(id) ?? 0;

type Games = { done: string[]; tried: string[]; rounds: Record<string, string[]> };

/** Forget what was drawn, answered and left half done in a game, so that the next round is another one. */
export function clearRound(games: Games, id: GameId) {
  delete games.rounds[id];
  delete games.rounds[`at:${id}`];
  games.tried = games.tried.filter((t) => !t.startsWith(`${id}:`) && !(id === 'secret' && t.startsWith('guess:')) && !(id === 'messenger' && t.startsWith('message:')));
}

export function setEase(games: Games, id: GameId, ease: Ease) {
  if (easeOf(id) === ease) return;
  eases.set(id, ease);
  clearRound(games, id);
}

/**
 * Which round of the day this is, as the seed every game is made from: the day itself, then "day#1", "day#2" for practice.
 * A round left half done is the same one when it is opened again.
 */
export function roundKey(games: Games, id: GameId, day: string): string {
  const key = `turn:${id}`;
  let [n = '0', open = ''] = games.rounds[key] ?? [];
  if (games.done.includes(id) && !open) {
    n = String(Number(n) + 1);
    clearRound(games, id);
    games.rounds[key] = [n, 'open'];
  }
  return n === '0' ? day : `${day}#${n}`;
}
export function closeRound(games: Games, id: GameId) {
  const turn = games.rounds[`turn:${id}`];
  if (turn) games.rounds[`turn:${id}`] = [turn[0]];
  delete games.rounds[`at:${id}`];
}

/** Where a round was left, so that closing the panel does not send anyone back to the first question. */
export function keepPlace(games: Games, id: GameId, place: unknown) { games.rounds[`at:${id}`] = [JSON.stringify([easeOf(id) !== 0, place])]; }
export function placeOf<T>(games: Games, id: GameId): T | null {
  try {
    const [moved, place] = JSON.parse(games.rounds[`at:${id}`]?.[0] ?? '[]') as [boolean, T];
    // after a reload every game is back at the player's own level, and a place in another round means nothing
    return place !== undefined && moved === (easeOf(id) !== 0) ? place : null;
  } catch { return null; }
}

/** Can this be a word at all? Letters only, with a vowel among them. */
export const sayable = (s: string) => /^[a-z]+$/.test(s) && /[aeiouy]/.test(s);

/** What the letters tried so far have shown: the best mark each one has had. */
export function lettersSeen(guesses: readonly string[], answer: string): Record<string, Mark> {
  const rank = { miss: 0, near: 1, hit: 2 }, out: Record<string, Mark> = {};
  for (const g of guesses) markGuess(g, answer).forEach((m, i) => { if (!(g[i] in out) || rank[m] > rank[out[g[i]]]) out[g[i]] = m; });
  return out;
}

/** How many of the picked words share the basket most of them belong to. */
export const together = (p: GroupPuzzle, picked: readonly string[]) => Math.max(...p.groups.map((g) => picked.filter((w) => g.words.includes(w)).length));

/** The wanted sentence word by word, with which of its words were given in their order. */
export function compareWords(given: string, wanted: string): { text: string; ok: boolean }[] {
  const a = plain(given).split(' ').filter(Boolean), b = tokens(wanted), bb = b.map(plain);
  const best = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) best[i][j] = a[i] === bb[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
  const out: { text: string; ok: boolean }[] = [];
  for (let i = 0, j = 0; j < b.length;) {
    if (i < a.length && a[i] === bb[j]) { out.push({ text: b[j], ok: true }); i++; j++; }
    else if (i < a.length && best[i + 1][j] >= best[i][j + 1]) i++;
    else out.push({ text: b[j++], ok: false });
  }
  return out;
}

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

const same = (a: readonly string[], b: readonly string[]) => { let n = 0; while (n < a.length && a[n] === b[n]) n++; return n; };
/** The places where a sentence agrees with the right answer it comes closest to. */
export function rightPlaces(pieces: readonly string[], answers: readonly string[]): ReadonlySet<number> {
  const given = pieces.map(plain);
  let best: number[] = [];
  for (const a of answers) {
    const want = tokens(a).map(plain), hits = given.flatMap((w, i) => (w === want[i] ? [i] : []));
    if (hits.length > best.length) best = hits;
  }
  return new Set(best);
}
/** How many of the pieces laid so far are right from the start of the sentence, in whichever right order fits them best. */
export const rightStart = (given: readonly string[], answers: readonly string[]) => Math.max(...answers.map((a) => same(plain(given.join(' ')).split(' '), plain(a).split(' '))));
