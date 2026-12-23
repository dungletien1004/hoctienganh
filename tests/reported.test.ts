import { describe, expect, it } from 'vitest';
import { clash } from '../src/game/journal';
import { sameReport } from '../src/game/messenger';
import { isNear } from '../src/game/lost';
import { otherOrders, sameSentence } from '../src/learning/orders';
import { JOURNAL_SAMPLES } from './samples';
import { SPOT_POS } from '../src/world/layout';

/** What the second round of simulated players ran into, kept so that it does not come back. */
describe('second round', () => {
  it('takes short forms and the other place for a phrase', () => {
    expect(sameReport('She said that you should’ve told her about the storm', 'She said you should have told her about the storm.')).toBe(true);
    expect(otherOrders('The frog says ribbit by the pond.')).toContain('the frog by the pond says ribbit');
    expect(sameSentence('We climbed 200 steps to the top.', 'We climbed two hundred steps to the top.')).toBe(true);
    expect(sameSentence('I have 35 coins', 'I have thirty five coins')).toBe(true);
  });
  it('sees plain mistakes in the diary and leaves right sentences alone', () => {
    for (const bad of ['when we was fighting', 'I had say to my brother', 'she have a dog', 'I can went home', 'he is know me']) expect(clash(bad), bad).not.toBeNull();
    for (const good of ['one of you is right', 'does she have a dog', 'I have to go home', 'they insisted that he have a seat', 'we were fighting', 'I had said it', 'people like you have it easy', 'what he was thinking', ...JOURNAL_SAMPLES]) expect(clash(good), good).toBeNull();
  });
  it('hears a call from behind a big building', () => {
    const [x, z] = SPOT_POS.lighthouse;
    expect(isNear(x + 1, z - 8, 'lighthouse')).toBe(true);
  });
});

describe('second round, the everyday player', () => {
  it('names the slip in a diary sentence', () => {
    for (const bad of ['I have to finished my homework', 'she go market yesterday', 'I want to went home']) expect(clash(bad), bad).not.toBeNull();
    for (const good of ['I have to feed the cat', 'I like to read', 'I need to speed up', 'can she go now', 'I saw him and she saw me']) expect(clash(good), good).toBeNull();
  });
});

describe('second round, the beginner', () => {
  it('asks for the little word before one thing', () => {
    expect(clash('I have dog.')).toBe('have dog');
    for (const good of ['I have a dog', 'I like book shops', 'I want water', 'I have car keys']) expect(clash(good), good).toBeNull();
  });
});
