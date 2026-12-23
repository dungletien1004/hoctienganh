import { describe, expect, it } from 'vitest';
import { DRILLS } from '../src/content/drills';
import { LEVELS } from '../src/content/types';
import { WORDS } from '../src/content/words';
import { newSave } from '../src/core/save';
import { seeded } from '../src/game/daily';
import { applyAttempt } from '../src/game/rules';
import { atLanding, doors, floorLevel, newClimb, pass, takeCharm } from '../src/game/tower';

const shelf = { words: WORDS, drills: DRILLS, voice: true };

describe('the fog tower', () => {
  it('offers two different doors on every floor of a long climb, for beginners and experts', () => {
    for (const base of LEVELS) {
      const s = newSave(), climb = newClimb(), rand = seeded(base);
      while (climb.height < 60) {
        const list = doors(s, climb, shelf, base, rand);
        expect(list).toHaveLength(2);
        expect(list[0].room).not.toBe(list[1].room);
        expect(climb.used).not.toContain(list[0].id);
        pass(climb, list[Math.floor(rand() * 2)], true);
      }
    }
  });

  it('never asks anyone to write a word they have not met', () => {
    const s = newSave(), rand = seeded('new');
    for (let i = 0; i < 200; i++) for (const d of doors(s, newClimb(), shelf, 'A2', rand)) expect(['write', 'context']).not.toContain(d.room);
    for (const w of WORDS.filter((x) => x.level === 'A1')) applyAttempt(s, { id: w.id, level: w.level, skill: 'reading', ok: true });
    const rooms = new Set(Array.from({ length: 200 }, () => doors(s, newClimb(), shelf, 'A2', rand).map((d) => d.room)).flat());
    expect(rooms.has('write')).toBe(true);
  });

  it('gets harder on the way up and stops at the top level', () => {
    expect(floorLevel(0, 'B1')).toBe('A2');
    expect(floorLevel(3, 'B1')).toBe('B1');
    expect(floorLevel(11, 'B1')).toBe('B2');
    expect(floorLevel(500, 'B1')).toBe('C2');
    expect(floorLevel(0, 'PreA1')).toBe('PreA1');
  });

  it('is kinder to beginners: five hearts, known words first, a missed thing back once', () => {
    const s = newSave(), rand = seeded('kind');
    for (const w of WORDS.filter((x) => x.level === 'PreA1').slice(0, 12)) applyAttempt(s, { id: w.id, level: w.level, skill: 'reading', ok: true });
    const climb = newClimb('PreA1');
    expect(climb.hearts).toBe(5);
    expect(newClimb('A2').hearts).toBe(3);
    const [plain] = doors(s, climb, shelf, 'PreA1', rand);
    expect(s.cards[plain.id]).toBeTruthy();
    expect(['ear', 'meaning']).toContain(plain.room);
    // the foot of the tower costs a beginner nothing; higher up a miss does
    expect(pass(climb, plain, false, 'PreA1')).toBe('spared');
    expect(climb.hearts).toBe(5);
    const high = { ...newClimb('PreA1'), height: 3 };
    expect(pass(high, { ...plain, id: 'other' }, false, 'PreA1')).toBe('hurt');
    expect(pass(newClimb('B1'), plain, false, 'B1')).toBe('hurt');
    const second = doors(s, climb, shelf, 'PreA1', rand);
    expect(second[0].id).toBe(plain.id);
    expect(second[1].id).not.toBe(plain.id);
    pass(climb, second[0], false, 'PreA1');
    expect(doors(s, climb, shelf, 'PreA1', rand).map((d) => d.id)).not.toContain(plain.id);
    // from A2 up nothing changes
    const other = newClimb('B1'), [first] = doors(s, other, shelf, 'B1', rand);
    pass(other, first, false, 'B1');
    expect(other.again).toBeNull();
  });

  it('comes back to what a beginner knows best after two misses in a row', () => {
    const s = newSave(), rand = seeded('slips');
    for (const w of WORDS.filter((x) => x.level === 'PreA1').slice(0, 20)) applyAttempt(s, { id: w.id, level: w.level, skill: 'reading', ok: true });
    const sure = Object.keys(s.cards).slice(0, 5);
    for (const id of sure) s.cards[id].stability = 99;
    for (let i = 0; i < 30; i++) expect(sure).toContain(doors(s, { ...newClimb('PreA1'), slips: 2 }, shelf, 'PreA1', rand)[0].id);
  });

  it('takes a shield before a heart, and ends when the hearts are gone', () => {
    const climb = newClimb();
    const door = { room: 'meaning', level: 'A1', climb: 2, id: 'x' } as const;
    pass(climb, door, true); pass(climb, door, true); pass(climb, door, true);
    expect(climb.height).toBe(6);
    expect(atLanding(climb)).toBe(true);
    takeCharm(climb, 'shield');
    expect(atLanding(climb)).toBe(false);
    expect([1, 2, 3, 4].map(() => pass(climb, door, false))).toEqual(['shielded', 'hurt', 'hurt', 'over']);
    expect(climb.height).toBe(6);
  });
});
