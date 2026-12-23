/** Turning the lamp runs the afternoon back and forth; light it when every sentence is true. */
import { ACTS, WHY } from '../content/lamp';
import { bandOf, clock, holds, LEVEL_OF, makeLamp, POINT_OF, sentence, standing, TICKS, type Happening, type LampRound } from '../game/lamp';
import { firstToday, keepPlace, placeOf } from '../game/daily';
import { applyAttempt } from '../game/rules';
import { sfx } from '../audio/audio';
import type { Missed } from './activity';
import { h, type Modal } from './dom';
import { lineEl, type Ctx } from './context';
import { needsTrial, trialHead } from './howto';
import { easy, lvOf, tell, type Done } from './round';

/** three afternoons are plenty for a beginner */
export const lampRounds = (lv: number) => (lv <= 1 ? 3 : 5);

/** The sky, the three scenes in it and the dial under them. */
function afternoon(happenings: Happening[], start: number, moved: (t: number) => void) {
  let t = start, locked = false;
  const time = h('b', { class: 'lamp-clock' }), sun = h('i', { class: 'lamp-sun' });
  const scenes = happenings.map((x) => h('div', { class: 'lamp-act' }, h('span', {}), h('small', {}, ACTS[x.act].who)));
  const sky = h('div', { class: 'lamp-sky' }, sun, time, h('div', { class: 'lamp-row', style: `grid-template-columns: repeat(${happenings.length}, 1fr)` }, ...scenes));
  const slider = h('input', { type: 'range', min: '0', max: String(TICKS - 1), step: '1', class: 'lamp-slider', 'aria-label': 'Vặn thời gian' });
  const draw = () => {
    const day = t / (TICKS - 1);
    time.textContent = clock(t);
    slider.value = String(t);
    slider.setAttribute('aria-valuetext', clock(t));
    sun.style.left = `${8 + day * 78}%`;
    sun.style.top = `${10 + day * day * 52}%`;
    sky.style.setProperty('--dusk', String(day));
    happenings.forEach((x, i) => {
      const a = ACTS[x.act], pic = scenes[i].firstElementChild as HTMLElement;
      const part = Math.min(1, Math.max(0, (t - x.from) / (x.to - x.from)));
      pic.textContent = t < x.from ? a.before : t < x.to ? a.during : a.after;
      pic.style.transform = a.who === 'The ferry' && t >= x.from && t < x.to ? `translateX(${part * 26}px)` : '';
      // how far along the work is, so that "just" and "over half an hour" can be seen, not counted
      scenes[i].style.setProperty('--part', `${part * 100}%`);
    });
  };
  const turn = (to: number) => { if (locked) return; t = Math.min(TICKS - 1, Math.max(0, to)); draw(); moved(t); };
  slider.addEventListener('input', () => turn(Number(slider.value)));
  /** a step for each press, and on and on while it is held */
  const step = (by: number, label: string, text: string) => {
    let timer = 0;
    const stop = () => clearInterval(timer);
    return h('button', { class: 'ghost lamp-step', 'aria-label': label, onclick: () => turn(t + by), onpointerdown: () => { stop(); timer = window.setInterval(() => (b.isConnected ? turn(t + by) : stop()), 260); }, onpointerup: stop, onpointerleave: stop, onpointercancel: stop }, text);
  };
  const b = step(-1, 'Lùi 10 phút', '◀'), f = step(1, 'Tới 10 phút', '▶');
  draw();
  return { sky, slider, back: b, on: f, get t() { return t; }, lock(to = t) { t = to; draw(); locked = true; slider.disabled = true; } };
}

