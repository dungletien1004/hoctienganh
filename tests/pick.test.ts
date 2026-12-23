import { describe, expect, it } from 'vitest';
import { WORDS } from '../src/content/words';
import { LEVELS } from '../src/content/types';
import { newSave } from '../src/core/save';
import { ROUNDS, seeded } from '../src/game/daily';
import { applyAttempt } from '../src/game/rules';
import { need, pickWords } from '../src/learning/pick';

const day = 86_400_000;
const answer = (s: ReturnType<typeof newSave>, w: (typeof WORDS)[number], ok: boolean, now: Date, where?: string) =>
  applyAttempt(s, { id: w.id, level: w.level, skill: 'vocabulary', ok, where }, now);

describe('shared word picker', () => {
  it('fills every daily game at every level, even for a brand new player', () => {
    for (const lv of LEVELS) for (const { n, fresh, fit } of Object.values(ROUNDS)) {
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

  it('does not count a helped answer as using the word', () => {
    const s = newSave();
    applyAttempt(s, { id: WORDS[0].id, level: 'PreA1', skill: 'reading', ok: true, hinted: true, where: 'market' });
    expect(s.uses[WORDS[0].id]).toBeUndefined();
  });
});
