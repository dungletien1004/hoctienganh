/**
 * English ability estimate. Deliberately independent of XP, coins and play time:
 * only the outcome of answered language tasks (and the arrival test) counts.
 */
import { LEVELS, SKILLS, type Level, type Skill } from '../content/types';
import type { Evidence } from '../core/save';

export const WINDOW = 40;      // answers kept per skill
export const MIN_SAMPLES = 8;  // needed before a level can be claimed
export const PASS = 0.75;

export function record(list: Evidence[], level: Level, ok: boolean) {
  list.push({ level, ok });
  if (list.length > WINDOW) list.splice(0, list.length - WINDOW);
}

export function accuracyAt(list: Evidence[], level: Level): { n: number; acc: number } {
  const hits = list.filter((e) => e.level === level);
  return { n: hits.length, acc: hits.length ? hits.filter((e) => e.ok).length / hits.length : 0 };
}

/** Highest level with enough successful evidence; null = not enough data yet. */
export function skillLevel(list: Evidence[]): Level | null {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    const { n, acc } = accuracyAt(list, LEVELS[i]);
    if (n >= MIN_SAMPLES && acc >= PASS) return LEVELS[i];
  }
  return null;
}

/**
 * Level used to pick content. Starts at the placement result, then moves one step
 * up or down when recent answers at that level are clearly too easy or too hard.
 */
export function workingLevel(evidence: Record<Skill, Evidence[]>, placed: Level | null): Level {
  let i = LEVELS.indexOf(placed ?? 'PreA1');
  const all = SKILLS.flatMap((s) => evidence[s]);
  for (let pass = 0; pass < LEVELS.length; pass++) {
    const here = accuracyAt(all, LEVELS[i]);
    if (here.n >= 20 && here.acc >= 0.85 && i < LEVELS.length - 1) { i++; continue; }
    if (here.n >= 12 && here.acc < 0.5 && i > 0) i--;
    break;
  }
  return LEVELS[i];
}

export const levelIndex = (l: Level) => LEVELS.indexOf(l);
