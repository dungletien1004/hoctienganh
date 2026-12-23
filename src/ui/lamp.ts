/** Turning the lamp runs the afternoon back and forth; light it when every sentence is true. */
import { ACTS, WHY } from '../content/lamp';
import { LEVEL_OF, POINT_OF, TICKS, bandOf, clock, holds, makeLamp, sentence } from '../game/lamp';
import { firstToday } from '../game/daily';
import { applyAttempt } from '../game/rules';
import { levelIndex } from '../learning/proficiency';
import { sfx } from '../audio/audio';
import { h, type Modal } from './dom';
import { level, lineEl, type Ctx } from './context';

export const LAMP_ROUNDS = 5;

export function lampGame(c: Ctx, m: Modal, day: string, done: (line: string, won?: boolean) => void) {
  const band = bandOf(levelIndex(level(c)));
  // `won` counts a second lighting too; `first` only the ones right straight away, and the praise goes by that
  let won = 0, first = 0;

  const round = (n: number) => {
    if (n >= LAMP_ROUNDS) return done(`Đèn sáng ${won}/${LAMP_ROUNDS} lần, trong đó ${first} lần đúng ngay từ lần thắp đầu.${first === LAMP_ROUNDS ? ' Ione: “You can read time like a book!”' : first >= 3 ? ' Ione: “Well done, keeper of the lamp!”' : won >= 3 ? ' Lần thắp thứ hai mới trúng thì chưa chắc tay. Mai thử trúng ngay nhé.' : ' Mai có buổi chiều khác, thử lại nhé.'}`, won >= 3);
    const r = makeLamp(`lamp:${day}:${n}`, band);
    // a start that is already right would give the round away
    let t = [12, 0, TICKS - 1].find((x) => !r.ok.includes(x))!;
    let tries = 0, hinted = false, settled = false;
    const time = h('b', { class: 'lamp-clock' });
    const sun = h('i', { class: 'lamp-sun' });
    const scenes = r.happenings.map((x) => h('div', { class: 'lamp-act' }, h('span', {}), h('small', {}, ACTS[x.act].who)));
    const sky = h('div', { class: 'lamp-sky' }, sun, time, h('div', { class: 'lamp-row' }, ...scenes));
    const slider = h('input', { type: 'range', min: '0', max: String(TICKS - 1), step: '1', class: 'lamp-slider', 'aria-label': 'Vặn thời gian' });
    const lines = r.claims.map((x) => h('li', {}, lineEl(c, sentence(r, x), () => { hinted = true; }, true)));
    const note = h('div', { class: 'feedback', 'aria-live': 'polite' });

    const draw = () => {
      const day = t / (TICKS - 1);
      time.textContent = clock(t);
      slider.value = String(t);
      slider.setAttribute('aria-valuetext', clock(t));
      sun.style.left = `${8 + day * 78}%`;
      sun.style.top = `${10 + day * day * 52}%`;
      sky.style.setProperty('--dusk', String(day));
      r.happenings.forEach((x, i) => {
        const a = ACTS[x.act], pic = scenes[i].firstElementChild as HTMLElement;
        const part = Math.min(1, Math.max(0, (t - x.from) / (x.to - x.from)));
        pic.textContent = t < x.from ? a.before : t < x.to ? a.during : a.after;
        pic.style.transform = a.who === 'The ferry' && t >= x.from && t < x.to ? `translateX(${part * 26}px)` : '';
        // how far along the work is, so that "just" and "over half an hour" can be seen, not counted
        scenes[i].style.setProperty('--part', `${part * 100}%`);
      });
    };
    const turn = (to: number) => { if (settled) return; t = Math.min(TICKS - 1, Math.max(0, to)); draw(); };
    slider.addEventListener('input', () => turn(Number(slider.value)));

    const light = () => {
      if (settled) return;
      const truth = r.claims.map((x) => holds(x.form, r.happenings[x.on], t));
      const ok = truth.every(Boolean);
      const off = r.claims[truth.indexOf(false)];
      tries++;
      const claim = ok ? r.focus : off;
      if (tries === 1 && firstToday(c.save.games, `lamp:${n}`)) {
        applyAttempt(c.save, { id: `lamp:${claim.form}`, level: LEVEL_OF[claim.form], skill: 'grammar', ok, hinted, point: POINT_OF[claim.form],
          given: `${clock(t)} cho “${sentence(r, claim).en}”`, expected: r.ok.length > 1 ? `${clock(r.ok[0])}–${clock(r.ok.at(-1)!)}` : clock(r.ok[0]) });
        c.commit();
      }
      (ok ? sfx.awaken : sfx.bad)();
      lines.forEach((li, i) => { li.className = truth[i] ? 'true' : 'false'; });
      if (!ok && tries < 2) {
        note.className = 'feedback bad';
        note.replaceChildren(h('strong', {}, `💡 Lúc ${clock(t)}, câu gạch mờ chưa đúng`), h('div', { class: 'why' }, WHY[off.form]));
        return;
      }
      settled = true;
      if (ok) { won++; if (tries === 1) first++; sky.classList.add('lit'); }
      else { t = r.ok[0]; draw(); lines.forEach((li) => { li.className = 'true'; }); }
      slider.disabled = true;
      controls.remove();
      note.className = `feedback ${ok ? 'good' : 'bad'}`;
      note.replaceChildren(h('strong', {}, ok ? '🏮 Đèn sáng! Mọi câu cùng đúng.' : `Đèn tự về ${clock(t)}, lúc mọi câu cùng đúng.`),
        h('div', { class: 'why' }, WHY[ok ? r.focus.form : off.form]),
        h('button', { class: 'primary', onclick: () => round(n + 1) }, 'Tiếp tục →'));
      note.querySelector('button')!.focus();
    };
    const controls = h('div', { class: 'row' },
      h('button', { class: 'ghost', 'aria-label': 'Lùi 10 phút', onclick: () => turn(t - 1) }, '◀'),
      h('button', { class: 'primary', onclick: light }, '🏮 Thắp đèn'),
      h('button', { class: 'ghost', 'aria-label': 'Tới 10 phút', onclick: () => turn(t + 1) }, '▶'));
    draw();
    m.body.replaceChildren(h('div', { class: 'instruction' }, `Buổi chiều ${n + 1}/${LAMP_ROUNDS}: vặn tới lúc mọi câu cùng đúng`),
      h('ul', { class: 'lamp-claims' }, ...lines), sky, slider, controls, note);
  };

  m.body.replaceChildren(h('div', { class: 'big-icon' }, '🏮'), h('p', { class: 'prompt' }, 'Đèn thời gian của Ione'),
    h('p', {}, 'Vặn đèn để buổi chiều chạy tới hoặc lui. Khi mọi câu tiếng Anh cùng đúng với cảnh, hãy thắp đèn.'),
    band >= 2 ? h('p', { class: 'error-note' }, 'Quy ước của đèn: “just” là vừa xong trong 20 phút', band > 2 ? ', “about to” là trong 20 phút tới.' : '.') : '',
    h('button', { class: 'primary', onclick: () => round(0) }, 'Cầm đèn →'));
}
