import type { Line, Npc } from '../content/types';
import { shuffle } from '../core/util';
import { sfx } from '../audio/audio';
import { h, modal } from './dom';
import { lineEl, speak, speakButton, viMode, type Ctx } from './context';

/** The listener answers back in plain English, so a wrong reply has a visible effect. */
const HAPPY = ['Yes! Thank you.', 'Oh, that is good.', 'Great, I see.', 'Perfect!'];
const PUZZLED = ['Sorry? What do you mean?', 'Hmm, I do not understand.', 'Can you say that again?'];
const any = (list: string[]) => list[Math.floor(Math.random() * list.length)];

/** Lines spoken one at a time, optionally ending in a reply the player must choose. */
export function dialogue(c: Ctx, npc: Npc, lines: Line[], choice?: { choices: Line[]; answer: number; explainVi?: string }): Promise<{ finished: boolean; firstTry: boolean }> {
  return new Promise((resolve) => {
    let finished = false, firstTry = true;
    const m = modal(`${npc.name} · ${npc.roleVi}`, { onClose: () => resolve({ finished, firstTry }) });
    let i = 0;
    const done = () => { finished = true; m.close(); };
    const show = () => {
      const line = lines[i];
      speak(c, line.en);
      const last = i === lines.length - 1;
      const reply = h('div', { class: 'answers' });
      const feedback = h('div', { class: 'hint', 'aria-live': 'polite' });
      if (last && choice) {
        shuffle(choice.choices.map((ch, idx) => ({ ch, idx }))).forEach(({ ch, idx }) => {
          const b = h('button', { class: 'option', onclick: () => {
            speak(c, ch.en);
            if (viMode(c) !== 'english') b.querySelector('small')!.hidden = false;
            if (idx === choice.answer) {
              sfx.good();
              b.classList.add('right');
              reply.querySelectorAll('button').forEach((x) => (x.disabled = true));
              feedback.textContent = `😊 ${npc.name}: “${any(HAPPY)}”`;
              setTimeout(done, 1200);
            } else {
              sfx.bad();
              firstTry = false;
              b.classList.add('wrong');
              b.disabled = true;
              feedback.textContent = `🤔 ${npc.name}: “${any(PUZZLED)}” · ${choice.explainVi ?? `“${ch.en}” nghĩa là: ${ch.vi}`}`;
            }
          } }, h('span', {}, ch.en), h('small', { hidden: true }, ch.vi));
          reply.append(h('div', { class: 'choice' }, b, speakButton(c, ch.en)));
        });
      } else {
        reply.append(h('button', { class: 'primary', onclick: () => { if (last) done(); else { i++; show(); } } }, 'Tiếp →'));
      }
      m.body.replaceChildren(lineEl(c, line), last && choice ? h('div', { class: 'instruction' }, 'Bạn trả lời thế nào?') : '', reply, feedback);
    };
    show();
  });
}
