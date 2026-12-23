/** The game corner: short games that change every day, and can be played again for practice. */
import { tactGame } from './tact';
import { canCarry, messengerActivity } from './messenger';
import { momoGame } from './momo';
import { HOST } from '../game/friends';
import { lampGame } from './lamp';
import { gateGame } from './gate';
import { storeGame } from './store';
import { levelIndex } from '../learning/proficiency';
import { dayKey } from '../core/util';
import { ABOUT, BONUS_GAMES, closeRound, DAY_BONUS, easeOf, payFor, roundKey, seeded, shuffled, type GameId } from '../game/daily';
import { canSpeak, sfx } from '../audio/audio';
import { h, modal, type Modal } from './dom';
import { level, type Ctx } from './context';
import type { Activity, Host } from './activity';
import { radioActivity } from './radio';
import { mysteryActivity, neighbours } from './mystery';
import { marketGame } from './market';
import { guestActivity } from './guest';
import { rulesButton, withRules } from './howto';
import { journalGame } from './journal';
import { kitchenActivity } from './kitchen';
import { lostActivity, lostSpots } from './lost';
import { LEVEL_NAMES } from './panels';
import { resultEl } from './result';
import type { Done } from './round';
import { dictationGame, groupsGame, orderGame, pairsGame, secretGame } from './words';
import { openZones } from '../game/rules';

interface Entry {
  id: GameId; hint: string; needsVoice?: boolean;
  /** why it cannot be played yet */
  locked?(c: Ctx): string;
  play?(c: Ctx, m: Modal, day: string, done: Done): void;
  /** games that are walked through the island */
  start?(c: Ctx, day: string, host: Host): Activity;
  /** has a scene of its own, and a way of its own to go again */
  anytime?: boolean;
}
type Game = Entry & { name: string };

const secret: Entry = { id: 'secret', hint: 'Tìm ra từ nhờ màu của các chữ cái', play: secretGame };
const order: Entry = { id: 'order', hint: 'Xếp lại năm câu bị Sương xáo tung', play: orderGame };
const dictation: Entry = { id: 'dictation', hint: 'Năm câu từ đài tiếng vọng: ghi lại điều bạn nghe', needsVoice: true, play: dictationGame };
const pairs: Entry = { id: 'pairs', hint: 'Nhớ chỗ các thẻ rồi tìm sáu cặp', play: pairsGame };
const groups: Entry = { id: 'groups', hint: 'Chia 16 từ vào bốn giỏ, mỗi giỏ một nhóm', play: groupsGame };
const radio: Entry = { id: 'radio', hint: 'Nghe bản tin rồi đi làm theo trên đảo', start: radioActivity };
const mystery: Entry = {
  id: 'mystery', hint: 'Hỏi dân đảo, lần theo manh mối, tìm ra ai lấy',
  locked: (c) => (neighbours(c).length >= 3 ? '' : '🔒 Cần mở khu Làng'),
  start: mysteryActivity,
};

const market: Entry = { id: 'market', hint: 'Mua đủ danh sách: nghe giá và trả giá', play: marketGame };

const guest: Entry = {
  id: 'guest', hint: 'Hỏi khách thích gì rồi gợi ý đúng ba thứ',
  locked: (c) => (openZones(c.save).has('village') ? '' : '🔒 Cần mở khu Làng'),
  start: guestActivity,
};

const kitchen: Entry = {
  id: 'kitchen', hint: 'Nghe công thức, đi lấy nguyên liệu rồi nấu',
  locked: (c) => (openZones(c.save).has('village') ? '' : '🔒 Cần mở khu Làng'),
  start: kitchenActivity,
};

const journal: Entry = { id: 'journal', hint: 'Trả lời một câu về chính bạn, lưu vào Nhật ký đảo', play: journalGame };

const lost: Entry = {
  id: 'lost', hint: 'Nghe người lạc tả cảnh, đi tìm rồi dẫn họ đi',
  locked: (c) => (lostSpots(c).length >= 4 ? '' : '🔒 Cần mở khu Làng'),
  start: lostActivity,
};

const race: Entry = { id: 'race', hint: 'Lái thuyền quanh đảo, nghe rồi lao qua cổng đúng', anytime: true };

