/** Momo does exactly what the sentence says: a small grammar of orders, and a yard to carry them out in. */
import { seeded, shuffled } from './daily';

export type Prep = 'in' | 'on' | 'under' | 'behind' | 'next to';
export interface Place { id: string; icon: string; vi: string; preps: Prep[] }
export const PLACES: Place[] = [
  { id: 'well', icon: '🪣', vi: 'cái giếng', preps: ['in', 'behind', 'next to'] },
  { id: 'bench', icon: '🪑', vi: 'ghế dài', preps: ['on', 'under', 'behind', 'next to'] },
  { id: 'tree', icon: '🌳', vi: 'cái cây', preps: ['under', 'behind', 'next to'] },
  { id: 'cart', icon: '🛒', vi: 'xe đẩy', preps: ['in', 'under', 'behind', 'next to'] },
  { id: 'house', icon: '🏠', vi: 'ngôi nhà', preps: ['in', 'on', 'behind', 'next to'] },
];

export interface Thing { id: string; icon: string; noun: string; adj?: string; vi: string }
const THINGS: Thing[] = [
  { id: 'fish', icon: '🐟', noun: 'fish', vi: 'con cá' }, { id: 'key', icon: '🔑', noun: 'key', vi: 'chìa khoá' },
  { id: 'bell', icon: '🔔', noun: 'bell', vi: 'cái chuông' }, { id: 'hat', icon: '👒', noun: 'hat', vi: 'cái mũ' },
  { id: 'cake', icon: '🎂', noun: 'cake', vi: 'cái bánh' }, { id: 'letter', icon: '✉️', noun: 'letter', vi: 'lá thư' },
];
/** pairs that force the player to say which one */
const TWINS: [Thing, Thing][] = [
  [{ id: 'red book', icon: '📕', noun: 'book', adj: 'red', vi: 'quyển sách đỏ' }, { id: 'blue book', icon: '📘', noun: 'book', adj: 'blue', vi: 'quyển sách xanh dương' }],
  [{ id: 'red apple', icon: '🍎', noun: 'apple', adj: 'red', vi: 'quả táo đỏ' }, { id: 'green apple', icon: '🍏', noun: 'apple', adj: 'green', vi: 'quả táo xanh lá' }],
  [{ id: 'red ball', icon: '🔴', noun: 'ball', adj: 'red', vi: 'quả bóng đỏ' }, { id: 'blue ball', icon: '🔵', noun: 'ball', adj: 'blue', vi: 'quả bóng xanh dương' }],
];

export type Spot = { prep: Prep; place: string } | 'ground' | 'held';
export interface Yard { things: Thing[]; at: Record<string, Spot>; momo: string | null }
export interface Task { yard: Yard; goal: Record<string, { prep: Prep; place: string }> }

/** How many of the things have to go somewhere; the rest must stay on the grass. band 0: one thing; 1: two; 2: three with twins among them; 3: two pairs of twins, three of the four moved */
export function makeTask(seed: string, band: number): Task {
  const rand = seeded(seed);
  const [twins, others] = shuffled(TWINS, rand), singles = shuffled(THINGS, rand);
  const things = band === 0 ? singles.slice(0, 2) : band === 1 ? [...twins, singles[0]] : band === 2 ? [...twins, ...singles.slice(0, 2)] : [...twins, ...others];
  const moved = band === 0 ? [things[0]] : band === 1 ? [twins[Math.floor(rand() * 2)], singles[0]] : [...twins, band === 2 ? singles[0] : others[Math.floor(rand() * 2)]];
  const spots = shuffled(PLACES.flatMap((p) => p.preps.map((prep) => ({ prep, place: p.id }))), rand);
  const goal: Task['goal'] = {};
  // different places, so that two things never cover each other in the picture
  const used = new Set<string>();
  for (const t of moved) {
    const spot = spots.find((s) => !used.has(s.place))!;
    used.add(spot.place);
    goal[t.id] = spot;
  }
  return { yard: { things: shuffled(things, rand), at: Object.fromEntries(things.map((t) => [t.id, 'ground' as const])), momo: null }, goal };
}

