import { describe, expect, it } from 'vitest';
import { KINDS, askLine, introLines, makeOrders, makeShift, makeStore, meaning, noun, right, says, shows, type Band, type Thing } from '../src/game/store';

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
        expect(introLines(s)[0].en).toContain(KINDS[s.many][0]);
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

  it('takes any one of them for "a" and "another", and learns something only when it tells something', () => {
    for (let d = 0; d < 200; d++) for (const band of [0, 1, 2] as Band[]) for (const s of makeShift(`${d}`, band).rooms) for (const r of s.requests) {
      if (!('any' in r.want)) continue;
      for (const id of r.want.any) expect(right(r.want, [id], false)).toBe(true);
      expect(right(r.want, [], true)).toBe(true);
      expect(right(r.want, r.want.any.slice(0, 2), false)).toBe(false);
      if (r.want.any.includes(s.talked)) expect(shows(s, r, [s.talked], false)).toBe(false);
    }
  });

  it('is a short shift of eight with at least four different things to understand, all of them in Vietnamese too', () => {
    for (let d = 0; d < 366; d++) for (const band of [0, 1, 2] as Band[]) {
      const { rooms, orders } = makeShift(`${d}`, band);
      const asks = rooms.flatMap((s) => s.requests);
      expect(asks).toHaveLength(6);
      expect(orders).toHaveLength(2);
      expect(new Set(asks.map((r) => noun(r.det, r.kind))).size).toBeGreaterThanOrEqual(4);
      asks.forEach((r, i) => { const l = askLine(r, i); expect(l.en + l.vi).not.toMatch(/___|undefined/); });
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
