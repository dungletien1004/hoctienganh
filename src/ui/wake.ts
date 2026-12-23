/**
 * Waking words out in the world, with no panel at all: walk up to each hopping grey thing to meet it
 * (it says its name and shows what it means), then hear the names one by one and go to the right thing.
 */
import type { Word } from '../content/types';
import { shuffle } from '../core/util';
import { canSpeak, sfx } from '../audio/audio';
import { h, toast } from './dom';
import { challengeFor, record } from './challenge';
import { speak, viMode, type Ctx } from './context';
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

export function wakeActivity(c: Ctx, family: readonly Word[], host: WakeHost, first?: string): Activity & { arrow(): { x: number; z: number } | null } {
  const queue = shuffle([...family]);
  const total = queue.length;
  let misses = 0, shown = !canSpeak(), peeked = false, ended = false, woken = 0;
  // met in the order the player walks to them; the one the round was started on is met where they stand
  const met: Word[] = [];
  const meeting = () => met.length < total;
  let here: { x: number; z: number } | null = null;
  const nearest = () => family.filter((w) => !met.includes(w)).map((w) => host.where(w.id)).filter((p): p is { x: number; z: number } => !!p)
    .sort((a, b) => (here ? Math.hypot(a.x - here.x, a.z - here.z) - Math.hypot(b.x - here.x, b.z - here.z) : 0))[0] ?? null;
  const meet = (w: Word) => {
    met.push(w);
    sfx.click();
    speak(c, `${w.en}. ${w.ex}`);
    host.redraw();
  };
  const say = () => speak(c, queue[0].en);
  const end = () => { if (ended) return; ended = true; host.over(woken); };
  const start = family.find((w) => w.id === first);
  if (start) setTimeout(() => { if (!ended) meet(start); }, 150);
  const last = () => met[met.length - 1];
  /** the first name has been asked for: until then the last thing met stays on the panel */
  let said = false;
  return {
    label: (id) => (said || ended || !family.some((w) => w.id === id) ? null : met.some((w) => w.id === id) ? '🔊 Nghe lại tên' : '👋 Gặp vật này'),
    panel: () => (meeting() || !said ? [
      h('b', {}, `🎨 Gặp ${total} vật đang nhún nhảy (${met.length}/${total})`),
      last() ? h('div', { class: 'met' }, h('span', { class: 'met-icon' }, last().icon), h('b', {}, last().en), ` = ${last().vi} `, h('button', { class: 'speak', 'aria-label': 'Nghe', onclick: () => speak(c, last().en) }, '🔊')) : h('div', {}, 'Đi theo mũi tên tới từng vật để nghe tên của nó.'),
      last() ? h('small', {}, last().ex, viMode(c) === 'show' ? h('span', { class: 'vi' }, ` (${last().exVi})`) : '') : '',
      h('div', { class: 'row' }, meeting() ? '' : h('button', { class: 'primary small', onclick: () => { said = true; say(); host.redraw(); } }, 'Sẵn sàng →'), h('button', { class: 'ghost small', onclick: end }, 'Thôi')),
    ] : [
      h('b', {}, `🎨 Gọi đúng tên (${total - queue.length + 1}/${total})`),
      h('div', {}, shown ? `Tới đúng vật: “${queue[0].en}”` : 'Nghe rồi chạm đúng vật xám bạn vừa gặp.'),
      h('div', { class: 'row' }, h('button', { class: 'speak', onclick: say }, '🔊 Nghe lại'),
        shown ? '' : h('button', { class: 'ghost small', onclick: () => { shown = peeked = true; host.redraw(); } }, '📄 Chữ'),
        h('button', { class: 'ghost small', onclick: end }, 'Thôi')),
    ]),
    // meeting them is no riddle, so the arrow goes to the nearest one not met yet; the names are, so there it waits for two misses
    arrow: () => (meeting() ? nearest() : misses >= 2 ? host.where(queue[0].id) : null),
    help: () => (meeting() ? nearest() : misses ? host.where(queue[0].id) : null),
    wants: (id) => !ended && family.some((w) => w.id === id) && !host.isAwake(id),
    // walked right away from it: the round is dropped, so the island does not stay silent waiting for it
    tick(x, z) {
      here = { x, z };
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
      if (picked && meeting()) {
        if (!met.includes(picked)) meet(picked);
        else speak(c, picked.en);
        return true;
      }
      // the last thing met is still being looked at: the first name is asked for when the player says so
      if (picked && !said) { speak(c, picked.en); return true; }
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
        toast(`Đó là “${picked.en}” (${picked.vi}). Bạn cần tìm “${word.en}” (${word.vi}).`, 4500);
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
