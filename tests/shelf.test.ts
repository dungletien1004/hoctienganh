import { describe, expect, it } from 'vitest';
import { GROUP_PUZZLES } from '../src/content/daily';
import { newSave } from '../src/core/save';
import { groupRound, inTurn } from '../src/game/daily';
import { GIFTS, WEEKLY, giveGifts, thisWeek, weekOf } from '../src/game/shelf';
import { QUESTS } from '../src/content/quests';
import { NPCS } from '../src/content/npcs';
import { questState } from '../src/game/rules';
import { SPOT_POS, wordsTo, zoneAt, zoneUnlocked } from '../src/world/layout';

const date = (n: number) => new Date(Date.UTC(2027, 0, 1 + n)).toISOString().slice(0, 10);

describe('shop shelves', () => {
  it('changes on Mondays and keeps what was bought', () => {
    expect(weekOf('2027-01-04')).not.toBe(weekOf('2027-01-03'));
    expect(weekOf('2027-01-04')).toBe(weekOf('2027-01-10'));
    for (let w = 0; w < 52; w++) {
      const list = thisWeek(date(w * 7), []);
      expect(list).toHaveLength(3);
      expect(list.some((i) => i.slot !== 'top')).toBe(true);
    }
    expect(thisWeek(date(0), WEEKLY.map((i) => i.id))).toHaveLength(WEEKLY.length);
  });

  it('gives each visit gift once', () => {
    const s = newSave();
    s.streak.days = 7;
    expect(giveGifts(s).map((g) => g.days)).toEqual([3, 7]);
    expect(giveGifts(s)).toEqual([]);
    expect(s.owned).toContain(GIFTS[1].id);
  });
});

describe('daily content', () => {
  it('goes through everything before repeating', () => {
    expect(new Set(Array.from({ length: 14 }, (_, i) => inTurn([...Array(14).keys()], date(i), 'x')[0])).size).toBe(14);
    for (const lv of ['A1', 'A2', 'B1'] as const) expect(new Set(Array.from({ length: 10 }, (_, i) => groupRound(lv, date(i)).id)).size).toBe(10);
    expect(GROUP_PUZZLES.length).toBeGreaterThan(20);
  });
});

describe('the story for a player who tests in at B1', () => {
  it('never runs into a zone they cannot soon open', () => {
    const s = newSave();
    s.placed = 'B1';
    expect(zoneUnlocked('town', 0, 'B1')).toBe(true);
    expect(wordsTo('lighthouse', 0, 'B1')).toBeLessThanOrEqual(16);
    expect(zoneUnlocked('village', 0, 'PreA1')).toBe(false);
    expect(wordsTo('lighthouse', 0, 'PreA1')).toBe(56);
    const zone = (npc: string) => zoneAt(...SPOT_POS[NPCS.find((n) => n.id === npc)!.spot]);
    const levelOf = (id: string) => QUESTS.find((q) => q.id === id)!.level;
    const done: string[] = [];
    for (let i = 0; i < 12; i++) {
      const q = QUESTS.find((x) => x.main && !['PreA1', 'A1'].includes(x.level) && questState(x, s, zone(x.npc), levelOf) === 'available');
      if (!q) break;
      s.questsDone.push(q.id);
      done.push(q.id);
    }
    expect(done).toEqual(expect.arrayContaining(['q_forest', 'q_bridge', 'q_library', 'q_clock', 'q_council']));
  });
});
