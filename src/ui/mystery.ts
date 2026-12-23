import { SPOT_POS, zoneAt } from '../world/layout';
import { ATTRS, answerLine, clueLine, fits, makeCase, questionFor, type Attr } from '../game/mystery';
import { seeded, shuffled, loosePieces, plain } from '../game/daily';
import { applyAttempt, openZones } from '../game/rules';
import { firstToday } from '../game/daily';
import { LEVELS } from '../content/types';
import { levelIndex } from '../learning/proficiency';
import { sfx } from '../audio/audio';
import { h, modal, toast } from './dom';
import { level, speak, speakButton, type Ctx } from './context';
import type { Activity, Host } from './activity';

/** Neighbours who can be reached today, apart from Pip who reports the case. */
export function neighbours(c: Ctx): string[] {
  const open = openZones(c.save);
  return c.npcs.filter((n) => { const z = zoneAt(...SPOT_POS[n.spot]); return n.id !== 'n_pip' && (!z || open.has(z)); }).map((n) => n.id);
}

export function mysteryActivity(c: Ctx, day: string, host: Host): Activity {
  const lv = levelIndex(level(c));
  const kase = makeCase(day, lv, neighbours(c));
  const name = (id: string) => c.npcs.find((n) => n.id === id)!.name;
  const notes = new Map<string, string>();
  const attrs: readonly Attr[] = lv === 0 ? ['place', 'thing'] : ATTRS;
  let wrong = 0;

  const say = (en: string) => h('div', { class: 'line' }, h('div', { class: 'en' }, speakButton(c, en), h('span', {}, en)));
  const note = (key: string, line: string) => { if (!notes.has(key)) { notes.set(key, line); host.redraw(); } };

  /** an accusation needs something to stand on */
  const asked = () => kase.suspects.filter((s) => attrs.some((a) => notes.has(`${s.id}:${a}`))).length;

  const heard = () => kase.clues.every((k) => notes.has(`clue:${k.attr}`));
  const ready = () => asked() >= 2 && heard();

  const notebook = () => {
    const m = modal('🔎 Sổ vụ án');
    m.body.append(h('p', {}, `Ai lấy ${kase.itemVi}? Nghi phạm: ${kase.suspects.map((s) => name(s.id)).join(', ')}.`),
      ...(notes.size ? [...notes.values()].map((t) => h('p', {}, t)) : [h('p', { class: 'hint' }, 'Chưa có gì. Đi hỏi Pip trước nhé.')]));
  };

  /** From A2 the question has to be put together before anyone answers it. */
  const ask = (question: string, box: HTMLElement, answer: () => void) => {
    if (lv < 2) return answer();
    const words = loosePieces(question, c.words);
    let bank = shuffled(words, seeded(`${day}:${question}`));
    if (plain(bank.join(' ')) === plain(question)) bank = [...bank.slice(1), bank[0]];
    const chosen: number[] = [];
    const draw = () => box.replaceChildren(
      h('div', { class: 'built' }, chosen.map((k) => bank[k]).join(' ')),
      h('div', { class: 'row chips' }, ...bank.map((w, k) => h('button', { class: 'ghost', disabled: chosen.includes(k), onclick: () => {
        chosen.push(k);
        if (chosen.length < bank.length) return draw();
        const built = chosen.map((i) => bank[i]).join(' '), ok = plain(built) === plain(question);
        // building the question is the grammar of the game: the first try at each one is kept
        if (firstToday(c.save.games, `mystery:ask:${question}`)) applyAttempt(c.save, { id: `mystery:ask-${plain(question).split(' ').slice(0, 2).join('-')}`, level: 'A2', skill: 'grammar', ok, point: 'question-word', given: built, expected: question });
        c.commit();
        if (ok) return answer();
        sfx.bad();
        chosen.length = 0;
        draw();
        box.append(h('div', { class: 'feedback' }, 'Câu hỏi chưa đúng thứ tự, thử lại nhé.'));
      } }, w))));
    draw();
  };

  const question = (id: string) => {
    const suspect = kase.suspects.find((s) => s.id === id)!;
    const m = modal(`🔎 Hỏi ${name(id)}`);
    const reply = h('div', {});
    m.body.append(h('div', { class: 'row chips' }, ...attrs.map((a) => h('button', { class: 'ghost', onclick: () => {
      reply.replaceChildren();
      ask(questionFor(a, lv), reply, () => {
        const line = answerLine(suspect, a, lv);
        speak(c, line);
        reply.replaceChildren(say(line));
        note(`${id}:${a}`, `${name(id)}: ${line}`);
      });
    } }, lv < 2 ? questionFor(a, lv) : a === 'place' ? 'Hỏi ở đâu' : a === 'thing' ? 'Hỏi mang gì' : 'Hỏi làm gì'))), reply);
  };

  const hear = (from: string) => {
    const mine = kase.clues.filter((k) => k.from === from);
    for (const k of mine) note(`clue:${k.attr}`, `🧩 ${clueLine(k, lv)}`);
    return mine.map((k) => say(clueLine(k, lv)));
  };

  const pip = () => {
    const m = modal('🔎 Pip kể vụ việc');
    const report = `Someone took ${kase.item}!`;
    speak(c, report);
    const note = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const seen = [...new Set(kase.clues.map((k) => k.from).filter((f) => f !== 'n_pip'))].map(name);
    if (seen.length) note.textContent = `${seen.join(' và ')} cũng nhìn thấy điều gì đó, hãy hỏi họ.`;
    if (seen.length) notes.set('witness', `👀 Người làm chứng: ${seen.join(', ')}`);
    m.body.append(say(report), ...hear('n_pip'), h('p', {}, asked() < 2 ? `Hãy hỏi ít nhất 2 nghi phạm trước: ${kase.suspects.map((s) => name(s.id)).join(', ')}.` : heard() ? 'Ai là thủ phạm?' : 'Còn manh mối chưa nghe. Hãy tìm người làm chứng.'),
      h('div', { class: 'row chips' }, ...kase.suspects.map((s) => h('button', { class: 'ghost', disabled: !ready(), onclick: () => {
        // one of a few suspects can be guessed: a hit counts as helped, a miss in full (as with the signs)
        if (firstToday(c.save.games, 'mystery:accuse')) applyAttempt(c.save, { id: 'mystery:deduce', level: LEVELS[Math.max(1, Math.min(lv, 3))], skill: 'reading', ok: s.id === kase.culprit, hinted: s.id === kase.culprit, point: 'reading', given: name(s.id), expected: `${kase.clues.map((k) => clueLine(k, lv)).join(' ')} → ${name(kase.culprit)}` });
        c.commit();
        if (s.id === kase.culprit) {
          m.close();
          speak(c, 'I only wanted to fix it. Sorry!');
          return host.end(`🔎 Phá án! ${name(s.id)}: “I only wanted to fix it. Sorry!”`);
        }
        sfx.bad();
        if (++wrong >= 2) {
          m.close();
          return host.end(`🔎 Thủ phạm là ${name(kase.culprit)}. ${kase.clues.map((k) => clueLine(k, lv)).join(' ')}`, false);
        }
        const miss = kase.clues.find((k) => !fits(s, k))!;
        note.textContent = `Không phải ${name(s.id)}. Nhớ nhé: ${clueLine(miss, lv)} (còn 1 lần đoán)`;
      } }, name(s.id)))), note);
  };

  toast('🔎 Đến gặp Pip ở mấy thùng hàng để nghe vụ việc.', 4000);
  return {
    actors: () => kase.suspects.map((s) => ({ npcId: s.id, badge: '❓' })),
    panel: () => [
      h('b', {}, `🔎 Vụ mất ${kase.itemVi}`),
      h('small', {}, 'Nghe Pip, hỏi từng nghi phạm, rồi quay lại Pip chỉ ra thủ phạm.'),
      h('div', { class: 'row' },
        h('button', { class: 'ghost small', onclick: notebook }, `📒 Sổ (${notes.size})`),
        h('button', { class: 'ghost small', onclick: host.quit }, 'Thôi')),
    ],
    marker: () => {
      if (!notes.size) return 'harbor_crates';
      // lead to the next suspect still to be questioned, then back to Pip
      const next = asked() < 2 ? kase.suspects.find((s) => !attrs.some((a) => notes.has(`${s.id}:${a}`))) : undefined;
      const witness = kase.clues.find((k) => !notes.has(`clue:${k.attr}`))?.from;
      const goal = next?.id ?? witness;
      return goal ? c.npcs.find((n) => n.id === goal)!.spot : 'harbor_crates';
    },
    talk(id) {
      if (id === 'n_pip') pip();
      else if (kase.suspects.some((s) => s.id === id)) question(id);
      else if (kase.clues.some((k) => k.from === id)) {
        const m = modal(`🔎 ${name(id)} đã thấy`);
        m.body.append(...hear(id));
      } else return false;
      return true;
    },
  };
}
