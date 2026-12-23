/** The last screen of every game: what came of it, what was missed and why, and the way to another round. */
import { ABOUT, payFor, type GameId } from '../game/daily';
import type { Missed } from './activity';
import { speakButton, type Ctx } from './context';
import { h } from './dom';

/** Something to try next time, for the game that was just lost. */
const NEXT_TIME: Record<GameId, string> = {
  guest: 'Lần sau hỏi cả hai câu rồi hãy chọn: khách luôn nói rõ mình thích gì.',
  mystery: 'Lần sau so từng manh mối 🧩 với từng người trong Sổ trước khi chọn.',
  radio: 'Lần sau bấm 📄 Chữ để đọc lại bản tin khi nghe chưa kịp.',
  secret: 'Lần sau thử trước một từ có nhiều chữ hay gặp như a, e, o, r, s, t.',
  pairs: 'Lần sau nhớ theo hàng: đọc thầm từng hàng lúc thẻ còn ngửa.',
  order: 'Lần sau tìm “ai” trước, rồi “làm gì”, cuối cùng mới tới “ở đâu, khi nào”.',
  dictation: 'Lần sau nghe hai lượt: lượt đầu bắt ý, lượt sau bắt từng từ. Có nút 🐢 Từng từ.',
  groups: 'Lần sau tìm giỏ dễ nhất trước, các giỏ còn lại sẽ ít từ hơn.',
  market: 'Lần sau trả giá ở gần giữa: thấp quá người bán không chịu, cao quá thì hết xu.',
  kitchen: 'Lần sau nghe riêng từng bước, để ý first, then, after that.',
  journal: 'Mai lại có một câu hỏi khác.',
  lost: 'Lần sau tìm một vật thật riêng trong lời tả, rồi nghĩ xem nó ở đâu trên đảo.',
  race: 'Lần sau nghe hết từ rồi mới lái.',
  tower: 'Lần sau chọn cửa vừa sức trước, để dành cửa khó khi còn nhiều tim.',
  store: 'Lần sau để ý từ nhỏ đứng trước đồ vật: a là cái nào cũng được, the là đúng cái đã nói.',
  gate: 'Lần sau xét từng người với từng luật, đừng xét cả hàng một lúc.',
  lamp: 'Lần sau làm cho một câu đúng trước, rồi vặn tiếp tới khi câu kia cũng đúng.',
  momo: 'Lần sau nói từng việc một: Put the … , rồi in, on, under, và chỗ đặt.',
  messenger: 'Lần sau đổi người trước: I thành he hoặc she, my thành his hoặc her.',
  tact: 'Lần sau thử nghĩ: nếu người ta nói câu này với mình, mình có vui không?',
};

export interface Ending {
  id: GameId;
  line: string;
  won: boolean;
  pay: number;
  missed?: readonly Missed[];
  /** heard again when nothing was missed */
  review?: readonly Missed[];
  icon?: string;
  /** another round, for practice */
  again(): void;
  other(): void;
  /** for a game walked through the island, where there is no board behind the panel */
  leave?(): void;
}

const list = (c: Ctx, title: string, items: readonly Missed[]) => {
  const seen = new Set<string>();
  const each = items.filter((x) => !seen.has(x.en) && !!seen.add(x.en));
  return each.length ? h('div', { class: 'slips' }, h('b', {}, title), ...each.map((x) => h('div', { class: 'slip-row' },
    speakButton(c, x.en), h('div', {}, h('b', {}, x.en), x.vi ? h('div', { class: 'vi' }, x.vi) : '', x.why ? h('div', { class: 'why' }, `💡 ${x.why}`) : '')))) : '';
};

export function resultEl(c: Ctx, e: Ending): HTMLElement {
  const missed = e.missed ?? [];
  return h('div', { class: `ending ${e.won ? 'won' : 'lost'}` },
    h('div', { class: 'big-icon' }, e.icon ?? (e.won ? '🎉' : '💪')),
    h('p', { class: 'prompt' }, e.line),
    e.won ? '' : h('p', { class: 'ending-tip' }, `Chưa được lần này, không sao. ${NEXT_TIME[e.id]}`),
    e.pay ? h('p', {}, `🎲 +${e.pay} 🪙${e.won ? '' : ' vì đã cố gắng'}${e.pay > payFor(e.id, e.won) ? ` (có ${e.pay - payFor(e.id, e.won)} 🪙 thưởng đủ 3 trò)` : ''}`) : h('p', { class: 'hint' }, 'Ván luyện thêm. Mỗi trò trả thưởng một lần mỗi ngày.'),
    missed.length ? list(c, 'Nghe lại chỗ đã trượt', missed) : list(c, 'Nghe lại', e.review ?? []),
    h('div', { class: 'ending-go' },
      h('button', { class: 'primary', onclick: e.again }, '🔁 Chơi lại', h('small', {}, e.pay && !e.won ? 'thắng thì được bù xu' : 'luyện, không thêm thưởng')),
      h('button', { class: 'ghost', onclick: e.other }, 'Trò khác'),
      e.leave ? h('button', { class: 'ghost', onclick: e.leave }, 'Về đảo') : ''));
}

export const endingTitle = (id: GameId, won: boolean) => `${ABOUT[id].name}${won ? '' : ' · hết lượt'}`;
