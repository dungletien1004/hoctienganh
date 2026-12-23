/** Choose ear-training pairs: sounds the player has been missing come up more often. */
import type { Pair } from '../content/pairs';
import type { ErrorNote } from '../core/save';

/** right answers on the plainer pairs before the ones that differ only in vowel length are asked */
export const READY = 8;
const pairId = (p: Pair) => `pair:${p.a}-${p.b}`;

/** Whether the player is ready for the hardest pairs: enough plainer ones met and not among their mistakes. */
export function readyForHard(all: readonly Pair[], met: Readonly<Record<string, unknown>>, errors: readonly ErrorNote[]): boolean {
  const missed = new Set(errors.map((e) => e.id));
  return all.filter((p) => p.ease < 3 && met[pairId(p)] && !missed.has(pairId(p))).length >= READY;
}

/** A round from the plainest to the hardest; the hardest are at most two, and only for those who are ready. */
export function earRound(all: readonly Pair[], met: Readonly<Record<string, unknown>>, errors: readonly ErrorNote[], n: number, rnd = Math.random): Pair[] {
  const hard = readyForHard(all, met, errors) ? pickPairs(all.filter((p) => p.ease === 3), errors, 2, rnd) : [];
  return [...pickPairs(all.filter((p) => p.ease < 3), errors, n - hard.length, rnd), ...hard].sort((x, y) => x.ease - y.ease);
}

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
