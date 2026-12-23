/** "Sửa biển hiệu": the fog broke the island's signs with the mistakes Vietnamese learners make. */
import { SIGNS, type Sign } from '../content/signs';
import { LEVELS } from '../content/types';
import { shuffle } from '../core/util';
import { levelIndex } from '../learning/proficiency';
import { applyAttempt } from '../game/rules';
import { sfx } from '../audio/audio';
import { h, modal, toast } from './dom';
import { level, type Ctx } from './context';
import { payShift } from './jobs';
import { mend, postOf } from '../game/signposts';
import { ZONE_INFO } from '../world/layout';

export type Mended = NonNullable<ReturnType<typeof mend>>;

/** A sign put right stays right, wherever it was done: on the island or in the list of jobs. */
export function mendSign(c: Ctx, id: string): Mended | null {
  const r = mend(c.save.signs, id);
  if (r) toast(`🪧 Biển ở ${ZONE_INFO[r.zone].vi} sáng lại: ${r.done}/${r.total}`, 3500);
  return r;
}

/** One sign, mended where it stands. `done` is told what came of it once the panel closes. */
export function signAt(c: Ctx, id: string, done: (r: Mended | null) => void) {
  const sign = postOf(id)!.sign;
  let result: Mended | null = null;
  const m = modal('🪧 Biển bị Sương làm hỏng', { onClose: () => { c.commit(); done(result); } });
  const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
  let answered = false;
  const options = shuffle(sign.options.map((text, i) => ({ text, ok: i === sign.answer })));
  m.body.replaceChildren(
    h('div', { class: 'instruction' }, 'Câu trên biển sai một chỗ. Câu nào mới đúng?'),
    h('p', { class: 'prompt sign-board' }, sign.wrong),
    h('div', { class: 'answers' }, ...options.map((o) => h('button', { class: 'option sign-fix', onclick: (e: Event) => {
      if (answered) return;
      answered = true;
      // three choices can be guessed: a hit counts as hinted, a miss counts in full
      applyAttempt(c.save, { id: `sign:${sign.id}`, level: sign.level, skill: 'grammar', ok: o.ok, hinted: o.ok, point: sign.point, given: o.text, expected: sign.options[sign.answer] });
      (o.ok ? sfx.good : sfx.bad)();
      const button = e.currentTarget as HTMLElement;
      button.classList.add(o.ok ? 'right' : 'wrong');
      button.parentElement!.querySelectorAll('button').forEach((b) => (b.disabled = true));
      if (o.ok) { c.save.coins += 3; result = mendSign(c, sign.id); }
      feedback.className = `feedback ${o.ok ? 'good' : 'bad'}`;
      // a miss does not give the answer away: the sign is still there to be mended
      feedback.replaceChildren(
        h('strong', {}, o.ok ? '✨ Biển sáng lại rồi! +5 🪙' : '💡 Chưa đúng. Biển vẫn hỏng, lát nữa thử lại nhé.'),
        o.ok ? h('div', {}, sign.vi) : '',
        h('div', { class: 'why' }, sign.explainVi),
        h('button', { class: 'primary', onclick: m.close }, 'Xong'),
      );
    } }, o.text))),
    feedback,
  );
}

export const SIGN_ROUNDS = 6;

/** Signs at or just below the player's level, missed grammar points first. */
export function pickSigns(all: readonly Sign[], at: number, missed: ReadonlySet<string>, n = SIGN_ROUNDS): Sign[] {
  const near = all.filter((s) => { const i = LEVELS.indexOf(s.level); return i <= at && i >= at - 1; });
  // above the hardest sign there is, take the hardest ones rather than the whole box
  const pool = near.length >= n ? shuffle(near)
    : shuffle(all.filter((s) => LEVELS.indexOf(s.level) <= Math.max(at, 1))).sort((a, b) => LEVELS.indexOf(b.level) - LEVELS.indexOf(a.level)).slice(0, n * 3);
  return [...pool.filter((s) => missed.has(s.point)), ...pool.filter((s) => !missed.has(s.point))].slice(0, n);
}

export function signGame(c: Ctx) {
  const m = modal('🪧 Sửa biển hiệu', { onClose: () => c.commit() });
  const queue = pickSigns(SIGNS, levelIndex(level(c)), new Set(c.save.errors.map((e) => e.point)));
  let n = 0, right = 0;
  const next = () => {
    if (n >= queue.length) {
      // counts as a shift, so guessing through sign after sign stops paying
      const before = c.save.coins;
      payShift(c, right * 2);
      m.body.replaceChildren(h('div', { class: 'big-icon' }, right === queue.length ? '🪧✨' : '🪧'),
        h('p', { class: 'prompt' }, `Sửa đúng ${right}/${queue.length} biển · +${c.save.coins - before} 🪙`),
        h('button', { class: 'primary', onclick: m.close }, 'Xong'));
      return;
    }
    const sign = queue[n];
    const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
    let answered = false;
    const options = shuffle(sign.options.map((text, i) => ({ text, ok: i === sign.answer })));
    m.body.replaceChildren(
      h('div', { class: 'instruction' }, `Biển ${n + 1}/${queue.length} bị Sương làm hỏng. Câu nào mới đúng?`),
      h('p', { class: 'prompt sign-board' }, sign.wrong),
      h('div', { class: 'answers' }, ...options.map((o) => h('button', { class: 'option sign-fix', onclick: (e: Event) => {
        if (answered) return;
        answered = true;
        // three choices can be guessed: a hit counts as hinted, a miss counts in full
        applyAttempt(c.save, { id: `sign:${sign.id}`, level: sign.level, skill: 'grammar', ok: o.ok, hinted: o.ok, point: sign.point, given: o.text, expected: sign.options[sign.answer] });
        if (o.ok) { right++; mendSign(c, sign.id); }
        (o.ok ? sfx.good : sfx.bad)();
        const button = e.currentTarget as HTMLElement;
        button.classList.add(o.ok ? 'right' : 'wrong');
        if (!o.ok) button.parentElement!.children[options.findIndex((x) => x.ok)].classList.add('right');
        feedback.className = `feedback ${o.ok ? 'good' : 'bad'}`;
        feedback.replaceChildren(
          h('strong', {}, o.ok ? '✨ Biển sáng lại rồi!' : `💡 Đúng ra là: ${sign.options[sign.answer]}`),
          h('div', {}, sign.vi),
          h('div', { class: 'why' }, sign.explainVi),
          h('button', { class: 'primary', onclick: () => { n++; next(); } }, 'Tiếp →'),
        );
      } }, o.text))),
      feedback,
    );
  };
  next();
}
