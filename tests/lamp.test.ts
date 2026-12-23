import { describe, expect, it } from 'vitest';
import { ACTS, WHY, type Form } from '../src/content/lamp';
import { TICKS, clock, holds, makeLamp, sentence, standing, times } from '../src/game/lamp';

describe("Ione's time lamp", () => {
  it('knows when each tense is true, at the edges too', () => {
    const h = { act: 1, from: 5, to: 10 };
    const when = (f: Form) => Array.from({ length: 14 }, (_, t) => t).filter((t) => holds(f, h, t));
    expect(when('future')).toEqual([0, 1, 2, 3, 4]);
    expect(when('about')).toEqual([3, 4]);
    expect(when('now')).toEqual([5, 6, 7, 8, 9]);
    expect(when('over')).toEqual([9]);
    expect(when('notYet')).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(when('just')).toEqual([10, 11, 12]);
    expect(when('past')).toEqual([10, 11, 12, 13]);
  });

  it('has a solvable afternoon every day that a blind guess rarely hits', () => {
    for (let band = 0; band < 5; band++) {
      let luck = 0;
      for (let d = 0; d < 366; d++) {
        const r = makeLamp(`lamp:${d}:${d % 5}`, band);
        expect(r.ok.length).toBeGreaterThan(0);
        expect(r.ok).toEqual(times(r.claims, r.happenings));
        expect([12, 0, TICKS - 1].some((t) => !r.ok.includes(t))).toBe(true);
        for (const c of r.claims) {
          expect(times([c], r.happenings).length).toBeGreaterThan(r.ok.length);
          expect(sentence(r, c).en).not.toContain('undefined');
        }
        luck += r.ok.length / TICKS / 366;
      }
      expect(luck).toBeLessThan(0.13);
    }
  });

  it('says how things stand when a sentence is not true yet', () => {
    const r = { happenings: [{ act: 1, from: 5, to: 10 }], claims: [], ok: [], focus: { on: 0, form: 'now' as const } }, claim = { on: 0, form: 'now' as const };
    expect([0, 4, 7, 11, 20].map((t) => standing(r, claim, t))).toEqual(['Nana chưa bắt đầu làm bánh', 'Nana chưa bắt đầu làm bánh (sắp rồi)', 'Nana đang làm bánh', 'Nana đã làm bánh xong, vừa xong', 'Nana đã làm bánh xong từ lâu hơn 20 phút']);
  });

  it('spells every tense for every happening', () => {
    for (const a of ACTS) {
      for (const f of Object.keys(WHY) as Form[]) if (f !== 'over') expect(a.forms[f]).toBeTruthy();
      expect(a.forms.just).toMatch(/^has just /);
    }
    expect([clock(0), clock(23)]).toEqual(['14:00', '17:50']);
  });
});
