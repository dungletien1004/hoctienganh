import { OLD_STEPS } from '../src/content/quest-layout';
import { QUESTS } from '../src/content/quests';
import { describe, expect, it } from 'vitest';
import { migrate, newSave } from '../src/core/save';

describe('a quest left half done', () => {
  const old = (id: string, step: number) => {
    const s: Partial<ReturnType<typeof newSave>> = { ...newSave(), quest: { id, step } };
    delete s.questLayout;
    return migrate(s)!.quest;
  };

  it('resumes at the same step after the steps were split', () => {
    for (const [id, table] of Object.entries(OLD_STEPS)) {
      const quest = QUESTS.find((q) => q.id === id)!;
      for (const [was, now] of table.entries()) expect(old(id, was), `${id} ${was}`).toMatchObject({ id, step: now });
      expect(table.at(-1), id).toBe(quest.steps.length - 1);
    }
    expect(old('q_fish_stall', 1)).toEqual({ id: 'q_fish_stall', step: 1, clean: 0, graded: 0 });
  });

  it('starts again instead of skipping to the reward when the step makes no sense', () => {
    for (const step of [99, -1, 1.5]) {
      expect(old('q_colours', step)!.step).toBe(0);
      expect(migrate({ ...newSave(), quest: { id: 'q_colours', step } })!.quest!.step).toBe(0);
    }
  });

  it('does not move a save that already counts the new steps', () => {
    expect(migrate({ ...newSave(), quest: { id: 'q_colours', step: 4 } })!.quest!.step).toBe(4);
  });
});

describe('loading a damaged save', () => {
  it('keeps the default for a field of the wrong kind and the rest as written', () => {
    const out = migrate({ v: newSave().v, name: 'An', awakened: null, coins: 'many', cards: [] })!;
    expect(out.name).toBe('An');
    expect(out.awakened).toEqual([]);
    expect(out.coins).toBe(newSave().coins);
    expect(out.cards).toEqual({});
  });
});
