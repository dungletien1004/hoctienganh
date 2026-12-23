import { describe, expect, it } from 'vitest';
import { makeBulletin } from '../src/game/radio';
import { clueLine, makeCase, solutions } from '../src/game/mystery';

const days = Array.from({ length: 365 }, (_, i) => `2027-${i}`);

describe('the missing thing', () => {
  it('always has exactly one culprit', () => {
    for (const lv of [0, 1, 2, 3, 6]) {
      for (const others of [['a', 'b', 'c'], ['a', 'b', 'c', 'd', 'e', 'f', 'g']]) {
        for (const day of days) {
          const kase = makeCase(day, lv, others);
          expect(solutions(kase).map((s) => s.id)).toEqual([kase.culprit]);
          expect(kase.clues.map((c) => clueLine(c, lv)).join(' ')).not.toContain('undefined');
        }
      }
    }
  });
});

describe('echo radio', () => {
  const reach = {
    places: [{ spot: 'dock' as const, name: 'the dock' }, { spot: 'fish_stall' as const, name: 'the fish stall' }],
    npcs: [{ id: 'n_marlo', name: 'Captain Marlo' }],
    things: [],
  };
  it('gives a doable walk even to someone with nothing woken yet', () => {
    for (const lv of [0, 1, 4]) {
      const b = makeBulletin('d', lv, reach);
      expect(b.tasks.length).toBeGreaterThanOrEqual(2);
      expect(b.lines).toHaveLength(b.tasks.length + 1);
      expect(makeBulletin('d', lv, reach)).toEqual(b);
    }
  });
});
