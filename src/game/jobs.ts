/** Repeatable paid work: the language gets harder with the player's level. */
import type { Line, SpotId, Step } from '../content/types';
import { shuffle } from '../core/util';

export const FULL_PAY_SHIFTS = 3;

const MENU: [id: string, one: string, many: string, vi: string][] = [
  ['w_apple', 'apple', 'apples', 'quả táo'], ['w_banana', 'banana', 'bananas', 'quả chuối'], ['w_cake', 'cake', 'cakes', 'cái bánh ngọt'],
  ['w_tea', 'tea', 'teas', 'tách trà'], ['w_juice', 'juice', 'juices', 'ly nước ép'], ['w_sandwich', 'sandwich', 'sandwiches', 'bánh kẹp'],
  ['w_egg', 'egg', 'eggs', 'quả trứng'], ['w_soup', 'soup', 'soups', 'bát súp'], ['w_fish', 'fish', 'fish', 'con cá'],
];
const NUM = ['zero', 'one', 'two', 'three', 'four'];

type Serve = Extract<Step, { type: 'serve' }>;
type Item = [(typeof MENU)[number], number];

const en = (items: Item[]) => items.map(([m, q]) => `${NUM[q]} ${q > 1 ? m[2] : m[1]}`).join(' and ');
const vi = (items: Item[]) => items.map(([m, q]) => `${q} ${m[3]}`).join(' và ');
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** `level` is an index into LEVELS: 0-1 plain orders, 2 polite requests, 3+ a change of mind. */
export function cafeShift(level: number, rnd: () => number = Math.random, orders = 4): Serve {
  const menu = shuffle(MENU, rnd).slice(0, level === 0 ? 4 : 6);
  const qty = () => 1 + Math.floor(rnd() * (level === 0 ? 2 : 3));
  return {
    type: 'serve',
    menu: menu.map((m) => m[0]),
    orders: Array.from({ length: orders }, () => {
      const picks: Item[] = shuffle(menu, rnd).slice(0, level === 0 ? 1 : 2).map((m) => [m, qty()]);
      let say: Line;
      if (level <= 1) say = { en: `${cap(en(picks))}, please.`, vi: `Cho ${vi(picks)}.` };
      else if (level === 2) say = { en: `Can I have ${en(picks)}, please?`, vi: `Cho tôi ${vi(picks)} được không?` };
      else {
        const [m, q] = picks[0];
        const next = q === 1 ? 2 : q - 1;
        const changed: Item[] = [[m, next], picks[1]];
        say = {
          en: `I'd like ${en(picks)}. Actually, sorry, make that ${NUM[next]} ${next > 1 ? m[2] : m[1]} instead of ${NUM[q]}.`,
          vi: `Tôi muốn ${vi(picks)}. À xin lỗi, đổi thành ${next} ${m[3]} thay vì ${q}.`,
        };
        return { say, items: changed.map(([mm, n]) => ({ word: mm[0], qty: n })) };
      }
      return { say, items: picks.map(([m, q]) => ({ word: m[0], qty: q })) };
    }),
  };
}

export const PLACES: [SpotId, string, string][] = [
  ['library', 'the library', 'the place where you can borrow books'],
  ['well', 'the well', 'the place where people get water from under the ground'],
  ['fountain', 'the fountain', 'the place in the square where water jumps into the air'],
  ['cafe', 'the café', 'the place where Nana Bo makes tea and cakes'],
  ['barn', 'the barn', 'the big red building where the farm keeps its tools'],
  ['campfire', 'the campfire', 'the place in the forest where you can get warm'],
  ['old_bridge', 'the old bridge', 'the place where you can cross the water near the forest'],
  ['clock_tower', 'the clock tower', 'the tall building that tells everyone the time'],
  ['lighthouse', 'the lighthouse', 'the tower that shows ships the way at night'],
  ['fish_stall', 'the fish stall', 'the place at the harbour where Suri sells her catch'],
  ['dock', 'the dock', 'the wooden path where boats stop'],
  ['apple_tree', 'the apple tree', 'the tree with red fruit on the farm'],
];
export const placeSpot = (name: string): SpotId => PLACES.find((p) => p[1] === name)![0];
export const SPOT_VI: Partial<Record<SpotId, string>> = {
  library: 'thư viện', well: 'cái giếng', fountain: 'đài phun nước', cafe: 'quán cà phê', barn: 'nhà kho', campfire: 'đống lửa trại',
  old_bridge: 'cây cầu cũ', clock_tower: 'tháp đồng hồ', lighthouse: 'ngọn hải đăng', fish_stall: 'sạp cá', dock: 'bến thuyền', apple_tree: 'cây táo',
};
const THINGS: [string, string][] = [['letter', 'lá thư'], ['parcel', 'gói hàng'], ['basket', 'cái giỏ'], ['map', 'tấm bản đồ'], ['key', 'chiếc chìa khoá']];

export interface Errand { spot: SpotId; say: Line; }

