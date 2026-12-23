/** "Đua thuyền Tiếng Vọng": the screens and controls round the race on the water (world/race.ts, game/race.ts). */
import './race.css';
import type { World } from '../world/world';
import { progress, RaceScene, WAY_COLOURS } from '../world/race';
import { BANDS, bandOf, goals, keepBest, LAPS, paidFrom, Race, rightNeeded, TOTAL, usable, wayOf, type Band, type RaceEvent } from '../game/race';
import { applyAttempt } from '../game/rules';
import { easeOf, firstToday } from '../game/daily';
import { pickWords } from '../learning/pick';
import { levelIndex } from '../learning/proficiency';
import { canSpeak, sfx } from '../audio/audio';
import { clamp } from '../core/util';
import { finish, today } from './daily';
import { h, modal } from './dom';
import { easeRow } from './howto';
import { level, speak, speakButton, type Ctx } from './context';
import { WEARABLE } from './panels';

const clockText = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
const fineText = (ms: number) => `${clockText(ms)},${Math.floor(ms / 100) % 10}`;
const secondsText = (ms: number) => (Math.abs(ms) / 1000).toFixed(1).replace('.', ',');
const BAND_VI: Record<Band, string> = { picture: 'Nghe từ, chọn hình', word: 'Nghe từ dễ nhầm', sentence: 'Nghe cả câu' };

let open = false;
const touch = matchMedia('(pointer: coarse)').matches;

