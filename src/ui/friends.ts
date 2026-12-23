/** The part of a talk that is about the person: how close you are, and what they have told you. */
import type { Story } from '../content/stories';
import { friendship, storiesOf, takeKeepsake } from '../game/friends';
import { applyAttempt } from '../game/rules';
import { shuffle } from '../core/util';
import { sfx } from '../audio/audio';
import { h, modal, toast } from './dom';
import { lineEl, speakButton, type Ctx } from './context';

export function friendEl(c: Ctx, npc: { id: string; name: string }, onOpen: () => void): HTMLElement {
  const { open, next } = storiesOf(c.save, npc.id, c.quests);
  const hearts = open.length;
  return h('div', { class: 'friend' },
    h('div', {}, h('span', { 'aria-label': `Thân ${hearts} trên 3` }, '💛'.repeat(hearts) + '🤍'.repeat(3 - hearts)), ' ',
      h('small', {}, next === null ? `${npc.name} coi bạn là bạn thân` : friendship(c.save, npc.id, c.quests) ? `Giúp thêm ${next} lần để nghe chuyện mới` : `Giúp ${npc.name} để làm quen`)),
    ...open.map((s) => h('button', { class: 'option', onclick: () => { onOpen(); tell(c, s, npc.name); } },
      h('span', {}, `${c.save.friends.read.includes(s.id) ? '📖' : '🆕'} ${s.title.en}`), h('small', {}, s.title.vi))));
}

function tell(c: Ctx, s: Story, name: string) {
  let hinted = false, tries = 0;
  const known = c.save.friends.read.includes(s.id);
  const m = modal(`💛 ${name} · ${s.title.en}`, { wide: true, onClose: () => c.commit() });
  const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
  const answers = h('div', { class: 'answers' }, ...shuffle(s.options.map((text, i) => ({ text, ok: i === s.answer }))).map(({ text, ok }) => {
    const b = h('button', { class: 'option', onclick: () => {
      if (tries++ === 0 && !known) applyAttempt(c.save, { id: `story:${s.id}`, level: s.level, skill: 'reading', ok, hinted, given: text, expected: s.options[s.answer] });
      b.classList.add(ok ? 'right' : 'wrong');
      feedback.className = `feedback ${ok ? 'good' : 'bad'}`;
      if (!ok) { sfx.bad(); b.disabled = true; feedback.textContent = 'Đọc lại câu chuyện nhé.'; return; }
      sfx.good();
      answers.querySelectorAll('button').forEach((x) => (x.disabled = true));
      feedback.textContent = s.explainVi;
      if (!c.save.friends.read.includes(s.id)) {
        c.save.friends.read.push(s.id);
        c.save.coins += 15;
        c.save.xp += 20;
        const gift = takeKeepsake(c.save, s.npc);
        if (gift) {
          const word = c.words.find((w) => w.id === gift.word)!;
          sfx.awaken();
          m.body.append(h('div', { class: 'keepsake' }, h('div', { class: 'big-icon' }, `🎁 ${word.icon}`), lineEl(c, { en: `“${gift.say}”`, vi: `${name} tặng bạn: ${word.vi}. Nó đang đứng ở sân nhà bạn cạnh bến cảng.` })));
        } else toast(`💛 ${name} vui vì có bạn lắng nghe · +15 🪙`);
      }
      c.commit();
    } }, text);
    return b;
  }));
  m.body.append(...s.lines.map((l) => lineEl(c, l, () => (hinted = true), true)), h('h3', {}, s.question, ' ', speakButton(c, s.question)), answers, feedback);
}
