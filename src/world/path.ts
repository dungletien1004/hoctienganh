/** Finding a way round buildings and trees, so that "take me there" works for someone who has never steered a character. */
export interface Pt { x: number; z: number }

/**
 * A* over a one-metre grid, then the corners that a straight walk can skip are dropped.
 * Ends at the open cell nearest to `to` (the thing itself is usually solid). Null when nothing nearer can be reached.
 */
export function findPath(from: Pt, to: Pt, free: (x: number, z: number) => boolean, limit = 12_000): Pt[] | null {
  const key = (x: number, z: number) => (x + 512) * 1024 + (z + 512);
  const start = { x: Math.round(from.x), z: Math.round(from.z) };
  const far = (x: number, z: number) => Math.hypot(x - to.x, z - to.z);
  const cost = new Map<number, number>([[key(start.x, start.z), 0]]);
  const back = new Map<number, number>();
  const open: { x: number; z: number; f: number }[] = [];
  const push = (n: { x: number; z: number; f: number }) => {
    let i = open.push(n) - 1;
    while (i > 0) { const p = (i - 1) >> 1; if (open[p].f <= open[i].f) break; [open[p], open[i]] = [open[i], open[p]]; i = p; }
  };
  const pop = () => {
    const top = open[0], end = open.pop()!;
    if (open.length) {
      open[0] = end;
      for (let i = 0; ;) {
        let s = i;
        for (const c of [2 * i + 1, 2 * i + 2]) if (c < open.length && open[c].f < open[s].f) s = c;
        if (s === i) break;
        [open[s], open[i]] = [open[i], open[s]];
        i = s;
      }
    }
    return top;
  };
  push({ ...start, f: far(start.x, start.z) });
  let best = start, near = far(start.x, start.z);
  const done = new Set<number>();
  for (let n = 0; open.length && n < limit; n++) {
    const c = pop(), k = key(c.x, c.z);
    if (done.has(k)) continue;
    done.add(k);
    const d = far(c.x, c.z);
    if (d < near) { near = d; best = c; }
    if (d < 0.8) break;
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
      if (!dx && !dz) continue;
      const x = c.x + dx, z = c.z + dz, nk = key(x, z);
      if (done.has(nk) || !free(x, z)) continue;
      // no cutting a corner between two solid things
      if (dx && dz && !(free(c.x + dx, c.z) && free(c.x, c.z + dz))) continue;
      const g = cost.get(k)! + (dx && dz ? 1.414 : 1);
      if (g >= (cost.get(nk) ?? Infinity)) continue;
      cost.set(nk, g);
      back.set(nk, k);
      push({ x, z, f: g + far(x, z) });
    }
  }
  if (best === start) return near < 1.5 ? [] : null;
  const cells: Pt[] = [];
  for (let k: number | undefined = key(best.x, best.z); k !== undefined; k = back.get(k)) cells.unshift({ x: Math.floor(k / 1024) - 512, z: (k % 1024) - 512 });
  const clear = (a: Pt, b: Pt) => {
    const len = Math.hypot(b.x - a.x, b.z - a.z), steps = Math.ceil(len / 0.4);
    for (let i = 1; i <= steps; i++) if (!free(a.x + ((b.x - a.x) * i) / steps, a.z + ((b.z - a.z) * i) / steps)) return false;
    return true;
  };
  const out: Pt[] = [];
  let at: Pt = from;
  for (let i = 0; i < cells.length;) {
    let j = i;
    while (j + 1 < cells.length && j - i < 60 && clear(at, cells[j + 1])) j++;
    at = cells[j];
    out.push(at);
    i = j + 1;
  }
  return out;
}
