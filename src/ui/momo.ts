/** Tell Momo what to do in your own English and watch it done to the letter. */
import { answered, gaps, GRASS, makeTask, model, modelVi, parse, perform, PLACES, placeVi, PREP_VI, solved, type Gap, type Order, type Prep, type Spot, type Task, type Yard } from '../game/momo';
import { firstToday, keepPlace, placeOf } from '../game/daily';
import { applyAttempt } from '../game/rules';
import { sfx } from '../audio/audio';
import type { Missed } from './activity';
import { onEnter, h, type Modal } from './dom';
import { speak, speakButton, viMode, type Ctx } from './context';
import { needsTrial, trialHead } from './howto';
import { lvOf, tell, type Done } from './round';

export const MOMO_TASKS = 3;
export const momoBand = (lv: number) => (lv <= 1 ? 0 : lv === 2 ? 1 : lv === 3 ? 2 : 3);
const PREPS: Prep[] = ['in', 'on', 'under', 'behind', 'next to'];

/** No picture character is a well, and a bucket would teach the wrong word. */
function placePicture(id: string) {
  const box = h('span', { class: 'momo-spot', 'aria-hidden': 'true' });
  // a fixed drawing from this file, never player text
  if (id === 'well') box.innerHTML = '<svg viewBox="0 0 44 44" width="38" height="38"><path d="M4 15 22 3l18 12z" fill="#b4472f"/><path d="M9 15h4v14H9zM31 15h4v14h-4z" fill="#7a5836"/><path d="M11 18h22" stroke="#7a5836" stroke-width="2.5"/><path d="M22 18v7" stroke="#46506a" stroke-width="1.6"/><path d="M6 28h32v13a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="#9aa0a8"/><ellipse cx="22" cy="28" rx="16" ry="4.5" fill="#2f6f9c" stroke="#7c828b" stroke-width="2.5"/><path d="M6 35h32M14 31v4M26 31v4M20 35v8M32 35v8" stroke="#7c828b" stroke-width="1.4" fill="none"/></svg>';
  else box.textContent = PLACES.find((p) => p.id === id)!.icon;
  return box;
}

export function momoPicture(things: Yard['things'], at: Record<string, Spot | undefined>, momo: string | null | undefined, places: readonly string[] = PLACES.map((p) => p.id)) {
  return h('div', { class: 'momo-yard', style: `grid-template-columns: repeat(${places.length}, 1fr)` }, ...PLACES.filter((p) => places.includes(p.id)).map((p) => h('div', { class: 'momo-place' },
    placePicture(p.id),
    ...things.flatMap((t) => { const a = at[t.id]; return typeof a === 'object' && a.place === p.id ? [h('span', { class: `momo-thing ${a.prep.replace(' ', '-')}`, title: t.id }, t.icon)] : []; }),
    momo === p.id ? h('span', { class: 'momo-bird' }, '🦜') : '',
    h('small', {}, p.id))));
}

const where = (at: Spot) => (at === 'ground' ? 'nằm trên cỏ' : at === 'held' ? 'Momo đang cầm' : `${PREP_VI[at.prep]} ${placeVi(at.place)}`);
interface Clause { thing?: string; prep?: Prep; place?: string }

