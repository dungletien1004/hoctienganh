/** Short adaptive staircase: up after a correct answer, down after a miss. */
import { LEVELS, type Level } from '../content/types';

export const QUESTIONS = 12;

export interface Placement { index: number; asked: number; history: { level: number; ok: boolean }[]; }

export const startPlacement = (): Placement => ({ index: 1, asked: 0, history: [] });

export function answer(p: Placement, ok: boolean): Placement {
  const history = [...p.history, { level: p.index, ok }];
  // Big steps early to find the region fast, single steps afterwards.
  const step = ok ? (p.asked < 3 ? 2 : 1) : -1;
  const index = Math.max(0, Math.min(LEVELS.length - 1, p.index + step));
  return { index, asked: p.asked + 1, history };
}

export function isDone(p: Placement): boolean {
  if (p.asked >= QUESTIONS) return true;
  // A true beginner should not sit through twelve questions they cannot read.
  return p.asked >= 3 && p.history.slice(-3).every((h) => h.level === 0 && !h.ok);
}

/** Highest level answered correctly at least twice, or once without any miss there. */
export function result(p: Placement): Level {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    const at = p.history.filter((h) => h.level === i);
    const right = at.filter((h) => h.ok).length;
    if (right >= 2 && right >= at.length / 2) return LEVELS[i];
  }
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    const at = p.history.filter((h) => h.level === i);
    if (at.length && at.every((h) => h.ok)) return LEVELS[Math.max(0, i - 1)];
  }
  return 'PreA1';
}
