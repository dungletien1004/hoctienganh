import { describe, expect, it } from 'vitest';
import { WORDS } from '../src/content/words';
import { loosePieces, dictationRound, groupRound, markGuess, orderRound, pairsRound, plain, secretWord } from '../src/game/daily';

describe('daily games', () => {
  it('marks a repeated letter only as often as the answer holds it', () => {
    expect(markGuess('allee', 'apple')).toEqual(['hit', 'near', 'miss', 'miss', 'hit']);
    expect(markGuess('book', 'book')).toEqual(['hit', 'hit', 'hit', 'hit']);
  });

  it('gives the same round all day and enough material at every level', () => {
    for (const lv of ['PreA1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const) {
      const secret = secretWord(WORDS, lv, '2026-12-23');
      expect(secret.en).toMatch(/^[a-z]{3,6}$/);
      expect(secretWord(WORDS, lv, '2026-12-23').id).toBe(secret.id);
      expect(orderRound(WORDS, lv, '2026-12-23')).toHaveLength(5);
      expect(dictationRound(WORDS, lv, '2026-12-23')).toHaveLength(5);
      expect(pairsRound(WORDS, lv, '2026-12-23', [])).toHaveLength(6);
    }
  });

  it('puts words due for review on the pairs board', () => {
    expect(pairsRound(WORDS, 'A1', 'd', [WORDS[0].id]).map((w) => w.id)).toContain(WORDS[0].id);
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

describe('loose pieces', () => {
  it('hides which piece starts and ends the sentence but keeps names', () => {
    const words = [{ ex: 'I see the cat.' }, { ex: 'The dog is big.' }] as unknown as typeof WORDS;
    expect(loosePieces('The dog is big.', words)).toEqual(['the', 'dog', 'is', 'big']);
    expect(loosePieces('Rosa is here!', words)[0]).toBe('Rosa');
  });
});
