import type { Line, Npc } from '../content/types';
import { shuffle } from '../core/util';
import { sfx } from '../audio/audio';
import { h, modal } from './dom';
import { finishWith } from './steps';
import { lineEl, speak, speakButton, viMode, type Ctx } from './context';

/**
 * What the listener says back, so that a reply has a visible effect. Steps with something at stake bring their own
 * words (`right` and `wrong`); these are for the rest, and fit whatever was just said.
 */
const PLEASED: Line[] = [{ en: 'Well said.', vi: 'Nói hay lắm.' }, { en: 'Yes. Thank you for telling me.', vi: 'Ừ. Cảm ơn đã nói với tôi.' }];
const ASKED: Line[] = [{ en: 'That is a good question.', vi: 'Câu hỏi hay đấy.' }, { en: 'I am glad you asked.', vi: 'Tôi mừng là bạn hỏi.' }];
const PUZZLED: Line[] = [{ en: 'Sorry? What do you mean?', vi: 'Sao cơ? Ý bạn là gì?' }, { en: 'Hmm, I do not understand.', vi: 'Hừm, tôi không hiểu.' }, { en: 'Can you say that again?', vi: 'Bạn nói lại được không?' }];
const any = (list: Line[]) => list[Math.floor(Math.random() * list.length)];

/** The words this step brings for its two outcomes; found by its lines, which every caller passes on as they are. */
const answersOf = (c: Ctx, lines: Line[]): { right?: Line; wrong?: Line } =>
  c.quests.flatMap((q) => q.steps).find((s) => s.type === 'dialogue' && s.lines === lines) as { right?: Line; wrong?: Line } | undefined ?? {};

/** Lines spoken one at a time, optionally ending in a reply the player must choose. */
export function dialogue(c: Ctx, npc: Npc, lines: Line[], choice?: { choices: Line[]; answer: number; explainVi?: string }): Promise<{ finished: boolean; firstTry: boolean; /** the first wrong reply, for the notebook */ given?: string }> {
  return new Promise((resolve) => {
    let finished = false, firstTry = true, given: string | undefined;
    const m = modal(`${npc.name} · ${npc.roleVi}`, { onClose: () => resolve({ finished, firstTry, given }) });
    const back = answersOf(c, lines);
    let i = 0;
    const done = () => { finished = true; m.close(); };
    const next = (onclick: () => void) => h('button', { class: 'primary go-on', onclick }, 'Tiếp →');
    const saysBack = (face: string, line: Line) => h('div', {}, `${face} ${npc.name}: “${line.en}”`, viMode(c) === 'english' ? '' : h('div', { class: 'vi' }, line.vi));
    const show = () => {
      const line = lines[i];
      speak(c, line.en);
      const last = i === lines.length - 1;
      const reply = h('div', { class: 'answers' });
      const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
      if (last && choice) {
        shuffle(choice.choices.map((ch, idx) => ({ ch, idx }))).forEach(({ ch, idx }) => {
          const b = h('button', { class: 'option', onclick: () => {
            if (viMode(c) !== 'english') b.querySelector('small')!.hidden = false;
            const ok = idx === choice.answer;
            (ok ? sfx.good : sfx.bad)();
            b.classList.add(ok ? 'right' : 'wrong');
            feedback.className = `feedback ${ok ? 'good' : 'bad'}`;
            const says = ok ? back.right ?? any(ch.en.trim().endsWith('?') ? ASKED : PLEASED) : back.wrong ?? any(PUZZLED);
            speak(c, says.en);
            if (ok) {
              // the reply is given: closing the panel now, or the browser, does not take it back
              finished = true;
              reply.querySelectorAll('button').forEach((x) => (x.disabled = true));
              feedback.replaceChildren(saysBack('😊', says));
              finishWith(m, 'Tiếp →', done);
            } else {
              firstTry = false;
              given ??= ch.en;
              b.disabled = true;
              feedback.replaceChildren(saysBack('🤔', says), h('div', { class: 'why' }, `💡 “${ch.en}” nghĩa là: ${ch.vi}${/[.?!…"”]$/.test(ch.vi) ? '' : '.'} ${choice.explainVi ?? ''}`));
            }
          } }, h('span', {}, ch.en), h('small', { hidden: true }, ch.vi));
          reply.append(h('div', { class: 'choice' }, b, speakButton(c, ch.en)));
        });
      } else {
        reply.append(next(() => { if (last) done(); else { i++; show(); } }));
      }
      m.body.replaceChildren(lineEl(c, line), last && choice ? h('div', { class: 'instruction' }, 'Bạn trả lời thế nào?') : '', reply, feedback);
    };
    show();
  });
}
