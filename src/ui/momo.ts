/** Tell Momo what to do in your own English and watch it done to the letter. */
import { PLACES, makeTask, model, parse, perform, solved, type Prep, type Spot, type Task, type Yard } from '../game/momo';
import { firstToday } from '../game/daily';
import { applyAttempt } from '../game/rules';
import { levelIndex } from '../learning/proficiency';
import { sfx } from '../audio/audio';
import { onEnter, h, type Modal } from './dom';
import { level, speak, speakButton, type Ctx } from './context';

export const MOMO_TASKS = 3;
const PREP_VI: Record<Prep, string> = { in: 'ở trong', on: 'ở trên', under: 'ở dưới', behind: 'ở sau', 'next to': 'ở cạnh' };

function picture(things: Yard['things'], at: Record<string, Spot | undefined>, momo: string | null | undefined) {
  return h('div', { class: 'momo-yard' }, ...PLACES.map((p) => h('div', { class: 'momo-place' },
    h('span', { class: 'momo-spot', 'aria-hidden': 'true' }, p.icon),
    ...things.flatMap((t) => { const a = at[t.id]; return typeof a === 'object' && a.place === p.id ? [h('span', { class: `momo-thing ${a.prep.replace(' ', '-')}`, title: t.id }, t.icon)] : []; }),
    momo === p.id ? h('span', { class: 'momo-bird' }, '🦜') : '',
    h('small', {}, p.id))));
}

