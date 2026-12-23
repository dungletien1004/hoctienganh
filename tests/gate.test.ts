import { describe, expect, it } from 'vitest';
import { rulesFor, type Traveller } from '../src/content/gate';
import { blame, correct, makeGate, makeShift, mistake, stoppedBy } from '../src/game/gate';

const who = (o: Partial<Traveller>): Traveller => ({ top: 'blue', hat: false, carry: null, ticket: false, ...o });
const test = (band: number, words: string, v: Traveller) => rulesFor(band, 'red', 'box').find((r) => r.en.includes(words))!.test(v);

describe('the ferry gate', () => {
  it('has a fair queue every day at every level', () => {
    for (let band = 0; band < 5; band++) for (let d = 0; d < 366; d++) {
      const g = makeGate(`gate:${d}:${d % 4}`, band);
      const n = g.answer.filter(Boolean).length;
      expect(n).toBeGreaterThanOrEqual(2);
      expect(n).toBeLessThanOrEqual(4);
      expect(correct(g, g.answer)).toBe(true);
      g.rules.forEach((r, i) => {
        const wrong = g.queue.map((v) => g.rules.every((x, j) => (j === i ? r.misread(v) : x.test(v))));
        expect(correct(g, wrong)).toBe(false);
        expect(g.rules).toContain(blame(g, wrong));
      });
      g.answer.forEach((ok, i) => expect(stoppedBy(g, i).length === 0).toBe(ok));
    }
  });

  it('has other rules for every trip, and never two about the same colour or thing', () => {
    for (let band = 0; band < 5; band++) for (let d = 0; d < 366; d++) {
      const trips = makeShift(`2027-${d}`, band);
      expect(trips).toHaveLength(4);
      expect(new Set(trips.map((g) => g.rules.map((r) => r.key).join())).size, `band ${band} day ${d}`).toBe(4);
      for (const g of trips) {
        const words = g.rules.flatMap((r) => r.en.match(/red|blue|green|yellow/g) ?? []);
        expect(new Set(words).size).toBe(words.length);
      }
    }
  });

  it('names a person on the wrong side and the rule that says so', () => {
    for (let band = 0; band < 5; band++) for (let d = 0; d < 60; d++) for (const g of makeShift(`m${d}`, band)) for (let bits = 0; bits < 64; bits++) {
      const picked = g.queue.map((_, i) => !!(bits & (1 << i))), m = mistake(g, picked);
      expect(m === null).toBe(correct(g, picked));
      if (!m) continue;
      expect(picked[m.who]).toBe(m.let);
      if (m.let) expect(m.rule.test(g.queue[m.who])).toBe(false);
    }
  });

  it('reads the hard sentences the way they are meant', () => {
    expect([who({ carry: 'box' }), who({ carry: 'box', ticket: true }), who({}), who({ carry: 'bag' })].map((v) => test(3, 'unless', v))).toEqual([false, true, true, true]);
    expect([who({ hat: true }), who({ top: 'red' }), who({}), who({ hat: true, top: 'red' })].map((v) => test(3, 'neither', v))).toEqual([false, false, true, false]);
    expect([who({ hat: true }), who({ hat: true, ticket: true }), who({}), who({ ticket: true })].map((v) => test(2, 'don’t have to', v))).toEqual([false, true, false, true]);
    expect([who({ hat: true }), who({ hat: true, top: 'red' }), who({}), who({ top: 'red' })].map((v) => test(4, 'provided', v))).toEqual([false, true, true, true]);
    expect([who({}), who({ hat: true }), who({ ticket: true }), who({ hat: true, ticket: true })].map((v) => test(4, 'without either', v))).toEqual([false, true, true, true]);
    expect([who({ top: 'red' }), who({ carry: 'box' }), who({}), who({ top: 'red', carry: 'box' })].map((v) => test(1, 'or a box', v))).toEqual([true, true, false, true]);
    // the rules added with the fourth colour and the basket
    expect([who({ carry: 'box' }), who({ carry: 'basket' }), who({})].map((v) => test(0, 'No boxes', v))).toEqual([false, true, true]);
    expect([who({ carry: 'box' }), who({ carry: 'box', ticket: true }), who({}), who({ ticket: true })].map((v) => test(2, 'only need a ticket', v))).toEqual([false, true, true, true]);
    expect([who({ hat: true }), who({ ticket: true }), who({ hat: true, ticket: true }), who({})].map((v) => test(1, 'a hat and a ticket', v))).toEqual([false, false, true, false]);
    expect([who({ top: 'red' }), who({ top: 'red', hat: true }), who({}), who({ top: 'yellow', hat: true })].map((v) => test(2, 'If you are wearing', v))).toEqual([false, true, true, true]);
    expect([who({ ticket: true }), who({ carry: 'box' }), who({ ticket: true, carry: 'box' }), who({}), who({ ticket: true, carry: 'bag' })].map((v) => test(3, 'but not with both', v))).toEqual([true, true, false, false, true]);
    expect([who({ carry: 'box' }), who({ hat: true }), who({}), who({ carry: 'bag' })].map((v) => test(4, 'Unless you are carrying', v))).toEqual([true, true, false, false]);
  });

  it('uses every colour, every thing and every rule over a year', () => {
    const seen = new Set<string>();
    // the same rule whatever colour and thing it was written for
    const frame = (en: string) => en.replace(/red|blue|green|yellow/g, 'C').replace(/bags|boxes|baskets|bag|box|basket|fish/g, 'T');
    for (let band = 0; band < 5; band++) for (let d = 0; d < 366; d++) {
      const g = makeGate(`gate:${d}:${d % 4}`, band);
      for (const v of g.queue) { seen.add(v.top); if (v.carry) seen.add(v.carry); }
      for (const r of g.rules) seen.add(`${band}:${frame(r.en)}`);
    }
    for (const x of ['red', 'blue', 'green', 'yellow', 'bag', 'box', 'fish', 'basket']) expect(seen.has(x), x).toBe(true);
    for (let band = 0; band < 5; band++) for (const r of rulesFor(band, 'red', 'box')) expect(seen.has(`${band}:${frame(r.en)}`), `band ${band}: ${r.en}`).toBe(true);
  });
});
