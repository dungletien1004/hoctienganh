/** The ferry gate: read today's rules, let the right people on. Sixty-four choices, one of them right. */
import { THINGS, TOPS, rulesFor, type Rule, type Traveller } from '../content/gate';
import { seeded, shuffled } from './daily';

export const QUEUE = 6;
export const TRIPS = 4;
export interface GateRound { queue: Traveller[]; rules: Rule[]; answer: boolean[] }

const board = (queue: readonly Traveller[], tests: ((v: Traveller) => boolean)[]) => queue.map((v) => tests.every((f) => f(v)));
const same = (a: readonly boolean[], b: readonly boolean[]) => a.every((x, i) => x === b[i]);

/** How many rules a trip has: the first is always a single one, and strong readers end the day with three at once. */
const RULES_IN = [[1, 1, 1, 1], [1, 2, 2, 2], [1, 2, 2, 2], [1, 2, 2, 3], [2, 2, 3, 3]];

/** `used`: kinds of rules already met today, which are passed over while there are others. */
export function makeGate(seed: string, band: number, count = band === 0 ? 1 : 2, used: readonly string[] = []): GateRound {
  const rand = seeded(seed);
  const some = <T>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
  for (let turn = 0; ; turn++) {
    const queue = Array.from({ length: QUEUE }, (): Traveller => ({ top: some(TOPS), hat: rand() < 0.5, carry: some([...THINGS, null]), ticket: rand() < 0.5 }));
    if (new Set(queue.map((v) => JSON.stringify(v))).size < QUEUE) continue;
    // each rule is about a colour and a thing of its own: "not green" beside "hats only with a green shirt" would leave the second one empty
    const tops = shuffled(TOPS, rand), things = shuffled(THINGS, rand);
    const kinds = shuffled(rulesFor(band, tops[0], things[0]).map((r) => r.key!), rand);
    const fresh = [...kinds.filter((k) => !used.includes(k)), ...kinds.filter((k) => used.includes(k))];
    // after many tries with new kinds only, any mixture will do
    const keys = (turn < 3000 ? fresh : kinds).slice(0, count).sort();
    const rules = keys.map((key, i) => rulesFor(band, tops[i], things[i]).find((r) => r.key === key)!);
    const answer = board(queue, rules.map((r) => r.test));
    const n = answer.filter(Boolean).length;
    if (n < 2 || n > 4) continue;
    // every rule matters, and misreading any of them lets different people on
    if (rules.some((_, i) => same(board(queue, rules.filter((_, j) => j !== i).map((r) => r.test)), answer))) continue;
    if (rules.some((_, i) => same(board(queue, rules.map((r, j) => (j === i ? r.misread : r.test))), answer))) continue;
    return { queue, rules, answer };
  }
}

/** The four trips of a day, each with rules the others did not have as long as there are enough. */
export function makeShift(day: string, band: number): GateRound[] {
  const used: string[] = [], sets = new Set<string>();
  const set = (g: GateRound) => g.rules.map((r) => r.key).join();
  return RULES_IN[band].map((count, n) => {
    let g = makeGate(`gate:${day}:${n}`, band, count, used);
    for (let k = 0; sets.has(set(g)) && k < 40; k++) g = makeGate(`gate:${day}:${n}:${k}`, band, count, k < 20 ? used : []);
    sets.add(set(g));
    used.push(...g.rules.map((r) => r.key!));
    return g;
  });
}

export const correct = (g: GateRound, picked: readonly boolean[]) => same(picked, g.answer);

/** The first person who stands on the wrong side of the gate, and the rule to read again because of them. */
export function mistake(g: GateRound, picked: readonly boolean[]): { who: number; rule: Rule; let: boolean } | null {
  const inside = picked.findIndex((x, i) => x && !g.answer[i]);
  const who = inside >= 0 ? inside : picked.findIndex((x, i) => !x && g.answer[i]);
  if (who < 0) return null;
  if (inside >= 0) return { who, let: true, rule: stoppedBy(g, who)[0] };
  // left ashore for no reason: the rule that a misreading would have turned against them
  return { who, let: false, rule: g.rules.find((r) => !r.misread(g.queue[who])) ?? g.rules.at(-1)! };
}

/** The rule a wrong choice points to: the one whose misreading gives exactly these people, else the one broken by whoever was let on. */
export function blame(g: GateRound, picked: readonly boolean[]): Rule {
  return g.rules.find((_, i) => same(board(g.queue, g.rules.map((r, j) => (j === i ? r.misread : r.test))), picked)) ?? mistake(g, picked)?.rule ?? g.rules.at(-1)!;
}

/** Rules that keep this person ashore. */
export const stoppedBy = (g: GateRound, i: number) => g.rules.filter((r) => !r.test(g.queue[i]));
