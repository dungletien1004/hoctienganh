/** Lost in the Fog: who is lost today, where they stand and where they want to go. */
import { LOST_PEOPLE, LOST_PLACES } from '../content/lost';
import type { Line, SpotId } from '../content/types';
import { SPOT_POS } from '../world/layout';
import { seeded, shuffled } from './daily';

/** wrong calls and wrong answers allowed, together */
export const LOST_TRIES = 3;
export const CALL_RANGE = 8;
/** nobody is found here: a visitor stands just off the spot, which at the fountain is in the water */
const NOWHERE_TO_STAND: readonly SpotId[] = ['fountain'];

export interface Lost {
  name: string;
  at: SpotId;
  home: SpotId;
  /** what they say about where they stand */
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
  const at = known.find((s) => !NOWHERE_TO_STAND.includes(s))!;
  const [home, ...others] = known.filter((s) => s !== at);
  const place = LOST_PLACES[at]!;
  return {
    name: LOST_PEOPLE[Math.floor(rand() * LOST_PEOPLE.length)],
    at,
    home,
    lines: shuffled(level >= 3 ? place.hard : place.easy, rand),
    want: LOST_PLACES[home]!.want,
    choices: shuffled([home, ...others.slice(0, 3)], rand),
  };
}

export const isNear = (x: number, z: number, spot: SpotId) => Math.hypot(x - SPOT_POS[spot][0], z - SPOT_POS[spot][1]) <= CALL_RANGE;
