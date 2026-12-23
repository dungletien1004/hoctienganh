/** Today's dish: a heard recipe, fetched from around the island in the right order. */
import { INGREDIENTS, RECIPES, type ActionId, type Recipe } from '../content/kitchen';
import type { Line } from '../content/types';
import { inTurn, seeded, shuffled } from './daily';

export interface Need { word: string; qty: 1 | 2; line: Line }

export interface Dish {
  recipe: Recipe;
  /** what to say, in the order it is said */
  lines: Line[];
  /** what to fetch, in the order it has to be fetched */
  needs: Need[];
  actions: ActionId[];
}

/** dishes made one at a time take an article: "an apple pie", but "fish soup" */
const ONE_DISH = new Set(['banana_cake', 'apple_pie', 'cheese_omelette', 'veg_stew', 'fish_sandwich', 'fruit_trifle', 'fruit_salad']);
export const dishName = (r: Recipe) => (ONE_DISH.has(r.id) ? `${/^[aeiou]/.test(r.en) ? 'an' : 'a'} ${r.en}` : r.en);

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** "apples", but "tea" and "fish" */
const plural = (word: string) => (/^an? /.test(INGREDIENTS[word].one) ? INGREDIENTS[word].two.replace('two ', '') : INGREDIENTS[word].one.replace('some ', ''));

/** `level` is an index into LEVELS; `have` holds the word ids standing in open parts of the island. */
export function makeDish(day: string, level: number, have: ReadonlySet<string>, wanted: readonly string[] = []): Dish | null {
  const rand = seeded(`kitchen:${day}`);
  const count = level === 0 ? 2 : level <= 2 ? 3 : 4;
  const fits = inTurn(RECIPES, day, 'kitchen').map((recipe) => ({ recipe, ready: recipe.uses.filter((w) => have.has(w)) }))
    .filter((r) => r.ready.length >= Math.min(count, 3));
  // the recipe of the day, even if a zone still shut leaves it one thing short
  const found = fits[0];
  if (!found) return null;
  const { recipe } = found;
  // ingredients due for another meeting go in first, then get mixed so the order gives nothing away
  const ready = shuffled(found.ready, rand);
  const picked = shuffled([...ready.filter((w) => wanted.includes(w)), ...ready.filter((w) => !wanted.includes(w))].slice(0, count), rand);
  const qty = picked.map((): 1 | 2 => (level >= 1 && rand() < 0.35 ? 2 : 1));
  const name = (i: number, word = picked[i]) => (qty[i] === 2 ? INGREDIENTS[word].two : INGREDIENTS[word].one);
  const vi = (i: number, word = picked[i]) => `${INGREDIENTS[word].unit[qty[i] - 1]} ${INGREDIENTS[word].vi}`;

  const lines: Line[] = [{ en: `Today we are making ${dishName(recipe)}.`, vi: `Hôm nay mình làm ${recipe.vi}.` }];
  let needs: Need[] = picked.map((word, i) => ({ word, qty: qty[i], line: { en: '', vi: '' } }));
  const starts: [string, string][] = level === 0
    ? [['Get', 'Lấy'], ['Now get', 'Giờ lấy']]
    : [['First, get', 'Đầu tiên lấy'], ['Then get', 'Rồi lấy'], ['After that, get', 'Sau đó lấy'], ['Finally, get', 'Cuối cùng lấy']];

  // from B1 the last two are told backwards: "before you get X, get Y"
  const flip = level >= 3 && needs.length >= 2;
  const plain = flip ? needs.length - 2 : needs.length;
  for (let i = 0; i < plain; i++) {
    const line = { en: `${starts[i][0]} ${name(i)}.`, vi: `${starts[i][1]} ${vi(i)}.` };
    needs[i].line = line;
    lines.push(line);
  }
  if (flip) {
    const a = needs.length - 2, b = needs.length - 1;
    const line = { en: `Before you get ${name(a)}, get ${name(b)}.`, vi: `Trước khi lấy ${vi(a)}, hãy lấy ${vi(b)}.` };
    needs[a].line = needs[b].line = line;
    lines.push(line);
    needs = [...needs.slice(0, a), needs[b], needs[a]];
  }

  // from A2 she changes her mind once, from B2 twice, and not always in the same way or at the same point
  const changed = new Set<Need>();
  let spared = '';
  const say = <T>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
  const swap = () => {
    const pair = recipe.swaps.find(([out, instead]) => picked.includes(out) && instead !== spared && !needs.some((n) => n.word === instead) && have.has(instead));
    const need = pair && needs.find((n) => n.word === pair[0]);
    if (!pair || !need || changed.has(need)) return;
    const [out, instead] = pair, some = plural(out), it = need.qty === 2 ? INGREDIENTS[instead].two : INGREDIENTS[instead].one, what = `${INGREDIENTS[instead].unit[need.qty - 1]} ${INGREDIENTS[instead].vi}`;
    const [en, viLine] = say([
      [`Oh, wait. We have no ${some} today. Use ${it} instead.`, `À khoan. Hôm nay hết ${INGREDIENTS[out].vi}. Dùng ${what} thay nhé.`],
      [`Sorry, dear, I was wrong about the ${some}. What we need is ${it}.`, `Xin lỗi con, bà nhầm chuyện ${INGREDIENTS[out].vi}. Cái mình cần là ${what}.`],
      [`Pip has eaten all the ${some}! Get ${it}, not the ${some}.`, `Pip ăn hết ${INGREDIENTS[out].vi} rồi! Lấy ${what}, đừng lấy ${INGREDIENTS[out].vi}.`],
    ]);
    need.word = instead;
    lines.push((need.line = { en, vi: viLine }));
    changed.add(need);
  };
  const amount = () => {
    const need = shuffled(needs, rand).find((n) => !changed.has(n) && /^an? /.test(INGREDIENTS[n.word].one));
    if (!need) return;
    const x = INGREDIENTS[need.word], one = x.one.replace(/^an? /, 'one ');
    const line = need.qty === 2
      ? { en: `Hmm, ${x.two} are too many. Just ${one}, please.`, vi: `Hừm, ${x.unit[1]} ${x.vi} thì nhiều quá. ${cap(x.unit[0])} thôi nhé.` }
      : { en: `Hmm, ${one} is not enough. Make it ${x.two}.`, vi: `Hừm, ${x.unit[0]} ${x.vi} thì không đủ. Lấy ${x.unit[1]} nhé.` };
    need.qty = need.qty === 2 ? 1 : 2;
    lines.push((need.line = line));
    changed.add(need);
  };
  const spare = () => {
    const extra = shuffled(recipe.uses, rand).find((w) => !picked.includes(w) && !needs.some((n) => n.word === w));
    if (!extra || spared) return;
    spared = extra;
    const x = INGREDIENTS[extra], some = plural(extra);
    lines.splice(1 + Math.floor(rand() * (lines.length - 1)), 0, say([
      { en: `Don’t get any ${some}: I have some at home.`, vi: `Đừng lấy ${x.vi}: ở nhà bà còn.` },
      { en: `Most people add ${some}. We won’t.`, vi: `Người ta hay cho thêm ${x.vi}. Mình thì không.` },
    ]));
  };
  const changes = level < 2 ? 0 : level < 4 ? 1 : 2;
  for (const change of shuffled([swap, amount, spare], rand)) if (changed.size + Number(!!spared) < changes) change();
  return { recipe, lines, needs, actions: [...recipe.steps] };
}

/** `capitalise` for names shown on their own */
export const ingredientName = (word: string, qty: 1 | 2) => cap(qty === 2 ? INGREDIENTS[word].two : INGREDIENTS[word].one);
