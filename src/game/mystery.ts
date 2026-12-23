/** The missing thing: three clues about the culprit, a few neighbours to question. */
import type { Line } from '../content/types';
import { inTurn, seeded, shuffled } from './daily';

export const ATTRS = ['place', 'thing', 'doing'] as const;
export type Attr = (typeof ATTRS)[number];
export const VALUES: Record<Attr, string[]> = {
  place: ['at the café', 'at the dock', 'in the garden', 'in the library'],
  thing: ['a bag', 'a box', 'a basket', 'a map'],
  doing: ['reading', 'cooking', 'fishing', 'sleeping'],
};
export const VALUE_VI: Record<string, string> = {
  'at the café': 'ở quán cà phê', 'at the dock': 'ở bến thuyền', 'in the garden': 'trong vườn', 'in the library': 'trong thư viện',
  'a bag': 'cái túi', 'a box': 'cái hộp', 'a basket': 'cái giỏ', 'a map': 'tấm bản đồ',
  reading: 'đọc sách', cooking: 'nấu ăn', fishing: 'câu cá', sleeping: 'ngủ',
};
/** From B2 nobody answers with the word itself: what they meant has to be worked out. */
const ROUND_ABOUT: Record<string, Line> = {
  'at the café': { en: 'I had hot chocolate, and someone kept refilling my cup.', vi: 'Tôi uống sô-cô-la nóng, có người cứ rót thêm hoài.' },
  'at the dock': { en: 'The ferry was right in front of me.', vi: 'Chuyến phà ở ngay trước mặt tôi.' },
  'in the garden': { en: 'There were carrots and cabbages all around me.', vi: 'Quanh tôi toàn cà rốt với bắp cải.' },
  'in the library': { en: 'I was told twice to lower my voice.', vi: 'Tôi bị nhắc nói khẽ tới hai lần.' },
  'a bag': { en: 'I had everything over my shoulder.', vi: 'Tôi đeo hết mọi thứ trên vai.' },
  'a box': { en: 'It was square and heavy, and I couldn’t see what was in it.', vi: 'Nó vuông, nặng, và không nhìn được bên trong có gì.' },
  'a basket': { en: 'I’d been picking fruit, so you can guess.', vi: 'Tôi vừa đi hái quả, bạn đoán được mà.' },
  'a map': { en: 'I was trying to work out which way was north.', vi: 'Tôi đang tìm xem hướng nào là hướng bắc.' },
  reading: { en: 'I’d got to chapter three and couldn’t put it down.', vi: 'Tôi tới chương ba rồi, không dứt ra được.' },
  cooking: { en: 'If I’d left the pan, it would have burnt.', vi: 'Tôi mà rời cái chảo thì cháy mất.' },
  fishing: { en: 'I’d been waiting an hour for a bite.', vi: 'Tôi chờ cả tiếng mới có con cắn câu.' },
  sleeping: { en: 'I must have dozed off.', vi: 'Chắc tôi ngủ quên mất.' },
};
const STOLEN = [['the bell', 'cái chuông'], ['the blue cup', 'cái cốc xanh dương'], ['the old key', 'chiếc chìa khoá cũ'], ['the apple pie', 'chiếc bánh táo'], ['the red kite', 'con diều đỏ'],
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
  // a complete beginner has three people to find and hears every clue from Pip: less walking between two sentences
  const names = people.slice(0, lv === 0 ? 3 : 4);
  const witnesses = lv === 0 ? [] : people.slice(4);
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

/** Suspects nothing learned so far speaks against. `known` holds "clue:place" and "n_suri:place" for what has been heard. */
export const leftOver = (k: Case, known: ReadonlySet<string>) =>
  k.suspects.filter((s) => k.clues.every((c) => !known.has(`clue:${c.attr}`) || !known.has(`${s.id}:${c.attr}`) || fits(s, c)));

/** Enough is known to name someone: everybody else is ruled out, or one of them fits every clue there is. */
export const deducible = (k: Case, known: ReadonlySet<string>) =>
  leftOver(k, known).length === 1 || k.suspects.some((s) => k.clues.every((c) => known.has(`clue:${c.attr}`) && known.has(`${s.id}:${c.attr}`) && fits(s, c)));

/** What somebody saw. */
export function clue(c: Clue, lv: number): Line {
  const v = VALUE_VI[c.value], no = c.negated ? 'không ' : '';
  const vi = c.attr === 'thing' ? `Kẻ lấy đồ ${no}cầm ${v}.` : c.attr === 'place' ? `Lúc đó kẻ lấy đồ ${no}ở ${v.replace(/^ở /, '')}.` : `Lúc đó kẻ lấy đồ ${no}đang ${v}.`;
  if (lv >= 4) return { vi, en: c.attr === 'thing' ? (c.negated ? `It can’t have been anyone with ${c.value}.` : `Whoever took it was carrying ${c.value}.`)
    : c.negated ? `It can’t have been anyone who was ${c.value}.` : `Whoever took it had been ${c.value} just before.` };
  const past = lv >= 2;
  const be = past ? (c.negated ? 'wasn’t' : 'was') : c.negated ? 'is not' : 'is';
  if (c.attr === 'thing') return { vi, en: `The thief ${past ? (c.negated ? 'wasn’t carrying' : 'was carrying') : c.negated ? 'does not have' : 'has'} ${c.value}.` };
  return { vi: past ? vi : vi.replace('Lúc đó kẻ', 'Kẻ'), en: `The thief ${be} ${c.value}.` };
}
export const clueLine = (c: Clue, lv: number) => clue(c, lv).en;

export const questionFor = (a: Attr, lv: number) => {
  const past = lv >= 2;
  return a === 'place' ? (past ? 'Where were you?' : 'Where are you?')
    : a === 'thing' ? (past ? 'What were you carrying?' : 'What do you have?')
    : past ? 'What were you doing?' : 'What are you doing?';
};
export const QUESTION_VI: Record<Attr, string> = { place: 'Hỏi ở đâu', thing: 'Hỏi mang gì', doing: 'Hỏi làm gì' };

export function answer(s: Suspect, a: Attr, lv: number): Line {
  const past = lv >= 2, v = VALUE_VI[s[a]];
  if (lv >= 4) return ROUND_ABOUT[s[a]];
  if (a === 'thing') return { en: `I ${past ? 'was carrying' : 'have'} ${s.thing}.`, vi: `Tôi ${past ? 'cầm' : 'có'} ${v}.` };
  return { en: `I ${past ? 'was' : 'am'} ${s[a]}.`, vi: a === 'place' ? `Tôi ${v}.`.replace(/^Tôi trong/, 'Tôi ở trong') : `Tôi đang ${v}.` };
}
