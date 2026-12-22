/** Echo hunt: hear a word, then find its object on the island. The written labels are hidden. */
import { shuffle } from '../core/util';

export const HUNT_ROUNDS = 5;
export const HUNT_MIN_WORDS = 6;

export interface Hunt { queue: string[]; total: number; missed: boolean; right: number }

/** The zone with enough awake words that is closest to the player, or null. */
export function huntTargets(
  words: readonly { id: string; x: number; z: number; awake: boolean; zone: string }[],
  from: { x: number; z: number },
  rnd = Math.random,
): string[] | null {
  const zones = new Map<string, typeof words[number][]>();
  for (const w of words) if (w.awake) zones.set(w.zone, [...(zones.get(w.zone) ?? []), w]);
  const distance = (list: typeof words[number][]) => Math.min(...list.map((w) => Math.hypot(w.x - from.x, w.z - from.z)));
  const best = [...zones.values()].filter((l) => l.length >= HUNT_MIN_WORDS).sort((a, b) => distance(a) - distance(b))[0];
  return best ? shuffle(best.map((w) => w.id), rnd).slice(0, HUNT_ROUNDS) : null;
}

/** Choose an object. `clean` is set on the first try of a round: only that says anything about listening. */
export function pick(hunt: Hunt, id: string): { correct: boolean; clean: boolean; done: boolean } {
  const correct = hunt.queue[0] === id;
  const clean = !hunt.missed;
  if (!correct) hunt.missed = true;
  else {
    if (clean) hunt.right++;
    hunt.queue.shift();
    hunt.missed = false;
  }
  return { correct, clean, done: !hunt.queue.length };
}
