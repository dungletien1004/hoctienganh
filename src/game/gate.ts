/** The ferry gate: read today's rules, let the right people on. Sixty-four choices, one of them right. */
import { THINGS, TOPS, rulesFor, type Rule, type Traveller } from '../content/gate';
import { seeded, shuffled } from './daily';

export const QUEUE = 6;
export const TRIPS = 4;
export interface GateRound { queue: Traveller[]; rules: Rule[]; answer: boolean[] }

const board = (queue: readonly Traveller[], tests: ((v: Traveller) => boolean)[]) => queue.map((v) => tests.every((f) => f(v)));
const same = (a: readonly boolean[], b: readonly boolean[]) => a.every((x, i) => x === b[i]);

export function makeGate(seed: string, band: number): GateRound {
  const rand = seeded(seed);
  for (;;) {
    const queue = Array.from({ length: QUEUE }, (): Traveller => ({
      top: TOPS[Math.floor(rand() * TOPS.length)], hat: rand() < 0.5, carry: [...THINGS, null][Math.floor(rand() * (THINGS.length + 1))], ticket: rand() < 0.5,
    }));
    if (new Set(queue.map((v) => JSON.stringify(v))).size < QUEUE) continue;
    const bank = rulesFor(band, TOPS[Math.floor(rand() * TOPS.length)], THINGS[Math.floor(rand() * THINGS.length)]);
    const chosen = shuffled(bank, rand).slice(0, band === 0 ? 1 : 2);
    const rules = bank.filter((r) => chosen.includes(r));
    const answer = board(queue, rules.map((r) => r.test));
    const n = answer.filter(Boolean).length;
    if (n < 2 || n > 4) continue;
    // every rule matters, and misreading any of them lets different people on
    if (rules.some((_, i) => same(board(queue, rules.filter((_, j) => j !== i).map((r) => r.test)), answer))) continue;
    if (rules.some((_, i) => same(board(queue, rules.map((r, j) => (j === i ? r.misread : r.test))), answer))) continue;
    return { queue, rules, answer };
  }
}

export const correct = (g: GateRound, picked: readonly boolean[]) => same(picked, g.answer);

/** The rule a wrong choice points to: the one whose misreading gives exactly these people, else the hardest. */
export function blame(g: GateRound, picked: readonly boolean[]): Rule {
  return g.rules.find((_, i) => same(board(g.queue, g.rules.map((r, j) => (j === i ? r.misread : r.test))), picked)) ?? g.rules.at(-1)!;
}

/** Rules that keep this person ashore. */
export const stoppedBy = (g: GateRound, i: number) => g.rules.filter((r) => !r.test(g.queue[i]));