export function lampGame(c: Ctx, m: Modal, day: string, done: Done) {
  const lv = lvOf(c), band = bandOf(lv), rounds = lampRounds(lv), chances = easy(c) ? 3 : 2;
  // `won` counts a second lighting too; `first` only the ones right straight away, and the praise goes by that
  const at = placeOf<{ n: number; won: number; first: number; missed: Missed[] }>(c.save.games, 'lamp') ?? { n: 0, won: 0, first: 0, missed: [] };

  const round = () => {
    const n = at.n;
    if (n >= rounds) return done(`Đèn sáng ${at.won}/${rounds} lần, ${at.first} lần đúng ngay từ lần thắp đầu.${at.first === rounds ? ' Ione: “You can read time like a book!”' : ''}`, at.won * 2 > rounds, at.missed);
    const r = makeLamp(`lamp:${day}:${n}`, band);
    let tries = 0, hinted = false, settled = false;
    const lines = r.claims.map((x) => h('li', {}, lineEl(c, sentence(r, x), () => { hinted = true; }, true)));
    const note = h('div', { class: 'feedback', 'aria-live': 'polite' });
    // a start that is already right would give the round away
    const scene = afternoon(r.happenings, [12, 0, TICKS - 1].find((x) => !r.ok.includes(x))!, () => { lines.forEach((li) => { li.className = ''; }); if (!settled) note.replaceChildren(); });
    tell(m, r.ok[0]);

    const light = () => {
      if (settled) return;
      const t = scene.t, truth = r.claims.map((x) => holds(x.form, r.happenings[x.on], t));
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
      const seen = off && `Lúc ${clock(t)}, ${standing(r, off, t)}.`;
      if (!ok && tries < chances) {
        note.className = 'feedback bad';
        note.replaceChildren(h('strong', {}, `💡 “${sentence(r, off).en}” chưa đúng`), h('div', {}, seen), h('div', { class: 'why' }, WHY[off.form]));
        return;
      }
      settled = true;
      if (ok) { at.won++; if (tries === 1) at.first++; scene.sky.classList.add('lit'); } else at.missed.push({ ...sentence(r, off), why: `${seen} ${WHY[off.form]}` });
      at.n++;
      keepPlace(c.save.games, 'lamp', at);
      c.commit();
      scene.lock(ok ? t : r.ok[0]);
      if (!ok) lines.forEach((li) => { li.className = 'true'; });
      controls.remove();
      note.className = `feedback ${ok ? 'good' : 'bad'}`;
      note.replaceChildren(h('strong', {}, ok ? '🏮 Đèn sáng! Mọi câu cùng đúng.' : `Đèn tự về ${clock(scene.t)}, lúc mọi câu cùng đúng.`),
        h('div', { class: 'why' }, WHY[ok ? r.focus.form : off.form]),
        h('button', { class: 'primary', onclick: round }, 'Tiếp tục →'));
      note.querySelector('button')!.focus();
    };
    const controls = h('div', { class: 'row' }, scene.back, h('button', { class: 'primary', onclick: light }, '🏮 Thắp đèn'), scene.on);
    const forms = new Set(r.claims.map((x) => x.form));
    m.body.replaceChildren(h('div', { class: 'instruction' }, `Buổi chiều ${n + 1}/${rounds}: vặn tới lúc mọi câu cùng đúng`),
      h('ul', { class: 'lamp-claims' }, ...lines),
      // the lamp's own meaning of "just now" is needed only where it is used
      forms.has('just') || forms.has('about') ? h('small', { class: 'hint' }, `Quy ước: ${[forms.has('just') ? '“just” = vừa xong trong 20 phút' : '', forms.has('about') ? '“about to” = trong 20 phút tới' : ''].filter(Boolean).join(', ')}.`) : '',
      scene.sky, scene.slider, controls, note);
  };

  /** One sentence that lights up by itself whenever it is true. */
  const trial = () => {
    const nana = ACTS.findIndex((a) => a.who === 'Nana');
    const r: LampRound = { happenings: [{ act: nana, from: 10, to: 16 }], claims: [{ on: 0, form: 'now' }], ok: [], focus: { on: 0, form: 'now' } };
    const line = h('li', {}, lineEl(c, sentence(r, r.focus)));
    const note = h('div', { class: 'feedback', 'aria-live': 'polite' }, '👆 Kéo thanh dưới tranh sang phải. Câu sẽ sáng lên khi đúng với cảnh.');
    const scene = afternoon(r.happenings, 2, (t) => {
      const ok = holds('now', r.happenings[0], t);
      line.className = ok ? 'true' : '';
      scene.sky.classList.toggle('lit', ok);
      note.className = `feedback ${ok ? 'good' : ''}`;
      note.replaceChildren(h('div', {}, `${clock(t)}: ${standing(r, r.focus, t)}.`), h('div', { class: 'why' }, ok ? '✓ “is making” = đang làm: câu đúng, đèn sáng! Trong ván thật, bạn tự bấm Thắp đèn.' : t < 10 ? 'Câu chưa đúng: vặn tiếp tới lúc đang làm.' : 'Quá rồi: việc đã xong. Vặn lùi lại một chút.'),
        ok ? h('button', { class: 'primary', onclick: round }, 'Vào ván thật →') : '');
    });
    m.body.replaceChildren(trialHead(round), h('ul', { class: 'lamp-claims' }, line), scene.sky, scene.slider, h('div', { class: 'row' }, scene.back, scene.on), note);
  };
  if (!at.n && needsTrial(c, 'lamp')) trial(); else round();
}
