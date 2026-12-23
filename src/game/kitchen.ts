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

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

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

  const lines: Line[] = [{ en: `Today we are making ${recipe.en}.`, vi: `Hôm nay mình làm ${recipe.vi}.` }];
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

  // from A2 the kitchen may be out of something, said after everything else
  if (level >= 2) {
    const swap = recipe.swaps.find(([out, instead]) => picked.includes(out) && !picked.includes(instead) && have.has(instead));
    if (swap) {
      const [out, instead] = swap;
      const i = picked.indexOf(out);
      const need = needs.find((n) => n.word === out)!;
      const line = {
        en: `Oh, wait. We have no ${INGREDIENTS[out].two.split(' ').pop()} today. Use ${name(i, instead)} instead.`,
        vi: `À khoan. Hôm nay hết ${INGREDIENTS[out].vi}. Dùng ${vi(i, instead)} thay nhé.`,
      };
      need.word = instead;
      need.line = line;
      lines.push(line);
    }
  }
  return { recipe, lines, needs, actions: [...recipe.steps] };
}

/** `capitalise` for names shown on their own */
export const ingredientName = (word: string, qty: 1 | 2) => cap(qty === 2 ? INGREDIENTS[word].two : INGREDIENTS[word].one);
