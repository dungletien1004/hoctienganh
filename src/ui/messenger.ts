import type { Line } from '../content/types';
import { SPOT_POS, zoneAt } from '../world/layout';
import { accepts, CARRIED, markReport, todaysMessages } from '../game/messenger';
import { firstToday, keepPlace, placeOf, plain } from '../game/daily';
import { applyAttempt, openZones } from '../game/rules';
import { levelIndex } from '../learning/proficiency';
import { sfx } from '../audio/audio';
import { h, modal, onEnter, toast } from './dom';
import { level, lineEl, speak, viMode, type Ctx } from './context';
import { mixed, person, piecesEl, slim, withZone } from './walk';
import type { Activity, Host, Missed } from './activity';

const reach = (c: Ctx) => { const open = openZones(c.save); return new Set(c.npcs.filter((n) => { const z = zoneAt(...SPOT_POS[n.spot]); return !z || open.has(z); }).map((n) => n.id)); };
export const canCarry = (c: Ctx) => todaysMessages('2027-01-01', levelIndex(level(c)), reach(c)).length === CARRIED;

export function messengerActivity(c: Ctx, day: string, host: Host): Activity {
  const lv = levelIndex(level(c));
  const list = todaysMessages(day, lv, reach(c));
  const npc = (id: string) => c.npcs.find((n) => n.id === id)!;
  const where = (id: string) => withZone(npc(id).name, npc(id).spot);
  // delivered is delivered: left or reloaded, the game goes on with the next message
  const kept = placeOf<{ at: number; right: number; through: number; missed: Missed[] }>(c.save.games, 'messenger');
  const missed: Missed[] = kept?.missed ?? [];
  let at = kept?.at ?? 0, heard = false, right = kept?.right ?? 0, through = kept?.through ?? 0;
  const now = () => list[at];
  const original = (): Line => ({ en: now().said, vi: now().saidVi });

  const hear = () => {
    const x = now(), m = modal(`💬 ${npc(x.from).name}`);
    speak(c, x.said);
    m.body.append(lineEl(c, original()),
      h('p', {}, `Nhớ lấy, rồi tới kể lại cho ${where(x.to)}. Quên thì ở đó cũng nghe lại được.`),
      // the first message of a beginner is shown worked out
      lv <= 1 && !at ? h('p', { class: 'hint' }, `Khi kể lại, bạn nói về ${npc(x.from).name}, nên đổi: ${x.why}.`) : '',
      h('button', { class: 'primary', onclick: m.close }, 'Đã nhớ →'));
    heard = true;
    host.redraw();
  };

  const tell = () => {
    const x = now(), from = npc(x.from).name;
    const m = modal(`💬 ${npc(x.to).name}`, { onClose: () => { if (over) onward(); } });
    const ask: Line = { en: `What did ${from} say?`, vi: `${from} nói gì vậy?` };
    speak(c, ask.en);
    const note = h('div', { class: 'feedback', 'aria-live': 'polite' }), area = h('div', {});
    const typing = lv >= 4, model = lv <= 1 && !at;
    let hinted = model, over = false;

    /** judges one try; true when the message got through */
    const judge = (text: string, tries: number) => {
      const ok = accepts(x, text);
      if (tries === 1 && firstToday(c.save.games, `message:${x.id}`)) applyAttempt(c.save, { id: `message:${x.id}`, level: x.level, skill: typing ? 'writing' : 'grammar', ok, hinted, point: 'reported-speech', given: text, expected: x.told });
      if (tries === 1) { if (ok) right++; else missed.push({ en: x.told, vi: x.toldVi, why: typing ? `Bạn kể: “${text}”. Cần đổi: ${x.why}.` : `Bạn xếp: “${text}”. Đủ từ rồi, sai thứ tự.` }); }
      if (ok) finish(true, text);
      return ok;
    };

    // told is told, also when the panel is closed with ✕ or Esc instead of the button
    const onward = () => {
      at++;
      heard = false;
      if (at >= list.length) return host.end(`Bạn đưa tới nơi ${through}/${list.length} lời nhắn${right === list.length ? ', câu nào cũng đúng ngay lần đầu' : right ? `, đúng ngay lần đầu ${right}` : ''}.`, through >= 2, missed);
      host.redraw();
    };
    const finish = (ok: boolean, text = '') => {
      over = true;
      if (ok) through++;
      if (at + 1 < list.length) { keepPlace(c.save.games, 'messenger', { at: at + 1, right, through, missed }); c.commit(); }
      (ok ? sfx.good : sfx.bad)();
      speak(c, x.told);
      area.replaceChildren();
      m.body.querySelector('.again')?.remove();
      note.className = `feedback ${ok ? 'good' : 'bad'}`;
      note.replaceChildren(h('strong', {}, ok ? '✨ Đưa lời đúng rồi!' : `Có thể nói: ${x.told}`),
        ok ? h('div', {}, text) : '', ok && plain(text) !== plain(x.told) ? h('div', {}, `Cách khác: ${x.told}`) : '',
        viMode(c) === 'english' && ok ? '' : h('div', { class: 'vi' }, x.toldVi), h('div', { class: 'why' }, `“${x.said}” · ${x.why}`),
        h('button', { class: 'primary', onclick: m.close }, 'Tiếp tục →'));
      note.querySelector('button')!.focus();
    };

    if (typing) {
      let tries = 0;
      area.append(h('small', { class: 'hint' }, 'Bạn được sửa hai lần.'));
      const input = h('input', { type: 'text', 'aria-label': 'Kể lại', placeholder: `${from} …`, autocomplete: 'off' });
      const send = () => {
        const text = input.value.trim();
        if (!text || over || judge(text, ++tries)) return;
        // a third try is the last: by then the words that do not fit have been pointed at twice
        if (tries >= 3) return finish(false);
        sfx.bad();
        note.className = 'feedback bad';
        const marks = markReport(x, text), off = marks.some((w) => !w.ok);
        note.replaceChildren(h('strong', {}, off ? 'Gần rồi. Xem lại chỗ tô đỏ:' : 'Các từ này đều đúng, nhưng còn thiếu.'),
          h('div', {}, ...marks.map((w) => h('span', { class: w.ok ? '' : 'told-wrong' }, `${w.text} `))),
          h('div', { class: 'why' }, `Để ý: ${x.why}. Sửa ngay trong ô rồi gửi lại.`));
        input.focus();
      };
      onEnter(input, send);
      area.append(h('div', { class: 'row' }, input, h('button', { class: 'primary', onclick: send }, 'Kể lại')));
    } else area.append(piecesEl({ sentence: x.told, bank: mixed(x.told, c.words, `${day}:${x.id}`), given: model ? 1 : 0, why: `Từ nào cũng đúng rồi, chỉ cần xếp lại thứ tự. Bạn đang kể lời của ${from} (${x.why}).`, done: judge }));

    // who "you" and "she" are now is half the puzzle: said in one line, up to B1
    const she = x.told.startsWith('She') || x.told.startsWith('Her');
    m.body.append(lineEl(c, ask),
      lv <= 3 ? h('div', { class: 'who' }, `Bạn nói với ${npc(x.to).name}, kể về ${from}: `, ...[['I', she ? 'she' : 'he'], ['my', she ? 'her' : 'his'], ['me', she ? 'her' : 'him']].map(([a, b]) => h('span', {}, `${a} → `, h('b', {}, b)))) : '',
      model ? h('div', { class: 'model' }, `${from}: “${x.said}”`, h('div', { class: 'why' }, `Đổi: ${x.why}. Từ đầu tiên mình đặt sẵn rồi.`)) : '',
      area,
      h('div', { class: 'again row' }, h('button', { class: 'ghost small', onclick: (e: Event) => {
        hinted = true;
        speak(c, x.said);
        (e.currentTarget as HTMLElement).parentElement!.replaceChildren(lineEl(c, original()));
      } }, `🔊 Nghe lại lời ${from} (tính là có gợi ý)`)),
      note);
  };

  const goal = () => person(npc(heard ? now().to : now().from).spot);
  toast(`💌 Tới gặp ${where(now().from)} để nhận lời nhắn ${at ? 'tiếp theo' : 'đầu tiên'}.`, 4000);
  return {
    panel: () => slim(`💌 Người đưa lời (${at + 1}/${list.length})`,
      heard ? `💬 Kể lại cho ${where(now().to)}` : `👂 Nghe lời nhắn của ${where(now().from)}`,
      h('button', { class: 'ghost small', onclick: host.quit }, 'Thôi')),
    arrow: goal,
    help: goal,
    talk(id) {
      if (id === now().from) hear();
      else if (heard && id === now().to) tell();
      else return false;
      return true;
    },
  };
}
