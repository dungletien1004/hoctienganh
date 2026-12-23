import { describe, expect, it } from 'vitest';
import { checkAnswer, clash, notPast, vocabulary } from '../src/game/journal';
import { MESSAGES } from '../src/content/messages';
import { QUESTIONS } from '../src/content/journal';
import { WORDS } from '../src/content/words';
import { plain, rightPlaces } from '../src/game/daily';
import { namesPlace } from '../src/game/jobs';
import { goals, paidFrom } from '../src/game/race';
import { isCorrect } from '../src/learning/challenge';
import { accepts, markReport, sameReport } from '../src/game/messenger';
import { newClimb, pass, type Door } from '../src/game/tower';
import { isNear } from '../src/game/lost';
import { ALSO, littleWordsSwapped, otherOrders, sameSentence } from '../src/learning/orders';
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

/** What the final reviewer of round three ran into. */
describe('third round, the final reviewer', () => {
  const report = (told: string) => MESSAGES.find((m) => [m.told, ...m.also].includes(told))!;
  it('takes "told me" wherever it takes "said"', () => {
    let n = 0;
    for (const m of MESSAGES) for (const right of [m.told, ...m.also]) {
      const [, who, rest] = right.match(/^(He|She) said (?!sorry)(?:that )?(.+)$/) ?? [];
      if (!who) continue;
      n++;
      for (const way of [`${who} told me ${rest}`, `${who} told me that ${rest}`, `${who} said to me that ${rest}`]) expect(accepts(m, way), way).toBe(true);
    }
    expect(n).toBeGreaterThan(20);
    const storm = report('She said you should have told her about the storm.');
    expect(accepts(storm, 'Suri told me that you should have told her about the storm')).toBe(true);
    expect(accepts(storm, 'Suri told me that you should have told me about the storm')).toBe(false);
    // and does not blame it for a mistake further on
    expect(markReport(storm, 'Suri told me that you should have tell her about the storm').filter((w) => !w.ok).map((w) => w.text)).toEqual(['tell']);
    // an order is still "told you to"
    expect(sameReport('He told me to wait', 'He said to wait')).toBe(false);
  });
  it('lets two places in a sentence change places, and never cuts one short', () => {
    expect(otherOrders('We walk across the bridge over the river.')).toContain('we walk over the bridge across the river');
    for (const w of WORDS) for (const o of otherOrders(w.ex)) expect(o, w.ex).not.toMatch(/ (is|are|was|were)$/);
    const said = new Set(WORDS.map((w) => plain(w.ex)));
    for (const k of Object.keys(ALSO)) expect(said.has(k) || ['my name is lan', 'the light suddenly went out'].includes(k), k).toBe(true);
  });
  it('sees more slips in the diary, and lets more openings by', () => {
    for (const bad of ['people is always look at their phone', 'they is always look', 'I would rather to be unknown', 'they talk when eat dinner', 'it would be green because yes', 'because people is busy']) expect(clash(bad), bad).not.toBeNull();
    for (const good of ['I would rather be unknown', 'they always look tired', 'the life of people is short', 'one of the children is mine', 'I read when I eat', 'I went home because no one was there', 'the food is always good']) expect(clash(good), good).toBeNull();
    const phones = QUESTIONS.find((q) => /lonel/.test(q.en))!;
    expect(checkAnswer(phones, 'Not at all. They help us stay in touch with family')).toBe('unsure');
    // too little for this level, and said to be that, not to have begun wrongly
    expect(checkAnswer(phones, 'Not really, they connect us')).toBe('short');
    expect(checkAnswer(phones, 'banana table green sky dog cat')).toBe('start');
  });
});

/** What the everyday player of round three ran into. */
describe('third round, the everyday player', () => {
  it('sees a verb left in the present when the day is over', () => {
    const [ate, trip] = ['j_a2_01', 'j_a2_03'].map((id) => QUESTIONS.find((q) => q.id === id)!);
    for (const bad of ['Yesterday I eat rice and fish.', 'I eat rice and fish', 'I cook soup yesterday']) expect(checkAnswer(ate, bad), bad).toBe('broken');
    expect(checkAnswer(trip, 'Last year I go to the beach')).toBe('broken');
    for (const good of ['Yesterday I had rice and fish.', 'I ate noodles with my family', 'Yesterday I read a book', 'I like the soup I ate yesterday because it was hot']) expect(notPast(good, ate.en), good).toBeNull();
    for (const q of QUESTIONS) expect(notPast(q.sample, q.en), q.id).toBeNull();
  });
  it('takes the other names of a place, and a space too many', () => {
    for (const [said, place] of [['light house', 'the lighthouse'], ['coffee shop', 'the café'], ['It’s the coffee shop', 'the café'], ['the pier', 'the dock']]) expect(namesPlace(said, place), said).toBe(true);
    expect(namesPlace('the well', 'the barn')).toBe(false);
  });
  it('takes a word that means the same in a gap as well', () => {
    const c = { id: 'w', kind: 'cloze' as const, skill: 'writing' as const, level: 'A2' as const, prompt: '', answer: 'stone' };
    expect(isCorrect(c, 'rock')).toBe(true);
    expect(isCorrect(c, 'water')).toBe(false);
  });
  it('gives no star for speed to a boat that did not listen', () => {
    for (const band of ['picture', 'word', 'sentence'] as const) {
      expect(goals(band, true, 1000, 0).speed).toBe(false);
      expect(goals(band, true, 1000, paidFrom(band)).speed).toBe(true);
    }
  });
  it('keeps every piece that stands where it should', () => {
    expect([...rightPlaces(['the', 'cat', 'on', 'is', 'mat'], ['The cat is on mat'])]).toEqual([0, 1, 4]);
  });
});

