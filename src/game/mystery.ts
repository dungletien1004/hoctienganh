/** The missing thing: three clues about the culprit, a few neighbours to question. */
import { inTurn, seeded, shuffled } from './daily';

export const ATTRS = ['place', 'thing', 'doing'] as const;
export type Attr = (typeof ATTRS)[number];
export const VALUES: Record<Attr, string[]> = {
  place: ['at the café', 'at the dock', 'in the garden', 'in the library'],
  thing: ['a bag', 'a box', 'a basket', 'a map'],
  doing: ['reading', 'cooking', 'fishing', 'sleeping'],
};
const STOLEN = [['the bell', 'cái chuông'], ['the blue cup', 'cái cốc xanh'], ['the old key', 'chiếc chìa khoá cũ'], ['the apple pie', 'chiếc bánh táo'], ['the red kite', 'con diều đỏ'],
  ['the garden key', 'chìa khoá vườn'], ['the big spoon', 'chiếc thìa lớn'], ['the green lamp', 'cái đèn xanh lá'], ['the picnic basket', 'giỏ dã ngoại'],
  ['the library stamp', 'con dấu thư viện'], ['the silver whistle', 'chiếc còi bạc'], ['the captain’s hat', 'mũ của thuyền trưởng'], ['the story book', 'cuốn truyện'], ['the paint brush', 'cây cọ vẽ']];

export interface Suspect { id: string; place: string; thing: string; doing: string }
export interface Clue { attr: Attr; value: string; negated: boolean; from: string }
export interface Case { item: string; itemVi: string; suspects: Suspect[]; culprit: string; clues: Clue[] }

export const fits = (s: Suspect, c: Clue) => (s[c.attr] === c.value) !== c.negated;
export const solutions = (k: Case) => k.suspects.filter((s) => k.clues.every((c) => fits(s, c)));

/** `others` are the neighbours who can be reached, Pip (who reports the case) left out. */
export function makeCase(day: string, lv: number, others: readonly string[]): Case {
  const rand = seeded(`case:${day}`);
  const pick = <T>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
  const people = shuffled(others, rand);
  const names = people.slice(0, 4);
  const witnesses = people.slice(4);
  const attrs: readonly Attr[] = lv === 0 ? ['place', 'thing'] : ATTRS;
  const [item, itemVi] = inTurn(STOLEN, day, 'stolen')[0];
  for (let attempt = 0; ; attempt++) {
    // after many failed draws, give everyone different answers, which always works
    const distinct = attempt > 300;
    const columns = Object.fromEntries(ATTRS.map((a) => [a, shuffled(VALUES[a], rand)])) as Record<Attr, string[]>;
    const suspects = names.map((id, i) => ({
      id,
      place: distinct ? columns.place[i] : pick(VALUES.place),
      thing: distinct ? columns.thing[i] : pick(VALUES.thing),
      doing: distinct ? columns.doing[i] : pick(VALUES.doing),
    }));
    const culprit = pick(suspects);
    const clues = attrs.map((attr, i): Clue => {
      const negated = !distinct && lv >= 3 && i === 1;
      const value = negated ? pick(VALUES[attr].filter((v) => v !== culprit[attr])) : culprit[attr];
      return { attr, value, negated, from: witnesses[i] ?? 'n_pip' };
    });
    const out: Case = { item, itemVi, suspects, culprit: culprit.id, clues };
    const each = clues.every((c) => suspects.some((s) => !fits(s, c)));
    if (solutions(out).length === 1 && (each || distinct)) return out;
  }
}

export function clueLine(c: Clue, lv: number): string {
  const past = lv >= 2;
  const be = past ? (c.negated ? 'wasn’t' : 'was') : c.negated ? 'is not' : 'is';
  if (c.attr === 'thing') return `The thief ${past ? (c.negated ? 'wasn’t carrying' : 'was carrying') : c.negated ? 'does not have' : 'has'} ${c.value}.`;
  return `The thief ${be} ${c.value}.`;
}

export const questionFor = (a: Attr, lv: number) => {
  const past = lv >= 2;
  return a === 'place' ? (past ? 'Where were you?' : 'Where are you?')
    : a === 'thing' ? (past ? 'What were you carrying?' : 'What do you have?')
    : past ? 'What were you doing?' : 'What are you doing?';
};

export function answerLine(s: Suspect, a: Attr, lv: number): string {
  const past = lv >= 2;
  if (a === 'thing') return `I ${past ? 'was carrying' : 'have'} ${s.thing}.`;
  return `I ${past ? 'was' : 'am'} ${s[a]}.`;
}
