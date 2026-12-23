import { pickWords } from '../learning/pick';
import { levelIndex } from '../learning/proficiency';
/** The game corner: short games that change every day. */
import type { Skill, Word } from '../content/types';
import { dayKey } from '../core/util';
import { applyAttempt } from '../game/rules';
import {
  BONUS_GAMES, DAY_BONUS, GAME_PAY, loosePieces, firstToday, groupRound, markGuess, plain, ROUNDS, seeded, shuffled, tokens, type GameId,
} from '../game/daily';
import { canSpeak, sfx } from '../audio/audio';
import { h, modal, toast, type Modal } from './dom';
import { level, speak, type Ctx } from './context';
import type { Activity, Host } from './activity';
import { radioActivity } from './radio';
import { mysteryActivity, neighbours } from './mystery';
import { marketGame } from './market';
import { guestActivity } from './guest';
import { journalGame } from './journal';
import { kitchenActivity } from './kitchen';
import { lostActivity, lostSpots } from './lost';
import { openZones } from '../game/rules';

interface Game {
  id: GameId; name: string; hint: string; needsVoice?: boolean;
  /** why it cannot be played yet */
  locked?(c: Ctx): string;
  play?(c: Ctx, m: Modal, day: string, done: (line: string) => void): void;
  /** games that are walked through the island */
  start?(c: Ctx, day: string, host: Host): Activity;
}

const attempt = (c: Ctx, where: GameId, w: Word, skill: Skill, ok: boolean, given: string, expected: string, hinted = false) =>
  void (firstToday(c.save.games, `${skill}:${w.id}`) && applyAttempt(c.save, { id: w.id, level: w.level, skill, ok, hinted, given, expected, where }));

/** Today's words for a game: drawn once by what the player needs, then kept until tomorrow. */
function roundFor(c: Ctx, id: keyof typeof ROUNDS, day: string): Word[] {
  const { n, fresh, fit } = ROUNDS[id];
  const kept = (c.save.games.rounds[id] ?? []).map((w) => c.words.find((x) => x.id === w)).filter((w): w is Word => !!w);
  if (kept.length === n) return kept;
  const seenVi = new Set<string>();
  const usable = c.words.filter((w) => fit(w) && (id !== 'pairs' || (!seenVi.has(w.vi) && !!seenVi.add(w.vi))));
  const words = pickWords(c.save, usable, level(c), n, { fresh, rand: seeded(`${id}:${day}`) });
  c.save.games.rounds[id] = words.map((w) => w.id);
  c.commit();
  return words;
}

const feedbackEl = () => h('div', { class: 'feedback', 'aria-live': 'polite' });

