/** Lost pages: short graded reading found by exploring. */
import type { Page } from '../content/types';
import { PAGES } from '../content/pages';
import { shuffle } from '../core/util';
import { applyAttempt } from '../game/rules';
import { sfx } from '../audio/audio';
import { h, modal, toast } from './dom';
import { lineEl, speakButton, viMode, type Ctx } from './context';

export function readPage(c: Ctx, page: Page) {
  const collected = c.save.pages.includes(page.id);
  let hinted = false, tries = 0;
  const m = modal(`📄 ${page.title.en}`, { wide: true, onClose: () => c.commit() });
  const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
  const options = h('div', { class: 'answers' }, ...shuffle(page.options.map((o, i) => ({ o, i }))).map(({ o, i }) => {
    const b = h('button', { class: 'option', onclick: () => {
      const ok = i === page.answer;
      if (tries++ === 0) applyAttempt(c.save, { id: `page:${page.id}`, level: page.level, skill: 'reading', ok, hinted, given: o.en, expected: page.options[page.answer].en });
      b.classList.add(ok ? 'right' : 'wrong');
      feedback.className = `feedback ${ok ? 'good' : 'bad'}`;
      if (!ok) { sfx.bad(); b.disabled = true; feedback.textContent = 'Đọc lại đoạn trên nhé.'; return; }
      sfx.good();
      options.querySelectorAll('button').forEach((x) => (x.disabled = true));
      feedback.textContent = page.explainVi;
      if (!c.save.pages.includes(page.id)) {
        c.save.pages.push(page.id);
        c.save.coins += 15;
        c.save.xp += 20;
        toast(`📄 Đã cất trang sách (${c.save.pages.length}/${PAGES.length}) · +15 🪙`);
        c.commit();
      }
    } }, o.en);
    return b;
  }));
  m.body.append(
    ...page.lines.map((l) => lineEl(c, l, () => (hinted = true), true)),
    h('h3', {}, page.question.en, ' ', speakButton(c, page.question.en)),
    viMode(c) === 'show' ? h('div', { class: 'vi' }, page.question.vi) : '',
    collected ? h('p', { class: 'hint' }, 'Bạn đã sưu tầm trang này.') : '',
    options, feedback,
  );
}
