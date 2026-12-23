import { describe, expect, it } from 'vitest';
import { NPCS } from '../src/content/npcs';
import { SCENES } from '../src/content/tact';
import { START, heardReply, todaysScene, warmer, won } from '../src/game/tact';

describe('finding the right words', () => {
  it('can be won in every scene, but not by indifference', () => {
    for (const s of SCENES) {
      expect(NPCS.some((n) => n.id === s.npc)).toBe(true);
      const end = (mood: number) => s.turns.reduce((m, t) => warmer(m, t.replies.find((r) => r.mood === mood)!), START);
      expect(won(end(2))).toBe(true);
      expect(won(end(0))).toBe(false);
      expect(won(end(-2))).toBe(false);
      for (const t of s.turns) expect(new Set(t.replies.map((r) => r.text)).size).toBe(3);
    }
  });

  it('has a scene for every level', () => {
    for (let lv = 0; lv < 7; lv++) expect(todaysScene('2027-01-05', lv)).toBeTruthy();
  });

  it('gives every level a fortnight without the same conversation twice', () => {
    expect(new Set(SCENES.map((s) => s.id)).size).toBe(SCENES.length);
    for (let lv = 0; lv < 7; lv++) {
      const seen = new Set<string>();
      for (let d = 0; d < 14; d++) seen.add(todaysScene(new Date(Date.UTC(2027, 0, 5 + d)).toISOString().slice(0, 10), lv).id);
      expect(seen.size, `level ${lv}`).toBe(14);
    }
  });

  it('keeps every conversation four turns long, with a reason in Vietnamese', () => {
    for (const s of SCENES) {
      expect(s.turns.length, s.id).toBe(4);
      for (const t of s.turns) expect(t.why.length, s.id).toBeGreaterThan(20);
    }
  });

  it('recognises which reply was read aloud', () => {
    for (const s of SCENES) for (const t of s.turns) for (const r of t.replies) expect(heardReply([r.text.toLowerCase()], t.replies)?.text, r.text).toBe(r.text);
    expect(heardReply(['something else entirely'], SCENES[0].turns[0].replies)).toBeNull();
    expect(heardReply([], SCENES[0].turns[0].replies)).toBeNull();
  });
});
