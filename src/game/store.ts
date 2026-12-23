/** Rosa's storehouse: "a bucket", "the bucket" and "the others" send you to fetch different things. */
import type { Level, Line } from '../content/types';
import { seeded, shuffled } from './daily';

export const COLOURS = ['red', 'blue', 'green', 'yellow'] as const;
export type Colour = (typeof COLOURS)[number];
export const COLOUR_VI: Record<Colour, string> = { red: 'đỏ', blue: 'xanh dương', green: 'xanh lá', yellow: 'vàng' };
/** kind → plural, Vietnamese */
export const KINDS = { bucket: ['buckets', 'cái xô'], ladder: ['ladders', 'cái thang'], rope: ['ropes', 'cuộn dây'], box: ['boxes', 'cái hộp'], cup: ['cups', 'cái cốc'] } as const;
export type Kind = keyof typeof KINDS;

export interface Thing { id: string; kind: Kind; colour: Colour }
export type Det = 'a' | 'the' | 'another' | 'the other' | 'the others' | 'all the' | 'both' | 'either';
/** `any`: whichever of these; `exact`: these and no more */
export type Want = { any: string[] } | { exact: string[] };
export interface Request { det: Det; kind: Kind; want: Want }
export interface StoreRound { things: Thing[]; talked: string; held: string | null; many: Kind; requests: Request[] }

export type Band = 0 | 1 | 2;
export const BANDS: Record<Band, Det[]> = {
  0: ['a', 'the', 'all the'],
  1: ['a', 'the', 'all the', 'another', 'the other'],
  2: ['a', 'the', 'another', 'the other', 'the others', 'both', 'either'],
};
export const LEVEL_OF: Record<Det, Level> = { a: 'A1', the: 'A1', another: 'A2', 'the other': 'A2', 'the others': 'B1', 'all the': 'A1', both: 'B1', either: 'B1' };

/** What the listener should bring, or null where an English speaker would not say it at all. */
export function meaning(det: Det, kind: Kind, things: readonly Thing[], talked: string, held: string | null): Want | null {
  const all = things.filter((t) => t.kind === kind).map((t) => t.id);
  const rest = all.filter((id) => id !== held);
  const holding = held !== null && all.includes(held);
  switch (det) {
    case 'a': return all.length > 1 ? { any: all } : null;
    case 'the': return all.length === 1 ? { exact: all } : all.includes(talked) ? { exact: [talked] } : null;
    case 'another': return holding && rest.length > 1 ? { any: rest } : null;
    case 'the other': return holding && rest.length === 1 ? { exact: rest } : null;
    case 'the others': return holding && rest.length > 1 ? { exact: rest } : null;
    case 'all the': return all.length > 2 && !holding ? { exact: all } : null;
    case 'both': return all.length === 2 && !holding ? { exact: all } : null;
    case 'either': return all.length === 2 && !holding ? { any: all } : null;
  }
}

/** When any one will do, any one is right, and so is saying so (`any`). Whether that shows understanding is another matter: see `shows`. */
export const right = (w: Want, picked: readonly string[], any: boolean) =>
  'any' in w ? any || (picked.length === 1 && w.any.includes(picked[0])) : !any && picked.length === w.exact.length && w.exact.every((id) => picked.includes(id));

/** Does this answer tell anything? Bringing the very thing that was just mentioned for "a bucket" is right, but so would "the bucket" have been. */
export const shows = (s: StoreRound, r: Request, picked: readonly string[], any: boolean) => !('any' in r.want) || any || picked[0] !== s.talked;

export function makeStore(seed: string, band: Band): StoreRound {
  const rand = seeded(seed);
  for (;;) {
    const [many, single] = shuffled(Object.keys(KINDS) as Kind[], rand);
    const n = band === 0 ? 3 : 2 + Math.floor(rand() * 3);
    const things: Thing[] = [
      ...shuffled(COLOURS, rand).slice(0, n).map((colour) => ({ id: `${colour} ${many}`, kind: many, colour })),
      { id: single, kind: single, colour: COLOURS[Math.floor(rand() * 4)] },
    ];
    const talked = things[Math.floor(rand() * n)].id;
    const held = band === 0 || rand() < 0.3 ? null : things[Math.floor(rand() * n)].id;
    // sending someone for the thing already in the speaker's hands makes no sense
    if (held === talked) continue;
    const requests: Request[] = [];
    for (let i = 0; i < 24 && requests.length < 2; i++) {
      const det = BANDS[band][Math.floor(rand() * BANDS[band].length)], kind = rand() < 0.25 ? single : many;
      const want = meaning(det, kind, things, talked, held);
      // once one is in hand, plain "a bucket" is what "another bucket" is for
      if (!want || (det === 'a' && held)) continue;
      if (!requests.some((r) => r.det === det && r.kind === kind)) requests.push({ det, kind, want });
    }
    const any = requests.filter((r) => 'any' in r.want).length;
    if (requests.length === 2 && (any === 1 || (any === 0 && n === 2))) return { things: shuffled(things, rand), talked, held, many, requests };
  }
}

/** A shift in the store: three rooms with two requests each, then two orders of the player's own. No word comes up again before the others have had their turn. */
export function makeShift(day: string, band: Band): { rooms: StoreRound[]; orders: Order[] } {
  for (let k = 0; ; k++) {
    const rooms = [0, 1, 2].map((i) => makeStore(`store:${day}:${i}:${k}`, band));
    const asked = new Set(rooms.flatMap((s) => s.requests.map((r) => `${r.det}:${r.kind === s.many}`)));
    const orders = makeOrders(rooms[2], band, `orders:${day}`, 2);
    if (asked.size >= (band === 0 ? 4 : 5) && new Set(rooms.map((s) => s.many)).size === 3 && orders.length === 2) return { rooms, orders };
  }
}

