import { describe, expect, it } from 'vitest';
import { LOST_PLACES } from '../src/content/lost';
import type { SpotId } from '../src/content/types';
import { isNear, makeLost } from '../src/game/lost';
import { SPOT_POS } from '../src/world/layout';

const days = Array.from({ length: 366 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));
const spots = Object.keys(LOST_PLACES) as SpotId[];
const beginner: SpotId[] = ['dock', 'fish_stall', 'fountain', 'well', 'cafe'];

describe('lost in the fog', () => {
  it('never says the name of the place it describes', () => {
    for (const p of Object.values(LOST_PLACES)) {
      const name = p.name.replace('the ', '').replace('é', 'e');
      for (const line of [...p.easy, ...p.hard, p.want]) expect(line.en.toLowerCase().replace('é', 'e'), line.en).not.toMatch(new RegExp(`\\b${name}\\b`));
    }
  });

  it('keeps two places far enough apart that one call cannot find both', () => {
    for (const a of spots) for (const b of spots) if (a !== b) expect(isNear(...SPOT_POS[a], b), `${a} ${b}`).toBe(false);
  });

  it('gives a fair round every day, to beginners and to strong players', () => {
    for (const day of days) for (let level = 0; level <= 6; level++) for (const open of [beginner, spots]) {
      const lost = makeLost(day, level, open)!;
      expect(lost.at).not.toBe(lost.home);
      expect(lost.at).not.toBe('fountain');
      expect(new Set(lost.choices).size).toBe(4);
      expect(lost.choices).toContain(lost.home);
      for (const s of [lost.at, ...lost.choices]) expect(open).toContain(s);
      expect(lost.lines).toHaveLength(3);
    }
  }, 30_000);

  it('gives the same round all day, and none when too little is open', () => {
    expect(makeLost(days[0], 1, spots)).toEqual(makeLost(days[0], 1, spots));
    expect(makeLost(days[0], 1, ['dock', 'fish_stall'])).toBeNull();
  });
});
