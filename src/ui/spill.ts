import { makeSpill, nameOf, type Spill } from '../game/spill';
import { applyAttempt } from '../game/rules';
import { levelIndex } from '../learning/proficiency';
import { canSpeak, sfx } from '../audio/audio';
import { h, toast } from './dom';
import { level, speak, viMode, type Ctx } from './context';
import type { Activity } from './activity';

export interface Ground {
  /** the thing the player is standing on, or -1 */
  dropAt(): number;
  /** takes one away; `null` clears them all */
  takeDrop(i: number | null): void;
}

/** `name` is whoever's cart tipped over. `over(coins)` is called once, 0 when the player walks off or gives up. */
export function spillActivity(c: Ctx, name: string, spill: Spill, ground: Ground, start: [number, number], over: (coins: number) => void): Activity {
  let hinted = false, shown = !canSpeak(), tries = 0, standing = -1, ended = false;
  const end = (coins: number) => { if (ended) return; ended = true; ground.takeDrop(null); over(coins); };
  const say = () => speak(c, spill.say);
  toast(`🛒 Ôi! Xe của ${name} đổ rồi!`, 3500);
  sfx.quest();
  say();
  return {
    panel: () => [
      h('b', {}, `🛒 ${name} đánh rơi đồ`),
      h('div', {}, shown ? `“${spill.say}”` : 'Nghe rồi chạy tới đúng món.', shown && viMode(c) === 'show' ? h('div', { class: 'vi' }, spill.vi) : ''),
      h('div', { class: 'row' }, h('button', { class: 'speak', onclick: say }, '🔊 Nghe lại'),
        shown ? '' : h('button', { class: 'ghost small', onclick: (e: Event) => { hinted = true; shown = true; (e.currentTarget as HTMLElement).closest('.tracker')!.dispatchEvent(new CustomEvent('redraw', { bubbles: true })); } }, '📄 Chữ'),
        h('button', { class: 'ghost small', onclick: () => end(0) }, 'Thôi')),
    ],
    tick(x, z) {
      if (ended) return;
      if (Math.hypot(x - start[0], z - start[1]) > 34) return end(0);
      const at = ground.dropAt();
      if (at === standing) return;
      standing = at;
      if (at < 0) return;
      const ok = at === spill.target;
      if (tries++ === 0) applyAttempt(c.save, { id: `spill:${spill.point}`, level: spill.level, skill: canSpeak() ? 'listening' : 'reading', ok, hinted: hinted || (shown && viMode(c) === 'show'), point: spill.point, given: nameOf(spill.drops[at]), expected: `${spill.say} → ${nameOf(spill.drops[spill.target])}` });
      if (ok) {
        sfx.awaken();
        toast(`✨ ${name}: “That’s it! Thank you!” · ${spill.say}`, 4500);
        return end(tries === 1 ? 10 : 5);
      }
      sfx.bad();
      ground.takeDrop(at);
      const line = `No, that’s ${nameOf(spill.drops[at])}!`;
      speak(c, line);
      toast(`${name}: “${line}”`, 3500);
    },
  };
}

export const newSpill = (c: Ctx) => makeSpill(levelIndex(level(c)));
