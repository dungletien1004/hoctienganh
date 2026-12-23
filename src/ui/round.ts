/** What the games played in a panel share: the words of a round, what is written down, and Vietnamese that fades with the level. */
import type { Skill, Word } from '../content/types';
import { firstToday, ROUNDS, seeded, type GameId } from '../game/daily';
import { applyAttempt } from '../game/rules';
import { pickWords } from '../learning/pick';
import { levelIndex } from '../learning/proficiency';
import type { Missed } from './activity';
import { level, viMode, type Ctx } from './context';
import { h, onEnter, type Modal } from './dom';

/** `review` is what the round was about, offered to be heard again when nothing was missed */
export type Done = (line: string, won?: boolean, missed?: readonly Missed[], more?: { icon?: string; review?: readonly Missed[] }) => void;

/** the player asked for this game to be gentler: more help, no clock */
export const easy = (c: Ctx) => (c.shift ?? 0) < 0;
export const lvOf = (c: Ctx) => levelIndex(level(c));

export const attempt = (c: Ctx, where: GameId, w: Word, skill: Skill, ok: boolean, given: string, expected: string, hinted = false) =>
  void (firstToday(c.save.games, `${skill}:${w.id}`) && applyAttempt(c.save, { id: w.id, level: w.level, skill, ok, hinted, given, expected, where }));

/** The words of this round: drawn once by what the player needs, then kept until the round is over. */
export function roundFor(c: Ctx, id: keyof typeof ROUNDS, day: string): Word[] {
  const { n, fresh, fit } = ROUNDS[id], lv = lvOf(c);
  const kept = (c.save.games.rounds[id] ?? []).map((w) => c.words.find((x) => x.id === w)).filter((w): w is Word => !!w);
  if (kept.length === n) return kept;
  const seenVi = new Set<string>();
  const usable = c.words.filter((w) => fit(w, lv) && (id !== 'pairs' || (!seenVi.has(w.vi) && !!seenVi.add(w.vi))));
  const words = pickWords(c.save, usable, level(c), n, { fresh, rand: seeded(`${id}:${day}`) });
  c.save.games.rounds[id] = words.map((w) => w.id);
  c.commit();
  return words;
}

export const feedbackEl = () => h('div', { class: 'feedback', 'aria-live': 'polite' });

export function typed(label: string, onSend: (value: string) => void, button = 'Gửi') {
  const input = h('input', { type: 'text', 'aria-label': label, placeholder: label, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
  const send = () => { const v = input.value.trim(); if (v) onSend(v); };
  onEnter(input, () => send());
  return { input, row: h('div', { class: 'row' }, input, h('button', { class: 'primary', onclick: send }, button)) };
}

/** Development only: tells the scripts in tests/ what a right answer would be now. */
export function tell(m: Modal, answer: unknown) {
  if (import.meta.env.DEV) m.body.dataset.tell = JSON.stringify(answer);
}

/**
 * Vietnamese under the English of a whole screen, with one button to bring it up when it is not simply shown.
 * `leaks`: the meaning gives the answer away, so even a beginner has to ask for it, and asking counts as help.
 */
export function glosses(c: Ctx, onHint: () => void = () => {}, leaks = false, label = 'Dịch') {
  let open = viMode(c) === 'show' && !leaks;
  const all: HTMLElement[] = [];
  return {
    of: (vi: string) => { const el = h('small', { class: 'gloss' }, vi); el.hidden = !open; all.push(el); return el; },
    button: () => (open ? '' : h('button', { class: 'ghost small mid', onclick: (e: Event) => {
      open = true;
      all.forEach((x) => { x.hidden = false; });
      (e.currentTarget as HTMLElement).remove();
      onHint();
    } }, label)),
    get open() { return open; },
  };
}
