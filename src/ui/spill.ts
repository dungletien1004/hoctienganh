import { makeSpill, nameOf, nameVi, type Spill } from '../game/spill';
import { applyAttempt } from '../game/rules';
import { levelIndex } from '../learning/proficiency';
import { canSpeak, sfx } from '../audio/audio';
import { h, toast } from './dom';
import { level, speak, viMode, type Ctx } from './context';
import { slim, small } from './walk';
import type { Activity } from './activity';

export interface Ground {
  /** the thing the player is standing on, or -1 */
  dropAt(): number;
  /** takes one away; `null` clears them all */
  takeDrop(i: number | null): void;
}

/** `name` is whoever's cart tipped over. `over(coins)` is called once, 0 when the player walks off or gives up. */
export function spillActivity(c: Ctx, name: string, spill: Spill, ground: Ground, start: [number, number], over: (coins: number) => void): Activity {
  let hinted = false, shown = !canSpeak(), tries = 0, standing: number | null = null, ended = false;
  const end = (coins: number) => { if (ended) return; ended = true; ground.takeDrop(null); over(coins); };
  const say = () => speak(c, spill.say);
  const vi = (text: string) => (viMode(c) === 'english' ? '' : ` (${text})`);
  toast(`🛒 Ôi! Xe của ${name} đổ rồi! Nghe rồi chạy tới món ${name} cần.`, 4500);
  sfx.quest();
  say();
  return {
    panel: () => slim(`🛒 ${name} đánh rơi đồ`,
      shown ? [`“${spill.say}”`, viMode(c) === 'show' ? h('small', {}, ` ${spill.vi}`) : ''] : 'Nghe rồi chạy tới đúng món.',
      h('button', { class: 'speak small', 'aria-label': 'Nghe lại', onclick: say }, '🔊 Nghe'),
      shown ? null : small('📄 Chữ', 'Hiện chữ', () => { hinted = true; shown = true; document.querySelector('.tracker')?.dispatchEvent(new CustomEvent('redraw', { bubbles: true })); }),
      h('button', { class: 'ghost small', onclick: () => end(0) }, 'Thôi')),
    tick(x, z) {
      if (ended) return;
      if (Math.hypot(x - start[0], z - start[1]) > 34) return end(0);
      const at = ground.dropAt();
      // where the player happens to stand when it all falls down is not an answer
      if (standing === null) { standing = at; return; }
      if (at === standing) return;
      standing = at;
      if (at < 0) return;
      const ok = at === spill.target, got = spill.drops[at];
      if (tries++ === 0) applyAttempt(c.save, { id: `spill:${spill.point}`, level: spill.level, skill: canSpeak() ? 'listening' : 'reading', ok, hinted: hinted || (shown && viMode(c) === 'show'), point: spill.point, given: nameOf(got), expected: `${spill.say} → ${nameOf(spill.drops[spill.target])}` });
      if (ok) {
        sfx.awaken();
        toast(`✨ ${name}: “That’s it! Thank you!” · ${spill.say}${vi(spill.vi)}`, 5000);
        return end(tries === 1 ? 10 : 5);
      }
      sfx.bad();
      ground.takeDrop(at);
      const line = `No, that’s ${nameOf(got)}!`;
      speak(c, `${line} ${spill.say}`);
      toast(`${name}: “${line}”${vi(nameVi(got))} ${name} cần: “${spill.say}”${vi(spill.vi)}`, 6000);
    },
  };
}

export const newSpill = (c: Ctx) => makeSpill(levelIndex(level(c)));
