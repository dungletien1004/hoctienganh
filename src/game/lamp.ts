/** Ione's time lamp: turn the afternoon until every sentence is true at the same moment. */
import { ACTS, type Form } from '../content/lamp';
import type { Level } from '../content/types';
import { seeded, shuffled } from './daily';

/** 14:00 to 18:00 in steps of ten minutes */
export const TICKS = 24;
/** "just" and "about to" reach twenty minutes, "over half an hour" is more than three steps */
const NEAR = 2, HALF_HOUR = 3;

export interface Happening { act: number; from: number; to: number }
export interface Claim { on: number; form: Form }
export interface LampRound { happenings: Happening[]; claims: Claim[]; ok: number[]; focus: Claim }

/** Is the sentence true at `t`? The puzzle is made and judged by this same function. */
export function holds(form: Form, h: Happening, t: number): boolean {
  switch (form) {
    case 'future': return t < h.from;
    case 'about': return t < h.from && h.from - t <= NEAR;
    case 'now': return h.from <= t && t < h.to;
    case 'over': return t - h.from > HALF_HOUR && t < h.to;
    case 'past': return t >= h.to;
    case 'just': return t >= h.to && t - h.to <= NEAR;
    case 'notYet': return t < h.to;
  }
}

export const times = (claims: readonly Claim[], hs: readonly Happening[]) =>
  Array.from({ length: TICKS }, (_, t) => t).filter((t) => claims.every((c) => holds(c.form, hs[c.on], t)));

const RULES: { forms: Form[]; n: number; widest: number; long: number; focus?: Form[] }[] = [
  { forms: ['now', 'future'], n: 2, widest: 4, long: 3 },
  { forms: ['now', 'future', 'past'], n: 2, widest: 4, long: 3 },
  { forms: ['now', 'future', 'past', 'just', 'notYet'], n: 3, widest: 3, long: 3, focus: ['just', 'notYet'] },
  { forms: ['past', 'just', 'notYet', 'about', 'over'], n: 3, widest: 3, long: 6, focus: ['about', 'over'] },
  // from C1 there is a single moment in the whole afternoon
  { forms: ['just', 'notYet', 'about', 'over'], n: 3, widest: 1, long: 6, focus: ['about', 'over'] },
];
export const LEVEL_OF: Record<Form, Level> = { now: 'A1', future: 'A1', past: 'A2', just: 'B1', notYet: 'B1', about: 'B2', over: 'B2' };
export const POINT_OF: Record<Form, string> = { now: 'present-continuous', future: 'going-to', past: 'past-simple', just: 'present-perfect', notYet: 'present-perfect', about: 'going-to', over: 'have-been-ing' };
export const bandOf = (levelIndex: number) => Math.max(0, Math.min(4, levelIndex - 1));

export function makeLamp(seed: string, band: number): LampRound {
  const rand = seeded(seed), rule = RULES[band];
  for (;;) {
    const happenings = shuffled(ACTS.map((_, i) => i), rand).slice(0, 3).map((act) => {
      const from = 1 + Math.floor(rand() * 16);
      return { act, from, to: from + rule.long + Math.floor(rand() * 4) };
    });
    const now = Math.floor(rand() * TICKS);
    const claims: Claim[] = [];
    for (const on of shuffled([0, 1, 2], rand).slice(0, rule.n)) {
      const form = shuffled(rule.forms.filter((f) => ACTS[happenings[on].act].forms[f] && holds(f, happenings[on], now)), rand)[0];
      if (form) claims.push({ on, form });
    }
    if (claims.length < rule.n || new Set(claims.map((c) => c.form)).size < 2) continue;
    const ok = times(claims, happenings);
    // one sentence alone must never be enough
    if (ok.length > rule.widest || claims.some((c) => times([c], happenings).length === ok.length)) continue;
    const needed = claims.filter((c) => times(claims.filter((d) => d !== c), happenings).length > ok.length);
    const focus = rule.focus ? needed.find((c) => rule.focus!.includes(c.form)) : needed[0];
    if (focus) return { happenings, claims, ok, focus };
  }
}

export const sentence = (r: LampRound, c: Claim) => { const a = ACTS[r.happenings[c.on].act]; return { en: `${a.who} ${a.forms[c.form]}.`, vi: `${a.whoVi} ${a.formsVi[c.form]}.` }; };
/** How things stand with someone's work at `t`, for saying why a sentence is not true yet. */
export const standing = (r: LampRound, c: Claim, t: number): string => {
  const x = r.happenings[c.on], a = ACTS[x.act], done = t - x.to;
  return t < x.from ? `${a.whoVi} chưa bắt đầu ${a.doingVi}${x.from - t <= NEAR ? ' (sắp rồi)' : ''}`
    : t < x.to ? `${a.whoVi} đang ${a.doingVi}` : `${a.whoVi} đã ${a.doingVi} xong${done <= NEAR ? ', vừa xong' : ' từ lâu hơn 20 phút'}`;
};
export const clock = (t: number) => `${14 + Math.floor(t / 6)}:${String((t % 6) * 10).padStart(2, '0')}`;
