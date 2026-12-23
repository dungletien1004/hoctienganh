import { SPOT_POS, zoneAt } from '../world/layout';
import { CARRIED, sameReport, todaysMessages } from '../game/messenger';
import { firstToday, loosePieces, seeded, shuffled } from '../game/daily';
import { applyAttempt, openZones } from '../game/rules';
import { levelIndex } from '../learning/proficiency';
import { sfx } from '../audio/audio';
import { h, modal, onEnter, toast } from './dom';
import { level, speak, speakButton, viMode, type Ctx } from './context';
import type { Activity, Host } from './activity';

const reach = (c: Ctx) => { const open = openZones(c.save); return new Set(c.npcs.filter((n) => { const z = zoneAt(...SPOT_POS[n.spot]); return !z || open.has(z); }).map((n) => n.id)); };
export const canCarry = (c: Ctx) => todaysMessages('2027-01-01', levelIndex(level(c)), reach(c)).length === CARRIED;

export function messengerActivity(c: Ctx, day: string, host: Host): Activity {
  const lv = levelIndex(level(c));
  const list = todaysMessages(day, lv, reach(c));
  const npc = (id: string) => c.npcs.find((n) => n.id === id)!;
  let at = 0, heard = false, right = 0;
  const now = () => list[at];

  const hear = () => {
    const x = now(), who = npc(x.from);
    const m = modal(`💬 ${who.name}`);
    speak(c, x.said);
    const vi = h('div', { class: 'vi' }, x.saidVi);
    vi.hidden = viMode(c) !== 'show';
    m.body.append(h('div', { class: 'line' }, h('div', { class: 'en' }, speakButton(c, x.said), h('span', {}, `“${x.said}”`)), vi),
      h('p', {}, `Nhớ lấy, rồi tới kể lại cho ${npc(x.to).name}. Quên thì quay lại nghe lần nữa.`),
      h('button', { class: 'primary', onclick: m.close }, 'Đã nhớ →'));
    heard = true;
    host.redraw();
  };

  const tell = () => {
    const x = now(), from = npc(x.from).name;
    const m = modal(`💬 ${npc(x.to).name}`);
    const ask = `What did ${from} say?`;
    speak(c, ask);
    const note = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const area = h('div', {});
    let bank = shuffled(loosePieces(x.told, c.words), seeded(`${day}:${x.id}`));
    if (sameReport(bank.join(' '), x.told)) bank = [...bank.slice(1), bank[0]];
    const picks: number[] = [];
    let typing = lv >= 4, tries = 0, over = false;
    const input = h('input', { type: 'text', 'aria-label': 'Kể lại', placeholder: `${from} …`, autocomplete: 'off' });
    onEnter(input, () => send());

    const draw = () => area.replaceChildren(...(typing
      ? [h('div', { class: 'row' }, input, h('button', { class: 'primary', onclick: () => send() }, 'Kể lại'))]
      : [h('div', { class: 'built' }, ...picks.map((k) => h('button', { class: 'ghost', onclick: () => { picks.splice(picks.indexOf(k), 1); draw(); } }, bank[k]))),
        h('div', { class: 'row chips' }, ...bank.map((w, k) => h('button', { class: 'ghost', disabled: picks.includes(k), onclick: () => { picks.push(k); draw(); if (picks.length === bank.length) send(); } }, w)))]));

    function send() {
      const text = typing ? input.value.trim() : picks.map((k) => bank[k]).join(' ');
      if (!text || over) return;
      const ok = sameReport(text, x.told);
      if (tries++ === 0 && firstToday(c.save.games, `message:${x.id}`)) applyAttempt(c.save, { id: `message:${x.id}`, level: x.level, skill: typing ? 'writing' : 'grammar', ok, point: 'reported-speech', given: text, expected: x.told });
      (ok ? sfx.good : sfx.bad)();
      if (!ok && tries < 2) {
        note.className = 'feedback bad';
        note.replaceChildren(h('strong', {}, '🤔 Nghe chưa ổn'), h('div', { class: 'why' }, typing ? `Có thể còn cách nói khác đúng, nhưng thử để ý: ${x.why}` : 'Xếp lại nhé. Bạn đang kể lời của người khác.'));
        picks.length = 0;
        return draw();
      }
      over = true;
      if (ok) right++;
      speak(c, x.told);
      area.replaceChildren();
      note.className = `feedback ${ok ? 'good' : 'bad'}`;
      note.replaceChildren(h('strong', {}, ok ? '✨ Đưa lời đúng rồi!' : `Có thể nói: ${x.told}`), ok ? h('div', {}, x.told) : '', h('div', { class: 'vi' }, x.toldVi), h('div', { class: 'why' }, `“${x.said}” · ${x.why}`),
        h('button', { class: 'primary', onclick: () => {
          m.close();
          at++;
          heard = false;
          if (at >= list.length) return host.end(`Bạn đưa đúng ${right}/${list.length} lời nhắn.`, right >= 2);
          host.redraw();
        } }, 'Tiếp tục →'));
      note.querySelector('button')!.focus();
    }
    draw();
    m.body.append(h('div', { class: 'line' }, h('div', { class: 'en' }, speakButton(c, ask), h('span', {}, ask))), area, note);
  };

  toast(`💌 Tới gặp ${npc(now().from).name} để nhận lời nhắn đầu tiên.`, 4000);
  return {
    panel: () => [
      h('b', {}, `💌 Người đưa lời (${at + 1}/${list.length})`),
      h('div', {}, heard ? `Kể lại cho ${npc(now().to).name}.` : `Nghe ${npc(now().from).name} nhắn.`),
      h('div', { class: 'row' }, h('button', { class: 'ghost small', onclick: host.quit }, 'Thôi')),
    ],
    marker: () => npc(heard ? now().to : now().from).spot,
    talk(id) {
      if (id === now().from) hear();
      else if (heard && id === now().to) tell();
      else return false;
      return true;
    },
  };
}
