import { describe, expect, it } from 'vitest';
import { LOST_PLACES } from '../src/content/lost';
import type { SpotId } from '../src/content/types';
import { isNear, judgeCall, makeLost } from '../src/game/lost';
import { SPOT_POS } from '../src/world/layout';

const days = Array.from({ length: 366 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));
const spots = Object.keys(LOST_PLACES) as SpotId[];
const beginner: SpotId[] = ['dock', 'fish_stall', 'fountain', 'well', 'cafe'];

describe('lost in the fog', () => {
  it('never says the name of the place it describes', () => {
    for (const p of Object.values(LOST_PLACES)) {
      const name = p.name.replace('the ', '').replace('é', 'e');
      for (const line of [...p.easy.flat(), ...p.hard.flat(), p.want]) expect(line.en.toLowerCase().replace('é', 'e'), line.en).not.toMatch(new RegExp(`\\b${name}\\b`));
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

  it('describes a place in at least three ways, and never in the same words two days or two rounds running', () => {
    for (const s of spots) if (s !== 'fountain') for (const list of [LOST_PLACES[s]!.easy, LOST_PLACES[s]!.hard]) {
      expect(list.length, s).toBeGreaterThanOrEqual(3);
      expect(new Set(list.flat().map((l) => l.en)).size, s).toBeGreaterThanOrEqual(list.length * 3 - 1);
    }
    for (const level of [0, 4]) for (const open of [beginner, spots]) {
      const told = days.map((d) => makeLost(d, level, open)!);
      told.forEach((x, i) => {
        if (i) expect(x.lines[0].en, days[i]).not.toBe(told[i - 1].lines[0].en);
        expect(makeLost(`${days[i]}#1`, level, open)!.lines[0].en, `${days[i]} again`).not.toBe(x.lines[0].en);
        // the next time the same place comes round, it is described in other words
        const before = told.slice(0, i).filter((y) => y.at === x.at).at(-1);
        if (before) expect(x.lines[0].en).not.toBe(before.lines[0].en);
      });
    }
  });

  it('says where a wrong call was made and how far off it was', () => {
    expect(judgeCall(...SPOT_POS.cafe, 'well')).toEqual({ here: 'cafe', far: 'near' });
    expect(judgeCall(...SPOT_POS.library, 'dock')).toEqual({ here: 'library', far: 'far' });
    expect(judgeCall(...SPOT_POS.barn, 'apple_tree').far).toBe('zone');
    expect(judgeCall(0, 45, 'dock').here).toBeNull();
  });

  it('gives the same round all day, and none when too little is open', () => {
    expect(makeLost(days[0], 1, spots)).toEqual(makeLost(days[0], 1, spots));
    expect(makeLost(days[0], 1, ['dock', 'fish_stall'])).toBeNull();
  });
});
