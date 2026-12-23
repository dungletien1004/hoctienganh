/** Where each broken sign stands on the island, and how many of a zone's signs have been mended. */
import { SIGNS, type Sign } from '../content/signs';
import { LEVELS, ZONES, type ZoneId } from '../content/types';

/** A sign stands in a zone of its own level; the levels shared by two zones are dealt out in turn. */
const HOME: ZoneId[][] = [['harbor'], ['village'], ['farm'], ['forest', 'town'], ['town', 'lighthouse'], ['lighthouse'], ['lighthouse']];

export interface Post { sign: Sign; zone: ZoneId }

export const POSTS: Post[] = (() => {
  const nth: Record<string, number> = {};
  return SIGNS.map((sign) => {
    const homes = HOME[LEVELS.indexOf(sign.level)];
    const i = (nth[sign.level] = (nth[sign.level] ?? 0) + 1) - 1;
    return { sign, zone: homes[i % homes.length] };
  });
})();

export const postOf = (id: string) => POSTS.find((p) => p.sign.id === id);

/** mended and total for each zone */
export function mended(fixed: readonly string[]): Record<ZoneId, { done: number; total: number }> {
  const out = Object.fromEntries(ZONES.map((z) => [z, { done: 0, total: 0 }])) as Record<ZoneId, { done: number; total: number }>;
  for (const p of POSTS) {
    out[p.zone].total++;
    if (fixed.includes(p.sign.id)) out[p.zone].done++;
  }
  return out;
}

/** Mending a sign: returns what there is to celebrate. The same sign is never counted twice. */
export function mend(fixed: string[], id: string): { zone: ZoneId; done: number; total: number; whole: boolean } | null {
  const post = postOf(id);
  if (!post || fixed.includes(id)) return null;
  fixed.push(id);
  const { done, total } = mended(fixed)[post.zone];
  return { zone: post.zone, done, total, whole: done === total };
}
