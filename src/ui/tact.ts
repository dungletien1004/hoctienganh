/** A conversation in which every reply is good English and only some of them are kind. */
import type { Reply } from '../content/tact';
import { START, TOP, heardReply, todaysScene, warmer, won } from '../game/tact';
import { firstToday, keepPlace, placeOf, seeded, shuffled } from '../game/daily';
import { applyAttempt } from '../game/rules';
import { listen, sfx } from '../audio/audio';
import type { Missed } from './activity';
import { h, type Modal } from './dom';
import { lineEl, speak, speakButton, viMode, type Ctx } from './context';
import { micOffer, micOn } from './challenge';
import { easy, glosses, lvOf, tell, type Done } from './round';

const FACE = ['😠', '😠', '😒', '😒', '😐', '😐', '🙂', '🙂', '😊', '😊', '🥰'];
const TONE = { '2': '😊 ấm áp', '0': '😐 hơi nhạt', '-2': '😠 làm mất lòng' } as const;

export function tactGame(c: Ctx, m: Modal, day: string, done: Done) {
  const scene = todaysScene(day, lvOf(c));
  const npc = c.npcs.find((n) => n.id === scene.npc)!;
  const at = placeOf<{ n: number; mood: number; missed: Missed[] }>(c.save.games, 'tact') ?? { n: 0, mood: START, missed: [] };

  const turn = () => {
    const n = at.n;
    if (n >= scene.turns.length) {
      const good = won(at.mood), line = good ? scene.good : scene.bad;
      speak(c, line);
      return done(`${FACE[at.mood]} ${npc.name}: “${line}”`, good, at.missed, { review: [{ en: line, vi: good ? scene.goodVi : scene.badVi }] });
    }
    const t = scene.turns[n];
    let over = false, hinted = false;
    const face = h('div', { class: 'tact-face', 'aria-label': `Tâm trạng ${at.mood} trên ${TOP}` }, FACE[at.mood]);
    const bar = h('i', { style: `width:${at.mood * 10}%` });
    const note = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const heard = h('div', { class: 'hint' });
    // the Vietnamese lets the rudeness show, so reading it is help
    const g = glosses(c, () => { hinted = true; }, !easy(c), 'Dịch các câu');
    if (g.open) hinted = true;
    const best = t.replies.find((x) => x.mood === 2)!;

    const reply = (r: Reply, spoken: boolean) => {
      if (over) return;
      over = true;
      at.mood = warmer(at.mood, r);
      face.textContent = FACE[at.mood];
      bar.style.width = `${at.mood * 10}%`;
      (r.mood > 0 ? sfx.good : r.mood < 0 ? sfx.bad : sfx.count)();
      if (firstToday(c.save.games, `tact:${n}`)) applyAttempt(c.save, { id: `tact:${scene.id}-${n + 1}`, level: scene.level, skill: spoken ? 'speaking' : 'reading', ok: r.mood === 2, hinted, point: 'register', given: r.text, expected: best.text });
      if (r.mood !== 2) at.missed.push({ en: best.text, vi: best.vi, why: `Bạn nói: “${r.text}” (${r.vi}) ${t.why}` });
      at.n++;
      keepPlace(c.save.games, 'tact', at);
      c.commit();
      options.querySelectorAll('button').forEach((b, k) => {
        const x = list[k];
        b.disabled = true;
        b.classList.add('told');
        b.classList.toggle('right', x.mood === 2);
        b.classList.toggle(r.mood < 0 ? 'wrong' : 'dim', x === r && x.mood !== 2);
        // all three side by side, each with how it lands
        b.append(h('small', { class: 'tact-tone' }, TONE[`${x.mood}`]));
      });
      speak(c, r.answer);
      note.className = `feedback ${r.mood === 2 ? 'good' : r.mood < 0 ? 'bad' : ''}`;
      note.replaceChildren(h('div', {}, `${FACE[at.mood]} “${r.answer}”`), viMode(c) === 'english' ? '' : h('div', { class: 'vi' }, r.answerVi), h('div', { class: 'why' }, t.why),
        r.mood === 2 ? '' : h('div', {}, `Hợp hơn: “${best.text}” `, speakButton(c, best.text), h('div', { class: 'vi' }, best.vi)),
        h('button', { class: 'primary', onclick: turn }, 'Tiếp tục →'));
      note.querySelector<HTMLElement>('.primary')!.focus();
    };

    const list = shuffled(t.replies, seeded(`${day}:${scene.id}:${n}`));
    const options = h('div', { class: 'answers' }, ...list.map((r) => h('button', { class: 'option two-line', onclick: () => reply(r, false) }, h('span', {}, r.text), g.of(r.vi))));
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

    tell(m, best.text);
    m.body.replaceChildren(h('div', { class: 'tact-head' }, face, h('div', {}, h('b', {}, `${npc.name} · ${n + 1}/${scene.turns.length}`), h('div', { class: 'bar' }, bar), h('small', {}, scene.goal))),
      lineEl(c, { en: t.say, vi: t.vi }), options, g.button(), mic, heard, note);
    speak(c, t.say);
  };

  if (at.n) return turn();
  m.body.replaceChildren(h('div', { class: 'big-icon' }, '🎭'), h('p', { class: 'prompt' }, scene.goal),
    h('p', { class: 'vi' }, 'Câu nào cũng đúng ngữ pháp. Hãy chọn câu hợp với người và lúc đó.'),
    h('button', { class: 'primary', onclick: turn }, 'Bắt chuyện →'), micOffer(c));
}
