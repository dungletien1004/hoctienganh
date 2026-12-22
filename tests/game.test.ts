import { describe, expect, it } from 'vitest';
import { cafeShift, delivery } from '../src/game/jobs';
import { award, BADGES } from '../src/game/achievements';
import { applyAttempt, questState } from '../src/game/rules';
import { normalize } from '../src/learning/challenge';
import { newSave } from '../src/core/save';
import { mulberry32 } from '../src/core/util';
import { WORDS } from '../src/content/words';
import { QUESTS } from '../src/content/quests';

describe('jobs', () => {
  it('only orders dishes that are on the menu, with real word ids', () => {
    for (let level = 0; level < 7; level++) {
      for (let seed = 0; seed < 50; seed++) {
        const shift = cafeShift(level, mulberry32(seed));
        for (const id of shift.menu) expect(WORDS.find((w) => w.id === id)?.icon, id).toBeTruthy();
        for (const o of shift.orders) for (const i of o.items) {
          expect(shift.menu).toContain(i.word);
          expect(i.qty).toBeGreaterThan(0);
        }
      }
    }
  });
  it('keeps deliveries inside reachable places without repeats', () => {
    const list = delivery(3, (s) => s !== 'lighthouse', mulberry32(1));
    expect(new Set(list.map((e) => e.spot)).size).toBe(list.length);
    expect(list.every((e) => e.spot !== 'lighthouse')).toBe(true);
  });
});

describe('badges', () => {
  it('are unique and awarded once', () => {
    expect(new Set(BADGES.map((b) => b.id)).size).toBe(BADGES.length);
    const s = newSave();
    s.awakened.push('w_apple');
    expect(award(s).map((b) => b.id)).toEqual(['word1']);
    expect(award(s)).toEqual([]);
  });
});

describe('entry at a higher level', () => {
  const levelOf = (id: string) => QUESTS.find((q) => q.id === id)!.level;
  const open = (placed: 'PreA1' | 'B1') => {
    const s = newSave();
    s.placed = placed;
    return QUESTS.filter((q) => questState(q, s, null, levelOf) === 'available').map((q) => q.level);
  };
  it('beginners start with the first quest only, B1 players can start B1 work', () => {
    expect(new Set(open('PreA1'))).toEqual(new Set(['PreA1']));
    expect(open('B1')).toContain('B1');
  });
});

describe('review regressions', () => {
  it('rehearsal after a card schedules memory without raising the estimate', () => {
    const s = newSave();
    applyAttempt(s, { id: 'w_apple', level: 'PreA1', skill: 'reading', ok: true, noEvidence: true });
    expect(s.cards.w_apple).toBeDefined();
    expect(s.evidence.reading).toEqual([]);
  });
  it('accepts American spelling', () => {
    expect(normalize('My favorite color is gray, Mom.')).toBe(normalize('My favourite colour is grey, mum'));
  });
});
