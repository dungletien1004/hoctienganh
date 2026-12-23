/** How far a quest sits above what the player has shown, and what to practise before a steep one. */
import type { Drill, Level, Quest, Word } from '../content/types';
import type { SaveData } from '../core/save';
import { levelIndex } from '../learning/proficiency';

/** bands a quest is above the level the player is working at; 0 or less is within reach */
export const stretch = (quest: Level, working: Level) => levelIndex(quest) - levelIndex(working);

/** words a quest names outright */
export function questWords(q: Quest): string[] {
  return [...new Set(q.steps.flatMap((st) =>
    st.type === 'practice' ? st.words ?? [] : st.type === 'serve' ? st.menu : st.type === 'find' && st.carry ? [st.carry] : []))];
}

/**
 * A short run-up to a quest above the player's level: the quest's own new words, then grammar
 * from the levels in between (its own points first), then new words from those levels.
 * Empty when the quest is within reach.
 */
export function warmUp(q: Quest, s: SaveData, words: readonly Word[], drills: readonly Drill[], working: Level, n = 5): string[] {
  const at = levelIndex(working), top = levelIndex(q.level);
  if (top <= at) return [];
  const between = (l: Level) => levelIndex(l) > at && levelIndex(l) <= top;
  const fresh = questWords(q).filter((id) => !s.cards[id] && words.some((w) => w.id === id)).slice(0, 3);
  // the quest asks its own drills itself; the run-up takes their neighbours
  const own = q.steps.flatMap((st) => (st.type === 'practice' ? st.drills ?? [] : []));
  const points = new Set(own.map((id) => drills.find((d) => d.id === id)?.point));
  const grammar = drills.filter((d) => between(d.level) && !own.includes(d.id) && !s.cards[d.id])
    .sort((a, b) => Number(points.has(b.point)) - Number(points.has(a.point)) || levelIndex(a.level) - levelIndex(b.level));
  // one drill a point, so the run-up is not five questions about the same thing
  const seen = new Set<string>();
  const picked = grammar.filter((d) => !seen.has(d.point) && seen.add(d.point)).slice(0, Math.max(0, n - fresh.length)).map((d) => d.id);
  const more = words.filter((w) => !w.zone && between(w.level) && !s.cards[w.id] && !fresh.includes(w.id))
    .sort((a, b) => levelIndex(a.level) - levelIndex(b.level)).slice(0, Math.max(0, n - fresh.length - picked.length)).map((w) => w.id);
  return [...fresh, ...picked, ...more];
}