export function momoGame(c: Ctx, m: Modal, day: string, done: Done) {
  const lv = lvOf(c), band = momoBand(lv);
  const at = placeOf<{ n: number; stars: number; missed: Missed[] }>(c.save.games, 'momo') ?? { n: 0, stars: 0, missed: [] };
  const show = viMode(c) === 'show';
  // whichever way of answering the player picks stays picked for the next task
  let tiles = band === 0;

  /** A sentence laid in boxes: each box offers only the words that can stand there. */
  const boxes = (task: Task, yard: () => Yard, most: number, say: (text: string) => void) => {
    let clauses: Clause[] = [{}];
    let on: [number, keyof Clause] = [0, 'thing'];
    const area = h('div', { class: 'momo-boxes' });
    const next = () => { for (const [i, k] of clauses.entries()) for (const slot of ['thing', 'prep', 'place'] as const) if (!k[slot]) return void (on = [i, slot]); };
    const text = () => `${clauses.map((k, i) => `${i ? ' and put' : 'Put'} the ${k.thing} ${k.prep} the ${k.place}`).join('')}.`;
    /** a sentence Momo could not follow stays in its boxes, so that one of them can be changed */
    const clear = () => { clauses = [{}]; on = [0, 'thing']; };
    const draw = () => {
      const [ci, slot] = on, full = clauses.every((k) => k.thing && k.prep && k.place);
      const pick = (value: string) => { clauses[ci] = { ...clauses[ci], [slot]: value }; next(); draw(); };
      const word = (value: string, en: string, vi: string, icon = '') => h('button', { class: `ghost momo-word${clauses[ci][slot] === value ? ' picked' : ''}`, onclick: () => pick(value) }, `${icon} ${en}`.trim(), show ? h('small', { class: 'vi' }, vi) : '');
      const out = Object.values(yard().at).some((a) => a !== 'ground');
      const words = slot === 'thing' ? task.yard.things.map((t) => word(t.id, `the ${t.id}`, t.vi, t.icon))
        : slot === 'prep' ? PREPS.map((p) => word(p, p, PREP_VI[p]))
        : [...PLACES.map((p) => word(p.id, `the ${p.id}`, p.vi)), ...(out ? [word(GRASS, 'the grass', 'bãi cỏ')] : [])];
      area.replaceChildren(
        h('div', { class: 'momo-line' }, ...clauses.flatMap((k, i) => [h('b', {}, i ? 'and put' : 'Put'), ...(['thing', 'prep', 'place'] as const).map((s) =>
          h('button', { class: `momo-slot${ci === i && slot === s && !full ? ' on' : ''}${k[s] ? '' : ' empty'}`, 'aria-label': { thing: 'Vật nào', prep: 'Ở vị trí nào', place: 'Chỗ nào' }[s], onclick: () => { clauses[i] = { ...clauses[i], [s]: undefined }; on = [i, s]; draw(); } },
            k[s] ? (s === 'prep' ? k[s] : `the ${k[s]}`) : { thing: 'vật gì?', prep: 'ở đâu?', place: 'chỗ nào?' }[s]))])),
        full ? h('div', { class: 'row wrap' }, h('button', { class: 'primary', onclick: () => { say(text()); } }, 'Nói với Momo'),
          clauses.length < most ? h('button', { class: 'ghost', onclick: () => { clauses.push({}); next(); draw(); } }, '➕ và một việc nữa') : '') : h('div', { class: 'row chips' }, ...words));
    };
    draw();
    return { area, draw, clear };
  };

  const play = () => {
    const n = at.n;
    if (n >= MOMO_TASKS) return done(`Momo xong việc! ${'⭐'.repeat(at.stars)} (${at.stars}/${MOMO_TASKS * 3})`, true, at.missed);
    const task: Task = makeTask(`momo:${day}:${n}`, band);
    const thing = (id: string) => task.yard.things.find((t) => t.id === id)!;
    let yard = task.yard, said = 0, helped = false, over = false, unclear = 0, waiting: Order[] | null = null;
    const now = h('div', {});
    const reply = h('div', { class: 'feedback', 'aria-live': 'polite' }, '🦜 “Tell me what to do!”', show ? h('div', { class: 'vi' }, 'Bảo mình làm gì đi!') : '');
    const input = h('input', { type: 'text', 'aria-label': 'Câu lệnh cho Momo', placeholder: 'Put the …', autocomplete: 'off', autocapitalize: 'off' });
    onEnter(input, () => send(input.value.trim()));
    const area = h('div', {});
    const slots = boxes(task, () => yard, Object.keys(task.goal).length, (text) => send(text));

    const draw = () => {
      const loose = task.yard.things.filter((t) => yard.at[t.id] === 'ground'), held = task.yard.things.filter((t) => yard.at[t.id] === 'held');
      now.replaceChildren(h('small', { class: 'hint' }, 'Bây giờ:'), momoPicture(task.yard.things, yard.at, yard.momo),
        h('div', { class: 'momo-ground' }, `Trên cỏ: ${loose.map((t) => `${t.icon} ${t.id}`).join('  ') || '(trống)'}`, held.length || !yard.momo ? ` · 🦜 ${held.map((t) => t.icon).join('')}` : ''));
    };
    const palette = () => {
      if (over) return area.replaceChildren();
      if (tiles) { slots.draw(); return area.replaceChildren(slots.area); }
      area.replaceChildren(h('div', { class: 'row' }, input, h('button', { class: 'primary', onclick: () => send(input.value.trim()) }, 'Nói')));
      // on a phone the keyboard would cover the picture before it has been looked at
      if (!matchMedia('(pointer: coarse)').matches) input.focus();
    };
    const answer = (text: string, vi: string, notes: (Node | string)[] = [], plain = false) => {
      speak(c, text);
      reply.className = `feedback ${plain ? '' : 'good'}`;
      reply.replaceChildren(h('div', {}, '🦜 “', text, '” ', speakButton(c, text)), viMode(c) === 'english' ? '' : h('div', { class: 'vi' }, vi), ...notes);
    };
    const note = (text: string) => h('div', { class: 'why' }, text);
    /** where the yard still differs from the picture, said about one thing at a time */
    const differs = (g: Gap) => {
      const t = thing(g.id);
      return g.want ? `${t.icon} ${t.vi}: bây giờ ${where(g.now)}, trong tranh ${where(g.want)}.` : `${t.icon} ${t.vi} không có trong tranh: bảo Momo “Put the ${t.id} on the grass”.`;
    };

    function send(text: string) {
      if (over || !text) return;
      const cleared = waiting && answered(waiting, text);
      const p = cleared ? { orders: cleared, missingArticle: false } : parse(text);
      waiting = null;
      if ('stuck' in p) {
        sfx.bad();
        unclear++;
        // the limit is the bird's, so it is never written down as the player's mistake
        return answer(p.stuck ? `Sorry, I don’t understand “${p.stuck}”.` : 'What should I do?', p.stuck ? `Mình không hiểu “${p.stuck}”.` : 'Mình phải làm gì?', [note('Momo hiểu những câu như: Put the … in / on / under / behind / next to the …')], true);
      }
      const r = perform(yard, p.orders);
      if (!r.ok) {
        sfx.bad();
        unclear++;
        if (r.which) waiting = p.orders;
        return answer(r.ask, r.askVi, [note(r.which ? 'Momo chưa làm gì. Trả lời ngắn cũng được, như “The red one”.' : 'Momo chưa làm gì. Nói câu khác nhé.')], true);
      }
      yard = r.yard;
      slots.clear();
      said++;
      input.value = '';
      const win = solved(task, yard);
      if (said === 1) {
        // the first thing asked for: did the sentence put it where it had to go?
        const [id, goal] = Object.entries(task.goal).find(([k]) => typeof yard.at[k] === 'object') ?? Object.entries(task.goal)[0];
        const spot = yard.at[id];
        const ok = typeof spot === 'object' && spot.prep === goal.prep && spot.place === goal.place;
        if (typeof spot === 'object' && firstToday(c.save.games, `momo:${n}`)) applyAttempt(c.save, {
          id: `momo:${goal.prep.replace(' ', '-')}`, level: band ? 'A2' : 'A1', skill: 'writing', ok, hinted: tiles || helped, point: 'preposition-place', given: text, expected: model(task) });
        if (!ok) at.missed.push({ en: model(task), vi: modelVi(task), why: `Bạn nói: “${text}”` });
      }
      c.commit();
      over = win;
      draw();
      palette();
      // what was just put in the wrong place comes before what has not been touched yet
      const left = gaps(task, yard).sort((a, b) => Number(a.now === 'ground') - Number(b.now === 'ground'));
      answer(r.log.join(' '), r.logVi.join(' '), [p.missingArticle ? note('Momo hiểu rồi, nhưng nói đủ thì có “the” trước đồ vật và nơi chốn.') : '',
        ...(win ? [] : [h('div', {}, `Chưa giống tranh. ${differs(left[0])}`), left.length > 1 ? note(`Còn ${left.length} vật chưa đúng chỗ.`) : ''])], !win);
      if (!win) return void (said >= 2 && reply.append(sampleButton()));
      sfx.awaken();
      // three stars are for saying it clearly the first time: two sentences Momo could not follow take one away
      const clear = helped ? 1 : said === 1 ? 3 : said <= Object.keys(task.goal).length ? 2 : 1;
      const got = unclear >= 2 ? Math.min(clear, 2) : clear;
      at.stars += got;
      at.n++;
      keepPlace(c.save.games, 'momo', at);
      c.commit();
      toggle.remove();
      reply.append(h('strong', {}, `${'⭐'.repeat(got)} Giống hệt tranh!`), got < 3 ? note(`Một câu là đủ: “${model(task)}”`) : '',
        h('button', { class: 'primary', onclick: play }, 'Tiếp tục →'));
      reply.querySelector<HTMLElement>('.primary')!.focus();
    }
    const sampleButton = () => h('button', { class: 'ghost small', onclick: (e: Event) => { helped = true; (e.currentTarget as HTMLElement).replaceWith(h('div', { class: 'why' }, model(task))); } }, '💡 Xem câu mẫu');

    const toggle = h('button', { class: 'ghost small', onclick: () => { tiles = !tiles; toggle.textContent = tiles ? '⌨️ Tự gõ' : '🧩 Chọn từ'; palette(); } }, tiles ? '⌨️ Tự gõ' : '🧩 Chọn từ');
    draw();
    palette();
    tell(m, model(task));
    m.body.replaceChildren(h('div', { class: 'instruction' }, `Việc ${n + 1}/${MOMO_TASKS}: bảo Momo làm cho giống tranh`),
      h('div', { class: 'momo-goal' }, h('small', { class: 'hint' }, '🎯 Tranh cần giống:'), momoPicture(task.yard.things.filter((t) => task.goal[t.id]), task.goal, undefined),
        h('div', {}, ...Object.entries(task.goal).map(([id, g]) => h('div', {}, `${thing(id).icon} ${thing(id).vi} ${where(g)}`)))),
      // the box to write in comes before the reply, which a phone may push out of sight
      now, area, reply, toggle);
  };

  /** Momo has done one sentence; the player changes a single box of it. */
  const trial = () => {
    const fish = { id: 'fish', icon: '🐟', noun: 'fish', vi: 'con cá' };
    const note = h('div', { class: 'feedback', 'aria-live': 'polite' }), yard = h('div', {}), choice = h('div', { class: 'row chips' });
    const draw = (prep: Prep, first = false) => {
      const ok = prep === 'under';
      yard.replaceChildren(h('div', { class: 'momo-line' }, h('b', {}, 'Put the fish'), h('span', { class: 'momo-slot on' }, prep), h('b', {}, 'the bench.')), momoPicture([fish], { fish: { prep, place: 'bench' } }, 'bench', ['bench', 'tree', 'house']));
      if (!first) { speak(c, `Put the fish ${prep} the bench.`); (ok ? sfx.good : sfx.count)(); }
      note.className = `feedback ${ok ? 'good' : ''}`;
      note.replaceChildren(h('div', {}, first ? '🦜 Bạn nói “on”, Momo đặt con cá ở trên ghế.' : `🦜 “${prep}” là ${PREP_VI[prep]}: Momo đặt con cá ${PREP_VI[prep]} ghế.`),
        ok ? h('div', { class: 'why' }, '✓ Giống tranh rồi! Trong ván thật, bạn chọn từng ô của câu.') : h('div', { class: 'why' }, 'Tranh cần con cá ở dưới ghế. Đổi từ ở ô vàng: chạm một từ bên trên.'),
        ok ? h('button', { class: 'primary', onclick: play }, 'Vào ván thật →') : '');
    };
    choice.append(...(['on', 'under', 'behind'] as const).map((p) => h('button', { class: 'ghost momo-word', onclick: () => draw(p) }, p, h('small', { class: 'vi' }, PREP_VI[p]))));
    draw('on', true);
    m.body.replaceChildren(trialHead(play), h('div', { class: 'momo-goal' }, h('small', { class: 'hint' }, '🎯 Tranh cần giống: con cá ở dưới ghế dài'), momoPicture([fish], { fish: { prep: 'under', place: 'bench' } }, undefined, ['bench', 'tree', 'house'])), yard, choice, note);
  };
  if (!at.n && needsTrial(c, 'momo')) trial(); else play();
}
