/** Lost in the Fog: who is lost today, where they stand and where they want to go. */
import { LOST_PEOPLE, LOST_PLACES } from '../content/lost';
import type { Line, SpotId } from '../content/types';
import { SPOT_POS, zoneAt } from '../world/layout';
import { dayNumber } from './days';
import { inTurn, seeded, shuffled } from './daily';

/** wrong calls and wrong answers allowed, together */
export const LOST_TRIES = 3;
export const CALL_RANGE = 8;
/** nobody is found here: a visitor stands just off the spot, which at the fountain is in the water */
const NOWHERE_TO_STAND: readonly SpotId[] = ['fountain'];

export interface Lost {
  name: string;
  at: SpotId;
  home: SpotId;
  /** what they say about where they stand; the first line is true of no other place */
  lines: Line[];
  want: Line;
  /** four places the player may announce, `home` among them */
  choices: SpotId[];
}

/** `level` is an index into LEVELS; `spots` are the places the player can walk to. */
export function makeLost(day: string, level: number, spots: readonly SpotId[]): Lost | null {
  const rand = seeded(`lost:${day}`);
  const known = shuffled(spots.filter((s) => LOST_PLACES[s]), rand);
  if (known.length < 4) return null;
  // each place has its turn, and by its next turn it is described in other words
  const stand = (Object.keys(LOST_PLACES) as SpotId[]).filter((s) => known.includes(s) && !NOWHERE_TO_STAND.includes(s));
  const at = inTurn(stand, day, 'lost')[0], [n, again] = dayNumber(day);
  const [home, ...others] = known.filter((s) => s !== at);
  const place = LOST_PLACES[at]!, tellings = level >= 3 ? place.hard : place.easy;
  return {
    name: LOST_PEOPLE[Math.floor(rand() * LOST_PEOPLE.length)],
    at,
    home,
    lines: [...tellings[(Math.floor(n / stand.length) + again) % tellings.length]],
    want: LOST_PLACES[home]!.want,
    choices: shuffled([home, ...others.slice(0, 3)], rand),
  };
}

/** big buildings: their back door is further from the spot in front of them */
const WIDE: Partial<Record<SpotId, number>> = { apple_tree: 2, lighthouse: 4, library: 4, town_hall: 5, barn: 4, clock_tower: 3, cafe: 3 };
export const isNear = (x: number, z: number, spot: SpotId) => Math.hypot(x - SPOT_POS[spot][0], z - SPOT_POS[spot][1]) <= CALL_RANGE + (WIDE[spot] ?? 0);

/** How a wrong call went: which place this is, if it is one, and whether the right one is far. */
export function judgeCall(x: number, z: number, at: SpotId): { here: SpotId | null; far: 'near' | 'zone' | 'far' } {
  const away = (s: SpotId) => Math.hypot(x - SPOT_POS[s][0], z - SPOT_POS[s][1]);
  const here = (Object.keys(LOST_PLACES) as SpotId[]).filter((s) => s !== at && away(s) <= CALL_RANGE).sort((a, b) => away(a) - away(b))[0] ?? null;
  return { here, far: away(at) <= CALL_RANGE * 2 ? 'near' : zoneAt(x, z) !== null && zoneAt(x, z) === zoneAt(...SPOT_POS[at]) ? 'zone' : 'far' };
}
