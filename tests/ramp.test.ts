import { describe, expect, it } from 'vitest';
import { questWords, stretch, warmUp } from '../src/game/ramp';
import { QUESTS } from '../src/content/quests';
import { WORDS } from '../src/content/words';
import { DRILLS } from '../src/content/drills';
import { newSave } from '../src/core/save';
import { LEVELS } from '../src/content/types';
import { levelIndex } from '../src/learning/proficiency';

const quest = (id: string) => QUESTS.find((q) => q.id === id)!;

describe('the run-up to a steep quest', () => {
  it('measures a quest against the working level', () => {
    expect(stretch('B1', 'PreA1')).toBe(3);
    expect(stretch('A1', 'A1')).toBe(0);
    expect(stretch('A1', 'B2')).toBeLessThan(0);
  });

  it('offers nothing for a quest within reach', () => {
    expect(warmUp(quest('q_arrival'), newSave(), WORDS, DRILLS, 'PreA1')).toEqual([]);
    expect(warmUp(quest('q_bridge'), newSave(), WORDS, DRILLS, 'B1')).toEqual([]);
  });

  it('gives every quest above the player a full, known, unrepeated run-up', () => {
    for (const q of QUESTS) for (const working of LEVELS) {
      if (stretch(q.level, working) < 1) continue;
      const ids = warmUp(q, newSave(), WORDS, DRILLS, working);
      expect(ids.length, `${q.id} from ${working}`).toBe(5);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) {
        const item = WORDS.find((w) => w.id === id) ?? DRILLS.find((d) => d.id === id);
        expect(item, id).toBeTruthy();
        // nothing harder than the quest itself
        expect(levelIndex(item!.level)).toBeLessThanOrEqual(levelIndex(q.level));
      }
    }
  });

  it('starts with the quest\'s own new words and leaves out what is already known', () => {
    const q = QUESTS.find((x) => questWords(x).length >= 2 && x.level !== 'PreA1')!;
    const s = newSave();
    const first = warmUp(q, s, WORDS, DRILLS, 'PreA1');
    expect(questWords(q)).toContain(first[0]);
    s.cards[first[0]] = {} as never;
    expect(warmUp(q, s, WORDS, DRILLS, 'PreA1')).not.toContain(first[0]);
  });

  it('does not ask the same grammar point twice', () => {
    const ids = warmUp(quest('q_bridge'), newSave(), WORDS, DRILLS, 'PreA1');
    const points = ids.map((id) => DRILLS.find((d) => d.id === id)?.point).filter(Boolean);
    expect(new Set(points).size).toBe(points.length);
  });
});
