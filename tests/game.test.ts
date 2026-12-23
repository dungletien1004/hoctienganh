import { describe, expect, it } from 'vitest';
import { cafeShift, delivery } from '../src/game/jobs';
import { award, BADGES } from '../src/game/achievements';
import { applyAttempt, questState } from '../src/game/rules';
import { normalize } from '../src/learning/challenge';
import { huntTargets, pick } from '../src/game/hunt';
import { namesPlace, priceQuestions, visitors } from '../src/game/jobs';
import { SIGNS } from '../src/content/signs';
import { RETELLS } from '../src/content/retell';
import { dimmest, foggyZone } from '../src/game/after';
import { WORDS } from '../src/content/words';
import { placings, ringPositions } from '../src/game/place';
import { pickSigns, SIGN_ROUNDS } from '../src/ui/signs';
import { mulberry32 } from '../src/core/util';
import { GAPS, LETTER } from '../src/content/letter';
import { newSave } from '../src/core/save';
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
  it('lets nobody skip the closing chapters', () => {
    const state = (id: string, placed: 'B2' | 'C1' | 'C2') => { const s = newSave(); s.placed = placed; return questState(QUESTS.find((q) => q.id === id)!, s, null, levelOf); };
    // a C2 player starts no earlier than they need to, but the last letter still waits for the keeper's chapter
    expect(state('q_clock', 'C2')).toBe('available');
    expect(state('q_keeper', 'C2')).toBe('available');
    expect(state('q_last_letter', 'C2')).toBe('locked');
    expect(state('q_keeper', 'C1')).toBe('available');
    expect(state('q_keeper', 'B2')).toBe('locked');
  });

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

describe('echo hunt', () => {
  const words = Array.from({ length: 8 }, (_, i) => ({ id: `w${i}`, x: i, z: 0, awake: i < 7, zone: 'farm' }));
  it('needs enough awake words and only picks those', () => {
    expect(huntTargets(words.slice(0, 5), { x: 0, z: 0 })).toBeNull();
    const t = huntTargets(words, { x: 0, z: 0 })!;
    expect(t).toHaveLength(5);
    expect(t).not.toContain('w7');
  });
  it('only a first try counts as right', () => {
    const h = { queue: ['a', 'b'], total: 2, missed: false, right: 0 };
    expect(pick(h, 'b')).toEqual({ correct: false, clean: true, done: false });
    expect(pick(h, 'a')).toEqual({ correct: true, clean: false, done: false });
    expect(pick(h, 'b')).toEqual({ correct: true, clean: true, done: true });
    expect(h.right).toBe(1);
  });
});

describe('retention log', () => {
  it('records only answers given a day or more later, with the gap', () => {
    const s = newSave();
    const a = { id: 'w_apple', level: 'PreA1', skill: 'reading', ok: true } as const;
    applyAttempt(s, a, new Date('2026-01-01T10:00:00Z'));
    applyAttempt(s, a, new Date('2026-01-01T11:00:00Z'));
    expect(s.recall).toEqual([]);
    applyAttempt(s, { ...a, ok: false }, new Date('2026-01-09T12:00:00Z'));
    expect(s.recall).toEqual([{ gapDays: 8, ok: false }]);
  });
});

describe('letter', () => {
  it('hides exactly one existing word in every sentence', () => {
    expect(GAPS).toHaveLength(LETTER.length);
    GAPS.forEach(([word, ...wrong], i) => {
      expect(LETTER[i].en).toMatch(new RegExp(`\\b${word}\\b`));
      expect(wrong).not.toContain(word);
    });
  });
});

describe('prices', () => {
  it('always offers the sound-alike twin', () => {
    for (const q of priceQuestions(7, mulberry32(3))) {
      const teen = q.answer < 20 ? q.answer : q.answer / 10 + 10;
      expect(q.choices).toContain(teen);
      expect(q.choices).toContain((teen - 10) * 10);
      expect(new Set(q.choices).size).toBe(3);
    }
  });
});

describe('put it where', () => {
  it('lays the rings out as the camera sees them', () => {
    const [front, behind, left, right] = ringPositions(0, 0, 0);
    expect(front[1]).toBeGreaterThan(0);
    expect(behind[1]).toBeLessThan(0);
    expect(left[0]).toBeLessThan(0);
    expect(right[0]).toBeGreaterThan(0);
  });
  it('asks each of the four places once', () => {
    expect(new Set(placings(4, () => true, mulberry32(9)).map((p) => p.place)).size).toBe(4);
  });
});

describe('visitors', () => {
  it('accepts the ways a learner would name the place', () => {
    for (const said of ['the library', 'Library.', 'It is the library.', "It's the library", 'at the library']) expect(namesPlace(said, 'the library')).toBe(true);
    expect(namesPlace('cafe', 'the café')).toBe(true);
    expect(namesPlace('the dock', 'the library')).toBe(false);
  });
  it('offers the right place among four different ones', () => {
    for (const v of visitors(() => true, mulberry32(2))) {
      expect(v.choices).toContain(v.answer);
      expect(new Set(v.choices).size).toBe(4);
    }
  });
});

describe('retelling', () => {
  it('has a three-picture story for every band', () => {
    for (const level of [0, 1, 2]) expect(RETELLS.filter((r) => r.level === level).length).toBeGreaterThan(0);
    for (const r of RETELLS) expect(r.cards).toHaveLength(3);
  });
});

describe('sign choice', () => {
  it('stays near the level and puts missed points first', () => {
    const picked = pickSigns(SIGNS, 2, new Set(['plural']));
    expect(picked).toHaveLength(SIGN_ROUNDS);
    expect(picked.every((s) => s.level === 'A1' || s.level === 'A2')).toBe(true);
    const missed = picked.map((s) => s.point === 'plural');
    expect(missed).toEqual([...missed].sort((a, b) => Number(b) - Number(a)));
  });
});

describe('after the story', () => {
  it('sends the fog back once a day, only to freed areas, only when the story is over', () => {
    const s = newSave();
    s.badges.push('boss_farm');
    expect(foggyZone(s, '2026-01-02')).toBeNull();
    s.questsDone.push('q_last_letter');
    expect(foggyZone(s, '2026-01-02')).toBe('farm');
    s.fogDay = '2026-01-02';
    expect(foggyZone(s, '2026-01-02')).toBeNull();
    expect(foggyZone(s, '2026-01-03')).toBe('farm');
  });
  it('points at an area with words still to strengthen and offers only due ones', () => {
    const d = dimmest(newSave(), WORDS)!;
    expect(d.strong).toBe(0);
    expect(d.due).toEqual([]);
  });
});
