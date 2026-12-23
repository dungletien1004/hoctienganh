import { describe, expect, it } from 'vitest';
import { WORDS } from '../src/content/words';
import { ABOUT, clearRound, closeRound, compareWords, easeOf, groupRound, inTurn, keepPlace, lettersSeen, loosePieces, markGuess, payFor, placeOf, plain, rightStart, ROUNDS, roundKey, sayable, setEase, together } from '../src/game/daily';
import { BASKET_VI, GROUP_PUZZLES } from '../src/content/daily';
import { newSave } from '../src/core/save';

describe('daily games', () => {
  it('marks a repeated letter only as often as the answer holds it', () => {
    expect(markGuess('allee', 'apple')).toEqual(['hit', 'near', 'miss', 'miss', 'hit']);
    expect(markGuess('book', 'book')).toEqual(['hit', 'hit', 'hit', 'hit']);
  });

  it('ignores case and punctuation in typed sentences', () => {
    expect(plain('I’m  happy!')).toBe(plain("i'm happy"));
  });
});

describe('four baskets', () => {
  it('has a puzzle for every level', () => {
    for (const lv of ['PreA1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const) expect(groupRound(lv, '2026-12-23').groups).toHaveLength(4);
  });
});

describe('playing again', () => {
  const games = () => ({ ...newSave().games, day: 'd' });
  it('gives another round of a finished game, and the same one until it is over', () => {
    const g = games();
    expect(roundKey(g, 'lamp', '2027-01-05')).toBe('2027-01-05');
    g.done.push('lamp');
    g.tried.push('lamp:0', 'gate:0', 'reading:w_cat');
    closeRound(g, 'lamp');
    expect(roundKey(g, 'lamp', '2027-01-05')).toBe('2027-01-05#1');
    expect(g.tried).toEqual(['gate:0', 'reading:w_cat']);
    keepPlace(g, 'lamp', { n: 2 });
    expect(roundKey(g, 'lamp', '2027-01-05')).toBe('2027-01-05#1');
    expect(placeOf(g, 'lamp')).toEqual({ n: 2 });
    closeRound(g, 'lamp');
    expect(placeOf(g, 'lamp')).toBeNull();
    expect(roundKey(g, 'lamp', '2027-01-05')).toBe('2027-01-05#2');
  });

  it('goes through a whole list before repeating, and does not take tomorrow’s', () => {
    for (const n of [1, 2, 3, 4, 6, 14, 28]) {
      const list = Array.from({ length: n }, (_, i) => i), firsts = list.map((k) => inTurn(list, k ? `2027-01-05#${k}` : '2027-01-05', 'x')[0]);
      expect(new Set(firsts).size).toBe(n);
    }
    const list = Array.from({ length: 14 }, (_, i) => i);
    expect(inTurn(list, '2027-01-05#1', 'x')[0]).not.toBe(inTurn(list, '2027-01-06', 'x')[0]);
  });

  it('forgets the round when the difficulty changes, and saves no difficulty', () => {
    const g = games();
    keepPlace(g, 'order', { i: 3 });
    setEase(g, 'order', -1);
    expect(easeOf('order')).toBe(-1);
    expect(placeOf(g, 'order')).toBeNull();
    expect(JSON.stringify(g)).not.toMatch(/easy|hard|-1/);
    keepPlace(g, 'order', { i: 1 });
    setEase(g, 'order', 0);
    expect(placeOf(g, 'order')).toBeNull();
    clearRound(g, 'order');
  });

  it('pays more for longer games and little for a loss', () => {
    expect(payFor('mystery', true)).toBeGreaterThan(payFor('secret', true));
    for (const id of Object.keys(ABOUT) as (keyof typeof ABOUT)[]) expect(payFor(id, false)).toBeLessThan(payFor(id, true) / 2);
  });
});

describe('help inside the word games', () => {
  it('knows what cannot be a word, and what the letters have shown', () => {
    expect(['xyz', 'bcd', 'cat', 'sky', 'zzz'].map(sayable)).toEqual([true, false, true, true, false]);
    expect(lettersSeen(['toc', 'cot'], 'cat')).toEqual({ t: 'hit', o: 'miss', c: 'hit' });
  });

  it('says how much of a sentence is right from its start, in any right order', () => {
    expect(rightStart(['my', 'cat', 'black', 'is'], ['My cat is black.'])).toBe(2);
    expect(rightStart(['we', 'eat', 'sometimes', 'outside'], ['Sometimes we eat outside.', 'we eat outside sometimes'])).toBe(2);
    expect(rightStart(['cat', 'my'], ['My cat.'])).toBe(0);
  });

  it('marks which words of a dictation were caught', () => {
    const marks = (a: string, b: string) => compareWords(a, b).map((x) => (x.ok ? x.text : `[${x.text}]`)).join(' ');
    expect(marks('the frog say ribbit', 'The frog says ribbit.')).toBe('The frog [says] ribbit.');
    expect(marks('I see cat', 'I see a cat.')).toBe('I see [a] cat.');
    expect(marks('', 'I am.')).toBe('[I] [am.]');
  });

  it('has a meaning for every word a beginner has to sort', () => {
    const known = new Set(WORDS.map((w) => w.en));
    for (const p of GROUP_PUZZLES.filter((x) => x.level === 'PreA1' || x.level === 'A1')) for (const w of p.groups.flatMap((g) => g.words)) expect(known.has(w) || !!BASKET_VI[w], `${p.id} ${w}`).toBe(true);
    const p = GROUP_PUZZLES[0];
    expect(together(p, ['cat', 'dog', 'cow', 'red'])).toBe(3);
  });

  it('gives beginners short sentences and strong players long ones', () => {
    const sizes = (lv: number) => WORDS.filter((w) => ROUNDS.order.fit(w, lv)).map((w) => w.ex.split(/\s+/).length);
    expect(Math.max(...sizes(0))).toBeLessThanOrEqual(5);
    expect(Math.min(...sizes(5))).toBeGreaterThanOrEqual(7);
    for (let lv = 0; lv < 7; lv++) expect(sizes(lv).length).toBeGreaterThan(30);
  });
});

describe('loose pieces', () => {
  it('hides which piece starts and ends the sentence but keeps names', () => {
    const words = [{ ex: 'I see the cat.' }, { ex: 'The dog is big.' }] as unknown as typeof WORDS;
    expect(loosePieces('The dog is big.', words)).toEqual(['the', 'dog', 'is', 'big']);
    expect(loosePieces('Rosa is here!', words)[0]).toBe('Rosa');
  });
});
