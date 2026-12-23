/** Notices when someone looking for a place is not getting any closer, so that the arrow can come on by itself. */
export interface Nudge { key: string; best: number; idle: number; on: boolean }

export const newNudge = (): Nudge => ({ key: '', best: Infinity, idle: 0, on: false });

/** metres that count as getting closer */
const CLOSER = 3;

/** One tick. `key` names the place looked for; a new one starts the patience again. True when the arrow has just come on. */
export function lost(n: Nudge, key: string, metres: number, seconds: number, patience: number): boolean {
  if (n.key !== key) Object.assign(n, { key, best: metres, idle: 0, on: false });
  if (n.on) return false;
  if (metres < n.best - CLOSER) { n.best = metres; n.idle = 0; return false; }
  n.idle += seconds;
  if (n.idle < patience) return false;
  return (n.on = true);
}