/** Right answers the fourth round of simulated players had refused, and wrong ones that got by. */
describe('fourth round', () => {
  const said = (start: string) => MESSAGES.find((m) => m.said.startsWith(start))!;
  it('passes a message on in the present, or with other verbs of telling', () => {
    for (const [m, x] of [['I didn’t take', 'Suri says she didn’t take your kite'], ['I didn’t take', "Suri says it wasn't her who took your kite"], ['Are you still', 'He wants to know if you are still angry with him'], ['Where did you hide', 'Pip asked me where you hid the biscuits'], ['Where did you hide', 'Pip was wondering where you hid the biscuits'],
      ['You should have', 'Suri said you ought to have told her about the storm.'], ['You really must', 'Nana Bo wants you to try her new recipe'], ['I can’t come', 'Marlo says he can’t come because the ferry is late'], ['I saw your cat', 'He said he saw your cat on the roof this morning']]) expect(accepts(said(m), x), x).toBe(true);
    for (const [m, x] of [['Where did you hide', 'Pip asked where did you hide the biscuits'], ['I didn’t take', 'Suri says I didn’t take your kite'], ['Are you still', 'He wants to know are you still angry with him'], ['I can’t come', 'He said he can’t come because the ferry is late']]) expect(accepts(said(m), x), x).toBe(false);
  });
  it('finds the place in a whole answer', () => {
    for (const [x, p] of [['Go to the library in the old town.', 'the library'], ['You can get warm at the campfire.', 'the campfire'], ["It's the pier in the harbour.", 'the dock'], ["It's the barn, next to the windmill.", 'the barn'], ["That's the campfire", 'the campfire'], ["It's the lighthouse, on the hill.", 'the lighthouse'], ['It is the clock tower.', 'the clock tower']]) expect(namesPlace(x, p), x).toBe(true);
    for (const [x, p] of [['Go to the barn near the library', 'the library'], ['It is not the barn', 'the barn'], ['I do not know', 'the well'], ['the lighthouse', 'the clock tower']]) expect(namesPlace(x, p), x).toBe(false);
  });
  it('lets a and the change places, and knows a from an', () => {
    expect(littleWordsSwapped('the candle glows inside a paper lantern', 'A candle glows inside the paper lantern.')).toBe(true);
    expect(littleWordsSwapped('a owl sees the cat', 'The owl sees a cat.')).toBe(false);
    expect(littleWordsSwapped('the cat a sees owl', 'The owl sees a cat.')).toBe(false);
  });
  it('writes down good answers however they begin, and sees the commonest slips', () => {
    const known = vocabulary([...WORDS.flatMap((w) => [w.en, w.ex]), ...QUESTIONS.flatMap((q) => [q.en, q.sample])]);
    for (const q of QUESTIONS.filter((x) => x.level === 'B1')) for (const a of ['Last year I saved a dog that was drowning in the river.', 'Coffee. I used to hate it, but now I drink it every day.']) expect(['unsure', 'link'], `${q.id} ${a}`).toContain(checkAnswer(q, a, known));
    for (const bad of ['I will finished my course', 'I very like it', 'he can not to swim', 'when I am save a dog', 'she would not to go']) expect(clash(bad), bad).not.toBeNull();
    for (const good of ['I will need it', 'I like it very much', 'we can not go', 'you must feed the cat', 'he would not succeed', 'a very like-minded friend']) expect(clash(good), good).toBeNull();
    expect(notPast('it will be the bad word I say with my mother yesterday')).toBe('i say');
    for (const good of ['I think I saw him yesterday', 'I know he left last week', 'I still miss what I had last year']) expect(notPast(good), good).toBeNull();
  });
});

describe('fourth round, the tower', () => {
  it('lets "I do not know" go by three times in a climb, and no more', () => {
    const climb = newClimb('B1'), door = { id: 'w_cat', room: 'ear', kind: 'listen', level: 'A2', climb: 1 } as unknown as Door, full = climb.hearts;
    for (let i = 0; i < 3; i++) expect(pass(climb, door, false, 'B1', true)).toBe('passed');
    expect(climb.hearts).toBe(full);
    pass(climb, door, false, 'B1', true);
    expect(climb.hearts).toBe(full - 1);
  });
});
