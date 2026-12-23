/** The ferry gate, played at the dock's edge: rules on the post, six people in line. */
import { CARRY_VI, TOP_VI, type Traveller } from '../content/gate';
import { LEVELS } from '../content/types';
import { blame, correct, makeShift, mistake, stoppedBy, TRIPS } from '../game/gate';
import { firstToday, keepPlace, placeOf } from '../game/daily';
import { applyAttempt } from '../game/rules';
import { sfx } from '../audio/audio';
import type { Missed } from './activity';
import { h, type Modal } from './dom';
import { lineEl, viMode, type Ctx } from './context';
import { needsTrial, trialHead } from './howto';
import { easy, lvOf, tell, type Done } from './round';

const SHIRT = { red: '#d9513f', blue: '#3f7fd0', green: '#3f9a57', yellow: '#e0b23a' };
const SKIN = ['#f2c49b', '#c98d63', '#8a5a3c'];

function person(v: Traveller, i: number) {
  const held = { bag: '<path d="M44 44h13v13H44z" fill="#8a5a2b"/><path d="M47 44a3.5 4 0 0 1 7 0" fill="none" stroke="#8a5a2b" stroke-width="2"/>',
    box: '<path d="M42 42h16v15H42z" fill="#d8a657" stroke="#8a6a2f" stroke-width="1.5"/><path d="M50 42v15" stroke="#8a6a2f" stroke-width="1.5"/>',
    fish: '<ellipse cx="50" cy="50" rx="8" ry="5" fill="#7fa6b8"/><path d="M57 50l6-5v10z" fill="#7fa6b8"/><circle cx="46" cy="49" r="1.2" fill="#22324a"/>',
    basket: '<path d="M42 47h16l-2 10H44z" fill="#c9a26b" stroke="#8a6a2f" stroke-width="1.5"/><path d="M44 47a6 7 0 0 1 12 0" fill="none" stroke="#8a6a2f" stroke-width="1.5"/>' };
  const box = h('span', { class: 'store-pic', 'aria-hidden': 'true' });
  // fixed drawings from this file, never player text
  box.innerHTML = `<svg viewBox="0 0 66 72" width="62" height="68"><path d="M22 52h7v17h-7zM33 52h7v17h-7z" fill="#46506a"/><rect x="17" y="30" width="28" height="25" rx="7" fill="${SHIRT[v.top]}"/>
    <circle cx="31" cy="20" r="10" fill="${SKIN[i % 3]}"/><circle cx="27.5" cy="20" r="1.3" fill="#22324a"/><circle cx="34.5" cy="20" r="1.3" fill="#22324a"/>
    ${v.hat ? '<path d="M15 14h32v3H15z" fill="#5b4a36"/><path d="M22 5h18v10H22z" fill="#7a6246"/>' : '<path d="M21 17a10 9 0 0 1 20 0z" fill="#3b2a20"/>'}
    ${v.carry ? held[v.carry] : ''}${v.ticket ? '<rect x="3" y="36" width="13" height="9" rx="1.5" fill="#ffe08a" stroke="#b7860b"/>' : ''}</svg>`;
  return box;
}

/** From A1 the people are labelled in English too: short words the rules themselves use. */
const describe = (v: Traveller, english: boolean) => (english
  ? [`${v.top} shirt`, v.hat ? 'hat' : '', v.carry ?? '', v.ticket ? 'ticket' : 'no ticket']
  : [`áo ${TOP_VI[v.top]}`, v.hat ? 'có mũ' : '', v.carry ? `mang ${CARRY_VI[v.carry]}` : '', v.ticket ? 'có vé' : 'không vé']).filter(Boolean).join(', ');

export const gateBand = (lv: number) => Math.min(4, lv);

