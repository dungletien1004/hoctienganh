/** "Nói sao cho phải": a conversation where the right words are the ones that suit the moment. */
import { SCENES, type Reply, type Scene } from '../content/tact';
import { LEVELS } from '../content/types';
import { inTurn, plain } from './daily';

export const START = 4, TOP = 10;

/** A scene at the player's level or the level below; beginners get the easiest, C2 the hardest. Every level has 14 to go round. */
export function todaysScene(day: string, lv: number): Scene {
  const at = Math.max(LEVELS.indexOf('A2'), Math.min(LEVELS.indexOf('C1'), lv));
  const list = SCENES.filter((s) => { const i = LEVELS.indexOf(s.level); return i === at || i === at - 1; });
  return inTurn(list, day, `tact:${at}`)[0];
}

export const warmer = (mood: number, r: Reply) => Math.max(0, Math.min(TOP, mood + r.mood));
export const won = (mood: number) => mood >= 8;

/** Which reply was spoken: the one sharing most of its words with what was heard, if it is clearly that one. */
export function heardReply(alternatives: readonly string[], replies: readonly Reply[]): Reply | null {
// words in common against words in both: a short reply inside a long one must not tie with it
  const score = (said: string, text: string) => { const a = plain(said).split(' '), b = plain(text).split(' '); return (2 * b.filter((w) => a.includes(w)).length) / (a.length + b.length); };
  const ranked = replies.map((r) => ({ r, k: Math.max(0, ...alternatives.map((s) => score(s, r.text))) })).sort((x, y) => y.k - x.k);
  return ranked[0].k >= 0.6 && ranked[0].k - ranked[1].k >= 0.2 ? ranked[0].r : null;
}
