/** The messenger: three messages a day at the player's level, carried from one islander to the next. */
import { MESSAGES, type Message } from '../content/messages';
import { LEVELS } from '../content/types';
import { inTurn } from './daily';

export const CARRIED = 3;

/** Messages between people who can both be reached, at the level or the nearest one below that has any. */
export function todaysMessages(day: string, lv: number, reach: ReadonlySet<string>): Message[] {
  for (let i = Math.max(1, Math.min(lv, LEVELS.indexOf('B2'))); i >= 1; i--) {
    const list = MESSAGES.filter((m) => m.level === LEVELS[i] && reach.has(m.from) && reach.has(m.to));
    // the day's three start where yesterday's ended
    if (list.length >= CARRIED) return inTurn(list, day, `messages:${LEVELS[i]}`).slice(0, CARRIED);
  }
  return [];
}

/** "that" is optional after said, and short and long forms are the same word. */
export const sameReport = (a: string, b: string) => {
  const flat = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/\bcouldn't\b/g, 'could not').replace(/\bhadn't\b/g, 'had not')
    .replace(/[^a-z' ]+/g, ' ').replace(/\b(said|felt|told you) that\b/g, '$1').replace(/\bif\b(?= you were)/g, 'whether').replace(/\s+/g, ' ').trim();
  return flat(a) === flat(b);
};
