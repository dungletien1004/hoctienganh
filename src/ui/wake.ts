/** Waking words out in the world: after the cards, hear a name and walk to the grey thing it belongs to. */
import type { Word } from '../content/types';
import { shuffle } from '../core/util';
import { canSpeak, sfx } from '../audio/audio';
import { h, toast } from './dom';
import { challengeFor, record } from './challenge';
import { speak, type Ctx } from './context';
import type { Activity } from './activity';

export interface WakeHost {
  /** give the thing its colour back */
  wake(id: string): void;
  isAwake(id: string): boolean;
  where(id: string): { x: number; z: number } | null;
  redraw(): void;
  /** called once; `woken` is how many came back */
  over(woken: number): void;
}

export function wakeActivity(c: Ctx, family: readonly Word[], host: WakeHost): Activity & { arrow(): { x: number; z: number } | null } {
  const queue = shuffle([...family]);
  const total = queue.length;
  let misses = 0, shown = !canSpeak(), peeked = false, ended = false, woken = 0;
  const say = () => speak(c, queue[0].en);
  const end = () => { if (ended) return; ended = true; host.over(woken); };
  setTimeout(() => { if (!ended) say(); }, 400);
  return {
    panel: () => [
      h('b', {}, `🎨 Gọi đúng tên (${total - queue.length + 1}/${total})`),
      h('div', {}, shown ? `Tới đúng vật: “${queue[0].en}”` : 'Nghe rồi chạm đúng vật xám bạn vừa gặp.'),
      h('div', { class: 'row' }, h('button', { class: 'speak', onclick: say }, '🔊 Nghe lại'),
        shown ? '' : h('button', { class: 'ghost small', onclick: () => { shown = peeked = true; host.redraw(); } }, '📄 Chữ'),
        h('button', { class: 'ghost small', onclick: end }, 'Thôi')),
    ],
    // after two misses the arrow shows the way: nobody should be left wandering
    arrow: () => (misses >= 2 ? host.where(queue[0].id) : null),
    wants: (id) => !ended && family.some((w) => w.id === id) && !host.isAwake(id),
    // walked right away from it: the round is dropped, so the island does not stay silent waiting for it
    tick(x, z) {
      if (ended) return;
      const at = host.where(queue[0].id);
      if (at && Math.hypot(at.x - x, at.z - z) > 55) {
        toast('🎨 Những vật ấy vẫn chờ bạn. Lúc khác quay lại đánh thức nhé.', 4000);
        end();
      }
    },
    touch(id) {
      if (ended) return false;
      const picked = family.find((w) => w.id === id);
      // something woken earlier may be looked at as usual; other grey things wait their turn
      if (!picked) {
        if (host.isAwake(id)) return false;
        toast('Vật này chưa tới lượt. Tìm những vật bạn vừa gặp trước nhé.', 3000);
        return true;
      }
      if (host.isAwake(id)) return false;
      const word = queue[0];
      const ok = picked.id === word.id;
      const ch = challengeFor(c, word.id, 'listen')!;
      const first = !c.save.cards[word.id];
      // straight after the card this is rehearsal; after a miss or a look at the word it is helped as well
      if (first || ok) record(c, ch, { ok, given: picked.vi, hinted: misses > 0 || peeked, skill: shown ? 'reading' : 'listening' }, true);
      if (!ok) {
        misses++;
        sfx.bad();
        toast(`Đó là “${picked.en}” (${picked.vi}). Nghe lại nhé.`, 3500);
        say();
        c.commit();
        host.redraw();
        return true;
      }
      host.wake(word.id);
      woken++;
      queue.shift();
      misses = 0;
      peeked = false;
      shown = !canSpeak();
      if (!queue.length) end();
      else {
        host.redraw();
        setTimeout(() => { if (!ended) say(); }, 900);
      }
      c.commit();
      return true;
    },
  };
}
