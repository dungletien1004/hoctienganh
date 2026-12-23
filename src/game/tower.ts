/**
 * The Fog Tower: an endless climb. Before each floor the player picks one of two doors, so the
 * run is a string of small bets on what they know: a safe door is one floor, a hard one is two.
 */
import { LEVELS, type Drill, type Level, type Word } from '../content/types';
import type { SaveData } from '../core/save';
import { blank, type ChallengeKind } from '../learning/challenge';
import { levelIndex } from '../learning/proficiency';
import { pickWords } from '../learning/pick';

export type Room = 'ear' | 'meaning' | 'write' | 'context' | 'grammar';
export interface Door { room: Room; level: Level; climb: 1 | 2; id: string; kind?: ChallengeKind }

export type Charm = 'heart' | 'shield' | 'lantern' | 'coins';
export const CHARMS: Record<Charm, { icon: string; name: string; what: string }> = {
  heart: { icon: '❤️', name: 'Trái tim', what: 'Thêm một mạng' },
  shield: { icon: '🛡️', name: 'Khiên', what: 'Lần sai kế tiếp không mất mạng' },
  lantern: { icon: '🏮', name: 'Đèn lồng', what: 'Bốn tầng tới: câu trắc nghiệm bớt một đáp án sai' },
  coins: { icon: '🪙', name: 'Túi xu', what: 'Nhận ngay 10 xu' },
};

export const HEARTS = 3;
/** up to A1 a run has more hearts, asks what has been met first, and brings a missed thing back once */
export const GENTLE_HEARTS = 5;
export const gentle = (base: Level) => levelIndex(base) <= levelIndex('A1');
export const LANDING = 5;
/** floors at the foot of the tower where a beginner's miss costs nothing */
export const SAFE_FLOORS = 3;

export interface Climb {
  height: number;
  hearts: number;
  shield: number;
  lantern: number;
  /** items already asked in this run */
  used: string[];
  missed: string[];
  /** the next landing still to be reached, where a charm is chosen */
  landing: number;
  /** a door missed a moment ago and just explained: the next plain door asks it again. Beginners only */
  again: Door | null;
  /** misses in a row: after two of them the next plain door is about something known well */
  slips: number;
  /** how often "I don't know" may still be said for nothing */
  passes: number;
}
/** enough to be honest now and then, too few to climb by skipping whatever is hard */
const PASSES = 3;
export const heartsFor = (base?: Level) => (base && gentle(base) ? GENTLE_HEARTS : HEARTS);
export const newClimb = (base?: Level): Climb => ({ slips: 0, passes: PASSES, again: null, height: 0, hearts: heartsFor(base), shield: 0, lantern: 0, used: [], missed: [], landing: LANDING });

/** The ordinary door's level: starts one below the player's own and rises one step every eight floors. */
export function floorLevel(height: number, base: Level): Level {
  return LEVELS[Math.min(LEVELS.length - 1, Math.max(0, levelIndex(base) - 1 + Math.floor((height + 5) / 8)))];
}

export interface Shelf { words: readonly Word[]; drills: readonly Drill[]; voice: boolean }

const KIND: Record<Exclude<Room, 'grammar'>, ChallengeKind> = { ear: 'listen', meaning: 'meaning', write: 'type', context: 'cloze' };

/** Something to ask in this room at this level, never the same thing twice in a run while others are left. */
function furnish(s: SaveData, climb: Climb, shelf: Shelf, room: Room, lv: Level, rand: () => number): string | undefined {
  const free = (id: string) => !climb.used.includes(id);
  if (room === 'grammar') {
    const list = shelf.drills.filter((d) => d.level === lv && free(d.id));
    const weak = new Set(s.errors.map((e) => e.point));
    const from = list.filter((d) => weak.has(d.point) && rand() < 0.6);
    const pool = from.length ? from : list;
    return pool[Math.floor(rand() * pool.length)]?.id;
  }
  const fit = (w: Word) => w.level === lv && free(w.id)
    // writing a word nobody has shown you is not a test of anything
    && (room !== 'write' || !!s.cards[w.id])
    && (room !== 'context' || (!!s.cards[w.id] && !!blank(w.ex, w.en)));
  return pickWords(s, shelf.words, lv, 1, { fit, rand, fresh: rand() < 0.35 ? 1 : 0 })[0]?.id;
}

