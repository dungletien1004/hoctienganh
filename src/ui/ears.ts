/** "Tai thính": hear one word of a minimal pair and say which it was. */
import { PAIRS, type Pair } from '../content/pairs';
import { pickPairs } from '../learning/pairs';
import { applyAttempt } from '../game/rules';
import { canSpeak, say, sfx } from '../audio/audio';
import { h, modal } from './dom';
import { speak, type Ctx } from './context';

export const ROUNDS = 8;

export function earGame(c: Ctx) {
  const m = modal('👂 Tai thính', { onClose: () => c.commit() });
  if (!canSpeak()) {
    m.body.append(h('p', {}, 'Máy này không có giọng đọc tiếng Anh nên chưa chơi được phần luyện nghe.'));
    return;
  }
  const queue: Pair[] = pickPairs(PAIRS, c.save.errors, ROUNDS);
  let n = 0, right = 0;

  const next = () => {
    if (n >= queue.length) {
      c.save.coins += right;
      m.body.replaceChildren(h('div', { class: 'big-icon' }, right >= ROUNDS * 0.75 ? '🦻✨' : '👂'),
        h('p', { class: 'prompt' }, `${right}/${queue.length} · +${right} 🪙`),
        h('button', { class: 'primary', onclick: m.close }, 'Xong'));
      return;
    }
    const pair = queue[n];
    // a different voice and pace each round: ears learn the sound, not one speaker
    const voiceNo = Math.floor(Math.random() * 6), rate = c.save.settings.voiceRate * (0.92 + Math.random() * 0.16);
    const sayTarget = () => say(pair[target], rate, voiceNo);
    const target = Math.random() < 0.5 ? 'a' : 'b';
    const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
    let answered = false;
    const choices = (['a', 'b'] as const).map((side) => {
      const b = h('button', { class: 'option', 'data-side': side, onclick: () => {
        if (answered) return;
        answered = true;
        const ok = side === target;
        // two choices are easy to guess, so a hit counts as hinted and does not raise the estimate
        applyAttempt(c.save, { id: `pair:${pair.a}-${pair.b}`, level: 'A1', skill: 'listening', ok, hinted: ok, point: pair.focus, given: pair[side], expected: pair[target] });
        if (ok) right++;
        (ok ? sfx.good : sfx.bad)();
        b.classList.add(ok ? 'right' : 'wrong');
        feedback.className = `feedback ${ok ? 'good' : 'bad'}`;
        feedback.replaceChildren(
          h('strong', {}, ok ? '✨ Tai thính đấy!' : `💡 Đó là “${pair[target]}”`),
          h('div', { class: 'why' }, pair.tipVi),
          h('div', { class: 'row' },
            h('button', { class: 'ghost', onclick: () => speak(c, pair.a) }, `🔊 ${pair.a}`),
            h('button', { class: 'ghost', onclick: () => speak(c, pair.b) }, `🔊 ${pair.b}`)),
          h('button', { class: 'primary', onclick: () => { n++; next(); } }, 'Tiếp →'),
        );
      } }, h('span', {}, pair[side]), h('small', {}, side === 'a' ? pair.aVi : pair.bVi));
      return b;
    });
    m.body.replaceChildren(
      h('div', { class: 'instruction' }, `Câu ${n + 1}/${queue.length} — bạn nghe thấy từ nào?`),
      h('button', { class: 'speak huge', 'aria-label': 'Nghe lại', onclick: sayTarget }, '🔊'),
      h('div', { class: 'answers' }, ...choices),
      feedback,
    );
    sayTarget();
  };
  next();
}