/** What is not yet as in the picture: a thing in the wrong place, or one that should have been left on the grass. */
export interface Gap { id: string; now: Spot; want: { prep: Prep; place: string } | null }
export const gaps = (t: Task, y: Yard): Gap[] => t.yard.things.flatMap((x) => {
  const now = y.at[x.id], want = t.goal[x.id] ?? null;
  const fine = want ? typeof now === 'object' && now.prep === want.prep && now.place === want.place : now === 'ground';
  return fine ? [] : [{ id: x.id, now, want }];
});
export const solved = (t: Task, y: Yard) => !gaps(t, y).length;

/** `noun` is empty in "the blue one"; `any` for "a ball", when either will do */
type Ref = { it: true } | { noun: string; adj?: string; all: boolean; any?: boolean };
export type Order = { do: 'go'; place: string } | { do: 'take'; what: Ref[] } | { do: 'put'; what: Ref[]; prep: Prep; place: string } | { do: 'drop'; what: Ref[] };
export type Parsed = { orders: Order[]; missingArticle: boolean } | { stuck: string };

const PREPS: [string, Prep][] = [['on top of', 'on'], ['next to', 'next to'], ['close to', 'next to'], ['into', 'in'], ['inside', 'in'], ['in', 'in'], ['onto', 'on'], ['on', 'on'],
  ['underneath', 'under'], ['under', 'under'], ['below', 'under'], ['beneath', 'under'], ['behind', 'behind'], ['beside', 'next to'], ['near', 'next to'], ['by', 'next to']];
const PUT = ['put', 'place', 'leave', 'set', 'hide', 'drop'], TAKE = ['take', 'get', 'grab', 'bring', 'carry', 'pick'], GO = ['go', 'walk', 'run', 'fly'];
const FILLER = new Set(['momo', 'please', 'now', 'first', 'finally', 'next', 'can', 'could', 'you', 'me']);
const JOIN = new Set(['and', 'then', 'after', 'that']);

/** where everything starts; a thing put there has simply been put down again */
export const GRASS = 'grass';