/** Two doors in different rooms; the second is one level harder and worth two floors. */
export function doors(s: SaveData, climb: Climb, shelf: Shelf, base: Level, rand: () => number = Math.random): Door[] {
  const plain = floorLevel(climb.height, base);
  const hard = LEVELS[Math.min(LEVELS.length - 1, levelIndex(plain) + 1)];
  const rooms: Room[] = ['meaning', 'write', 'context', 'grammar', ...(shelf.voice ? ['ear' as const] : [])];
  const out: Door[] = [];
  if (climb.again) out.push(climb.again);
  // the first floors of a beginner's climb are about words already met, to be recognised and not written
  else if (gentle(base) && climb.height < LANDING) {
    const met = shelf.words.filter((w) => s.cards[w.id] && !climb.used.includes(w.id) && levelIndex(w.level) <= levelIndex(plain) + 1);
    const sure = [...met].sort((a, b) => s.cards[b.id].stability - s.cards[a.id].stability).slice(0, 5);
    const from = climb.slips >= 2 ? sure : met;
    const word = from[Math.floor(rand() * from.length)];
    const room: Room = shelf.voice && rand() < 0.5 ? 'ear' : 'meaning';
    if (word) out.push({ room, level: word.level, climb: 1, id: word.id, kind: KIND[room] });
  }
  // the harder door of a beginner's first floors is another kind of question, not a level they have never seen
  const up = gentle(base) && climb.height < SAFE_FLOORS ? plain : hard;
  for (const [lv, climbBy] of out.length ? [[up, 2]] as const : [[plain, 1], [up, 2]] as const) {
    const order = rooms.filter((r) => !out.some((d) => d.room === r)).map((r) => ({ r, k: rand() })).sort((a, b) => a.k - b.k).map((x) => x.r);
    for (const room of order) {
      const id = furnish(s, climb, shelf, room, lv, rand);
      if (id && !out.some((d) => d.id === id)) {
        out.push({ room, level: lv, climb: climbBy, id, kind: room === 'grammar' ? undefined : KIND[room] });
        break;
      }
    }
  }
  return out;
}

export type Outcome = 'up' | 'shielded' | 'spared' | 'passed' | 'hurt' | 'over';

/** Going through a door. A miss costs a heart and leaves the climber where they stand. */
export function pass(climb: Climb, door: Door, ok: boolean, base?: Level, forgot = false): Outcome {
  // asked once more, not for ever: a second miss lets it go
  climb.again = !ok && base && gentle(base) && !climb.missed.includes(door.id) ? { ...door, climb: 1 } : null;
  climb.used.push(door.id);
  if (climb.lantern > 0) climb.lantern--;
  if (ok) {
    climb.height += door.climb;
    climb.slips = 0;
    return 'up';
  }
  if (!climb.missed.includes(door.id)) climb.missed.push(door.id);
  climb.slips++;
  if (forgot && climb.passes > 0) {
    climb.passes--;
    return 'passed';
  }
  if (base && gentle(base) && climb.height < SAFE_FLOORS) return 'spared';
  if (climb.shield > 0) {
    climb.shield--;
    return 'shielded';
  }
  climb.hearts--;
  return climb.hearts > 0 ? 'hurt' : 'over';
}

export const atLanding = (climb: Climb) => climb.height >= climb.landing;

export function takeCharm(climb: Climb, charm: Charm) {
  while (climb.landing <= climb.height) climb.landing += LANDING;
  if (charm === 'heart') climb.hearts++;
  if (charm === 'shield') climb.shield++;
  if (charm === 'lantern') climb.lantern += 4;
}

export function offerCharms(rand: () => number = Math.random): Charm[] {
  const all = Object.keys(CHARMS) as Charm[];
  all.splice(Math.floor(rand() * all.length), 1);
  return all;
}
