/** The end of a quest, told once and in one place: what came back, what was earned, and what waits next. */
import type { Quest } from '../content/types';
import { questWords } from '../game/ramp';
import { h, modal } from './dom';
import { speakButton, type Ctx } from './context';

export interface Earned { coins: number; /** what the quest pays when nothing goes wrong */ full: number; xp: number; clean: number; graded: number; bonus: number }

export function questDone(c: Ctx, q: Quest, e: Earned, next: { text: string; go: () => void } | null, news: string[]): Promise<null> {
  const words = questWords(q).map((id) => c.words.find((w) => w.id === id)).filter((w) => !!w && !!c.save.cards[w.id]).slice(0, 6);
  const m = modal('🎉 Xong nhiệm vụ!');
  m.body.append(
    h('p', { class: 'prompt' }, q.title.vi),
    words.length ? h('div', { class: 'gained' }, h('div', { class: 'instruction' }, 'Những từ bạn vừa dùng được'),
      ...words.map((w) => h('span', { class: 'gained-word' }, `${w!.icon} `, h('b', {}, w!.en), ` ${w!.vi} `, speakButton(c, w!.en)))) : '',
    h('p', { class: 'earned' }, `+${e.coins + e.bonus} 🪙 · +${e.xp} ⭐`),
    // said only when there is something to be glad about: a new player who guessed wrong has just finished their first quest
    e.graded && e.clean ? h('p', { class: 'hint' }, e.clean === e.graded ? `Đúng ngay${e.graded > 1 ? ` cả ${e.graded} bước` : ' lần đầu'}, thưởng thêm ${e.bonus} 🪙` : `${e.clean}/${e.graded} bước đúng ngay lần đầu, thưởng thêm ${e.bonus} 🪙`) : '',
    e.coins < e.full ? h('p', { class: 'hint' }, `Từ mức B1, tiền công tính theo số bước đúng ngay: nhận ${e.coins}/${e.full} 🪙 vì đúng ngay ${e.clean}/${e.graded} bước.`) : '',
    ...news.map((n) => h('p', { class: 'news' }, n)),
    next ? h('div', { class: 'next-up' }, h('small', {}, 'Việc tiếp theo'), h('div', {}, next.text)) : '',
    h('div', { class: 'row wrap' },
      next ? h('button', { class: 'primary', onclick: () => { m.close(); next.go(); } }, 'Đi tiếp →') : '',
      h('button', { class: next ? 'ghost' : 'primary', onclick: m.close }, next ? 'Tự đi dạo' : 'Tuyệt')),
    h('p', { class: 'hint' }, 'Đã lưu. Nghỉ lúc nào cũng được.'));
  return m.closed;
}
