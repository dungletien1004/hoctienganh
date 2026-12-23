/** The Fog Tower at the lighthouse: choose a door, answer, climb; see how high one run can go. */
import { CHARMS, heartsFor, atLanding, doors, newClimb, offerCharms, pass, takeCharm, type Door, type Room } from '../game/tower';
import { firstToday } from '../game/daily';
import { canSpeak, sfx } from '../audio/audio';
import { h, modal, toast } from './dom';
import { level, speakButton, type Ctx } from './context';
import { ask, challengeFor, record } from './challenge';
import { finish, today } from './daily';
import { LEVEL_NAMES } from './panels';

const ROOM: Record<Room, [string, string]> = {
  ear: ['👂', 'Nghe'], meaning: ['📖', 'Hiểu nghĩa'], write: ['✍️', 'Tự viết'], context: ['🧩', 'Điền vào câu'], grammar: ['⚙️', 'Ngữ pháp'],
};

export function towerGame(c: Ctx) {
  today(c);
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
  const m = modal('🏰 Tháp Sương', { wide: true, onClose: settle });
  const wait = (build: (next: () => void) => (Node | string)[]) => new Promise<void>((next) => m.body.replaceChildren(...build(next)));

  const status = () => h('div', { class: 'tower-status' },
    h('b', {}, `Tầng ${climb.height}`),
    h('span', { 'aria-label': `${climb.hearts} mạng` }, '❤️'.repeat(climb.hearts), '🖤'.repeat(Math.max(0, HEARTS - climb.hearts))),
    climb.shield ? h('span', { 'aria-label': `${climb.shield} khiên` }, '🛡️'.repeat(climb.shield)) : '',
    climb.lantern ? h('span', { 'aria-label': `đèn lồng còn ${climb.lantern} tầng` }, `🏮${climb.lantern}`) : '',
    h('small', {}, best ? `Kỷ lục ${best}` : 'Lần leo đầu tiên'));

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
        h('small', {}, `${climb.again?.id === d.id ? '🔁 Câu vừa sai, thử lại · ' : ''}${LEVEL_NAMES[d.level]} · lên ${d.climb} tầng${d.climb === 2 ? ' · khó hơn' : ''}`))))));
    m.body.querySelector<HTMLElement>('.door')?.focus();
  });

  const landing = () => wait((next) => [status(), h('div', { class: 'instruction' }, `🏕️ Chiếu nghỉ tầng ${climb.height}: lấy một món`),
    h('div', { class: 'answers' }, ...offerCharms().map((id) => h('button', { class: 'option quest', onclick: () => {
      takeCharm(climb, id);
      if (id === 'coins') { bonus += 10; c.save.coins += 10; }
      sfx.coin();
      next();
    } }, h('span', {}, `${CHARMS[id].icon} ${CHARMS[id].name}`), h('small', {}, CHARMS[id].what))))]);

  const run = async () => {
    await wait((next) => [
      h('div', { class: 'big-icon' }, '🏰'),
      h('p', { class: 'prompt' }, `Leo cao nhất có thể, bạn có ${HEARTS === 3 ? 'ba' : 'năm'} mạng.`),
      h('p', {}, 'Mỗi tầng có hai cửa: cửa vừa sức lên một tầng, cửa khó hơn lên hai tầng. Cứ năm tầng có chỗ nghỉ để lấy một món giúp sức.'),
      h('p', { class: 'vi' }, best ? `Kỷ lục của bạn: tầng ${best}.` : 'Dừng lúc nào cũng được, độ cao vẫn được giữ.'),
      h('button', { class: 'primary', onclick: next }, 'Leo thôi →')]);
    while (!over) {
      const list = doors(c.save, climb, shelf, base);
      if (!list.length) break;
      const door = await Promise.race([choose(list), m.closed]);
      if (!door || over) return;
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
      const outcome = pass(climb, door, r.ok, base);
      if (outcome === 'shielded') toast('🛡️ Khiên đỡ cho bạn một lần!');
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
      h('div', { class: 'row' },
        h('button', { class: 'primary', onclick: () => { m.close(); towerGame(c); } }, 'Leo lại'),
        h('button', { class: 'ghost', onclick: m.close }, 'Về đảo')));
  };
  void run();
}
