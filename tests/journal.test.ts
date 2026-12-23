import { describe, expect, it } from 'vitest';
import { FRAMES, QUESTIONS } from '../src/content/journal';
import { NPCS } from '../src/content/npcs';
import { LEVELS, type Level } from '../src/content/types';
import { WORDS } from '../src/content/words';
import { migrate, newSave } from '../src/core/save';
import { tokens } from '../src/game/daily';
import { checkAnswer, clash, fillFrame, pieces, strange, todaysQuestion, vocabulary, wordUsed } from '../src/game/journal';

const q = (id: string) => QUESTIONS.find((x) => x.id === id)!;

describe('one sentence a day', () => {
  it('has at least 60 questions with unique ids, every level, and real askers', () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(60);
    expect(new Set(QUESTIONS.map((x) => x.id)).size).toBe(QUESTIONS.length);
    for (const level of LEVELS) expect(QUESTIONS.filter((x) => x.level === level).length, level).toBeGreaterThanOrEqual(4);
    const npcs = new Set(NPCS.map((n) => n.id));
    for (const x of QUESTIONS) expect(npcs, x.id).toContain(x.npc);
  });

  it('accepts its own sample and can build it from the pieces', () => {
    for (const x of QUESTIONS) {
      expect(checkAnswer(x, x.sample), x.id).toBe('ok');
      const bank = pieces(x, '2027-1-1').map((w) => w.toLowerCase());
      for (const w of tokens(x.sample.replace(/[.?!]$/, '')).map((t) => t.toLowerCase())) {
        const at = bank.indexOf(w);
        expect(at, `${x.id} ${w}`).toBeGreaterThanOrEqual(0);
        bank.splice(at, 1);
      }
    }
  });

  it('checks the frame only', () => {
    const name = QUESTIONS.find((x) => x.en === 'How are you?')!;
    expect(checkAnswer(name, "I'm very purple")).toBe('ok');
    expect(checkAnswer(name, 'Happy I am')).toBe('start');
    expect(checkAnswer(name, 'I am')).toBe('short');
    // a good answer nobody thought of is kept, without a verdict on it
    expect(checkAnswer(q('j_b1_01'), 'I want to learn English for my new job')).toBe('unsure');
    expect(checkAnswer(q('j_prea1_04'), 'Yes, I do.')).toBe('start');
    expect(checkAnswer(q('j_prea1_01'), 'My name’s Lan.')).toBe('ok');
    const pet = q('j_a1_04');
    expect(checkAnswer(pet, "No, I don't have a pet.")).toBe('ok');
  });

  it('does not praise nonsense, nor turn away what may be right', () => {
    const wish = q('j_b2_02'), known = vocabulary(WORDS.flatMap((w) => [w.en, w.ex])), things = new Set(['banana', 'table']);
    expect(checkAnswer(wish, 'I wish I had not banana the of went')).toBe('broken');
    expect(checkAnswer(wish, 'It would be the joke I made about my brother’s job.')).toBe('unsure');
    expect(checkAnswer(q('j_prea1_10'), 'I can table', known, things)).toBe('unsure');
    expect(checkAnswer(q('j_a1_11'), 'I do not like qwerty', known)).toBe('unsure');
    expect(checkAnswer(q('j_a2_02'), 'banana went home today', known)).toBe('start');
    expect(clash('I am a the')).toBe('a the');
    expect(clash('I has a dog')).toBe('I has');
    expect(clash('My brother and I are happy')).toBeNull();
    expect(clash('I like apple apple')).toBe('apple apple');
    for (const x of QUESTIONS) expect(clash(x.sample), x.id).toBeNull();
    for (const w of WORDS) expect(clash(w.ex), w.ex).toBeNull();
    expect(strange('I walked home with Thảo', known)).toEqual([]);
  });

  it('gives everyone up to A1 a sentence with a gap that every listed word fits', () => {
    for (const x of QUESTIONS) expect(!!FRAMES[x.id], x.id).toBe(x.level === 'PreA1' || x.level === 'A1');
    for (const [id, [frame, vi, words]] of Object.entries(FRAMES)) {
      expect(vi).toBeTruthy();
      expect(words.length, id).toBeGreaterThanOrEqual(3);
      for (const [en] of words) expect(clash(fillFrame(frame, en)), fillFrame(frame, en)).toBeNull();
    }
  });

  it('asks the unanswered ones first, at the level given', () => {
    LEVELS.forEach((level: Level, i) => expect(todaysQuestion('d', i, []).level).toBe(level));
    const all = QUESTIONS.filter((x) => x.level === 'C2');
    const diary = all.slice(1).map((x) => ({ day: 'd', q: x.id, a: 'a' }));
    expect(todaysQuestion('d', 6, diary)).toBe(all[0]);
  });

  it('finds the word the player used, not the one in the frame', () => {
    const food = q('j_a2_01');
    expect(wordUsed(food, 'Yesterday I had noodles.', WORDS)?.id).toBe('w_noodles');
    expect(wordUsed(food, 'Yesterday I had qwerty.', WORDS)).toBeUndefined();
  });

  it('survives old and damaged saves', () => {
    const old: Partial<ReturnType<typeof newSave>> = { ...newSave() };
    delete old.journal;
    expect(migrate(old)!.journal).toEqual([]);
    expect(migrate({ ...newSave(), journal: [null, 3, { day: 'd', q: 'x', a: 'b' }] })!.journal).toEqual([{ day: 'd', q: 'x', a: 'b' }]);
    expect(migrate({ ...newSave(), journal: 'no' })!.journal).toEqual([]);
  });
});
