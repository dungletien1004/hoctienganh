/** Days as running numbers, so that a game can move on by more than one step a day and never repeat yesterday. */
import { seeded } from './daily';

/** The day as a number, and which round of that day it is ("2027-01-05#1" is the second). */
export function dayNumber(day: string): [day: number, again: number] {
  const [date, again = '0'] = day.split('#');
  const [y, m, d] = date.split('-').map(Number);
  const n = Date.UTC(y, m - 1, d) / 86_400_000;
  return [Number.isFinite(n) ? Math.floor(n) : Math.floor(seeded(date)() * 100_000), Number(again) || 0];
}
