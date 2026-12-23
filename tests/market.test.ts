import { describe, expect, it, vi } from 'vitest';
import { SELLERS } from '../src/content/market';
import { WORDS } from '../src/content/words';
import { apart, haggle, inWords, makeMarket, MAX_OFFERS } from '../src/game/market';

vi.setConfig({ testTimeout: 30000 });

const days = Array.from({ length: 366 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));

describe('market day', () => {
  it('sells only words the game teaches, each with a picture of its own', () => {
    for (const seller of SELLERS) {
      const icons = seller.goods.map((g) => WORDS.find((w) => w.id === g.word)?.icon);
      expect(icons.every(Boolean)).toBe(true);
      expect(new Set(icons).size).toBe(icons.length);
    }
  });

  it('can be bought out every day with the fair offer, but not at the asking price', () => {
    for (const day of days) for (let level = 0; level <= 6; level++) {
      const { stalls, purse } = makeMarket(day, level);
      let spent = 0;
      for (const s of stalls) {
        const got = haggle(s, s.ask, s.offers[1]);
        expect(got.deal).toBe(true);
        spent += got.price;
        expect(s.offers).toEqual([...new Set(s.offers)].sort((a, b) => a - b));
        expect(s.offers[0]).toBeLessThan(s.floor);
        expect(s.offers[0]).toBeGreaterThan(1);
        expect(s.choices).toHaveLength(3);
        expect(new Set(s.choices).size).toBe(3);
        expect(s.choices).toContain(s.ask);
      }
      expect(spent).toBeLessThanOrEqual(purse);
      expect(stalls.reduce((a, s) => a + s.ask, 0)).toBeGreaterThan(purse);
    }
  });

  it('gives the same market all day and another one later', () => {
    expect(makeMarket(days[0], 2)).toEqual(makeMarket(days[0], 2));
    expect(makeMarket(days[0], 2)).not.toEqual(makeMarket(days[1], 2));
  });

  it('comes down with every low offer and never under the floor', () => {
    const s = makeMarket(days[0], 3).stalls[0];
    let price = s.ask;
    for (let i = 0; i < MAX_OFFERS; i++) {
      const next = haggle(s, price, s.offers[0]);
      expect(next.deal).toBe(false);
      expect(next.price).toBeGreaterThanOrEqual(s.floor);
      expect(next.price).toBeLessThanOrEqual(price);
      price = next.price;
    }
    expect(price).toBeLessThan(s.ask);
  });

  it('makes strong players work the price out, and shows where two numbers differ', () => {
    for (const day of days.slice(0, 60)) for (let level = 0; level <= 6; level++) for (const s of makeMarket(day, level).stalls) {
      expect(s.usual !== null).toBe(level >= 4);
      if (s.usual) { expect(s.usual).toBeGreaterThan(s.ask); expect(s.choices).toContain(s.usual); }
    }
    expect(apart('thirteen', 'thirty')).toEqual(['thirt', 'een', 'y']);
    expect(apart('nine', 'seven')).toEqual(['', 'nine', 'seven']);
  });

  it('writes numbers out', () => {
    expect([13, 30, 47].map(inWords)).toEqual(['thirteen', 'thirty', 'forty-seven']);
  });
});