const store: Entry = { id: 'store', hint: 'a, the hay the others: lấy đúng thứ Rosa cần', play: storeGame };
const gate: Entry = { id: 'gate', hint: 'Đọc luật hôm nay, chọn đúng người được lên phà', play: gateGame };
const lamp: Entry = { id: 'lamp', hint: 'Vặn buổi chiều tới lúc mọi câu cùng đúng', play: lampGame };
const momo: Entry = { id: 'momo', hint: 'Tự ra lệnh bằng tiếng Anh, Momo làm đúng từng chữ', play: momoGame };
const messenger: Entry = {
  id: 'messenger', hint: 'Nghe người này nhắn, kể lại cho người kia',
  locked: (c) => (canCarry(c) ? '' : '🔒 Cần mở khu Làng'), start: messengerActivity,
};
const tact: Entry = { id: 'tact', hint: 'Câu nào cũng đúng ngữ pháp, câu nào hợp tình?', play: tactGame };
const tower: Entry = { id: 'tower', hint: 'Chọn cửa, trả lời, leo cao nhất có thể', anytime: true };

export const GAMES: readonly Game[] = [guest, mystery, radio, secret, pairs, order, dictation, groups, market, kitchen, journal, lost, race, tower, store, gate, lamp, momo, messenger, tact]
  .map((g) => ({ ...g, name: ABOUT[g.id].name }));

export const today = (c: Ctx) => {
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
  closeRound(c.save.games, id);
  const rounds = c.save.games.rounds, lostFirst = `lost:${id}`;
  if (c.save.games.done.includes(id)) {
    // lost at first, won at the second go: the rest of the pay is still there to be earned, once
    if (!won || !rounds[lostFirst]) return 0;
    delete rounds[lostFirst];
    const rest = payFor(id, true) - payFor(id, false);
    c.save.coins += rest;
    sfx.coin();
    return rest;
  }
  if (!won) rounds[lostFirst] = ['1'];
  if (!c.save.games.done.length) c.save.games.stamps++;
  c.save.games.done.push(id);
  c.save.friends.games[HOST[id]] = (c.save.friends.games[HOST[id]] ?? 0) + 1;
  let pay = payFor(id, won);
  if (c.save.games.done.length === BONUS_GAMES) pay += DAY_BONUS;
  c.save.coins += pay;
  c.save.xp += 10;
  sfx.coin();
  return pay;
}

export type Begin = (id: GameId, make?: (host: Host) => Activity) => void;

const watched = new WeakSet<HTMLElement>();
/** Every new screen of a game starts at its top, wherever the last one had been scrolled to. */
function fromTop(m: Modal) {
  if (watched.has(m.body)) return;
  watched.add(m.body);
  new MutationObserver((all) => { if (all.some((x) => [...x.addedNodes].includes(m.body.firstChild!))) m.body.scrollTop = 0; }).observe(m.body, { childList: true });
}

/** One round: the day's own, or after it another one for practice. `m` is the panel to play in, `back` redraws what it held. */
function playRound(c: Ctx, g: Game, m: Modal, begin: Begin, back: () => void) {
  const key = roundKey(c.save.games, g.id, today(c));
  c.commit();
  // the shift lives in this copy only: nothing outside the game sees the player at another level
  const own: Ctx = { ...c, shift: easeOf(g.id) };
  if (!g.play) {
    m.close();
    return begin(g.id, g.start && ((host) => g.start!(own, key, host)));
  }
  fromTop(m);
  const title = m.el.querySelector('h2')!, before = title.textContent;
  title.textContent = ABOUT[g.id].name;
  const rules = rulesButton(g.id);
  m.el.querySelector('header .x')?.before(rules);
  g.play(own, m, key, (line, won = true, missed = [], more = {}) => {
    const pay = finish(c, g.id, won);
    c.commit();
    const leave = () => { rules.remove(); title.textContent = before; };
    m.body.replaceChildren(resultEl(c, { id: g.id, line, won, pay, missed, ...more,
      again: () => { leave(); playRound(c, g, m, begin, back); },
      other: () => { leave(); back(); } }));
  });
}

/** Another round of a game walked through the island, once it is over. */
export function walkAgain(c: Ctx, id: GameId, begin: Begin) {
  const g = GAMES.find((x) => x.id === id)!, key = roundKey(c.save.games, id, today(c));
  c.commit();
  begin(id, (host) => g.start!({ ...c, shift: easeOf(id) }, key, host));
}