/** Understands the ordinary ways to give such an order; anything else is Momo's limit, never the player's mistake. */
export function parse(text: string): Parsed {
  const words = text.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z' ]+/g, ' ').split(/\s+/).filter(Boolean);
  let i = 0, missingArticle = false;
  const nouns = [...THINGS, ...TWINS.flat()].map((t) => t.noun), adjs = TWINS.flat().map((t) => t.adj!);
  const phrase = (p: string) => p.split(' ').every((w, k) => words[i + k] === w);
  const prep = (): Prep | null => { const hit = PREPS.find(([p]) => phrase(p)); if (!hit) return null; i += hit[0].split(' ').length; return hit[1]; };
  const place = (): string | null => {
    const from = i, article = ['the', 'a'].includes(words[i]);
    if (article) i++;
    if (['grass', 'ground'].includes(words[i])) { i++; return GRASS; }
    const p = PLACES.find((x) => x.id === words[i]);
    if (!p) { i = from; return null; }
    i++;
    if (!article) missingArticle = true;
    return p.id;
  };
  const thing = (): Ref | null => {
    const from = i;
    if (['it', 'them'].includes(words[i])) { i++; return { it: true }; }
    let all = false, article = false, some = false;
    if (['all', 'both', 'every', 'each'].includes(words[i])) { all = true; article = true; i++; if (words[i] === 'of') i++; }
    if (['the', 'a', 'an', 'that', 'this', 'your', 'my'].includes(words[i])) { article = true; some = ['a', 'an'].includes(words[i]); i++; }
    const adj = adjs.includes(words[i]) ? words[i++] : undefined;
    // "the blue one", and just "the blue" in answer to a question
    if (adj && (['one', 'ones'].includes(words[i]) || i >= words.length || ['and', 'please'].includes(words[i]))) { if (['one', 'ones'].includes(words[i])) i++; return { noun: '', adj, all: false }; }
    const noun = nouns.find((n) => n === words[i] || `${n}s` === words[i]);
    if (!noun) { i = from; return null; }
    if (words[i] !== noun) all = true;
    i++;
    if (!article) missingArticle = true;
    return { noun, adj, all, any: some && !all };
  };
  const list = (): Ref[] => {
    const out: Ref[] = [];
    for (let t = thing(); t; ) {
      out.push(t);
      const from = i;
      if (words[i] !== 'and') break;
      i++;
      t = thing();
      if (!t) i = from;
    }
    return out;
  };
  const orders: Order[] = [];
  /** what could not be followed: never an article, which is not what is wrong */
  const stuck = (or: string) => ({ stuck: words.slice(i).find((w) => !['the', 'a', 'an'].includes(w)) ?? or });
  let verb = '';
  while (i < words.length) {
    if (JOIN.has(words[i]) || (FILLER.has(words[i]) && !phrase('next to'))) { i++; continue; }
    // "… in the well and the blue ball behind the bench": the verb is not said twice
    const again = PUT.includes(verb) && orders.at(-1)?.do === 'put' && [...nouns, ...adjs, 'the', 'a', 'an', 'both', 'all'].includes(words[i]);
    if (!again) verb = words[i++];
    if (GO.includes(verb)) {
      if (words[i] === 'to' || words[i] === 'over') i++;
      if (words[i] === 'to') i++;
      const p = place();
      if (!p || p === GRASS) return stuck('go');
      orders.push({ do: 'go', place: p });
    } else if (TAKE.includes(verb) || PUT.includes(verb)) {
      if (verb === 'pick' && words[i] === 'up') i++;
      const what = list();
      if (!what.length) return stuck(verb);
      if (verb === 'pick' && words[i] === 'up') i++;
      while (['down', 'back'].includes(words[i])) i++;
      // "bring the fish to the well" leaves it beside the well
      const to = !PUT.includes(verb) && words[i] === 'to';
      if (to) i++;
      const where = to ? 'next to' : prep();
      if (where) {
        const p = place();
        if (!p) return stuck(where);
        orders.push(p === GRASS ? { do: 'drop', what } : { do: 'put', what, prep: where, place: p });
      } else orders.push(PUT.includes(verb) ? { do: 'drop', what } : { do: 'take', what });
    } else return { stuck: verb };
  }
  return orders.length ? { orders, missingArticle } : { stuck: '' };
}

export type Done = { ok: true; yard: Yard; log: string[]; logVi: string[] } | { ok: false; ask: string; askVi: string; /** Momo wants to know which of several was meant */ which?: true };

export const PREP_VI: Record<Prep, string> = { in: 'ở trong', on: 'ở trên', under: 'ở dưới', behind: 'ở sau', 'next to': 'ở cạnh' };
export const placeVi = (id: string) => PLACES.find((p) => p.id === id)?.vi ?? 'bãi cỏ';

