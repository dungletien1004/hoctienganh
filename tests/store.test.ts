import { describe, expect, it } from 'vitest';
import { KINDS, introLines, makeOrders, makeStore, meaning, right, says, type Band, type Thing } from '../src/game/store';

const things = (n: number): Thing[] => (['red', 'blue', 'green'] as const).slice(0, n).map((colour) => ({ id: `${colour} cup`, kind: 'cup', colour }));

describe("Rosa's storehouse", () => {
  it('knows what each word points at', () => {
    // [how many, held, a, the, another, the other, the others], talking about the red one
    const table: [number, string | null, unknown, unknown, unknown, unknown, unknown][] = [
      [1, null, null, { exact: ['red cup'] }, null, null, null],
      [2, null, { any: ['red cup', 'blue cup'] }, { exact: ['red cup'] }, null, null, null],
      [2, 'blue cup', { any: ['red cup', 'blue cup'] }, { exact: ['red cup'] }, null, { exact: ['red cup'] }, null],
      [3, 'blue cup', { any: ['red cup', 'blue cup', 'green cup'] }, { exact: ['red cup'] }, { any: ['red cup', 'green cup'] }, null, { exact: ['red cup', 'green cup'] }],
    ];
    for (const [n, held, ...wants] of table) {
      expect((['a', 'the', 'another', 'the other', 'the others'] as const).map((d) => meaning(d, 'cup', things(n), 'red cup', held))).toEqual(wants);
    }
    expect(meaning('the', 'cup', things(3), 'a box', null)).toBeNull();
  });

  it('has sensible requests every day, and "whichever" alone never wins', () => {
    for (let d = 0; d < 366; d++) for (const band of [0, 1, 2] as Band[]) {
      const day = [0, 1, 2].map((i) => makeStore(`store:${d}:${i}`, band));
      for (const s of day) {
        expect(s.held).not.toBe(s.talked);
        expect(introLines(s)[0]).toContain(KINDS[s.many][0]);
        for (const r of s.requests) {
          const ids = 'any' in r.want ? r.want.any : r.want.exact;
          expect(ids.length).toBeGreaterThan(0);
          expect(ids).not.toContain(s.held);
        }
      }
      const all = day.flatMap((s) => s.requests);
      expect(all.length).toBeGreaterThanOrEqual(6);
      expect(all.filter((r) => right(r.want, [], true)).length / all.length).toBeLessThan(0.7);
    }
  });

  it('has a word for everything the player is asked to say', () => {
    for (let d = 0; d < 366; d++) for (const band of [0, 1, 2] as Band[]) {
      const s = makeStore(`store:${d}:2`, band);
      const orders = makeOrders(s, band, `orders:${d}`, 3);
      expect(orders.length).toBeGreaterThan(0);
      for (const o of orders) {
        expect(o.choices.some((c) => says(s, o, c))).toBe(true);
        expect(o.choices.every((c) => says(s, o, c))).toBe(false);
      }
    }
  });
});