/** One game as a button in panel `m`; `back` redraws that panel when the game is over. */
export function gameCard(c: Ctx, g: Game, m: Modal, begin: Begin, back: () => void) {
  today(c);
  const { name, from, mins } = ABOUT[g.id];
  const played = c.save.games.done.includes(g.id), half = !!c.save.games.rounds[`at:${g.id}`];
  const mute = g.needsVoice && !canSpeak();
  const locked = g.locked?.(c) ?? '';
  const above = levelIndex(from) > levelIndex(level(c));
  return h('button', { class: 'option quest', disabled: mute || !!locked, onclick: () => withRules(c, g.id, () => playRound(c, g, m, begin, back)) },
    h('span', {}, `${played ? '✅ ' : ''}${name}`),
    h('small', {}, mute ? 'Máy này không có giọng đọc' : locked || (half ? '▶ Chơi tiếp chỗ đang dở' : played ? '🔁 Chơi lại để luyện, đề khác' : g.hint)),
    h('small', { class: 'game-fit' }, `${above ? '🌶️ Hơi khó với bạn · ' : ''}${from === 'PreA1' ? 'Ai cũng chơi được' : `Hợp từ ${LEVEL_NAMES[from]}`} · khoảng ${mins} phút`));
}

/** What an islander has for the player to do, the unplayed ones first. */
export const gamesOf = (c: Ctx, npc: string) => {
  today(c);
  return GAMES.filter((g) => HOST[g.id] === npc && !g.locked?.(c)).sort((a, b) => Number(c.save.games.done.includes(a.id)) - Number(c.save.games.done.includes(b.id)));
};

/** Three games a day within the player's reach, played differently from each other and the same all day. */
export function picksOf(c: Ctx, day: string): Game[] {
  const lv = levelIndex(level(c));
  const list = shuffled(GAMES.filter((g) => !g.locked?.(c) && (!g.needsVoice || canSpeak()) && levelIndex(ABOUT[g.id].from) <= lv), seeded(`picks:${day}`));
  const kinds = [list.find((g) => g.start), list.find((g) => g.play), list.find((g) => g.anytime)].filter((g): g is Game => !!g);
  return [...kinds, ...list.filter((g) => !kinds.includes(g))].slice(0, 3);
}

export function dailyBoard(c: Ctx, begin: Begin) {
  const day = today(c);
  const m = modal('🎲 Góc trò chơi hôm nay', { wide: true });
  let all = false;
  const menu = () => {
    const picks = picksOf(c, day);
    const rest = GAMES.filter((g) => !picks.includes(g) && !g.locked?.(c));
    const shut = GAMES.filter((g) => g.locked?.(c));
    const section = (title: string, list: readonly Game[]) => (list.length ? [h('h3', { class: 'games-head' }, title), ...list.map((g) => gameCard(c, g, m, begin, menu))] : []);
    m.body.replaceChildren(
      h('p', {}, c.save.games.done.length < BONUS_GAMES ? `Chơi ${BONUS_GAMES} trò bất kỳ trong ngày được thưởng thêm ${DAY_BONUS} 🪙 (${c.save.games.done.length}/${BONUS_GAMES}).`
        : gamesLeft(c) ? 'Đã nhận thưởng thêm hôm nay. Thích thì chơi tiếp nhé.' : 'Bạn đã chơi hết các trò hôm nay. Chơi lại để luyện lúc nào cũng được.'),
      ...section('⭐ Ba trò hôm nay', picks),
      // a wall of every game is no invitation; the rest are found with the people they belong to, or here
      ...(all ? [
        ...section('🏁 Đua và leo', rest.filter((g) => g.anytime)),
        ...section('🚶 Đi dạo trên đảo', rest.filter((g) => g.start)),
        ...section('🪑 Chơi tại chỗ', rest.filter((g) => g.play)),
        ...(shut.length ? [h('p', { class: 'hint' }, `🔒 Mở khu Làng để chơi thêm: ${shut.map((g) => ABOUT[g.id].name).join(', ')}`)] : []),
      ] : [h('p', { class: 'hint' }, 'Mỗi cư dân trên đảo cũng có trò riêng: đến nói chuyện để giúp họ và làm thân.'),
        h('button', { class: 'ghost', onclick: () => { all = true; menu(); } }, `Xem tất cả ${GAMES.length} trò`)]),
      h('p', { class: 'vi' }, `📆 Số ngày đã ghé đảo: ${c.save.streak.days}`),
    );
  };
  menu();
}