const typed = (label: string, onSend: (value: string) => void) => {
  const input = h('input', { type: 'text', 'aria-label': label, placeholder: label, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
  const send = () => { const v = input.value.trim(); if (v) onSend(v); };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
  return { input, row: h('div', { class: 'row' }, input, h('button', { class: 'primary', onclick: send }, 'Gửi')) };
};

const secret: Game = {
  id: 'secret', name: '🔐 Chữ bí mật', hint: 'Đoán từ trong 6 lượt nhờ màu các chữ cái',
  play(c, m, day, done) {
    const [w] = roundFor(c, 'secret', day);
    const n = w.en.length;
    let left = 6;
    const board = h('div', { class: 'guesses' });
    const note = feedbackEl();
    const say = () => { note.textContent = `Từ có ${n} chữ cái. Còn ${left} lượt.${left <= 3 ? ` Gợi ý: ${w.vi}.` : ''}`; };
    let replaying = false;
    const submit = (value: string) => {
      const guess = value.toLowerCase();
      if (!/^[a-z]+$/.test(guess) || guess.length !== n) { note.textContent = `Cần đúng ${n} chữ cái (a–z).`; return; }
      input.value = '';
      left--;
      if (!replaying) { c.save.games.tried.push(`guess:${guess}`); c.commit(); }
      board.append(h('div', { class: 'guess' }, ...markGuess(guess, w.en).map((mark, i) =>
        h('span', { class: `tile ${mark}`, 'aria-label': `${guess[i]}: ${mark === 'hit' ? 'đúng chỗ' : mark === 'near' ? 'sai chỗ' : 'không có'}` }, guess[i]))));
      const won = guess === w.en;
      if (!won && left) return say();
      // a lucky or unlucky guess says little; only an unaided solve counts, and lightly
      if (won) attempt(c, 'secret', w, 'writing', true, guess, w.en, true);
      won ? sfx.good() : sfx.bad();
      speak(c, w.en);
      done(`${won ? 'Đoán ra rồi!' : 'Lần này chưa ra.'} ${w.icon} ${w.en} = ${w.vi}. “${w.ex}”`);
    };
    const { input, row } = typed('Gõ một từ tiếng Anh', submit);
    m.body.replaceChildren(h('div', { class: 'instruction' }, '🟩 đúng chữ đúng chỗ · 🟨 có nhưng sai chỗ · ⬜ không có'), board, note, row);
    say();
    input.focus();
    replaying = true;
    for (const t of c.save.games.tried.filter((t) => t.startsWith('guess:'))) submit(t.slice(6));
    replaying = false;
  },
};

/** One question at a time, five questions, a score at the end. */
function series(words: Word[], m: Modal, ask: (w: Word, i: number, next: (ok: boolean) => void) => HTMLElement[], done: (line: string) => void) {
  let i = 0, right = 0;
  const show = () => {
    if (i >= words.length) return done(`Đúng ${right}/${words.length} câu.`);
    const at = i;
    m.body.replaceChildren(h('div', { class: 'instruction' }, `Câu ${at + 1}/${words.length}`), ...ask(words[at], at, (ok) => {
      if (at !== i) return;
      if (ok) right++;
      i++;
      show();
    }));
  };
  show();
}

const order: Game = {
  id: 'order', name: '🧩 Ghép câu', hint: 'Xếp lại năm câu bị Sương xáo tung',
  play(c, m, day, done) {
    series(roundFor(c, 'order', day), m, (w, i, next) => {
      const answer = loosePieces(w.ex, c.words);
      const rand = seeded(`${day}:${i}`);
      let bank = shuffled(answer, rand);
      if (bank.join(' ') === answer.join(' ')) bank = [...bank.slice(1), bank[0]];
      const chosen: number[] = [];
      let tries = 0, settled = false;
      const line = h('div', { class: 'built' });
      const chips = h('div', { class: 'row chips' });
      const note = feedbackEl();
      const draw = () => {
        line.replaceChildren(...chosen.map((k) => h('button', { class: 'ghost', onclick: () => { if (!settled) { chosen.splice(chosen.indexOf(k), 1); draw(); } } }, bank[k])));
        chips.replaceChildren(...bank.map((word, k) => h('button', { class: 'ghost', disabled: chosen.includes(k), onclick: () => {
          if (settled) return;
          chosen.push(k);
          draw();
          if (chosen.length === bank.length) check();
        } }, word)));
      };
      const check = () => {
        const given = chosen.map((k) => bank[k]).join(' ');
        const ok = plain(given) === plain(w.ex);
        tries++;
        if (tries === 1) attempt(c, 'order', w, 'grammar', ok, given, w.ex);
        if (!ok && tries < 2) {
          sfx.bad();
          note.textContent = 'Chưa đúng thứ tự. Chạm một từ để gỡ ra, hoặc xếp lại.';
          chosen.length = 0;
          return draw();
        }
        settled = true;
        ok ? sfx.good() : sfx.bad();
        speak(c, w.ex);
        note.replaceChildren(h('div', {}, `${ok ? '✓' : 'Đáp án:'} ${w.ex}`), h('div', { class: 'vi' }, w.exVi),
          h('button', { class: 'primary', onclick: () => next(ok) }, 'Tiếp'));
      };
      draw();
      return [h('div', { class: 'vi' }, w.exVi), line, chips, note];
    }, done);
  },
};

const dictation: Game = {
  id: 'dictation', name: '🎧 Nghe rồi gõ', hint: 'Năm câu từ đài tiếng vọng, gõ lại điều bạn nghe', needsVoice: true,
  play(c, m, day, done) {
    series(roundFor(c, 'dictation', day), m, (w, _i, next) => {
      const note = feedbackEl();
      let answered = false;
      const { input, row } = typed('Gõ câu bạn nghe', (value) => {
        if (answered) return;
        answered = true;
        const ok = plain(value) === plain(w.ex);
        attempt(c, 'dictation', w, 'listening', ok, value, w.ex);
        ok ? sfx.good() : sfx.bad();
        note.replaceChildren(h('div', {}, `${ok ? '✓' : 'Câu đúng:'} ${w.ex}`), h('div', { class: 'vi' }, w.exVi),
          h('button', { class: 'primary', onclick: () => next(ok) }, 'Tiếp'));
      });
      speak(c, w.ex);
      setTimeout(() => input.focus(), 0);
      return [h('div', { class: 'row' },
        h('button', { class: 'speak huge', 'aria-label': 'Nghe lại', onclick: () => speak(c, w.ex) }, '🔊'),
        h('button', { class: 'ghost', onclick: () => speak(c, tokens(w.ex).join(', ')) }, '🐢 Từng từ')), row, note];
    }, done);
  },
};

const pairs: Game = {
  id: 'pairs', name: '🃏 Lật cặp', hint: 'Tìm sáu cặp từ và nghĩa, càng ít lượt càng hay',
  play(c, m, day, done) {
    const words = roundFor(c, 'pairs', day);
    const cards = shuffled(words.flatMap((w) => [{ w, text: w.en, en: true }, { w, text: w.vi, en: false }]), seeded(`board:${day}`));
    let open: number[] = [], turns = 0, locked = false;
    const solved = new Set<string>();
    const note = feedbackEl();
    const grid = h('div', { class: 'cards' });
    const draw = () => grid.replaceChildren(...cards.map((card, k) => {
      const up = open.includes(k) || solved.has(card.w.id);
      return h('button', { class: `card${solved.has(card.w.id) ? ' solved' : ''}`, disabled: up, 'aria-label': up ? card.text : `Thẻ ${k + 1}`, onclick: () => {
        if (locked) return;
        open.push(k);
        if (card.en) speak(c, card.text);
        if (open.length === 2) {
          turns++;
          const [a, b] = open.map((j) => cards[j]);
          if (a.w.id === b.w.id) {
            solved.add(a.w.id);
            open = [];
            sfx.good();
          } else {
            locked = true;
            setTimeout(() => { open = []; locked = false; draw(); }, 900);
          }
        }
        note.textContent = `Lượt: ${turns}`;
        draw();
        if (solved.size === words.length) done(`Xong sau ${turns} lượt.`);
      } }, up ? card.text : '❔');
    }));
    draw();
    m.body.replaceChildren(grid, note);
  },
};

const groups: Game = {
  id: 'groups', name: '🧺 Bốn giỏ', hint: 'Chia 16 từ vào bốn giỏ, mỗi giỏ một họ',
  play(c, m, day, done) {
    const puzzle = groupRound(level(c), day);
    let left = shuffled(puzzle.groups.flatMap((g) => g.words), seeded(`baskets:${day}`));
    let mistakes = 0;
    const picked = new Set<string>();
    // a beginner cannot group words they have never met
    const meaning = (word: string) => (levelIndex(level(c)) <= 1 && mistakes > 0 ? c.words.find((w) => w.en === word)?.vi ?? '' : '');
    const solved: typeof puzzle.groups = [];
    const note = feedbackEl();
    const area = h('div', {});
    const end = () => done(`${mistakes < 4 ? 'Đủ bốn giỏ!' : 'Đáp án:'} ${puzzle.groups.map((g) => `${g.en === g.vi ? g.en : `${g.en} (${g.vi})`}: ${g.words.join(', ')}`).join(' · ')}`);
    const check = () => {
      const hit = puzzle.groups.find((g) => g.words.every((w) => picked.has(w)));
      picked.clear();
      if (hit) {
        solved.push(hit);
        left = left.filter((w) => !hit.words.includes(w));
        sfx.good();
        note.textContent = '';
        if (!left.length) return end();
      } else {
        mistakes++;
        sfx.bad();
        if (mistakes >= 4) return end();
        note.textContent = `Chưa cùng họ. Còn ${4 - mistakes} lần thử sai.`;
      }
      draw();
    };
    const draw = () => area.replaceChildren(
      ...solved.map((g) => h('div', { class: 'basket' }, h('b', {}, g.en === g.vi ? g.en : `${g.en} · ${g.vi}`), h('div', {}, g.words.join(', ')))),
      h('div', { class: 'cards four' }, ...left.map((word) => h('button', { class: `card${picked.has(word) ? ' picked' : ''}`, 'aria-pressed': String(picked.has(word)), onclick: () => {
        if (picked.has(word)) picked.delete(word);
        else { picked.add(word); speak(c, word); }
        if (picked.size === 4) return check();
        draw();
      } }, word, meaning(word) ? h('small', { class: 'vi' }, meaning(word)) : ''))),
    );
    draw();
    m.body.replaceChildren(h('div', { class: 'instruction' }, 'Chọn 4 từ cùng một họ.'), area, note);
  },
};

const radio: Game = { id: 'radio', name: '📻 Đài Tiếng Vọng', hint: 'Nghe bản tin rồi đi làm theo trên đảo', start: radioActivity };
const mystery: Game = {
  id: 'mystery', name: '🔎 Vụ mất đồ', hint: 'Hỏi dân đảo, lần theo manh mối, tìm ra ai lấy',
  locked: (c) => (neighbours(c).length >= 3 ? '' : '🔒 Cần mở khu Làng'),
  start: mysteryActivity,
};

const market: Game = { id: 'market', name: '🛍️ Chợ phiên', hint: 'Mua đủ danh sách: nghe giá và trả giá', play: marketGame };

const guest: Game = {
  id: 'guest', name: '🛳️ Khách chuyến phà', hint: 'Hỏi khách thích gì rồi gợi ý đúng ba thứ',
  locked: (c) => (openZones(c.save).has('village') ? '' : '🔒 Cần mở khu Làng'),
  start: guestActivity,
};

const kitchen: Game = {
  id: 'kitchen', name: '🍲 Bếp Nana', hint: 'Nghe công thức, đi lấy nguyên liệu rồi nấu',
  locked: (c) => (openZones(c.save).has('village') ? '' : '🔒 Cần mở khu Làng'),
  start: kitchenActivity,
};

const journal: Game = { id: 'journal', name: '📖 Một câu cho hôm nay', hint: 'Trả lời một câu về chính bạn, lưu vào Nhật ký đảo', play: journalGame };

const lost: Game = {
  id: 'lost', name: '🌫️ Lạc trong Sương', hint: 'Nghe người lạc tả cảnh, đi tìm rồi dẫn họ đi',
  locked: (c) => (lostSpots(c).length >= 4 ? '' : '🔒 Cần mở khu Làng'),
  start: lostActivity,
};

export const GAMES: readonly Game[] = [guest, mystery, radio, secret, pairs, order, dictation, groups, market, kitchen, journal, lost];

const today = (c: Ctx) => {
  const day = dayKey();
  if (c.save.games.day !== day) c.save.games = { ...c.save.games, day, done: [], tried: [], rounds: {} };
  return day;
};

export const gamesLeft = (c: Ctx) => {
  today(c);
  return GAMES.filter((g) => !c.save.games.done.includes(g.id) && (!g.needsVoice || canSpeak()) && !g.locked?.(c)).length;
};

export function finish(c: Ctx, id: GameId, won = true): number {
  today(c);
  if (c.save.games.done.includes(id)) return 0;
  if (!c.save.games.done.length) c.save.games.stamps++;
  c.save.games.done.push(id);
  let pay = won ? GAME_PAY : 5;
  if (c.save.games.done.length === BONUS_GAMES) pay += DAY_BONUS;
  c.save.coins += pay;
  c.save.xp += 10;
  sfx.coin();
  return pay;
}

export function dailyBoard(c: Ctx, begin: (id: GameId, make: (host: Host) => Activity) => void) {
  const day = today(c);
  const m = modal('🎲 Góc trò chơi hôm nay', { wide: true });
  const card = (g: Game) => {
    const played = c.save.games.done.includes(g.id);
    const mute = g.needsVoice && !canSpeak();
    const locked = g.locked?.(c) ?? '';
    return h('button', { class: 'option quest', disabled: played || mute || !!locked, onclick: () => {
      if (g.start) {
        m.close();
        return begin(g.id, (host) => g.start!(c, day, host));
      }
      g.play!(c, m, day, (line) => {
        const pay = finish(c, g.id);
        c.commit();
        if (pay) toast(`🎲 +${pay} 🪙`);
        m.body.replaceChildren(h('div', { class: 'big-icon' }, '🎉'), h('p', { class: 'prompt' }, line),
          h('button', { class: 'primary', onclick: menu }, 'Trò khác'));
      });
    } }, h('span', {}, `${played ? '✅ ' : ''}${g.name}`), h('small', {}, mute ? 'Máy này không có giọng đọc' : locked || g.hint));
  };
  // eleven games in one list is a wall: one stands out each day, the rest are sorted by how they are played
  const sections = () => {
    const open = GAMES.filter((g) => !g.locked?.(c));
    const shut = GAMES.filter((g) => !open.includes(g));
    // the same star all day, played or not
    const star = shuffled(open.filter((g) => !g.needsVoice || canSpeak()), seeded(`star:${day}`))[0];
    const rest = open.filter((g) => g !== star);
    const section = (title: string, list: readonly Game[]) => [h('h3', { class: 'games-head' }, title), ...list.map(card)];
    return [
      ...section('⭐ Trò hôm nay', [star]),
      ...section('🚶 Đi dạo trên đảo', rest.filter((g) => g.start)),
      ...section('🪑 Chơi tại chỗ', rest.filter((g) => !g.start)),
      ...(shut.length ? [h('p', { class: 'hint' }, `🔒 Mở khu Làng để chơi thêm: ${shut.map((g) => g.name).join(', ')}`)] : []),
    ];
  };
  const menu = () => {
    m.body.replaceChildren(
      h('p', {}, c.save.games.done.length < BONUS_GAMES ? `Mỗi ngày một ván mới. Chơi ${BONUS_GAMES} trò bất kỳ được thưởng thêm ${DAY_BONUS} 🪙 (${c.save.games.done.length}/${BONUS_GAMES}).`
        : gamesLeft(c) ? 'Đã nhận thưởng hôm nay. Thích thì chơi tiếp nhé.' : 'Bạn đã chơi hết hôm nay. Mai có ván mới!'),
      ...sections(),
      h('p', { class: 'vi' }, `📮 Số ngày đã ghé: ${c.save.games.stamps}`),
    );
  };
  menu();
}
