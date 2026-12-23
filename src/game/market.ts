/** Market day: a list to buy with a purse that is only big enough if the player haggles. */
import { SELLERS, type Good, type Seller } from '../content/market';
import { seeded, shuffled } from './daily';

export const MAX_OFFERS = 3;

export interface Stall {
  seller: Seller;
  good: Good;
  qty: 1 | 2;
  /** the first price asked, and the lowest the seller will ever take */
  ask: number;
  floor: number;
  /** three things the player may offer: one too low, one fair, one barely a discount */
  offers: number[];
  /** what "How much is it?" may have sounded like */
  choices: number[];
  /** from B2: the price before today's discount, which is what the seller says */
  usual: number | null;
}

export interface Market { purse: number; stalls: Stall[] }

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

export const inWords = (n: number): string => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ''));

/** The part in which two number words differ, for showing them side by side: thir|teen, thir|ty. */
export function apart(a: string, b: string): [string, string, string] {
  let n = 0;
  while (n < a.length && a[n] === b[n]) n++;
  return [a.slice(0, n), a.slice(n), b.slice(n)];
}

/** thirteen/thirty: the pair that only stress tells apart */
const twin = (n: number) => (n >= 13 && n <= 19 ? (n - 10) * 10 : n >= 30 && n <= 90 && n % 10 === 0 ? n / 10 + 10 : null);

/** `level` is an index into LEVELS; `wanted` are words due for another meeting, which go on the list first. */
export function makeMarket(day: string, level: number, wanted: readonly string[] = []): Market {
  const rand = seeded(`market:${day}`);
  const int = (from: number, to: number) => from + Math.floor(rand() * (to - from + 1));
  const count = level >= 2 ? 4 : 3;
  const shelf = shuffled(SELLERS.flatMap((seller) => seller.goods.map((good) => ({ seller, good }))), rand);
  // one place is always left to chance, so the list is not only a test of old words
  const due = wanted.map((w) => shelf.find((x) => x.good.word === w)).filter((x) => !!x).slice(0, count - 1);
  const list = shuffled([...due, ...shelf.filter((x) => !due.includes(x))].slice(0, count), rand);
  const stalls = list.map(({ seller, good }): Stall => {
    const margin = level === 0 ? int(3, 4) : int(3, 6);
    const ask = level === 0 ? int(margin + 3, 12) : level === 1 ? int(margin + 6, 20) : int(margin + 11, 50);
    const floor = ask - margin;
    const offers = [Math.max(2, floor - 3), floor + Math.floor(margin / 2), ask - 1];
    const near = shuffled([ask - 2, ask - 1, ask + 1, ask + 2], rand);
    const pair = twin(ask);
    const usual = level >= 4 ? ask + int(3, 15) : null;
    // the two numbers really said are the tempting wrong answers
    const choices = shuffled([...new Set([ask, ...(usual ? [usual] : pair ? [pair] : []), ...near])].slice(0, 3), rand);
    return { seller, good, qty: level >= 1 && rand() < 0.5 ? 2 : 1, ask, floor, offers, choices, usual };
  });
  // half of all the room to haggle: paying the asking price everywhere runs out
  const slack = Math.ceil(stalls.reduce((a, s) => a + s.ask - s.floor, 0) / 2);
  return { stalls, purse: stalls.reduce((a, s) => a + s.floor, 0) + slack };
}

/** A fair offer is taken as it is; a low one only brings the price part of the way down. */
export function haggle(stall: Stall, price: number, offer: number): { deal: boolean; price: number } {
  if (offer >= stall.floor) return { deal: true, price: Math.min(offer, price) };
  return { deal: false, price: stall.floor + Math.floor((price - stall.floor) / 2) };
}
