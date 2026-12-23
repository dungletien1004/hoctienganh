import { describe, expect, it } from 'vitest';
import { DRILLS } from '../src/content/drills';
import { LETTER, LETTER_AFTER, WHY, WHY_AFTER } from '../src/content/letter';
import { patternFor, patternsMet } from '../src/content/patterns';
import { QUESTS } from '../src/content/quests';
import { SIGNS } from '../src/content/signs';
import { FIRST_WORDS, WORDS } from '../src/content/words';
import { newSave } from '../src/core/save';
import { applyAttempt, FORGOT, newWords } from '../src/game/rules';
import { isCorrect, near, wordChallenge } from '../src/learning/challenge';
import { misheard } from '../src/ui/steps';

const word = (id: string) => WORDS.find((w) => w.id === id)!;
const easy = (l: string) => l === 'PreA1' || l === 'A1';

describe('the first words', () => {
  it('are sentence words, in a fixed order, not a random handful of nouns', () => {
    for (const id of FIRST_WORDS) expect(word(id)?.level, id).toBe('PreA1');
    const s = newSave();
    expect(newWords(s, WORDS, 5).map((w) => w.id)).toEqual(FIRST_WORDS.slice(0, 5));
    const first = newWords(s, WORDS, 20);
    expect(first.some((w) => w.topic === 'verbs')).toBe(true);
    expect(first.filter((w) => w.topic === 'pronouns').length).toBeGreaterThanOrEqual(3);
  });
  it('come with short examples, and nothing above A1 waits in the harbour', () => {
    for (const w of WORDS.filter((x) => x.level === 'PreA1')) expect(w.ex.split(' ').length, w.ex).toBeLessThanOrEqual(8);
    for (const w of WORDS.filter((x) => x.zone === 'harbor')) expect(easy(w.level), w.id).toBe(true);
  });
  it('never leave "xanh" to mean both blue and green', () => {
    for (const w of WORDS.filter((x) => /\b(blue|green)\b/i.test(x.ex))) expect(w.exVi, w.id).toMatch(/xanh (dương|lá)/);
  });
  it('are taught by the first three quests before being asked for', () => {
    const met = new Set<string>();
    for (const id of ['q_arrival', 'q_colours', 'q_fish_stall']) for (const s of QUESTS.find((q) => q.id === id)!.steps) {
      if (s.type === 'practice') s.words?.forEach((w) => met.add(w));
      if (s.type === 'build') for (const w of ['w_box', 'w_small']) expect(met).toContain(w);
      if (s.type === 'serve') for (const w of ['w_one', 'w_two', 'w_water', 'w_banana', 'w_please']) expect(met).toContain(w);
    }
  });
});

describe('explanations for beginners', () => {
  const JARGON = /nguyên âm|phụ âm|nguyên mẫu|danh từ|động từ|tính từ|trạng từ|chủ ngữ|tân ngữ|ngôi thứ|số ít|số nhiều|V-ing|giới từ|mệnh đề|sở hữu|tiếp diễn|khẳng định|phủ định/i;
  it('use no grammar terms up to A1', () => {
    for (const d of DRILLS.filter((x) => easy(x.level))) expect(d.explainVi, d.id).not.toMatch(JARGON);
    for (const s of SIGNS.filter((x) => easy(x.level))) expect(s.explainVi, s.id).not.toMatch(JARGON);
    for (const w of [...WHY, ...WHY_AFTER]) expect(w).not.toMatch(JARGON);
    expect([WHY.length, WHY_AFTER.length]).toEqual([LETTER.length, LETTER_AFTER.length]);
  });
  it('show one small card with translated examples, for the very form asked', () => {
    for (const d of DRILLS.filter((x) => easy(x.level))) {
      const p = patternFor(d);
      expect(p, d.id).toBeDefined();
      expect(p!.rule, d.id).not.toMatch(JARGON);
      expect(p!.rule.length, d.id).toBeLessThanOrEqual(80);
      for (const e of p!.examples) {
        expect(e.vi, d.id).toBeTruthy();
        expect(DRILLS.some((x) => x.prompt.replace(/_+/, x.answer) === e.en), e.en).toBe(false);
      }
    }
    const [i, , it] = DRILLS;
    expect(patternFor(i)!.rule).toMatch(/^I /);
    expect(patternFor(it)!.rule).toMatch(/^It /);
    expect(patternsMet([i, i, it])).toHaveLength(2);
  });
});

