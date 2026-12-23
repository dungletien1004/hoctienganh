import type { Reply } from '../content/tact';
import { START, TOP, heardReply, todaysScene, warmer, won } from '../game/tact';
import { firstToday, seeded, shuffled } from '../game/daily';
import { applyAttempt } from '../game/rules';
import { levelIndex } from '../learning/proficiency';
import { listen, sfx } from '../audio/audio';
import { h, type Modal } from './dom';
import { level, speak, speakButton, type Ctx } from './context';
import { micOffer, micOn } from './challenge';

const FACE = ['😠', '😠', '😒', '😒', '😐', '😐', '🙂', '🙂', '😊', '😊', '🥰'];

export function tactGame(c: Ctx, m: Modal, day: string, done: (line: string, won?: boolean) => void) {
  const scene = todaysScene(day, levelIndex(level(c)));
  const npc = c.npcs.find((n) => n.id === scene.npc)!;
  let mood = START;

  const turn = (n: number) => {
    if (n >= scene.turns.length) {
      const good = won(mood), line = good ? scene.good : scene.bad;
      speak(c, line);
      return done(`${npc.name}: “${line}” ${FACE[mood]} ${good ? 'Bạn nói rất phải phép!' : 'Mai có cuộc trò chuyện khác, thử lại nhé.'}`, good);
    }
    const t = scene.turns[n];
    let over = false;
    const face = h('div', { class: 'tact-face', 'aria-label': `Tâm trạng ${mood} trên ${TOP}` }, FACE[mood]);
    const bar = h('i', { style: `width:${mood * 10}%` });
    const note = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const heard = h('div', { class: 'hint' });

    const reply = (r: Reply, spoken: boolean, button?: HTMLElement) => {
      if (over) return;
      over = true;
      mood = warmer(mood, r);
      face.textContent = FACE[mood];
      bar.style.width = `${mood * 10}%`;
      (r.mood > 0 ? sfx.good : r.mood < 0 ? sfx.bad : sfx.count)();
      const best = t.replies.find((x) => x.mood === 2)!;
      if (firstToday(c.save.games, `tact:${n}`)) applyAttempt(c.save, { id: `tact:${scene.id}-${n + 1}`, level: scene.level, skill: spoken ? 'speaking' : 'reading', ok: r.mood === 2, point: 'register', given: r.text, expected: best.text });
      c.commit();
      options.querySelectorAll('button').forEach((b) => ((b as HTMLButtonElement).disabled = true));
      button?.classList.add(r.mood === 2 ? 'right' : r.mood < 0 ? 'wrong' : 'dim');
      speak(c, r.answer);
      note.className = `feedback ${r.mood === 2 ? 'good' : r.mood < 0 ? 'bad' : ''}`;
      note.replaceChildren(h('div', {}, `${FACE[mood]} “${r.answer}”`), h('div', { class: 'why' }, t.why), r.mood === 2 ? '' : h('div', {}, `Hợp hơn: “${best.text}” `, speakButton(c, best.text)),
        h('button', { class: 'primary', onclick: () => turn(n + 1) }, 'Tiếp tục →'));
      note.querySelector<HTMLElement>('.primary')!.focus();
    };

    const options = h('div', { class: 'answers' }, ...shuffled(t.replies, seeded(`${day}:${scene.id}:${n}`)).map((r) => {
      const b: HTMLElement = h('button', { class: 'option', onclick: () => reply(r, false, b) }, r.text);
      return b;
    }));
    const mic = micOn(c) ? h('button', { class: 'ghost', onclick: async (e: Event) => {
      const button = e.currentTarget as HTMLButtonElement;
      button.disabled = true;
      heard.textContent = '🎙️ Đang nghe… hãy đọc to câu bạn chọn';
      const said = await listen();
      if (over) return;
      button.disabled = false;
      const r = heardReply(said, t.replies);
      if (r) return reply(r, true);
      heard.textContent = said[0] ? `Nghe được: “${said[0]}”. Chưa rõ là câu nào, đọc lại hoặc chạm để chọn.` : 'Chưa nghe rõ. Thử lại hoặc chạm để chọn.';
    } }, '🎙️ Nói câu bạn chọn') : '';

    m.body.replaceChildren(h('div', { class: 'tact-head' }, face, h('div', {}, h('b', {}, npc.name), h('div', { class: 'bar' }, bar), h('small', {}, scene.goal))),
      h('div', { class: 'line' }, h('div', { class: 'en' }, speakButton(c, t.say), h('span', {}, `“${t.say}”`))), options, mic, heard, note);
    speak(c, t.say);
  };

  m.body.replaceChildren(h('div', { class: 'big-icon' }, '🎭'), h('p', { class: 'prompt' }, 'Nói sao cho phải'),
    h('p', {}, scene.goal), h('p', { class: 'vi' }, 'Câu nào cũng đúng ngữ pháp. Hãy chọn câu hợp với người và lúc đó.'),
    h('button', { class: 'primary', onclick: () => turn(0) }, 'Bắt chuyện →'), micOffer(c));
}