/** Carries the orders out word for word. Unclear or impossible ones get a question back and change nothing. */
export function perform(yard: Yard, orders: readonly Order[]): Done {
  const y: Yard = { ...yard, at: { ...yard.at } };
  const log: string[] = [], logVi: string[] = [];
  const viOf = (id: string) => y.things.find((t) => t.id === id)!.vi;
  let last = Object.keys(y.at).filter((id) => y.at[id] === 'held');
  const find = (r: Ref): string[] | Extract<Done, { ok: false }> => {
    if ('it' in r) return last.length ? last : { ok: false, ask: 'It? What do you mean by “it”?', askVi: '“It” là cái nào?' };
    const hits = y.things.filter((t) => (!r.noun || t.noun === r.noun) && (!r.adj || t.adj === r.adj));
    const name = `${r.adj ? `${r.adj} ` : ''}${r.noun || 'one'}`;
    if (!hits.length) return { ok: false, ask: `I can’t see ${/^[aeiou]/.test(name) && r.noun ? 'an' : 'a'} ${name} here.`, askVi: 'Mình không thấy thứ đó ở đây.' };
    if (hits.length > 1 && r.any) return [hits[0].id];
    if (hits.length > 1 && !r.all) return { ok: false, which: true, ask: r.noun ? `Which ${r.noun}? The ${hits.map((t) => `${t.adj} one`).join(' or the ')}?` : `Which ${r.adj} one? The ${hits.map((t) => t.noun).join(' or the ')}?`, askVi: `Cái nào? ${hits.map((t) => t.vi).join(' hay ')}?` };
    return hits.map((t) => t.id);
  };
  for (const o of orders) {
    if (o.do === 'go') { y.momo = o.place; log.push(`I am at the ${o.place}.`); logVi.push(`Mình tới ${placeVi(o.place)} rồi.`); continue; }
    const ids: string[] = [];
    for (const r of o.what) {
      const hit = find(r);
      if (!Array.isArray(hit)) return hit;
      ids.push(...hit);
    }
    last = ids;
    const named = ids.map((id) => `the ${id}`).join(' and '), vi = ids.map(viOf).join(' và ');
    if (o.do === 'put') {
      if (!PLACES.find((p) => p.id === o.place)!.preps.includes(o.prep)) return { ok: false, ask: `I can’t put things ${o.prep} the ${o.place}!`, askVi: `Không đặt đồ ${PREP_VI[o.prep]} ${placeVi(o.place)} được!` };
      for (const id of ids) y.at[id] = { prep: o.prep, place: o.place };
      y.momo = o.place;
      log.push(`OK! ${named[0].toUpperCase()}${named.slice(1)} ${ids.length > 1 ? 'are' : 'is'} ${o.prep} the ${o.place}.`);
      logVi.push(`Xong! ${vi[0].toUpperCase()}${vi.slice(1)} ${PREP_VI[o.prep]} ${placeVi(o.place)}.`);
    } else {
      for (const id of ids) y.at[id] = o.do === 'take' ? 'held' : 'ground';
      log.push(o.do === 'take' ? `I have ${named}. Now what?` : `I put ${named} down.`);
      logVi.push(o.do === 'take' ? `Mình cầm ${vi} rồi. Giờ làm gì?` : `Mình để ${vi} xuống cỏ.`);
    }
  }
  return { ok: true, yard: y, log, logVi };
}

/** "The red one", said after Momo asked which: the waiting orders with that cleared up, or null if it is not an answer. */
export function answered(waiting: readonly Order[], text: string): Order[] | null {
  const words = text.toLowerCase().replace(/[^a-z ]+/g, ' ').split(/\s+/).filter((w) => w && !['the', 'a', 'an', 'one', 'please', 'it', 'is', 's'].includes(w));
  const twins = TWINS.flat();
  const adj = words.find((w) => twins.some((t) => t.adj === w)), noun = words.find((w) => twins.some((t) => t.noun === w));
  if (!words.length || words.length > 2 || words.some((w) => w !== adj && w !== noun)) return null;
  let open = true;
  const out = waiting.map((o): Order => (o.do === 'go' ? o : { ...o, what: o.what.map((r) => {
    if (!open || 'it' in r || r.all || (r.noun && r.adj) || !(r.noun ? twins.some((t) => t.noun === r.noun) : r.adj)) return r;
    open = false;
    return { ...r, adj: adj ?? r.adj, noun: noun ?? r.noun };
  }) }));
  return open ? null : out;
}

/** One way to say it all, for the end of a round. */
export function model(t: Task): string {
  const say = Object.entries(t.goal).map(([id, g]) => `put the ${id} ${g.prep} the ${g.place}`);
  const text = say.length > 1 ? `${say.slice(0, -1).join(', ')} and ${say.at(-1)}` : say[0];
  return `${text[0].toUpperCase()}${text.slice(1)}.`;
}
export const modelVi = (t: Task) => Object.entries(t.goal).map(([id, g]) => `đặt ${t.yard.things.find((x) => x.id === id)!.vi} ${PREP_VI[g.prep]} ${placeVi(g.place)}`).join(', ').replace(/^./, (x) => x.toUpperCase()) + '.';
