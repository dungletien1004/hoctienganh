/** Game rules as plain functions over the save data, so they can be tested without a browser. */
import { LEVELS, ZONES, type Level, type Quest, type Word, type ZoneId, type Step, type Skill } from '../content/types';
import type { SaveData } from '../core/save';
import { dayKey, shuffle } from '../core/util';
import { record, workingLevel, levelIndex } from '../learning/proficiency';
import { dueIds, review } from '../learning/srs';
import { SPOT_POS, zoneAt, zoneUnlocked } from '../world/layout';
import { FIRST_WORDS } from '../content/words';

export const DAILY = { reviews: 12, awakened: 3, wisps: 1, reward: 60 };

export function rollDay(s: SaveData, today = dayKey()) {
  if (s.daily.day !== today) s.daily = { day: today, reviews: 0, awakened: 0, wisps: 0, claimed: false, jobs: 0 };
}

/** Days visited: any day with an answered question counts. Missing a day never takes anything away. */
export function touchStreak(s: SaveData, now = new Date()) {
  const today = dayKey(now);
  if (s.streak.last === today) return;
  s.streak.days++;
  s.streak.last = today;
}

export interface Attempt {
  id: string; level: Level; skill: Skill; ok: boolean; hinted?: boolean;
  /** schedule the memory but leave the ability estimate alone */
  noEvidence?: boolean;
  /** the game the word was used in; set only when `id` is a word */
  where?: string;
  point?: string; given?: string; expected?: string;
}

/** what stands in for an answer when the player says they do not remember */
export const FORGOT = '—';

/** The single place where an answer changes memory, ability estimate, errors and rewards. */
export function applyAttempt(s: SaveData, a: Attempt, now = new Date()) {
  rollDay(s, dayKey(now));
  touchStreak(s, now);
  const last = s.cards[a.id]?.last_review;
  const gapDays = last ? (now.getTime() - new Date(last).getTime()) / 86_400_000 : 0;
  if (gapDays >= 1) {
    s.recall.push({ gapDays: Math.floor(gapDays), ok: a.ok });
    if (s.recall.length > 500) s.recall.shift();
  }
  // Said back right after its card, a word is only on the tongue: it comes round again soon, as after help.
  // One that was never introduced and is not known has not been met: it still gets its card before the next question.
  const unmet = !a.ok && !a.noEvidence && a.given === FORGOT && a.id.startsWith('w_') && !s.cards[a.id];
  if (!unmet) review(s.cards, a.id, a.ok, a.hinted || a.noEvidence, now);
  // a helped answer says little either way; counting only its failures would let beginners do nothing but lose ground
  if (!a.noEvidence && !a.hinted) record(s.evidence[a.skill], a.level, a.ok);
  if (a.ok && !a.hinted && a.where && !s.uses[a.id]?.includes(a.where)) (s.uses[a.id] ??= []).push(a.where);
  s.daily.reviews++;
  if (a.ok) {
    s.xp += a.hinted ? 4 : 10;
    s.coins += 2;
  } else {
    const note = s.errors.find((e) => e.id === a.id);
    const given = a.given ?? '';
    if (note) Object.assign(note, { given, at: now.getTime(), count: note.count + 1 });
    else s.errors.unshift({ id: a.id, point: a.point ?? a.skill, given, expected: a.expected ?? '', at: now.getTime(), count: 1 });
    if (s.errors.length > 100) s.errors.length = 100;
  }
}

export const charLevel = (xp: number) => Math.floor(Math.sqrt(xp / 60)) + 1;

export function zoneSaturation(words: readonly Word[], awakened: ReadonlySet<string>): Record<ZoneId, number> {
  const out = {} as Record<ZoneId, number>;
  for (const z of ZONES) {
    const all = words.filter((w) => w.zone === z && w.icon);
    out[z] = all.length ? all.filter((w) => awakened.has(w.id)).length / all.length : 0;
  }
  return out;
}

export function openZones(s: SaveData): Set<ZoneId> {
  return new Set(ZONES.filter((z) => zoneUnlocked(z, s.awakened.length, s.placed)));
}

/** Zones a quest step needs the player to reach. */
function stepZones(steps: Step[]): ZoneId[] {
  return steps.flatMap((st) => {
    if (st.type !== 'find') return [];
    const z = zoneAt(...SPOT_POS[st.spot]);
    return z ? [z] : [];
  });
}

/**
 * `levelOf` lets a player who tested higher skip the chain of easier quests without doing them.
 * Nothing from C1 up is ever skipped: the ending means little to someone who has met nobody.
 */
export function questState(q: Quest, s: SaveData, npcZone: ZoneId | null, levelOf: (id: string) => Level): 'done' | 'active' | 'available' | 'locked' {
  if (s.questsDone.includes(q.id)) return 'done';
  if (s.quest?.id === q.id) return 'active';
  const open = openZones(s);
  const reachable = [...(npcZone ? [npcZone] : []), ...stepZones(q.steps)].every((z) => open.has(z));
  return reachable && q.requires.every((r) => s.questsDone.includes(r) || (s.placed !== null && levelIndex(levelOf(r)) < Math.min(levelIndex(s.placed), levelIndex('C1')))) ? 'available' : 'locked';
}

/** Words the player has not met yet, closest to their working level first. */
export function newWords(s: SaveData, words: readonly Word[], n: number, rnd = Math.random): Word[] {
  const at = levelIndex(workingLevel(s.evidence, s.placed));
  const fresh = words.filter((w) => !s.cards[w.id] && !w.zone);
  const byDistance = (w: Word) => {
    const d = levelIndex(w.level) - at;
    return d === 0 ? 0 : d < 0 ? -d : d + LEVELS.length;
  };
  // a beginner gets the words sentences are made of before "toy" and "twelve"
  const turn = (w: Word) => { const i = FIRST_WORDS.indexOf(w.id); return i < 0 ? FIRST_WORDS.length : i; };
  return shuffle(fresh, rnd).sort((a, b) => byDistance(a) - byDistance(b) || (at === 0 ? turn(a) - turn(b) : 0)).slice(0, n);
}

/** Due memories first; if nothing is due, the weakest seen ones so an encounter is never empty. */
export function reviewQueue(s: SaveData, known: ReadonlySet<string>, n: number, now = new Date()): string[] {
  const due = dueIds(s.cards, now).filter((id) => known.has(id));
  if (due.length >= n) return due.slice(0, n);
  const rest = Object.keys(s.cards)
    .filter((id) => known.has(id) && !due.includes(id))
    .sort((a, b) => s.cards[a].stability - s.cards[b].stability);
  return [...due, ...rest].slice(0, n);
}
