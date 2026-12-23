/** The messenger: three messages a day at the player's level, carried from one islander to the next. */
import { MESSAGES, type Message } from '../content/messages';
import { NPCS } from '../content/npcs';
import { LEVELS } from '../content/types';
import { SPOT_POS } from '../world/layout';
import { dayNumber } from './days';
import { inTurn, tokens } from './daily';

export const CARRIED = 3;
/** up to A1 the two people stand within this many steps of each other: the message, not the walk, is what is hard */
const CLOSE_BY = 30;

const spotOf = (id: string) => SPOT_POS[NPCS.find((n) => n.id === id)!.spot];
const between = (a: string, b: string) => { const [x, z] = spotOf(a), [u, w] = spotOf(b); return Math.hypot(x - u, z - w); };

/** The same three messages in the order that takes the least walking. */
function shortest(list: Message[]): Message[] {
  const walk = (l: Message[]) => l.reduce((sum, m, i) => sum + between(m.from, m.to) + (i ? between(l[i - 1].to, m.from) : 0), 0);
  const orders = (l: Message[]): Message[][] => (l.length < 2 ? [l] : l.flatMap((m, i) => orders([...l.slice(0, i), ...l.slice(i + 1)]).map((rest) => [m, ...rest])));
  return orders(list).reduce((best, l) => (walk(l) < walk(best) - 0.01 ? l : best));
}

/** Messages between people who can both be reached, at the level or the nearest one below that has any. */
export function todaysMessages(day: string, lv: number, reach: ReadonlySet<string>): Message[] {
  for (let i = Math.max(1, Math.min(lv, LEVELS.indexOf('B2'))); i >= 1; i--) {
    const all = MESSAGES.filter((m) => m.level === LEVELS[i] && reach.has(m.from) && reach.has(m.to));
    const close = i === 1 ? all.filter((m) => between(m.from, m.to) <= CLOSE_BY) : [];
    const list = close.length >= CARRIED * 2 ? close : all;
    if (list.length < CARRIED) continue;
    // above that one message goes the long way across the island and two stay near by
    const near = all.filter((m) => between(m.from, m.to) <= CLOSE_BY), far = all.filter((m) => !near.includes(m));
    if (i > 1 && near.length >= 6 && far.length >= 4) {
      const [n, again] = dayNumber(day), pick = (from: Message[], key: string, count: number) => {
        const order = inTurn(from, '1970-01-01', `messages:${key}:${LEVELS[i]}`), at = n * count + again * Math.ceil(order.length / 2);
        return Array.from({ length: count }, (_, k) => order[(at + k) % order.length]);
      };
      return shortest([...pick(near, 'near', 2), ...pick(far, 'far', 1)]);
    }
    // the day's three start where yesterday's ended; a second round the same day comes from the other half
    const [n, again] = dayNumber(day), order = inTurn(list, '1970-01-01', `messages:${LEVELS[i]}`);
    const from = n * CARRIED + again * (Math.floor(list.length / 2) + 1);
    return shortest(Array.from({ length: CARRIED }, (_, k) => order[(from + k) % order.length]));
  }
  return [];
}

/**
 * One spelling for things that mean the same when a message is passed on. It is carried the same day to someone close by,
 * so "tomorrow" and "here" are still as true as "the next day" and "there"; "that" is optional; a name does for he or she.
 */
const flat = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/'ve\b/g, ' have').replace(/\b(\w+)n't've\b/g, '$1 not have').replace(/\b(should|would)n't\b/g, '$1 not')
  .replace(/\bcouldn't\b/g, 'could not').replace(/\bhadn't\b/g, 'had not').replace(/\bdidn't\b/g, 'did not').replace(/\bdoesn't\b/g, 'does not').replace(/\b(s?he)'d (?=like)/g, '$1 would ').replace(/\bmustn't\b/g, 'must not')
  .replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim()
  .replace(/^(captain marlo|marlo|pip) /, 'he ').replace(/^(suri|nana bo|nana) /, 'she ')
  // the player heard it, so "she told me" and "she said to me" are as true as "she said"; "told me to" is another matter
  .replace(/^(s?he) (?:told|said to) me (?!not |to )/, '$1 said ')
  .replace(/^(s?he) (?:tells|says to) me (?!not |to )/, '$1 says ')
  // "she says" and "she said", "he wants to know" and "he was wondering": one errand, told in the present or the past
  .replace(/^(s?he) asks\b/, '$1 asked').replace(/^(s?he) asked me (?!to |not )/, '$1 asked ')
  .replace(/\bought to have\b/g, 'should have').replace(/\bought to\b/g, 'should')
  .replace(/^(s?he) (?:wants to know|wanted to know|wonders|wondered|was wondering|is wondering|would like to know|was asking) /, '$1 asked ')
  .replace(/\b(said|felt|thought|thinks|admitted|promised|suggested|insisted|denied|says|told you|tells you) that\b/g, '$1')
  .replace(/\b(s?he) told you (?=s?he\b)/g, '$1 said ')
  .replace(/\b(asked|wondered|know) (you )?if\b/g, '$1 whether').replace(/\basked you whether\b/g, 'asked whether')
  .replace(/\bthe (next|following) day\b/g, 'tomorrow').replace(/\bthe (night before|previous night)\b/g, 'last night').replace(/\bthat (morning|evening|afternoon)\b/g, 'this $1')
  .replace(/\bthat day\b/g, 'today').replace(/\bthe (following|next) week\b|\bthe week after\b/g, 'next week').replace(/\bthere\b/g, 'here');
export const sameReport = (a: string, b: string) => flat(a) === flat(b);
/** Any of the ways to pass this message on. */
export const accepts = (m: Message, text: string) => {
  // "she says" does for "she said"; "she said she will" does not come in by that door, since only the asked-for word is changed
  const said = flat(text).replace(/^(s?he) says\b/, '$1 said');
  return [m.told, ...m.also].some((x) => sameReport(text, x) || (!/^\S+ says /.test(x) && said === flat(x)));
};

/** The typed words, with the ones that do not belong marked: compared with whichever right answer comes closest. */
export function markReport(m: Message, text: string): { text: string; ok: boolean }[] {
  const given = tokens(text), key = (w: string) => w.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z']/g, '');
  const marks = [m.told, ...m.also].map((want) => {
    const a = given.map(key), b = tokens(want).map(key);
    const best = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) best[i][j] = a[i] === b[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
    const ok = a.map(() => false);
    for (let i = 0, j = 0; i < a.length && j < b.length;) {
      if (a[i] === b[j]) { ok[i] = true; i++; j++; } else if (best[i + 1][j] >= best[i][j + 1]) i++; else j++;
    }
    return ok;
  });
  // the ways of opening a report that `flat` takes are never the mistake
  const opening = text.match(/^\s*(?:captain marlo|marlo|pip|suri|nana bo|nana|s?he)(?: (?:(?:told|said to|says to|tells|asked) me(?: that)?|says|asks))?(?= )/i)?.[0].trim().split(/\s+/).length ?? 0;
  for (const m of marks) for (let i = 0; i < opening; i++) m[i] = true;
  const right = (ok: boolean[]) => ok.filter(Boolean).length;
  const top = marks.reduce((a, b) => (right(b) > right(a) ? b : a));
  return given.map((w, i) => ({ text: w, ok: top[i] }));
}
