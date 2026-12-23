import { describe, expect, it } from 'vitest';
import { seeded } from '../src/game/daily';
import { makeSpill, nameOf } from '../src/game/spill';

describe('a cart tips over', () => {
  it('always has one right thing and four different ones, at every level', () => {
    for (let lv = 0; lv < 7; lv++) for (let i = 0; i < 300; i++) {
      const s = makeSpill(lv, seeded(`${lv}:${i}`));
      expect(new Set(s.drops.map(nameOf)).size).toBe(4);
      const t = s.drops[s.target];
      // read the sentence back the way a listener would
      const words = s.say.toLowerCase();
      if (/neither (\w+) nor (\w+)/.test(words)) {
        const [, colour, size] = words.match(/neither (\w+) nor (\w+)/)!;
        expect(s.drops.filter((d) => d.colour !== colour && (d.big ? 'big' : 'small') !== size)).toEqual([t]);
      } else if (/isn’t (red|blue|green|yellow)/.test(words)) {
        const colour = words.match(/isn’t (red|blue|green|yellow)/)![1];
        expect(s.drops.filter((d) => d.kind === t.kind && d.colour !== colour)).toEqual([t]);
        expect(words).toContain(t.kind);
      } else if (words.startsWith('i need') || words.startsWith('can you')) expect(words).toContain(`${t.colour} ${t.kind}`);
    }
  });
});
