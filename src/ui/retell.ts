/** "Kể lại cho Momo": tell the same three pictures three times with less help each time. Nothing is graded or kept. */
import { RETELLS } from '../content/retell';
import { dayKey } from '../core/util';
import { levelIndex } from '../learning/proficiency';
import { sfx } from '../audio/audio';
import { h, modal } from './dom';
import { level, speakButton, viMode, type Ctx } from './context';
import { payShift } from './jobs';

export function retellGame(c: Ctx) {
  const at = Math.min(2, Math.max(0, levelIndex(level(c)) - 1));
  const list = RETELLS.filter((r) => r.level === at);
  const day = [...dayKey()].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const tale = list[day % list.length];
  let recorder: MediaRecorder | null = null;
  let url = '';
  let closed = false;
  let asking = false;
  const stop = () => { if (recorder && recorder.state !== 'inactive') recorder.stop(); recorder = null; };
  const forget = () => { if (url) URL.revokeObjectURL(url); url = ''; };
  const m = modal('🗣️ Kể lại cho Momo', { onClose: () => { closed = true; stop(); forget(); c.commit(); } });
  let round = 0;

  const next = () => {
    forget();
    if (round >= 3) {
      const before = c.save.coins;
      payShift(c, 24);
      m.body.replaceChildren(h('div', { class: 'big-icon' }, '🥰'), h('p', { class: 'prompt' }, `Momo nghe đủ ba lần! +${c.save.coins - before} 🪙`),
        h('button', { class: 'primary', onclick: m.close }, 'Xong'));
      return;
    }
    const help = ['Đọc to cả câu.', 'Chỉ còn từ khoá: tự ghép thành câu.', 'Chỉ còn tranh: kể theo trí nhớ, nhanh hơn một chút.'][round];
    const player = h('div', { class: 'row' });
    const done = h('button', { class: 'primary', onclick: () => { stop(); sfx.good(); round++; next(); } }, 'Kể xong lần này →');
    const mic = h('button', { class: 'ghost mic', onclick: async () => {
      if (recorder) return stop();
      // one permission request at a time, or a second stream would never be stopped
      if (asking) return;
      asking = true;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        asking = false;
        // the player may have moved on while the browser was asking
        if (closed || !mic.isConnected || recorder) return stream.getTracks().forEach((t) => t.stop());
        const chunks: Blob[] = [];
        const r = new MediaRecorder(stream);
        r.ondataavailable = (e) => chunks.push(e.data);
        r.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          mic.textContent = '🎙️ Ghi lại';
          if (closed || !mic.isConnected) return;
          forget();
          url = URL.createObjectURL(new Blob(chunks, { type: r.mimeType }));
          player.replaceChildren(h('audio', { controls: true, src: url }));
        };
        r.start();
        recorder = r;
        mic.textContent = '⏹ Dừng ghi';
      } catch {
        asking = false;
        mic.remove();
        player.textContent = 'Không dùng được micro. Cứ đọc to rồi bấm “Kể xong”.';
      }
    } }, '🎙️ Ghi âm để nghe lại');
    m.body.replaceChildren(
      h('div', { class: 'instruction' }, `${tale.title} · lần ${round + 1}/3. ${help}`),
      h('div', { class: 'retell' }, ...tale.cards.map((card) => h('div', { class: 'retell-card' }, h('div', { class: 'big-icon' }, card.icon),
        round === 0 ? h('div', {}, card.en, ' ', speakButton(c, card.en)) : round === 1 ? h('div', {}, card.keys) : '',
        // the story stays in Vietnamese all the way for a beginner: what to say is never the puzzle, only how
        card.vi && viMode(c) !== 'english' && (round < 2 || viMode(c) === 'show') ? h('small', { class: 'vi' }, card.vi) : ''))),
      typeof MediaRecorder === 'function' && !!navigator.mediaDevices ? mic : '',
      player,
      done,
      h('small', {}, 'Bản ghi chỉ nằm trên máy bạn và bị xoá khi đóng bảng. Không chấm điểm.'),
    );
  };
  next();
}