export function momoGame(c: Ctx, m: Modal, day: string, done: (line: string, won?: boolean) => void) {
  const lv = levelIndex(level(c));
  const band = lv <= 1 ? 0 : lv === 2 ? 1 : 2;
  let stars = 0, lostOnMomo = 0;
  // whichever way of answering the player picks stays picked for the next task
  let tiles = band === 0;

  const play = (n: number) => {
    if (n >= MOMO_TASKS) return done(`Momo xong việc! ${'⭐'.repeat(stars)} (${stars}/${MOMO_TASKS * 3}). ${lostOnMomo > MOMO_TASKS ? `Momo chưa hiểu ${lostOnMomo} câu của bạn. Mẫu Momo biết: “Put the … in / on / under / behind / next to the …”.` : stars >= 7 ? 'Momo: “You speak so clearly!”' : 'Gộp nhiều việc vào một câu thì được nhiều sao hơn.'}`);
    const task: Task = makeTask(`momo:${day}:${n}`, band);
    let yard = task.yard, said = 0, helped = false, over = false, unclear = 0;
    const picks: string[] = [];
    const now = h('div', {});
    const reply = h('div', { class: 'feedback', 'aria-live': 'polite' }, '🦜 “Tell me what to do!”');
    const input = h('input', { type: 'text', 'aria-label': 'Câu lệnh cho Momo', placeholder: 'Put the …', autocomplete: 'off', autocapitalize: 'off' });
    onEnter(input, () => send());
    const area = h('div', {});

    const draw = () => {
      const loose = task.yard.things.filter((t) => yard.at[t.id] === 'ground'), held = task.yard.things.filter((t) => yard.at[t.id] === 'held');
      now.replaceChildren(picture(task.yard.things, yard.at, yard.momo),
        h('div', { class: 'momo-ground' }, `Trên cỏ: ${loose.map((t) => `${t.icon} ${t.id}`).join('  ') || '(trống)'}`, held.length || !yard.momo ? ` · 🦜 ${held.map((t) => t.icon).join('')}` : ''));
    };
    const palette = () => {
      if (!tiles) return area.replaceChildren(h('div', { class: 'row' }, input, h('button', { class: 'primary', onclick: send }, 'Nói')));
      const adjs = task.yard.things.flatMap((t) => (t.adj ? [t.adj] : []));
      const words = ['put', 'the', ...new Set([...adjs, ...task.yard.things.map((t) => t.noun)]), 'in', 'on', 'under', 'behind', 'next to', ...PLACES.map((p) => p.id), 'and'];
      area.replaceChildren(
        h('div', { class: 'built' }, picks.join(' ') || '…'),
        h('div', { class: 'row chips momo-words' }, ...words.map((w) => h('button', { class: 'ghost small', onclick: () => { picks.push(w); palette(); } }, w))),
        h('div', { class: 'row' }, h('button', { class: 'ghost', disabled: !picks.length, 'aria-label': 'Xoá từ cuối', onclick: () => { picks.pop(); palette(); } }, '⌫'),
          h('button', { class: 'primary', disabled: !picks.length, onclick: send }, 'Nói với Momo')));
    };
    const answer = (text: string, note = '', bad = false) => {
      speak(c, text);
      reply.className = `feedback ${bad ? '' : 'good'}`;
      reply.replaceChildren(h('div', {}, '🦜 “', text, '” ', speakButton(c, text)), note ? h('div', { class: 'why' }, note) : '');
    };

    function send() {
      if (over) return;
      const text = tiles ? picks.join(' ') : input.value.trim();
      if (!text) return;
      const p = parse(text);
      if ('stuck' in p) {
        sfx.bad();
        unclear++;
        lostOnMomo++;
        // the limit is the bird's, so it is never written down as the player's mistake
        return answer(p.stuck ? `Sorry, I don’t understand “${p.stuck}”.` : 'What should I do?', 'Momo chỉ biết những câu như: Put the … in / on / under / behind / next to the …', true);
      }
      const r = perform(yard, p.orders);
      if (!r.ok) { sfx.bad(); unclear++; lostOnMomo++; return answer(r.ask, 'Momo chưa làm gì. Bạn nói rõ hơn nhé.', true); }
      yard = r.yard;
      said++;
      picks.length = 0;
      input.value = '';
      const win = solved(task, yard);
      if (said === 1) {
        // the first thing asked for: did the sentence put it where it had to go?
        const [id, goal] = Object.entries(task.goal).find(([k]) => typeof yard.at[k] === 'object') ?? Object.entries(task.goal)[0];
        const spot = yard.at[id];
        const ok = typeof spot === 'object' && spot.prep === goal.prep && spot.place === goal.place;
        if (typeof spot === 'object' && firstToday(c.save.games, `momo:${n}`)) applyAttempt(c.save, {
          id: `momo:${goal.prep.replace(' ', '-')}`, level: band ? 'A2' : 'A1', skill: 'writing', ok, hinted: tiles || helped, point: 'preposition-place', given: text, expected: model(task) });
      }
      c.commit();
      draw();
      palette();
      answer(r.log.join(' '), p.missingArticle ? 'Momo hiểu rồi, nhưng nói đủ thì có “the” trước đồ vật và nơi chốn.' : win ? '' : 'Chưa giống tranh. So lại rồi nói tiếp nhé.');
      if (!win) return void (said >= 2 && reply.append(show()));
      over = true;
      sfx.awaken();
      // three stars are for saying it clearly the first time: two sentences Momo could not follow take one away
      const clear = helped ? 1 : said === 1 ? 3 : said <= Object.keys(task.goal).length ? 2 : 1;
      const got = unclear >= 2 ? Math.min(clear, 2) : clear;
      stars += got;
      area.replaceChildren();
      reply.append(h('strong', {}, `${'⭐'.repeat(got)} Giống hệt tranh!`), got < 3 ? h('div', { class: 'why' }, `Một câu là đủ: “${model(task)}”`) : '',
        h('button', { class: 'primary', onclick: () => play(n + 1) }, 'Tiếp tục →'));
      reply.querySelector<HTMLElement>('.primary')!.focus();
    }
    const show = () => h('button', { class: 'ghost small', onclick: (e: Event) => { helped = true; (e.currentTarget as HTMLElement).replaceWith(h('div', { class: 'why' }, model(task))); } }, '💡 Xem câu mẫu');

    const goalAt = Object.fromEntries(Object.entries(task.goal));
    const toggle = h('button', { class: 'ghost small', onclick: () => { tiles = !tiles; toggle.textContent = tiles ? '⌨️ Tự gõ' : '🧩 Chọn từ'; palette(); } }, tiles ? '⌨️ Tự gõ' : '🧩 Chọn từ');
    draw();
    palette();
    m.body.replaceChildren(h('div', { class: 'instruction' }, `Việc ${n + 1}/${MOMO_TASKS}: bảo Momo làm cho giống tranh`),
      h('div', { class: 'momo-goal' }, picture(task.yard.things.filter((t) => task.goal[t.id]), goalAt, undefined),
        h('div', {}, ...Object.entries(task.goal).map(([id, g]) => { const t = task.yard.things.find((x) => x.id === id)!; return h('div', {}, `🎯 ${t.icon} ${t.vi} ${PREP_VI[g.prep]} ${PLACES.find((x) => x.id === g.place)!.vi}`); }))),
      // the box to write in comes before the reply, which a phone may push out of sight
      now, area, reply, toggle);
  };

  m.body.replaceChildren(h('div', { class: 'big-icon' }, '🦜'), h('p', { class: 'prompt' }, 'Momo làm theo lời'),
    h('p', {}, 'Bạn nói tiếng Anh, Momo làm đúng từng chữ. Nói “under” là Momo bay xuống dưới, nói thiếu là Momo hỏi lại.'),
    h('p', { class: 'vi' }, 'Càng ít câu càng nhiều sao.'),
    h('button', { class: 'primary', onclick: () => play(0) }, 'Gọi Momo →'));
}
