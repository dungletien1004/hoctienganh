/**
 * The one place that decides which words a game asks about, so that a word met in one game
 * comes back in another when it is due, was missed, or has only ever been used in one setting.
 */
import type { Level, Word } from '../content/types';
import type { SaveData } from '../core/save';
import { FIRST_WORDS } from '../content/words';
import { levelIndex } from './proficiency';

/** Why a word is worth asking about now. Bigger is more useful; unseen words score lowest. */
export function need(s: SaveData, w: Word, now = new Date()): number {
  const card = s.cards[w.id];
  if (!card) return 0;
  // old mistakes stop counting once the word has settled
  const missed = card.stability < 10 ? Math.min(3, s.errors.find((e) => e.id === w.id)?.count ?? 0) : 0;
  const late = (now.getTime() - new Date(card.due).getTime()) / 86_400_000;
  const due = late >= 0 ? 4 + Math.min(2, late / 3) : 0;
  const shaky = 2 / (1 + card.stability / 5);
  // known but only ever used in one kind of task: worth meeting somewhere else
  const narrow = Math.max(0, 1 - (s.uses[w.id]?.length ?? 0) / 3);
  return 1 + due + missed + shaky + narrow;
}

export interface PickOptions {
  /** which words the game can use at all */
  fit?: (w: Word) => boolean;
  rand?: () => number;
  now?: Date;
  /** share of the round given to words never met; 0 for games that test hearing or spelling cold */
  fresh?: number;
}

/**
 * `n` words for a round: mostly ones the player has met, the neediest first, with a few new ones
 * at or just under their level. Falls back to easier words when the level has too few.
 */
export function pickWords(s: SaveData, words: readonly Word[], lv: Level, n: number, opts: PickOptions = {}): Word[] {
  const { fit = () => true, rand = Math.random, now = new Date(), fresh = 0.2 } = opts;
  const top = Math.max(1, levelIndex(lv));
  const usable = words.filter(fit);
  // the words a beginner needs first are likelier, never certain: two days should differ
  const early = (w: Word) => { const i = levelIndex(lv) === 0 ? FIRST_WORDS.indexOf(w.id) : -1; return i < 0 ? 0 : 0.6 * (1 - i / FIRST_WORDS.length); };
  // a little chance keeps two rounds in a row from being the same list
  const seen = usable.filter((w) => s.cards[w.id]).map((w) => ({ w, k: need(s, w, now) + rand() * 1.5 })).sort((a, b) => b.k - a.k).map((x) => x.w);
  const unseen = usable.filter((w) => !s.cards[w.id] && levelIndex(w.level) <= top)
    .map((w) => ({ w, k: (levelIndex(lv) === 0 ? -1 : 1) * levelIndex(w.level) + rand() + early(w) })).sort((a, b) => b.k - a.k).map((x) => x.w);
  const wantNew = Math.min(unseen.length, Math.max(Math.round(n * fresh), n - seen.length));
  const out = [...seen.slice(0, n - wantNew), ...unseen.slice(0, wantNew)];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Word ids a game should favour today, neediest first; drawn once a day and kept, so reopening changes nothing. */
export function wantedToday(s: SaveData, words: readonly Word[], lv: Level, game: string, fit: (w: Word) => boolean, n = 6): string[] {
  return (s.games.rounds[game] ??= pickWords(s, words, lv, n, { fit: (w) => !!s.cards[w.id] && fit(w), fresh: 0 }).sort((a, b) => need(s, b) - need(s, a)).map((w) => w.id));
}
