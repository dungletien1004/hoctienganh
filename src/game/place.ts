/** "Đặt vào đâu?": prepositions acted out around a landmark, as the player sees it on screen. */
import type { SpotId } from '../content/types';
import { shuffle } from '../core/util';

export const PLACES = ['in front of', 'behind', 'to the left of', 'to the right of'] as const;
export const PLACE_VI = ['phía trước', 'phía sau', 'bên trái', 'bên phải'];
export const RING_DISTANCE = 5.5;

const LANDMARKS: [SpotId, string][] = [['well', 'the well'], ['fountain', 'the fountain'], ['campfire', 'the campfire'], ['apple_tree', 'the apple tree']];
const THINGS: [string, string][] = [['w_basket', 'basket'], ['w_box', 'box'], ['w_bag', 'bag'], ['w_apple', 'apple']];

export interface Placing { spot: SpotId; spotName: string; thing: string; name: string; place: number }

export function placings(n: number, open: (s: SpotId) => boolean, rnd: () => number = Math.random): Placing[] {
  const spots = LANDMARKS.filter(([s]) => open(s));
  const places = shuffle([0, 1, 2, 3], rnd);
  return Array.from({ length: n }, (_, i) => {
    const [spot, spotName] = spots[Math.floor(rnd() * spots.length)];
    const [thing, name] = THINGS[Math.floor(rnd() * THINGS.length)];
    return { spot, spotName, thing, name, place: places[i % places.length] };
  });
}

/** Ring positions around a centre; `yaw` is the camera's, so "in front" means nearer the viewer. */
export function ringPositions(x: number, z: number, yaw: number): [number, number][] {
  const fx = Math.sin(yaw) * RING_DISTANCE, fz = Math.cos(yaw) * RING_DISTANCE;
  return [[x + fx, z + fz], [x - fx, z - fz], [x - fz, z + fx], [x + fz, z - fx]];
}

export const placeSentence = (p: Placing) => `Put the ${p.name} ${PLACES[p.place]} ${p.spotName}.`;
