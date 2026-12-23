import { SPOT_POS, zoneAt } from '../world/layout';
import { ATTRS, answer, clue, clueLine, deducible, fits, makeCase, questionFor, QUESTION_VI, VALUE_VI, type Attr } from '../game/mystery';
import { firstToday, keepPlace, placeOf, plain } from '../game/daily';
import { applyAttempt, openZones } from '../game/rules';
import { LEVELS, type Line } from '../content/types';
import { levelIndex } from '../learning/proficiency';
import { sfx } from '../audio/audio';
import { h, modal, toast } from './dom';
import { level, lineEl, speak, viMode, type Ctx } from './context';
import { mixed, person, piecesEl, slim, small, withZone } from './walk';
import type { Activity, Host, Missed } from './activity';

/** Neighbours who can be reached today, apart from Pip who reports the case. */
export function neighbours(c: Ctx): string[] {
  const open = openZones(c.save);
  const there = c.npcs.filter((n) => { const z = zoneAt(...SPOT_POS[n.spot]); return n.id !== 'n_pip' && (!z || open.has(z)); });
  // a complete beginner only looks among those who live near the square
  const near = there.filter((n) => ['harbor', 'village', 'farm'].includes(zoneAt(...SPOT_POS[n.spot]) ?? ''));
  return (levelIndex(level(c)) === 0 && near.length >= 3 ? near : there).map((n) => n.id);
}

const COLUMN: Record<Attr, string> = { place: 'Ở đâu', thing: 'Cầm gì', doing: 'Làm gì' };

