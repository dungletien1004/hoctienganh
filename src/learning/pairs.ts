/** Choose ear-training pairs: sounds the player has been missing come up more often. */
import type { Pair } from '../content/pairs';
import type { ErrorNote } from '../core/save';

export function pickPairs(all: readonly Pair[], errors: readonly ErrorNote[], n: number, rnd = Math.random): Pair[] {
  const missed: Record<string, number> = {};
  for (const e of errors) if (e.id.startsWith('pair:')) missed[e.point] = (missed[e.point] ?? 0) + e.count;
  const pool = [...all];
  const out: Pair[] = [];
  while (out.length < n && pool.length) {
    const weights = pool.map((p) => 1 + Math.min(4, missed[p.focus] ?? 0));
    let r = rnd() * weights.reduce((a, b) => a + b, 0);
    let i = 0;
    while (i < pool.length - 1 && (r -= weights[i]) > 0) i++;
    out.push(...pool.splice(i, 1));
  }
  return out;
}
