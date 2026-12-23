import { describe, expect, it } from 'vitest';
import { rulesFor, type Traveller } from '../src/content/gate';
import { blame, correct, makeGate, stoppedBy } from '../src/game/gate';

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

  it('reads the hard sentences the way they are meant', () => {
    expect([who({ carry: 'box' }), who({ carry: 'box', ticket: true }), who({}), who({ carry: 'bag' })].map((v) => test(3, 'unless', v))).toEqual([false, true, true, true]);
    expect([who({ hat: true }), who({ top: 'red' }), who({}), who({ hat: true, top: 'red' })].map((v) => test(3, 'neither', v))).toEqual([false, false, true, false]);
    expect([who({ hat: true }), who({ hat: true, ticket: true }), who({}), who({ ticket: true })].map((v) => test(2, 'don’t have to', v))).toEqual([false, true, false, true]);
    expect([who({ hat: true }), who({ hat: true, top: 'red' }), who({}), who({ top: 'red' })].map((v) => test(4, 'provided', v))).toEqual([false, true, true, true]);
    expect([who({}), who({ hat: true }), who({ ticket: true }), who({ hat: true, ticket: true })].map((v) => test(4, 'without either', v))).toEqual([false, true, true, true]);
    expect([who({ top: 'red' }), who({ carry: 'box' }), who({}), who({ top: 'red', carry: 'box' })].map((v) => test(1, 'or a box', v))).toEqual([true, true, false, true]);
  });
});
