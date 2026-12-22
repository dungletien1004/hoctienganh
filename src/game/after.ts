/** What there is to do once the last letter is answered: brighten areas, and the fog drifting back. */
import { ZONES, type Word, type ZoneId } from '../content/types';
import type { SaveData } from '../core/save';
import { stage } from '../learning/srs';

export const storyOver = (s: SaveData) => s.questsDone.includes('q_last_letter');

export interface Bright { zone: ZoneId; strong: number; total: number; due: string[] }

/** The area furthest from being remembered well, and which of its words can be reviewed now. */
export function dimmest(s: SaveData, words: readonly Word[], now = new Date()): Bright | null {
  const rows = ZONES.map((zone) => {
    const mine = words.filter((w) => w.zone === zone);
    return { zone, mine, strong: mine.filter((w) => stage(s.cards, w.id) >= 3).length };
  }).filter((r) => r.mine.length && r.strong < r.mine.length)
    .sort((a, b) => a.strong / a.mine.length - b.strong / b.mine.length);
  const row = rows[0];
  if (!row) return null;
  // only words that are due: cramming the same day would not make them stick
  const due = row.mine.filter((w) => s.cards[w.id] && s.cards[w.id].due.getTime() <= now.getTime())
    .sort((a, b) => s.cards[a.id].stability - s.cards[b.id].stability).map((w) => w.id).slice(0, 8);
  return { zone: row.zone, strong: row.strong, total: row.mine.length, due };
}

/** One freed area a day gets its fog back; which one follows from the date. */
export function foggyZone(s: SaveData, today: string): ZoneId | null {
  if (!storyOver(s) || s.fogDay === today) return null;
  const freed = ZONES.filter((z) => s.badges.includes(`boss_${z}`));
  if (!freed.length) return null;
  const n = [...today].reduce((a, c) => a + c.charCodeAt(0), 0);
  return freed[n % freed.length];
}