export function mysteryActivity(c: Ctx, day: string, host: Host): Activity {
  const lv = levelIndex(level(c));
  const kase = makeCase(day, lv, neighbours(c));
  const npc = (id: string) => c.npcs.find((n) => n.id === id)!;
  const name = (id: string) => npc(id).name;
  const where = (id: string) => withZone(name(id), npc(id).spot);
  /** "clue:place", "n_suri:place": what has been heard so far */
  const kept = placeOf<{ known: string[]; out: string[]; built: Attr[]; missed: Missed[]; met: boolean; wrong: number }>(c.save.games, 'mystery');
  const known = new Set<string>(kept?.known);
  /** crossed out by the player */
  const out = new Set<string>(kept?.out);
  /** questions put together once are asked at a tap from then on */
  const built = new Set<Attr>(kept?.built);
  const attrs: readonly Attr[] = lv === 0 ? ['place', 'thing'] : ATTRS;
  const missed: Missed[] = kept?.missed ?? [];
  let met = kept?.met ?? false, wrong = kept?.wrong ?? 0, here = { x: 0, z: 0 };

  const say = (l: Line) => lineEl(c, l);
  /** left or reloaded, the case goes on with the same notes */
  const keep = () => { keepPlace(c.save.games, 'mystery', { known: [...known], out: [...out], built: [...built], missed, met, wrong }); c.commit(); };
  const learn = (key: string) => { if (!known.has(key)) { known.add(key); keep(); host.redraw(); } };

  const questioned = (id: string) => attrs.some((a) => known.has(`${id}:${a}`));
  const asked = () => kase.suspects.filter((s) => questioned(s.id)).length;
  const unheard = () => [...new Set(kase.clues.filter((k) => !known.has(`clue:${k.attr}`)).map((k) => k.from))];
  /** the notes point at one name: no need to walk round to everyone else */
  const solved = () => deducible(kase, known);
  /** an accusation needs something to stand on */
  const ready = () => solved() || (asked() >= 2 && !unheard().length);

  /** What has been heard, as a table: the clues on top, a row for each suspect. Tap a name to cross it out. */
  const table = () => {
    const cell = (en: string, vi: string) => h('div', {}, en, viMode(c) === 'show' ? h('small', {}, vi) : '');
    const box = h('div', { class: 'case-table', style: `--cols:${attrs.length}` });
    const draw = () => box.replaceChildren(
      h('div', { class: 'head' }), ...attrs.map((a) => h('div', { class: 'head' }, COLUMN[a])),
      h('div', { class: 'clue' }, '🧩 Kẻ lấy đồ'),
      ...attrs.map((a) => {
        const k = kase.clues.find((x) => x.attr === a)!;
        const el = known.has(`clue:${a}`) ? cell(`${k.negated ? 'not ' : ''}${k.value}`, `${k.negated ? 'không ' : ''}${VALUE_VI[k.value]}`) : h('div', {}, '?');
        el.classList.add('clue');
        return el;
      }),
      ...kase.suspects.flatMap((s) => [
        h('button', { class: out.has(s.id) ? 'out' : '', 'aria-pressed': out.has(s.id), onclick: () => { if (!out.delete(s.id)) out.add(s.id); keep(); draw(); } }, name(s.id)),
        // from B2 the table repeats what was said and leaves the meaning to the player
        ...attrs.map((a) => (!known.has(`${s.id}:${a}`) ? h('div', {}, '…') : lv >= 4 ? h('div', {}, `“${answer(s, a, lv).en}”`) : cell(s[a], VALUE_VI[s[a]]))),
      ]));
    draw();
    return h('div', {}, box, h('small', { class: 'hint' }, 'So từng cột với hàng 🧩. Chạm tên để gạch người không khớp.'));
  };

  const notebook = () => {
    const m = modal('🔎 Sổ vụ án');
    m.body.append(h('p', {}, `Ai lấy ${kase.itemVi}?`),
      known.size ? table() : h('p', { class: 'hint' }, met ? 'Chưa có manh mối nào. Đi hỏi những người có dấu ❓ nhé.' : 'Chưa có gì. Đi hỏi Pip trước nhé.'),
      met && !ready() ? h('p', {}, todo()) : '');
  };

  /** Exactly who is still to be heard, and where they are. */
  const todo = () => {
    const more = 2 - asked(), left = kase.suspects.filter((s) => !questioned(s.id)).map((s) => where(s.id));
    return [
      more > 0 ? `Hỏi thêm ${more} nghi phạm trong số: ${left.join('; ')}.` : '',
      unheard().length ? `Còn người làm chứng chưa gặp: ${unheard().map(where).join('; ')}.` : '',
    ].filter(Boolean).join(' ');
  };

  const question = (id: string) => {
    const suspect = kase.suspects.find((s) => s.id === id)!;
    const m = modal(`🔎 Hỏi ${name(id)}`);
    const said = h('div', {}), work = h('div', {}), ways = h('div', { class: 'row chips' });
    const told = () => said.replaceChildren(...attrs.filter((a) => known.has(`${id}:${a}`)).map((a) => say(answer(suspect, a, lv))));
    const reply = (a: Attr) => {
      learn(`${id}:${a}`);
      work.replaceChildren();
      speak(c, answer(suspect, a, lv).en);
      told();
      draw();
    };
    /** From A2 a question has to be put together once before anyone answers it. */
    const ask = (a: Attr) => {
      const text = questionFor(a, lv);
      if (lv < 2 || built.has(a)) return reply(a);
      work.replaceChildren(piecesEl({
        sentence: text, bank: mixed(text, c.words, `${day}:${text}`), why: 'Câu hỏi: từ để hỏi (where, what) → was / were → you → phần còn lại.',
        done: (given, tries) => {
          const ok = plain(given) === plain(text);
          // building the question is the grammar of the game: the first try at each one is kept
          if (tries === 1 && firstToday(c.save.games, `mystery:ask:${text}`)) applyAttempt(c.save, { id: `mystery:ask-${plain(text).split(' ').slice(0, 2).join('-')}`, level: 'A2', skill: 'grammar', ok, point: 'question-word', given, expected: text });
          c.commit();
          if (ok) { built.add(a); reply(a); }
          return ok;
        },
      }));
    };
    const draw = () => ways.replaceChildren(...attrs.filter((a) => !known.has(`${id}:${a}`)).map((a) => h('button', { class: 'ghost', onclick: () => ask(a) },
      lv < 2 || built.has(a) ? questionFor(a, lv) : QUESTION_VI[a], lv < 2 && viMode(c) === 'show' ? h('small', { class: 'vi', style: 'display:block' }, QUESTION_VI[a]) : '')));
    told();
    draw();
    m.body.append(said, ways, work);
  };

  const hear = (from: string) => {
    const mine = kase.clues.filter((k) => k.from === from);
    for (const k of mine) learn(`clue:${k.attr}`);
    return mine.map((k) => say(clue(k, lv)));
  };

  const pip = () => {
    const m = modal('🔎 Pip kể vụ việc');
    const report: Line = { en: `Someone took ${kase.item}!`, vi: `Ai đó đã lấy ${kase.itemVi}!` };
    speak(c, met && ready() ? 'So, who was it?' : report.en);
    met = true;
    keep();
    const note = h('div', { class: 'feedback bad', 'aria-live': 'polite' });
    const clues = hear('n_pip');
    host.redraw();
    const accuse = (s: (typeof kase.suspects)[number]) => {
      const ok = s.id === kase.culprit;
      // one of a few suspects can be guessed: a hit counts as helped, a miss in full (as with the signs)
      if (firstToday(c.save.games, 'mystery:accuse')) applyAttempt(c.save, { id: 'mystery:deduce', level: LEVELS[Math.max(1, Math.min(lv, 3))], skill: 'reading', ok, hinted: ok, point: 'reading', given: name(s.id), expected: `${kase.clues.map((k) => clueLine(k, lv)).join(' ')} → ${name(kase.culprit)}` });
      c.commit();
      if (ok) {
        m.close();
        speak(c, 'I only wanted to fix it. Sorry!');
        return host.end(`🔎 Phá án! ${name(s.id)}: “I only wanted to fix it. Sorry!” (Mình chỉ muốn sửa nó thôi. Xin lỗi!)`, true, missed);
      }
      sfx.bad();
      const miss = kase.clues.find((k) => !fits(s, k))!, seen = clue(miss, lv), own = answer(s, miss.attr, lv);
      const vi = (l: Line) => (viMode(c) === 'english' ? '' : ` (${l.vi})`);
      missed.push({ ...seen, why: `Bạn đoán ${name(s.id)}, nhưng người này nói: “${own.en}” (${own.vi})` });
      if (++wrong >= 2) {
        m.close();
        const right = kase.suspects.find((x) => x.id === kase.culprit)!;
        return host.end(`🔎 Thủ phạm là ${name(kase.culprit)}, người duy nhất khớp mọi manh mối: ${attrs.map((a) => `${right[a]} (${VALUE_VI[right[a]]})`).join(', ')}.`, false, missed);
      }
      known.add(`${s.id}:${miss.attr}`).add(`clue:${miss.attr}`);
      keep();
      note.replaceChildren(h('strong', {}, `Không phải ${name(s.id)}`),
        h('div', {}, `${name(s.id)} nói: “${own.en}”${vi(own)}`), h('div', {}, `🧩 Manh mối: “${seen.en}”${vi(seen)}`), h('div', { class: 'why' }, 'Hai điều này không khớp nhau. Còn 1 lần đoán.'));
    };
    m.body.append(...(ready() ? [] : [say(report)]), ...clues,
      h('p', {}, ready() ? (solved() ? 'Đủ manh mối rồi. Ai là thủ phạm?' : 'Ai là thủ phạm? Chưa chắc thì đi hỏi thêm cũng được.') : todo()),
      known.size && asked() ? table() : '',
      h('div', { class: 'row chips' }, ...kase.suspects.map((s) => h('button', { class: 'ghost', disabled: !ready(), onclick: () => accuse(s) }, name(s.id)))), note);
  };

  /** The nearest of those still worth hearing; back to Pip once there is enough to go on. */
  const next = (): string => {
    if (!met || ready()) return 'n_pip';
    const left = [...(asked() < 2 ? kase.suspects.filter((s) => !questioned(s.id)).map((s) => s.id) : []), ...unheard().filter((id) => id !== 'n_pip')];
    const far = (id: string) => { const [x, z] = SPOT_POS[npc(id).spot]; return Math.hypot(x - here.x, z - here.z); };
    return left.sort((a, b) => far(a) - far(b))[0] ?? 'n_pip';
  };
  const goal = () => person(npc(next()).spot);

  toast(met ? `🔎 Vụ án vẫn dở. Đi tiếp tới ${where(next())}.` : `🔎 Đến gặp ${where('n_pip')} để nghe vụ việc.`, 4000);
  return {
    actors: () => kase.suspects.map((s) => ({ npcId: s.id, badge: '❓' })),
    panel: () => {
      const id = next(), suspect = kase.suspects.some((s) => s.id === id);
      return slim(`🔎 Vụ mất ${kase.itemVi}`,
        id === 'n_pip' ? (!met ? `Nghe chuyện từ ${where(id)}` : solved() ? `Đủ rồi! Về chỉ ra thủ phạm với ${where(id)}` : `Đoán với ${where(id)}, hoặc hỏi thêm người có ❓`) : `${suspect ? '❓ Hỏi' : '👀 Nghe người làm chứng'} ${where(id)}`,
        small(`📒 Sổ (${known.size})`, 'Sổ vụ án', notebook),
        h('button', { class: 'ghost small', onclick: host.quit }, 'Thôi'));
    },
    arrow: goal,
    help: goal,
    tick(x, z) { here = { x, z }; },
    talk(id) {
      if (id === 'n_pip') pip();
      else if (kase.suspects.some((s) => s.id === id)) question(id);
      else if (kase.clues.some((k) => k.from === id)) {
        const lines = kase.clues.filter((k) => k.from === id).map((k) => clueLine(k, lv));
        const m = modal(`👀 ${name(id)} đã thấy`);
        speak(c, lines.join(' '));
        m.body.append(...hear(id), h('p', { class: 'hint' }, 'Đã ghi vào 📒 Sổ.'), h('button', { class: 'primary', onclick: m.close }, 'Đã nhớ →'));
      } else return false;
      return true;
    },
  };
}