export function gateGame(c: Ctx, m: Modal, day: string, done: Done) {
  const band = gateBand(lvOf(c)), chances = easy(c) ? 3 : 2;
  const trips = makeShift(day, band);
  const at = placeOf<{ n: number; served: number; clean: number; missed: Missed[] }>(c.save.games, 'gate') ?? { n: 0, served: 0, clean: 0, missed: [] };
  // up to A1 the people are described in both languages
  const label = (v: Traveller) => [h('small', {}, describe(v, band > 0)), band === 1 && viMode(c) === 'show' ? h('small', { class: 'vi' }, describe(v, false)) : ''];

  const trip = () => {
    const n = at.n;
    if (n >= TRIPS) return done(`${at.served}/${TRIPS} chuyến phà đi đúng người.${at.clean === TRIPS ? ' Marlo kéo còi: “Not a single mistake!”' : ''}`, at.served >= 3, at.missed);
    const g = trips[n];
    const picked = g.queue.map(() => false);
    let tries = 0, hinted = false, settled = false, marked = -1;
    const note = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const line = h('div', { class: 'cards store' });

    const open = () => {
      const ok = correct(g, picked);
      tries++;
      if (tries === 1) {
        const rule = ok ? g.rules.at(-1)! : blame(g, picked);
        if (firstToday(c.save.games, `gate:${n}`)) applyAttempt(c.save, {
          id: `gate:${rule.point}`, level: LEVELS[band], skill: 'reading', ok, hinted, point: rule.point,
          given: g.queue.filter((_, i) => picked[i]).map((v) => describe(v, true)).join(' · ') || 'không ai', expected: rule.en });
        c.commit();
      }
      (ok ? sfx.good : sfx.bad)();
      const slip = ok ? null : mistake(g, picked)!;
      marked = slip?.who ?? -1;
      if (ok || tries >= chances) {
        settled = true;
        if (ok) { at.served++; if (tries === 1) at.clean++; } else at.missed.push({ en: slip!.rule.en, vi: slip!.rule.vi });
        at.n++;
        keepPlace(c.save.games, 'gate', at);
        c.commit();
        note.className = `feedback ${ok ? 'good' : 'bad'}`;
        note.replaceChildren(h('strong', {}, ok ? '⛴️ Đúng người rồi, phà chạy!' : '⛴️ Phà vẫn chạy. Xem luật nào giữ ai lại nhé'),
          ok ? '' : h('div', { class: 'why' }, ...g.rules.map((r, i) => h('div', {}, `Luật ${i + 1}: ${r.vi}`))),
          h('button', { class: 'primary', onclick: trip }, 'Tiếp tục →'));
        draw();
        return void note.querySelector('button')!.focus();
      }
      const { who, rule } = slip!, off = picked.filter((x, i) => x !== g.answer[i]).length, nth = g.rules.indexOf(rule) + 1;
      draw();
      note.className = 'feedback bad';
      note.replaceChildren(h('strong', {}, `💡 ${off} người chưa đúng chỗ. Xem người số ${who + 1} (${describe(g.queue[who], false)}).`),
        h('div', {}, slip!.let ? `Bạn cho lên, nhưng luật ${nth} giữ người này lại: ` : `Bạn để người này ở lại, nhưng không luật nào cấm. Đọc lại luật ${nth}: `, h('b', {}, `“${rule.en}”`)));
    };

    const give = h('button', { class: 'primary store-give', onclick: open }, '');
    const draw = () => {
      line.replaceChildren(...g.queue.map((v, i) => h('button', {
        class: `card${settled ? (g.answer[i] ? ' solved' : '') : picked[i] ? ' picked' : ''}${i === marked ? ' marked' : ''}`, 'aria-pressed': String(picked[i]), disabled: settled,
        onclick: () => { picked[i] = !picked[i]; draw(); },
      }, h('b', { class: 'nth' }, String(i + 1)), person(v, i), ...label(v), settled && !g.answer[i] ? h('small', { class: 'gate-stop' }, `✋ ${stoppedBy(g, i).map((r) => `luật ${g.rules.indexOf(r) + 1}`).join(', ')}`) : '')));
      give.hidden = settled;
      give.textContent = `Mở cổng (còn ${chances - tries} lần)`;
    };
    draw();
    tell(m, g.answer);
    m.body.replaceChildren(h('div', { class: 'instruction' }, `Chuyến ${n + 1}/${TRIPS}: chạm mọi người được lên phà`),
      h('ol', { class: 'gate-rules' }, ...g.rules.map((r) => h('li', {}, lineEl(c, { en: r.en, vi: r.vi }, () => { hinted = true; }, true)))),
      line, give, note);
  };

  /** Three people and one rule, judged one by one as they are touched. */
  const trial = () => {
    const queue: Traveller[] = [{ top: 'blue', hat: false, carry: null, ticket: true }, { top: 'red', hat: true, carry: 'bag', ticket: true }, { top: 'green', hat: false, carry: 'fish', ticket: false }];
    const on = new Set<number>();
    const note = h('div', { class: 'feedback', 'aria-live': 'polite' }, 'Chạm vào từng người bạn nghĩ là được lên.'), line = h('div', { class: 'cards store' });
    const touch = (i: number) => {
      const ok = !queue[i].hat;
      (ok ? sfx.good : sfx.count)();
      if (ok) on.add(i);
      draw();
      note.className = `feedback ${ok ? 'good' : ''}`;
      note.replaceChildren(h('div', {}, ok ? '✓ Người này không đội mũ → được lên.' : '✋ Người này đội mũ. Luật nói “No hats” → ở lại.'),
        on.size === 2 ? h('div', { class: 'why' }, 'Đủ người rồi. Trong ván thật, chọn xong thì bấm Mở cổng.') : h('div', { class: 'why' }, 'Còn một người nữa được lên.'),
        on.size === 2 ? h('button', { class: 'primary', onclick: trip }, 'Vào ca trực →') : '');
      if (!on.size) note.lastElementChild!.textContent = 'Có hai người được lên.';
    };
    const draw = () => line.replaceChildren(...queue.map((v, i) => h('button', { class: `card${on.has(i) ? ' solved' : ''}`, onclick: () => touch(i) }, h('b', { class: 'nth' }, String(i + 1)), person(v, i), h('small', {}, describe(v, false)))));
    draw();
    m.body.replaceChildren(trialHead(trip), h('div', { class: 'instruction' }, 'Luật hôm nay:'), lineEl(c, { en: 'No hats, please.', vi: 'Xin đừng đội mũ.' }), line, note);
    if (viMode(c) !== 'show') (m.body.querySelector('.line .vi') as HTMLElement).hidden = false;
  };
  if (!at.n && needsTrial(c, 'gate')) trial(); else trip();
}
