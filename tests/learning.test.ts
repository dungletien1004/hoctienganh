import { describe, expect, it } from 'vitest';
import { review, dueIds, stage, type Cards } from '../src/learning/srs';
import { record, skillLevel, workingLevel } from '../src/learning/proficiency';
import { answer, isDone, result, startPlacement } from '../src/learning/placement';
import { blank, isCorrect, wordChallenge } from '../src/learning/challenge';
import { READY, earRound, pickPairs } from '../src/learning/pairs';
import { mulberry32 } from '../src/core/util';
import { migrate, newSave } from '../src/core/save';
import type { Word } from '../src/content/types';
import { touchStreak } from '../src/game/rules';
import { PAIRS } from '../src/content/pairs';

const words: Word[] = ['apple', 'bread', 'milk', 'egg', 'rice'].map((en) => ({
  id: 'w_' + en, en, vi: 'vi ' + en, level: 'PreA1', topic: 'food', icon: '', ex: `I like ${en}.`, exVi: '',
}));

describe('spaced repetition', () => {
  const t0 = new Date('2026-01-01T00:00:00Z');
  it('schedules a failed card sooner than a passed one', () => {
    const c: Cards = {};
    review(c, 'a', true, false, t0);
    review(c, 'b', false, false, t0);
    expect(c.b.due.getTime()).toBeLessThan(c.a.due.getTime());
  });
  it('strengthens with successful spaced reviews and reports due items', () => {
    const c: Cards = {};
    let now = t0;
    for (let i = 0; i < 6; i++) {
      review(c, 'a', true, false, now);
      now = new Date(c.a.due.getTime() + 1000);
    }
    expect(stage(c, 'a')).toBeGreaterThanOrEqual(3);
    expect(dueIds(c, now)).toEqual(['a']);
    expect(stage(c, 'zzz')).toBe(0);
  });
});

describe('proficiency', () => {
  it('needs evidence before claiming a level', () => {
    const list: { level: 'A1'; ok: boolean }[] = [];
    for (let i = 0; i < 7; i++) record(list, 'A1', true);
    expect(skillLevel(list)).toBeNull();
    record(list, 'A1', true);
    expect(skillLevel(list)).toBe('A1');
  });
  it('raises and lowers the working level from results', () => {
    const s = newSave();
    for (let i = 0; i < 25; i++) record(s.evidence.reading, 'A1', true);
    expect(workingLevel(s.evidence, 'A1')).toBe('A2');
    const t = newSave();
    for (let i = 0; i < 15; i++) record(t.evidence.reading, 'B1', false);
    expect(workingLevel(t.evidence, 'B1')).toBe('A2');
  });
});

describe('placement', () => {
  const run = (skill: number) => {
    let p = startPlacement();
    while (!isDone(p)) p = answer(p, p.index <= skill);
    return { p, level: result(p) };
  };
  it('ends quickly for a total beginner', () => {
    const r = run(-1);
    expect(r.level).toBe('PreA1');
    expect(r.p.asked).toBeLessThanOrEqual(5);
  });
  it('finds intermediate and top learners', () => {
    expect(run(3).level).toBe('B1');
    expect(run(6).level).toBe('C2');
  });
});

describe('challenges', () => {
  it('always includes the right option and grades it', () => {
    const c = wordChallenge(words[0], words, 0, { mic: false, kind: 'listen' });
    expect(c.options!.map((o) => o.value)).toContain('w_apple');
    expect(isCorrect(c, 'w_apple')).toBe(true);
    expect(isCorrect(c, 'w_bread')).toBe(false);
  });
  it('blanks only whole words', () => {
    expect(blank('A pineapple and an apple.', 'apple')).toBe('A pineapple and an _____.');
    expect(blank('Nothing here', 'apple')).toBeNull();
  });
  it('accepts recognised speech that contains the word', () => {
    const c = wordChallenge(words[0], words, 3, { mic: true, kind: 'speak' });
    expect(isCorrect(c, 'An apple.')).toBe(true);
    expect(isCorrect(c, 'pineapple')).toBe(false);
  });
});

describe('save', () => {
  it('round-trips through JSON keeping card dates', () => {
    const s = newSave();
    review(s.cards, 'a', true);
    const back = migrate(JSON.parse(JSON.stringify(s)))!;
    expect(back.cards.a.due).toBeInstanceOf(Date);
    expect(migrate({ v: 99 })).toBeNull();
    expect(migrate('junk')).toBeNull();
  });
});

describe('visit counter and ear training data', () => {
  it('never takes days away after a gap', () => {
    const s = newSave();
    touchStreak(s, new Date(2026, 0, 1));
    touchStreak(s, new Date(2026, 0, 1));
    touchStreak(s, new Date(2026, 0, 20));
    expect(s.streak.days).toBe(2);
  });
  it('has no identical pair', () => {
    expect(PAIRS.every((p) => p.a !== p.b)).toBe(true);
    expect(new Set(PAIRS.map((p) => p.a + p.b)).size).toBe(PAIRS.length);
  });
});

describe('question choice', () => {
  const word = { id: 'w_cat', en: 'cat', vi: 'con mèo', topic: 'animals', icon: '🐱', ex: 'I see a cat.', exVi: 'Tôi thấy một con mèo.', level: 'PreA1' } as Word;
  it('asks for a kind the learner has not passed yet', () => {
    for (let i = 0; i < 20; i++) expect(wordChallenge(word, [word], 2, { mic: false, passed: ['listen', 'recall'] }).kind).toBe('spell');
  });
});

describe('ear training choice', () => {
  const pairs = ['s-z', 't-d', 'k-g'].flatMap((focus) => [0, 1, 2].map((i) => ({ a: `${focus}${i}a`, b: 'b', aVi: '', bVi: '', focus, ease: 1 as const, tipVi: '' })));
  it('favours the sound that keeps being missed', () => {
    const errors = [{ id: 'pair:back-bag', point: 'k-g', given: '', expected: '', at: 0, count: 4 }];
    const rnd = mulberry32(5);
    let kg = 0;
    for (let i = 0; i < 300; i++) kg += pickPairs(pairs, errors, 3, rnd).filter((p) => p.focus === 'k-g').length;
    expect(kg / 900).toBeGreaterThan(0.5);
  });
});

describe('ear training', () => {
  const plain = PAIRS.filter((p) => p.ease < 3), id = (p: (typeof PAIRS)[number]) => `pair:${p.a}-${p.b}`;
  it('keeps "cart" and "card" from a player who has not heard the plainer pairs', () => {
    for (let i = 0; i < 50; i++) {
      const round = earRound(PAIRS, {}, [], 8);
      expect(round).toHaveLength(8);
      expect(round.every((p) => p.ease < 3)).toBe(true);
      expect(round.map((p) => p.ease)).toEqual([...round.map((p) => p.ease)].sort());
    }
  });
  it('brings at most two hard pairs, last, to those who are ready, and none while the plain ones are missed', () => {
    const met = Object.fromEntries(plain.slice(0, READY).map((p) => [id(p), 1]));
    const round = earRound(PAIRS, met, [], 8);
    expect(round.filter((p) => p.ease === 3)).toHaveLength(2);
    expect(round.slice(-2).every((p) => p.ease === 3)).toBe(true);
    const errors = [{ id: id(plain[0]), point: plain[0].focus, given: '', expected: '', at: 0, count: 1 }];
    expect(earRound(PAIRS, met, errors, 8).every((p) => p.ease < 3)).toBe(true);
  });
});
