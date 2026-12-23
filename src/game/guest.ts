/** The ferry guest: what they want today and which suggestions are on the table. */
import { AXES, GUESTS, KINDS, OPTIONS, type Kind, type Option } from '../content/guest';
import type { SpotId } from '../content/types';
import { seeded, shuffled } from './daily';

export type Want = [boolean, boolean];

export interface Visit {
  name: string;
  from: string;
  wants: Record<Kind, Want>;
  /** four suggestions per kind, one for each mix, so exactly one fits */
  choices: Record<Kind, Option[]>;
  /** the point the guest gives away while saying hello */
  hint: { kind: Kind; axis: 0 | 1 };
}

export const fits = (o: Option, want: Want) => o.at[0] === want[0] && o.at[1] === want[1];
export const wrongAxis = (o: Option, want: Want): 0 | 1 => (o.at[0] !== want[0] ? 0 : 1);

const MIXES: Want[] = [[false, false], [false, true], [true, false], [true, true]];

/** `spots` are the places the player can walk to; each mix of quiet and water needs one. */
export function makeVisit(day: string, spots: readonly SpotId[]): Visit {
  const rand = seeded(`guest:${day}`);
  const pick = <T>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
  const [name, from] = pick(GUESTS);
  const want = (): Want => [rand() < 0.5, rand() < 0.5];
  const wants = { food: want(), place: want(), activity: want() };
  const choices = Object.fromEntries(KINDS.map((kind) => {
    const open = OPTIONS.filter((o) => o.kind === kind && (!o.spot || spots.includes(o.spot)));
    return [kind, shuffled(MIXES.map((m) => pick(open.filter((o) => fits(o, m)))), rand)];
  })) as Record<Kind, Option[]>;
  return { name, from, wants, choices, hint: { kind: pick(KINDS), axis: rand() < 0.5 ? 0 : 1 } };
}

/** What the guest says to a miss. Complaints are indexed by what the guest wants, not by what was offered. */
export function complaint(o: Option, want: Want) {
  const axis = wrongAxis(o, want);
  return AXES[o.kind][axis].complain[Number(want[axis])];
}

/** The question and both answers in the words of a level: "Do you like…?", "Would you like…?", and from B2 the long way round. */
export function talk(kind: Kind, axis: 0 | 1, lv: number) {
  const a = AXES[kind][axis];
  if (lv >= 4) return a.wide;
  const form = lv >= 2 ? 1 : 0;
  return { ask: a.ask[form], askVi: a.askVi[form], answer: a.answer[form] };
}

/** Wrong offers a guest puts up with in one visit. After that the round no longer counts as won: trying every card must not pay. */
export const PATIENCE = 3;

/** From B1 the player also says why. */
export function suggestion(o: Option, lv: number): string {
  if (lv < 3) return o.say;
  const axis = o.kind === 'food' ? 0 : o.kind === 'place' ? 0 : 1;
  if (lv >= 4) return `You might want to ${o.say.slice('You can '.length, -1)}, since ${AXES[o.kind][axis].reason[Number(o.at[axis])]}.`;
  return `${o.say.slice(0, -1)} because ${AXES[o.kind][axis].reason[Number(o.at[axis])]}.`;
}
