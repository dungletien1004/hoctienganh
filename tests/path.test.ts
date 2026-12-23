import { describe, expect, it } from 'vitest';
import { findPath, type Pt } from '../src/world/path';

const walk = (from: Pt, path: Pt[], free: (x: number, z: number) => boolean) => {
  let at = from;
  for (const p of path) {
    const n = Math.ceil(Math.hypot(p.x - at.x, p.z - at.z) / 0.2);
    for (let i = 0; i <= n; i++) expect(free(at.x + ((p.x - at.x) * i) / (n || 1), at.z + ((p.z - at.z) * i) / (n || 1))).toBe(true);
    at = p;
  }
  return at;
};

describe('finding a way', () => {
  it('goes straight over open ground', () => {
    expect(findPath({ x: 0, z: 0 }, { x: 12, z: 5 }, () => true)).toEqual([{ x: 12, z: 5 }]);
  });
  it('walks round a long wall', () => {
    const free = (x: number, z: number) => !(Math.abs(x - 5) < 1 && z > -10 && z < 20);
    const end = walk({ x: 0, z: 0 }, findPath({ x: 0, z: 0 }, { x: 10, z: 0 }, free)!, free);
    expect(Math.hypot(end.x - 10, end.z)).toBeLessThan(1);
  });
  it('stops beside something solid, and gives up when shut in', () => {
    const solid = (x: number, z: number) => Math.hypot(x - 10, z) > 3;
    const end = walk({ x: 0, z: 0 }, findPath({ x: 0, z: 0 }, { x: 10, z: 0 }, solid)!, solid);
    expect(Math.hypot(end.x - 10, end.z)).toBeLessThan(4.5);
    expect(findPath({ x: 0, z: 0 }, { x: 10, z: 0 }, () => false)).toBeNull();
  });
});