export function raceGame(own: Ctx, world: World) {
  if (open) return;
  open = true;
  // the shift lives in this copy only: nothing outside the race sees the player at another level
  const c: Ctx = { ...own, shift: easeOf('race') };
  const lv = level(c), band = bandOf(lv), rules = BANDS[band];
  const newRace = (trial = false) => {
    today(c);
    // words a complete beginner has never met start with the very first ones
    const fit = usable(band), start = band === 'picture' ? (id: string, at: string) => !!c.save.cards[id] || at === 'PreA1' : () => true;
    const words = pickWords(c.save, c.words, lv, rules.gates, { fit: (w) => fit(w) && start(w.id, w.level) && (levelIndex(lv) < 4 || levelIndex(w.level) >= 2) });
    return new Race({ words, pool: c.words, band, voice: canSpeak(), best: trial ? null : c.save.race.best[band] ?? null, trial });
  };

  const pet = WEARABLE.find((s) => s.slot === 'pet' && c.save.owned.includes(`wear:${s.id}`))?.value ?? '#45c4b0';
  /** the race to come: drawn early, so that its new words can be heard before they fly past */
  let ahead = newRace();
  const scene = world.setStage((s) => new RaceScene(s, ahead, c.save.look, pet))!;
  const trial = () => !!scene.race.opts.trial;
  const newWords = () => {
    const list = ahead.opts.words.filter((w) => !c.save.cards[w.id]);
    return list.length ? h('div', { class: 'race-new' }, h('b', {}, `👂 Nghe trước ${list.length} từ mới của lượt này`),
      ...list.map((w) => h('button', { class: 'ghost small', onclick: () => speak(c, w.en) }, `🔊 ${w.icon} ${w.en}`, h('small', {}, w.vi)))) : '';
  };
  const m = modal('🚤 Đua thuyền Tiếng Vọng', { closable: false });
  m.el.classList.add('race');

  // ---------- what is on the water's edge ----------

  const clock = h('div', { class: 'race-clock' });
  const done = h('i'), me = h('span', {}, '🚤'), rival = h('span', { class: 'ghost' }, '🚤');
  const line = h('div', { class: 'race-line', 'aria-hidden': 'true' }, done, ...Array.from({ length: LAPS - 1 }, (_, i) => h('b', { style: `left:${((i + 1) / LAPS) * 100}%` })), rival, me);
  const near = h('i');
  const ask = h('div', { class: 'race-ask', 'aria-live': 'polite', hidden: true });
  const flash = h('div', { class: 'race-flash', 'aria-live': 'polite' });
  const count = h('div', { class: 'race-count' });
  const turbo = h('button', { class: 'race-turbo', 'aria-label': 'Tăng tốc' }, h('span', {}, '🔥'), 'Turbo');
  const knob = h('i'), stick = h('div', { class: 'race-stick', 'aria-hidden': 'true' }, knob);
  const sea = h('div', { class: 'race-sea' });
  const hud = h('div', { class: 'race-hud' }, sea, h('div', { class: 'race-top' }, clock, line, h('button', { class: 'race-pause', 'aria-label': 'Tạm dừng', onclick: () => pause() }, 'II')),
    h('div', { class: 'race-mid' }, ask, flash), count, stick, turbo);
  m.el.prepend(hud);
  let ways: HTMLElement[] = [];
  let flashTimer = 0;
  const show = (kind: 'good' | 'bad' | '', ...what: (Node | string)[]) => {
    clearTimeout(flashTimer);
    flash.className = `race-flash ${kind}`;
    flash.replaceChildren(...what);
    // restart the little pop even when two of the same kind follow each other
    flash.style.animation = 'none';
    void flash.offsetWidth;
    flash.style.animation = '';
    flashTimer = window.setTimeout(() => flash.replaceChildren(), 2300);
  };

  // ---------- helm: keys, or a thumb anywhere on the water ----------

  const keys = new Set<string>();
  let drag: { id: number; x: number; y: number; dx: number; dy: number } | null = null;
  let pushing = false;
  /** turbo set going by a short tap: it runs on without a finger until it is spent or tapped again */
  let latched = false, pushedAt = 0;
  const letGo = () => {
    keys.clear();
    drag = null;
    pushing = latched = false;
    stick.classList.remove('held');
    stick.style.cssText = knob.style.cssText = '';
  };
  const has = (...k: string[]) => k.some((x) => keys.has(x));
  const steerNow = () => {
    const key = Number(has('KeyD', 'ArrowRight')) - Number(has('KeyA', 'ArrowLeft'));
    scene.helm.steer = clamp(key + (drag ? drag.dx / 46 : 0), -1, 1);
    scene.helm.brake = has('KeyS', 'ArrowDown') || (!!drag && drag.dy > 48 && drag.dy > Math.abs(drag.dx));
    if (scene.race.boat.turbo <= 0) latched = false;
    scene.helm.turbo = pushing || latched || has('Space', 'KeyW', 'ArrowUp', 'ShiftLeft');
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.type === 'keyup') { keys.delete(e.code); return; }
    if (!m.el.classList.contains('sailing')) { if (e.code === 'Escape' && !e.repeat) { e.stopPropagation(); leave(); } return; }
    if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) return pause();
    if (e.code === 'KeyR' && !e.repeat) return again();
    if (/^(Arrow|Space|Key[WASD]$|ShiftLeft)/.test(e.code)) { keys.add(e.code); e.preventDefault(); }
  };
  const away = () => { letGo(); pause(); };
  const hidden = () => { if (document.hidden) away(); };
  addEventListener('keydown', onKey, true);
  addEventListener('keyup', onKey, true);
  addEventListener('blur', letGo);
  document.addEventListener('visibilitychange', hidden);
  sea.addEventListener('pointerdown', (e) => {
    if (drag) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    sea.setPointerCapture(e.pointerId);
    // the stick jumps under the thumb, wherever that is
    stick.classList.add('held');
    stick.style.cssText = `left:${clamp(e.clientX - 52, 4, innerWidth - 108)}px;bottom:auto;top:${clamp(e.clientY - 52, 4, innerHeight - 108)}px`;
  });
  sea.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId) return;
    drag.dx = e.clientX - drag.x;
    drag.dy = e.clientY - drag.y;
    // the origin follows a thumb that wanders off, so turning back is always immediate
    if (Math.abs(drag.dx) > 60) { drag.x += drag.dx - Math.sign(drag.dx) * 60; drag.dx = Math.sign(drag.dx) * 60; }
    knob.style.transform = `translate(${clamp(drag.dx, -44, 44)}px, ${clamp(drag.dy, -30, 44)}px)`;
  });
  for (const type of ['pointerup', 'pointercancel']) sea.addEventListener(type, (e) => {
    if (drag?.id !== (e as PointerEvent).pointerId) return;
    drag = null;
    stick.classList.remove('held');
    stick.style.cssText = knob.style.cssText = '';
  });
  turbo.addEventListener('pointerdown', (e) => { pushing = !latched; latched = false; pushedAt = performance.now(); turbo.setPointerCapture(e.pointerId); });
  turbo.addEventListener('pointerup', () => { latched = pushing && performance.now() - pushedAt < 280; });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) turbo.addEventListener(type, () => (pushing = false));
  turbo.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---------- the question ahead ----------

  let repeated = false;
  const again = () => { const q = scene.race.question; if (q?.say) speak(c, q.say); };

  const onEvent = (e: RaceEvent) => {
    if (e.type === 'ask') {
      const q = e.question, colours = WAY_COLOURS[q.choices.length];
      repeated = false;
      ways = q.choices.map((x, i) => h('div', { style: `--way:${colours[i]}`, 'data-ok': import.meta.env.DEV ? String(x.ok) : null }, x.icon ? h('span', { class: 'pic' }, x.icon) : x.label));
      ask.replaceChildren(
        h('div', { class: 'race-task' }, q.say ? h('button', { class: 'speak', 'aria-label': 'Nghe lại', onclick: again }, '🔊') : null, h('span', {}, q.task)),
        q.text ? h('div', { class: 'race-text' }, q.text) : '',
        h('div', { class: 'race-ways' }, ...ways), h('div', { class: 'race-near' }, near));
      ask.hidden = false;
      again();
      if (trial()) show('', [touch ? '👆 Kéo ngón tay để lái theo ngọc vàng' : '⌨️ Bấm A D để lái theo ngọc vàng', '👂 Nghe rồi lái vào ô đúng.', touch ? '🔥 Chạm Turbo để vọt lên!' : '🔥 Giữ phím cách để vọt lên!'][scene.race.gate]);
    } else if (e.type === 'gate') {
      ask.hidden = true;
      const { word } = e.question, chosen = c.words.find((w) => w.id === e.question.choices[e.way].id);
      const two = e.question.choices.length === 2;
      if (!trial() && !e.again && firstToday(c.save.games, `${e.question.skill}:${word.id}`)) {
        applyAttempt(c.save, {
          id: word.id, level: word.level, skill: e.question.skill, ok: e.ok, where: 'race', given: chosen?.en, expected: word.en,
          // one in two is too easy to guess to say anything about ability, and a slip of the helm says nothing either
          hinted: two, noEvidence: e.close,
        });
      }
      const split = e.delta === null ? '' : h('small', {}, `${e.delta <= 0 ? '▲ nhanh hơn' : '▼ chậm hơn'} kỷ lục ${secondsText(e.delta)} giây`);
      const what = `${word.icon} ${word.en} = ${word.vi}`;
      if (e.ok) { sfx.good(); show('good', e.streak > 1 ? `✨ ${what} · x${e.streak}` : `✨ ${what}`, split); }
      else { sfx.bad(); show('bad', ...(chosen ? [h('small', {}, `Bạn vào ô ${chosen.en} = ${chosen.vi}`)] : []), `Đúng là: ${what}`, split); if (canSpeak()) speak(c, word.en); }
    } else if (e.type === 'pearl') sfx.pearl();
    else if (e.type === 'rock' || e.type === 'edge') sfx.bump();
    else if (e.type === 'lap') show('', '🏁 Vòng cuối! Nhanh hơn nào!');
    else if (e.type === 'finish' || e.type === 'timeout') over();
  };
  scene.onEvent = onEvent;

  let last = '';
  let drawn = 0;
  const draw = () => {
    if (!open) return;
    drawn = requestAnimationFrame(draw);
    if (!m.el.classList.contains('sailing')) return;
    steerNow();
    const race = scene.race, b = race.boat;
    const text = clockText(race.time * 1000);
    if (text !== last) { clock.textContent = last = text; clock.classList.toggle('late', !trial() && race.time > rules.limit - 15); }
    const at = progress(race) * 100, g = race.ghost();
    line.classList.toggle('trial', trial());
    done.style.width = me.style.left = `${at}%`;
    rival.hidden = g === null;
    if (g !== null) rival.style.left = `${clamp(g / TOTAL, 0, 1) * 100}%`;
    turbo.style.setProperty('--full', b.turbo.toFixed(2));
    turbo.classList.toggle('on', b.turboOn);
    turbo.classList.toggle('empty', b.turbo < 0.03);
    if (race.question) {
      const from = race.gateS - b.s, k = clamp(from / (race.cruise * rules.lead), 0, 1), way = wayOf(b.lat, ways.length);
      near.style.width = `${k * 100}%`;
      ways.forEach((w, i) => w.classList.toggle('at', i === way));
      // said once more on the run up, when there is time for it
      if (!repeated && k < 0.5 && band !== 'sentence' && scene.running) { repeated = true; again(); }
    }
  };
  draw();

  // ---------- before, during and after ----------

  const timers = new Set<number>();
  const later = (f: () => void, ms: number) => { const id = window.setTimeout(() => { timers.delete(id); f(); }, ms); timers.add(id); };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };

  let counting = false;
  function countdown() {
    letGo();
    scene.showOff = false;
    ask.hidden = true;
    clearTimeout(flashTimer);
    flash.replaceChildren();
    m.el.classList.add('sailing');
    (document.activeElement as HTMLElement | null)?.blur();
    counting = true;
    const beats = ['3', '2', '1', 'Go!'];
    beats.forEach((text, i) => later(() => {
      count.textContent = text;
      count.classList.remove('beat');
      void count.offsetWidth;
      count.classList.add('beat');
      if (i < 3) return sfx.count();
      sfx.go();
      counting = false;
      scene.running = true;
      if (document.hidden) pause();
    }, i * 750));
    later(() => (count.textContent = ''), 3 * 750 + 700);
  }

  const start = () => {
    // the one waiting if it has not been sailed yet, or another
    if (ahead.time || ahead.over) ahead = newRace();
    scene.restart(ahead);
    countdown();
  };
  const tryOut = () => { scene.restart(newRace(true)); countdown(); };

  function pause() {
    if ((!scene.running && !counting) || scene.race.over) return;
    const waiting = counting;
    counting = scene.running = false;
    if (waiting) { clearTimers(); count.textContent = ''; }
    letGo();
    m.el.classList.remove('sailing');
    m.body.replaceChildren(
      h('p', { class: 'prompt' }, '⏸ Tạm dừng'),
      h('button', { class: 'primary', onclick: () => { if (waiting) return countdown(); m.el.classList.add('sailing'); (document.activeElement as HTMLElement | null)?.blur(); scene.running = true; again(); } }, 'Đua tiếp'),
      h('div', { class: 'row' }, h('button', { class: 'ghost', onclick: trial() ? tryOut : start }, trial() ? '↺ Tập lại' : '↺ Đua lại từ đầu'), h('button', { class: 'ghost', onclick: leave }, 'Về bến')));
    m.body.querySelector('button')!.focus();
  }

  /** The trial run is over: nothing is counted, and the real race is one press away. */
  function tried() {
    const r = scene.race.result();
    sfx.good();
    ask.hidden = true;
    show('good', '🏁 Tập xong!');
    later(() => {
      scene.showOff = true;
      m.el.classList.remove('sailing');
      m.body.replaceChildren(h('p', { class: 'prompt' }, r.right === r.gates ? '🎉 Bạn lái được rồi!' : '👍 Tập xong rồi!'),
        h('p', {}, `Bạn vào đúng ${r.right}/${r.gates} cổng. Giờ đua thật: ${LAPS} vòng, có đá ngầm. Đúng ít nhất ${paidFrom(band)}/${rules.gates} cổng thì được thưởng xu.`),
        h('div', { class: 'row' }, h('button', { class: 'primary big', onclick: start }, 'Xuất phát'), h('button', { class: 'ghost', onclick: tryOut }, '↺ Tập lại'), h('button', { class: 'ghost', onclick: leave }, 'Về bến')),
        newWords());
      m.body.scrollTop = 0;
      m.body.querySelector<HTMLElement>('.primary')!.focus({ preventScroll: true });
    }, 1300);
  }

  function over() {
    if (trial()) return tried();
    const race = scene.race, r = race.result();
    const old = c.save.race.best[band]?.ms ?? null;
    const record = keepBest(c.save.race.best, band, r);
    c.save.race.runs++;
    // a boat that drifts home has not listened: no pay yet, and the day's reward is still there for the next race
    const earned = r.finished && r.right >= paidFrom(band), paidBefore = c.save.games.done.includes('race');
    const pay = earned ? finish(c, 'race') : 0;
    r.finished ? sfx.quest() : sfx.bad();
    ask.hidden = true;
    show(r.finished ? 'good' : 'bad', r.finished ? '🏁 Về đích!' : '⏰ Hết giờ!');
    ahead = newRace();
    c.commit();
    later(() => {
      scene.showOff = true;
      m.el.classList.remove('sailing');
      const g = goals(band, r.finished, r.ms, r.right);
      const goal = (ok: boolean, text: string) => h('li', {}, `${ok ? '⭐' : '☆'} ${text}`);
      m.body.replaceChildren(
        h('div', { class: 'race-stars', role: 'img', 'aria-label': `${r.stars} trên 3 sao` }, ...[1, 2, 3].map((n) => h('i', { class: n <= r.stars ? 'on' : '' }, '★'))),
        h('div', { class: 'race-time' }, r.finished ? fineText(r.ms) : 'Hết giờ mất rồi',
          h('small', {}, !r.finished ? `Đi được ${Math.round(progress(race) * 100)}% đường đua. Nhặt ngọc để có Turbo nhé.`
            : record ? (old ? `🏅 Kỷ lục mới! Nhanh hơn ${secondsText(old - r.ms)} giây` : '🏅 Kỷ lục đầu tiên của bạn') : `Kỷ lục ${fineText(old!)} · chậm hơn ${secondsText(r.ms - old!)} giây`)),
        h('ul', { class: 'race-goals' }, goal(g.home, 'Về đích'), goal(g.ears, `Đúng ít nhất ${rightNeeded(band)}/${r.gates} cổng (bạn: ${r.right})`), goal(g.speed, `Dưới ${clockText(rules.par * 1000)}, đúng từ ${paidFrom(band)} cổng`)),
        pay ? h('p', { class: 'instruction' }, `🎲 +${pay} 🪙`) : earned || paidBefore ? '' : h('p', { class: 'instruction' }, `Về đích và đúng ít nhất ${paidFrom(band)}/${r.gates} cổng thì được thưởng xu. Đua lại nhé!`),
        h('div', { class: 'row' }, h('button', { class: 'primary', onclick: start }, '↺ Đua lại'), h('button', { class: 'ghost', onclick: leave }, 'Về bến')),
        r.missed.length ? h('div', { class: 'race-missed' }, h('b', {}, 'Nghe lại những từ đã trượt'),
          ...r.missed.map((w) => h('div', {}, speakButton(c, w.en), h('b', {}, w.en), h('span', { class: 'vi' }, w.vi)))) : '', newWords());
      m.body.scrollTop = 0;
      m.body.querySelector<HTMLElement>('.primary')!.focus({ preventScroll: true });
    }, 1700);
  }

  function leave() {
    if (!open) return;
    open = false;
    clearTimers();
    clearTimeout(flashTimer);
    cancelAnimationFrame(drawn);
    removeEventListener('keydown', onKey, true);
    removeEventListener('keyup', onKey, true);
    removeEventListener('blur', letGo);
    document.removeEventListener('visibilitychange', hidden);
    world.setStage(null);
    scene.dispose();
    m.close();
    c.commit();
  }

  const best = c.save.race.best[band];
  const first = !c.save.race.runs;
  const how = () => h('ul', { class: 'race-how' },
      h('li', {}, h('span', {}, '👂'), h('span', {}, canSpeak() ? `${BAND_VI[band]}, rồi lái qua cổng đúng để tăng tốc.` : 'Đọc chữ trên màn hình, rồi lái qua cổng đúng để tăng tốc.')),
      h('li', {}, h('span', {}, touch ? '👆' : '⌨️'), h('span', {}, touch ? 'Kéo ngón tay sang trái, phải để lái. Kéo xuống để phanh.' : 'A D hoặc ← → để lái, S để phanh.')),
      h('li', {}, h('span', {}, '🔥'), h('span', {}, `Nhặt ngọc vàng rồi ${touch ? 'chạm nút Turbo' : 'giữ phím cách'} để vọt lên. Né đá ngầm!`)));
  // another difficulty is another set of words: the race is laid out afresh
  const ease = easeRow(own, 'race');
  ease.addEventListener('click', () => { if (easeOf('race') !== (c.shift ?? 0)) { leave(); raceGame(own, world); } });
  m.body.replaceChildren(
    how(), ease,
    h('div', { class: 'race-time' }, h('small', {}, best ? `🏅 Kỷ lục ${fineText(best.ms)} · ${'★'.repeat(best.stars)}${'☆'.repeat(3 - best.stars)}. Thuyền mờ là lượt ấy.` : `Hai vòng quanh đảo. Về trước ${clockText(rules.limit * 1000)} là tới đích; dưới ${clockText(rules.par * 1000)} được thêm một sao.`)),
    h('div', { class: 'row wrap' },
      first ? h('button', { class: 'primary big', onclick: tryOut }, '🎓 Tập lái 3 cổng') : null,
      h('button', { class: first ? 'ghost' : 'primary big', onclick: start }, first ? 'Xuất phát luôn' : 'Xuất phát'),
      first ? null : h('button', { class: 'ghost', onclick: tryOut }, 'Tập lái'),
      h('button', { class: 'ghost', onclick: leave }, 'Về bến')),
    newWords());
  m.body.querySelector<HTMLElement>('.primary')!.focus({ preventScroll: true });
  if (import.meta.env.DEV) Object.assign(window, { __race: { scene, clear: clearTimers } });
}