const ASK: [string, string][] = [['Bring me ___, please.', 'Mang giúp cô ___.'], ['I need ___.', 'Cô cần ___.'], ['Can you pass me ___?', 'Đưa cho cô ___ được không?'],
  ['Could you get ___ for me?', 'Lấy giúp cô ___ nhé?'], ['I am looking for ___.', 'Cô đang tìm ___.'], ['Quick, ___, please!', 'Nhanh lên, cho cô ___!']];
const MANY: ReadonlySet<Det> = new Set<Det>(['the others', 'all the', 'both']);
export const noun = (det: Det, kind: Kind) => (det === 'the others' ? det : `${det} ${MANY.has(det) ? KINDS[kind][0] : kind}`);
const NOUN_VI: Record<Det, (thing: string) => string> = {
  a: (t) => `một ${t}`, the: (t) => `${t} đó`, another: (t) => `thêm một ${t} nữa`, 'the other': (t) => `${t} còn lại`, 'the others': () => 'tất cả những cái còn lại',
  'all the': (t) => `tất cả các ${t.replace(/^cái /, '')}`, both: (t) => `cả hai ${t}`, either: (t) => `một trong hai ${t}, cái nào cũng được`,
};
export function askLine(r: Request, i: number): Line {
  if (r.det === 'either') return { en: `Either ${r.kind} will do. Bring me one, please.`, vi: `${KINDS[r.kind][1].replace(/^./, (x) => x.toUpperCase())} nào trong hai cái cũng được. Mang giúp cô một cái.` };
  const [en, vi] = ASK[i % ASK.length];
  return { en: en.replace('___', noun(r.det, r.kind)), vi: vi.replace('___', NOUN_VI[r.det](KINDS[r.kind][1])) };
}

/** Said before any request: without it "the" would point at nothing. */
export function introLines(s: StoreRound): Line[] {
  const colour = (id: string) => s.things.find((t) => t.id === id)!.colour;
  const old = (id: string) => `Cái màu ${COLOUR_VI[colour(id)]}`, thing = KINDS[s.many][1];
  const n = s.things.filter((t) => t.kind === s.many).length;
  return [{ en: `Look, there are ${['', '', 'two', 'three', 'four'][n]} ${KINDS[s.many][0]} here. The ${colour(s.talked)} one is very old.`, vi: `Xem này, ở đây có ${['', '', 'hai', 'ba', 'bốn'][n]} ${thing}. ${old(s.talked)} rất cũ.` },
    ...(s.held ? [{ en: `I already have the ${colour(s.held)} one.`, vi: `Cô cầm ${old(s.held).toLowerCase()} rồi.` }] : [])];
}

export const WHY: Record<Det, string> = {
  a: '“a” là Rosa chưa nói cái nào cụ thể, nên cái nào cũng được.',
  the: '“the” là cái mà cả hai đều biết: cái vừa nhắc, hoặc cái duy nhất ở đây.',
  another: '“another” là thêm một cái nữa, trong số còn lại cái nào cũng được.',
  'the other': '“the other” là cái còn lại duy nhất.',
  'the others': '“the others” là tất cả những cái còn lại.',
  'all the': '“all the” là tất cả, không bỏ cái nào.',
  both: '“both” là cả hai cái.',
  either: '“either” là một trong hai, cái nào cũng được.',
};

/** Swapped roles: a need in Vietnamese and the words that would say it. */
export interface Order { need: string; kind: Kind; want: Want; choices: Det[] }

export function makeOrders(s: StoreRound, band: Band, seed: string, n: number): Order[] {
  const rand = seeded(seed);
  const vi = KINDS[s.many][1];
  const colour = (id: string) => COLOUR_VI[s.things.find((t) => t.id === id)!.colour];
  const need: Partial<Record<Det, string>> = {
    ...(s.held ? {} : { a: `Bạn cần một ${vi}, cái nào cũng được.`, 'all the': `Bạn cần tất cả, không để lại cái nào.`, both: `Bạn cần cả hai cái.` }),
    the: `Bạn cần đúng ${vi} màu ${colour(s.talked)} vừa nhắc tới.`,
    ...(s.held ? {
      another: `Bạn cầm ${vi} màu ${colour(s.held)} rồi, cần thêm một cái nữa, cái nào cũng được.`,
      'the other': `Bạn cầm ${vi} màu ${colour(s.held)} rồi, cần nốt cái còn lại.`,
      'the others': `Bạn cầm ${vi} màu ${colour(s.held)} rồi, cần tất cả những cái còn lại.`,
    } : {}),
  };
  return shuffled(BANDS[band], rand).flatMap((det) => {
    const want = meaning(det, s.many, s.things, s.talked, s.held);
    // four ways of saying it are enough to choose from
    return want && need[det] ? [{ need: need[det]!, kind: s.many, want, choices: shuffled([det, ...shuffled(BANDS[band].filter((d) => d !== det), rand).slice(0, 3)], rand) }] : [];
  }).slice(0, n);
}

/** Whatever word says what is needed is right, not only the one the puzzle had in mind. */
export function says(s: StoreRound, o: Order, det: Det): boolean {
  const got = meaning(det, o.kind, s.things, s.talked, s.held);
  if (!got || 'any' in got !== 'any' in o.want) return false;
  const a = 'any' in got ? got.any : got.exact, b = 'any' in o.want ? o.want.any : o.want.exact;
  return a.length === b.length && a.every((id) => b.includes(id));
}