describe('questions about words', () => {
  it('never show a picture beside some choices only', () => {
    for (const w of WORDS) for (const kind of ['listen', 'meaning'] as const) {
      const icons = wordChallenge(w, WORDS, 1, { mic: false, kind }).options!.map((o) => !!o.icon);
      expect(new Set(icons).size, w.id).toBe(1);
      expect(icons).toHaveLength(4);
    }
  });
  it('never offer two words with one meaning', () => {
    expect(near(word('w_however'), word('w_nevertheless'))).toBe(true);
    expect(near(word('w_cat'), word('w_dog'))).toBe(false);
    for (const id of ['w_however', 'w_regret', 'w_argument', 'w_say']) for (let i = 0; i < 60; i++) {
      const ids = wordChallenge(word(id), WORDS, 1, { mic: false, kind: 'meaning' }).options!.map((o) => o.value).filter((o) => o !== id);
      expect(ids.some((o) => near(word(id), word(o)))).toBe(false);
    }
  });
  it('take another right word when only the meaning was given, but not in a gap', () => {
    const typed = (id: string, given: string, kind: 'type' | 'cloze' = 'type') => isCorrect(wordChallenge(word(id), WORDS, 3, { mic: false, kind }), given);
    for (const [id, given] of [['w_ill', 'sick'], ['w_small', 'little'], ['w_say', 'speak'], ['w_grandmother', 'grandma'], ['w_logbook', 'log book'], ['w_rumour', 'rumor'], ['w_scrutinise', 'scrutinize'], ['w_mum', 'Mom']]) expect(typed(id, given), given).toBe(true);
    expect(typed('w_ill', 'happy')).toBe(false);
    expect(typed('w_ill', 'sick', 'cloze')).toBe(false);
  });
});

describe('what an answer does to memory', () => {
  const at = new Date('2027-01-01T08:00:00');
  it('brings a word back sooner when it was only repeated after its card', () => {
    const [a, b] = [newSave(), newSave()];
    applyAttempt(a, { id: 'w_cat', level: 'PreA1', skill: 'reading', ok: true, noEvidence: true }, at);
    applyAttempt(b, { id: 'w_cat', level: 'PreA1', skill: 'reading', ok: true }, at);
    expect(a.cards.w_cat.due.getTime()).toBeLessThan(b.cards.w_cat.due.getTime());
  });
  it('does not count a word as met when it was never introduced and the player says so', () => {
    const s = newSave();
    applyAttempt(s, { id: 'w_cat', level: 'PreA1', skill: 'reading', ok: false, given: FORGOT }, at);
    expect(s.cards.w_cat).toBeUndefined();
    applyAttempt(s, { id: 'w_cat', level: 'PreA1', skill: 'reading', ok: false, given: 'con chó' }, at);
    expect(s.cards.w_cat).toBeDefined();
  });
  it('finds the word behind a wrong tray: the dish, or its number', () => {
    const order = [{ word: 'w_apple', qty: 2 }, { word: 'w_water', qty: 1 }];
    expect(misheard(order, new Map([['w_apple', 1], ['w_water', 1]]))).toEqual(['w_two']);
    expect(misheard(order, new Map([['w_apple', 2], ['w_fish', 1]]))).toEqual(['w_water']);
  });
});

describe('what the neighbours say back', () => {
  it('is written for every reply in the story, and every wrong turn is explained', () => {
    for (const q of QUESTS) for (const s of q.steps) {
      if (s.type === 'dialogue' && s.choices) expect(s.right?.vi && s.wrong?.vi, q.id).toBeTruthy();
      if (s.type === 'sequence') expect(s.explainVi, q.id).toBeTruthy();
      if (s.type === 'mystery') {
        expect(s.whyNot, q.id).toHaveLength(s.options.length);
        s.whyNot!.forEach((w, i) => expect(!w, `${q.id} ${i}`).toBe(i === s.answer));
      }
    }
  });
});
