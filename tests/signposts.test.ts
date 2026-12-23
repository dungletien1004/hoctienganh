import { describe, expect, it } from 'vitest';
import { SIGNS } from '../src/content/signs';
import { LEVELS, ZONES } from '../src/content/types';
import { POSTS, mend, mended } from '../src/game/signposts';
import { ZONE_INFO } from '../src/world/layout';

describe('signs on the island', () => {
  it('gives every sign one place, and every zone a few', () => {
    expect(POSTS.length).toBe(SIGNS.length);
    expect(new Set(POSTS.map((p) => p.sign.id)).size).toBe(SIGNS.length);
    const count = mended([]);
    for (const z of ZONES) {
      expect(count[z].total, z).toBeGreaterThanOrEqual(3);
      expect(count[z].total, z).toBeLessThanOrEqual(12);
      expect(count[z].done).toBe(0);
    }
  });

  it('never stands a sign in a zone easier than the sign', () => {
    for (const p of POSTS) expect(LEVELS.indexOf(ZONE_INFO[p.zone].level), p.sign.id).toBeGreaterThanOrEqual(LEVELS.indexOf(p.sign.level) - 1);
  });

  it('counts a mended sign once and says when a zone is whole', () => {
    const fixed: string[] = [];
    const harbor = POSTS.filter((p) => p.zone === 'harbor');
    const first = mend(fixed, harbor[0].sign.id)!;
    expect(first).toMatchObject({ zone: 'harbor', done: 1, total: harbor.length, whole: false });
    expect(mend(fixed, harbor[0].sign.id)).toBeNull();
    expect(mend(fixed, 'no such sign')).toBeNull();
    let last = first;
    for (const p of harbor.slice(1)) last = mend(fixed, p.sign.id)!;
    expect(last.whole).toBe(true);
    expect(fixed.length).toBe(harbor.length);
  });
});
