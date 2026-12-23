/** The Fog Tower at the lighthouse: choose a door, answer, climb; see how high one run can go. */
import { CHARMS, gentle, heartsFor, atLanding, doors, newClimb, offerCharms, pass, takeCharm, type Door, type Room } from '../game/tower';
import { firstToday } from '../game/daily';
import { canSpeak, sfx } from '../audio/audio';
import { h, modal, toast } from './dom';
import { level, speakButton, type Ctx } from './context';
import { ask, challengeFor, practice, record } from './challenge';
import { easeRow } from './howto';
import { ABOUT, easeOf } from '../game/daily';
import { FORGOT } from '../game/rules';
import { finish, today } from './daily';
import { LEVEL_NAMES } from './panels';

const ROOM: Record<Room, [string, string]> = {
  ear: ['👂', 'Nghe'], meaning: ['📖', 'Hiểu nghĩa'], write: ['✍️', 'Tự viết'], context: ['🧩', 'Điền vào câu'], grammar: ['⚙️', 'Ngữ pháp'],
};

/** `go`: the start screen has been read already, only the difficulty was changed on it */
export function towerGame(own: Ctx, go = false) {
  today(own);
  const c: Ctx = { ...own, shift: easeOf('tower') };
  const base = level(c);
  const climb = newClimb(base), HEARTS = heartsFor(base);
  const best = c.save.tower.best;
  const shelf = { words: c.words, drills: c.drills, voice: canSpeak() };
  let over = false, bonus = 0;
  c.save.tower.runs++;

  /** Leaving keeps the height reached: a climb is never lost by closing the panel. */
  const settle = () => {
    if (over) return 0;
    over = true;
    c.save.tower.best = Math.max(c.save.tower.best, climb.height);
    const pay = climb.height > 0 ? finish(c, 'tower', climb.height >= 5) : 0;
    c.commit();
    return pay;
  };
  const m = modal(ABOUT.tower.name, { wide: true, onClose: () => {
    // closed in the middle: the height counts all the same, and that is worth saying
    if (over || !climb.height) return void settle();
    const pay = settle();
    toast(`🏰 Lượt leo dừng ở tầng ${climb.height}, đã được tính.${pay ? ` +${pay} 🪙` : ''}`, 4000);
  } });
  const wait = (build: (next: () => void) => (Node | string)[]) => new Promise<void>((next) => m.body.replaceChildren(...build(next)));

  const status = () => h('div', { class: 'tower-status' },
    h('b', {}, `Tầng ${climb.height}`),
    h('span', { 'aria-label': `${climb.hearts} mạng` }, '❤️'.repeat(climb.hearts), '🖤'.repeat(Math.max(0, HEARTS - climb.hearts))),
    climb.shield ? h('span', { 'aria-label': `${climb.shield} khiên` }, '🛡️'.repeat(climb.shield)) : '',
    climb.lantern ? h('span', { 'aria-label': `đèn lồng còn ${climb.lantern} tầng` }, `🏮${climb.lantern}`) : '',
    h('small', {}, best ? `Kỷ lục ${Math.max(best, climb.height)}` : 'Lần leo đầu tiên'));

  /** The tower itself, fog below and the climber's light moving up with each floor. */
  const picture = () => {
    const top = Math.max(10, best, climb.height + 3);
    const at = (n: number) => `${Math.min(100, (n / top) * 100)}%`;
    return h('div', { class: 'tower-pic', 'aria-hidden': 'true' },
      h('i', { class: 'tower-fog', style: `height:${at(Math.max(0, climb.height - 1))}` }),
      best ? h('i', { class: 'tower-best', style: `bottom:${at(best)}` }) : '',
      h('i', { class: 'tower-you', style: `bottom:${at(climb.height)}` }, '🧗'));
  };

  const choose = (list: Door[]) => new Promise<Door>((resolve) => {
    m.body.replaceChildren(status(), h('div', { class: 'tower-row' }, picture(), h('div', { class: 'answers' },
      h('div', { class: 'instruction' }, 'Chọn một cánh cửa'),
      ...list.map((d) => h('button', { class: `option quest door${d.climb === 2 ? ' hard' : ''}`, onclick: () => resolve(d) },
        h('span', {}, `${ROOM[d.room][0]} ${ROOM[d.room][1]}`),
        h('small', {}, `${climb.again?.id === d.id ? '🔁 Câu vừa sai, thử lại · ' : ''}${LEVEL_NAMES[d.level]} · lên ${d.climb} tầng${d.climb === 2 ? ' · khó hơn' : ''}`))))),
      climb.height ? h('button', { class: 'ghost small tower-stop', onclick: () => stop() }, '🏁 Dừng ở đây, xem kết quả') : '');
    m.body.querySelector<HTMLElement>('.door')?.focus();
  });

  const landing = () => wait((next) => [status(), h('div', { class: 'instruction' }, `🏕️ Chiếu nghỉ tầng ${climb.height}: lấy một món`),
    h('div', { class: 'answers' }, ...offerCharms().map((id) => h('button', { class: 'option quest', onclick: () => {
      takeCharm(climb, id);
      if (id === 'coins') { bonus += 10; c.save.coins += 10; }
      sfx.coin();
      next();
    } }, h('span', {}, `${CHARMS[id].icon} ${CHARMS[id].name}`), h('small', {}, CHARMS[id].what))))]);

  let stop = () => {};
  const stopped = new Promise<null>((done) => { stop = () => done(null); });

  const run = async () => {
    if (!go) await wait((next) => [
      h('p', { class: 'prompt' }, '🏰 ', gentle(base) && best < 5 ? 'Thử leo lên tầng 5 nhé!' : `Leo cao nhất có thể, bạn có ${HEARTS} tim.`),
      h('div', { class: 'demo' }, h('b', {}, 'Ví dụ'), h('div', { class: 'row wrap' }, h('span', { class: 'demo-chip yes' }, '👂 Nghe · lên 1 tầng'), h('span', { class: 'demo-chip' }, '🧩 Điền vào câu · lên 2 tầng, khó hơn'))),
      h('p', {}, `Chọn cửa rồi trả lời. ${gentle(base) ? 'Sai thì mất tim, nhưng ba tầng đầu thì không.' : 'Sai thì mất một tim.'} Muốn dừng lúc nào cũng được.`),
      best ? h('p', { class: 'vi' }, `Kỷ lục của bạn: tầng ${best}.`) : '',
      easeRow(own, 'tower'),
      h('button', { class: 'primary go-on', onclick: () => { if (easeOf('tower') === (c.shift ?? 0)) return next(); m.close(); towerGame(own, true); } }, 'Leo thôi →')]);
    while (!over) {
      const list = doors(c.save, climb, shelf, base);
      if (!list.length) break;
      const door = await Promise.race([choose(list), m.closed, stopped]);
      if (over) return;
      if (!door) break;
      let ch = challengeFor(c, door.id, door.kind)!;
      if (climb.lantern && ch.options && ch.options.length > 2) {
        const drop = ch.options.find((o) => o.value !== ch.answer)!;
        ch = { ...ch, options: ch.options.filter((o) => o !== drop) };
      }
      const lit = climb.lantern > 0;
      const r = await Promise.race([ask(c, ch, m.body), m.closed]);
      if (!r || over) return;
      // the first answer of the day counts; help from the lantern makes it a helped answer
      if (firstToday(c.save.games, `tower:${door.id}`)) record(c, ch, { ...r, hinted: r.hinted || lit });
      // to say that one does not know is not a mistake: no floor, but no heart either, three times a climb
      const outcome = pass(climb, door, r.ok, base, r.given === FORGOT);
      if (outcome === 'passed') toast(`🤷 Chưa nhớ: không mất tim. ${climb.passes ? `Còn ${climb.passes} lần như vậy.` : 'Từ lần sau sẽ mất tim.'}`, 3500);
      if (outcome === 'shielded') toast('🛡️ Khiên đỡ cho bạn một lần!');
      if (outcome === 'spared') toast('🌱 Ba tầng đầu sai không mất tim.');
      if (climb.height > best && best && climb.height - door.climb <= best && r.ok) { sfx.quest(); toast(`🏆 Kỷ lục mới: tầng ${climb.height}!`); }
      c.commit();
      if (outcome === 'over') break;
      if (atLanding(climb)) await Promise.race([landing(), m.closed]);
    }
    if (over) return;
    const pay = settle() + bonus;
    if (climb.height > best) sfx.quest();
    const missed = climb.missed.map((id) => ({ w: c.words.find((x) => x.id === id), d: c.drills.find((x) => x.id === id) }));
    m.body.replaceChildren(
      h('div', { class: 'big-icon' }, climb.height > best ? '🏆' : '🏰'),
      h('p', { class: 'prompt' }, `Bạn lên tới tầng ${climb.height}${climb.height > best ? ', kỷ lục mới!' : `. Kỷ lục: tầng ${best}.`}`),
      pay ? h('p', {}, `+${pay} 🪙`) : '',
      missed.length ? h('div', { class: 'answers' }, h('div', { class: 'instruction' }, 'Những chỗ Sương níu bạn lại'),
        ...missed.map(({ w, d }) => h('div', { class: 'error-note' }, w ? h('b', {}, `${w.en} = ${w.vi} `) : h('b', {}, d!.prompt.replace(/_+/, d!.answer)),
          w ? speakButton(c, w.en) : '', h('div', { class: 'why' }, w ? w.ex : d!.explainVi)))) : '',
      h('div', { class: 'ending-go' },
        missed.length ? h('button', { class: 'primary', onclick: () => { m.close(); void practice(c, '🔁 Luyện câu vừa trượt', climb.missed.slice(0, 8), { summary: true }).then(() => c.commit()); } }, `🔁 Luyện ${Math.min(8, missed.length)} câu vừa trượt`) : '',
        h('button', { class: missed.length ? 'ghost' : 'primary', onclick: () => { m.close(); towerGame(own); } }, 'Leo lại'),
        h('button', { class: 'ghost', onclick: m.close }, 'Về đảo')));
  };
  void run();
}