export function delivery(level: number, reachable: (s: SpotId) => boolean, rnd: () => number = Math.random, count = 3): Errand[] {
  return shuffle(PLACES.filter(([s]) => reachable(s)), rnd).slice(0, count).map(([spot, name, riddle]) => {
    const [thing, thingVi] = THINGS[Math.floor(rnd() * THINGS.length)];
    const text = level <= 1 ? `Take the ${thing} to ${name}.`
      : level === 2 ? `Please take this ${thing} to ${riddle}.`
      : `Would you mind dropping this ${thing} off at ${riddle}? They have been waiting for it.`;
    return { spot, say: { en: text, vi: `Mang ${thingVi} đến đúng chỗ được nhắc.` } };
  });
}

/** Prices that sound alike: the stress is all that separates thirteen from thirty. */
const SOUND_ALIKE: [number, string, number, string][] = [
  [13, 'thirteen', 30, 'thirty'], [14, 'fourteen', 40, 'forty'], [15, 'fifteen', 50, 'fifty'],
  [16, 'sixteen', 60, 'sixty'], [17, 'seventeen', 70, 'seventy'], [18, 'eighteen', 80, 'eighty'], [19, 'nineteen', 90, 'ninety'],
];

export const numberWord = (n: number) => SOUND_ALIKE.flatMap(([a, x, b, y]) => (n === a ? [x] : n === b ? [y] : []))[0] ?? String(n);

export interface PriceQuestion { say: string; choices: number[]; answer: number }

export function priceQuestions(n: number, rnd: () => number = Math.random): PriceQuestion[] {
  return shuffle(SOUND_ALIKE, rnd).slice(0, n).map(([teen, teenWord, ty, tyWord]) => {
    const useTeen = rnd() < 0.5;
    const answer = useTeen ? teen : ty;
    // the twin is always offered; the third is a different pair entirely
    const other = teen === 13 ? 18 : 13;
    return { say: `That is ${useTeen ? teenWord : tyWord} coins, please.`, choices: shuffle([teen, ty, other], rnd), answer };
  });
}

const RIDDLE_VI: Partial<Record<SpotId, string>> = {
  library: 'nơi có thể mượn sách', well: 'nơi người ta lấy nước từ dưới đất', fountain: 'chỗ ở quảng trường có nước phun lên',
  cafe: 'nơi bà Nana Bo pha trà làm bánh', barn: 'toà nhà lớn màu đỏ cất nông cụ', campfire: 'chỗ sưởi ấm trong rừng',
  old_bridge: 'lối qua sông gần khu rừng', clock_tower: 'toà tháp cao báo giờ cho mọi người', lighthouse: 'tháp soi đường cho tàu ban đêm',
  fish_stall: 'chỗ ở bến cảng Suri bán cá', dock: 'lối đi bằng gỗ nơi thuyền cập bến', apple_tree: 'cái cây quả đỏ ở nông trại',
};

export interface Visitor { say: Line; spot: SpotId; answer: string; choices: string[] }

/** Visitors describe a place and the player names it: the one job where the player does the telling. */
export function visitors(reachable: (s: SpotId) => boolean, rnd: () => number = Math.random, count = 4): Visitor[] {
  const open = PLACES.filter(([s]) => reachable(s));
  return shuffle(open, rnd).slice(0, count).map(([spot, name, riddle]) => ({
    spot,
    say: { en: `Excuse me, where is ${riddle}?`, vi: `Xin lỗi, ${RIDDLE_VI[spot]} ở đâu?` },
    answer: name,
    choices: shuffle([name, ...shuffle(open.filter((p) => p[1] !== name), rnd).slice(0, 3).map((p) => p[1])], rnd),
  }));
}

const OTHER_NAMES: Record<string, string[]> = {
  'the café': ['cafeteria', 'coffee shop', 'coffee house', 'tea shop', 'Nana Bo’s café', 'Nana’s café'], 'the dock': ['pier', 'jetty', 'docks', 'wharf'], 'the campfire': ['fire', 'camp'], 'the fish stall': ['fish shop', 'fish market', 'Suri’s stall', 'Suri’s shop'],
  'the old bridge': ['bridge'], 'the clock tower': ['tower clock', 'clock'], 'the lighthouse': ['light tower'], 'the well': ['water well'], 'the fountain': ['water fountain'], 'the apple tree': ['tree', 'apple trees'], 'the barn': ['farm barn'],
};
/** "It is the library.", "the library" and "library" all answer the question. */
export function namesPlace(given: string, place: string): boolean {
  const bare = (s: string) => s.toLowerCase().replace(/é/g, 'e').replace(/[.!?,]/g, '').replace(/’/g, "'").replace(/^\s*(it is|it's|that is|that's|this is)\s+/, '').replace(/^\s*(at\s+)?(the\s+)?/, '').replace(/\s+/g, ' ').trim();
  // a whole answer may say more: "It's the barn, next to the windmill". The place named first is the one meant
  const text = ` ${bare(given).replace(/-/g, ' ')} `;
  const spoken = PLACES.flatMap(([, name]) => [name, ...(OTHER_NAMES[name] ?? [])].map((n) => ({ name, at: text.indexOf(` ${bare(n)} `), long: n.length }))).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at || b.long - a.long);
  if (spoken.length && !/ (?:not|isn't|or) /.test(text)) return spoken[0].name === place;
  // "light house" is a slip of the space bar, and a café is a coffee shop
  const one = (s: string) => bare(s).replace(/[ -]/g, '');
  return [place, ...(OTHER_NAMES[place] ?? [])].some((p) => one(p) === one(given));
}
