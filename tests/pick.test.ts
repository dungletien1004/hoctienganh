import { describe, expect, it } from 'vitest';
import { WORDS } from '../src/content/words';
import { LEVELS } from '../src/content/types';
import { newSave } from '../src/core/save';
import { ROUNDS, seeded } from '../src/game/daily';
import { applyAttempt } from '../src/game/rules';
import { makeDish } from '../src/game/kitchen';
import { makeMarket } from '../src/game/market';
import { need, pickWords, wantedToday } from '../src/learning/pick';

const day = 86_400_000;
const answer = (s: ReturnType<typeof newSave>, w: (typeof WORDS)[number], ok: boolean, now: Date, where?: string) =>
  applyAttempt(s, { id: w.id, level: w.level, skill: 'vocabulary', ok, where }, now);

describe('shared word picker', () => {
  it('fills every daily game at every level, even for a brand new player', () => {
    for (const lv of LEVELS) for (const { n, fresh, fit: any } of Object.values(ROUNDS)) {
      const fit = (w: (typeof WORDS)[number]) => any(w, LEVELS.indexOf(lv));
      const got = pickWords(newSave(), WORDS, lv, n, { fit, fresh, rand: seeded(lv) });
      expect(got).toHaveLength(n);
      expect(new Set(got).size).toBe(n);
      expect(got.every(fit)).toBe(true);
    }
  });

  it('brings back a word missed in one game in the next one', () => {
    const s = newSave(), now = new Date('2027-01-01T08:00:00');
    WORDS.slice(0, 30).forEach((w, i) => answer(s, w, i !== 7, now));
    for (const seed of ['a', 'b', 'c', 'd']) {
      const later = new Date(now.getTime() + 0.01 * day);
      expect(pickWords(s, WORDS, 'PreA1', 5, { now: later, rand: seeded(seed) })).toContain(WORDS[7]);
    }
  });

  it('prefers what is due, and what has only been used in one place', () => {
    const s = newSave(), now = new Date('2027-01-01T08:00:00');
    const [a, b] = WORDS;
    answer(s, a, true, now, 'review');
    for (const where of ['review', 'market', 'radio']) answer(s, b, true, now, where);
    expect(need(s, a, now)).toBeGreaterThan(need(s, b, now));
    expect(need(s, b, new Date(now.getTime() + 60 * day))).toBeGreaterThan(need(s, b, now));
    expect(s.uses[b.id]).toEqual(['review', 'market', 'radio']);
  });

  it('puts a missed word on the market list and into the pot, and keeps the day the same', () => {
    const s = newSave(), now = new Date();
    for (const id of ['w_milk', 'w_bread', 'w_fish', 'w_apple']) answer(s, WORDS.find((w) => w.id === id)!, id !== 'w_milk', now);
    const wanted = wantedToday(s, WORDS, 'A1', 'market', (w) => ['w_milk', 'w_bread', 'w_fish'].includes(w.id));
    expect(wanted[0]).toBe('w_milk');
    for (const d of ['2027-01-01', '2027-01-02', '2027-01-03']) expect(makeMarket(d, 1, wanted).stalls.map((x) => x.good.word)).toContain('w_milk');
    answer(s, WORDS.find((w) => w.id === 'w_milk')!, true, now);
    expect(wantedToday(s, WORDS, 'A1', 'market', () => true)).toBe(wanted);
    expect(makeDish('2027-01-01', 1, new Set(WORDS.map((w) => w.id)), ['w_apple', 'w_milk'])!.needs.length).toBeGreaterThan(1);
  });

  it('starts a complete beginner on the easiest words', () => {
    for (const seed of ['a', 'b', 'c']) expect(pickWords(newSave(), WORDS, 'PreA1', 6, { rand: seeded(seed) }).every((w) => w.level === 'PreA1')).toBe(true);
  });

  it('does not count a helped answer as using the word', () => {
    const s = newSave();
    applyAttempt(s, { id: WORDS[0].id, level: 'PreA1', skill: 'reading', ok: true, hinted: true, where: 'market' });
    expect(s.uses[WORDS[0].id]).toBeUndefined();
  });
});
