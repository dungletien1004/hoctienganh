/**
 * The practice of a quest step, done on the island instead of in a panel: a neighbour names a thing and the
 * player walks to it; a sentence has a gap and the answers lie on the ground, to be stood on.
 */
import type { Drill, Word } from '../content/types';
import { PATTERNS } from '../content/patterns';
import { drillChallenge } from '../learning/challenge';
import { canSpeak, sfx } from '../audio/audio';
import { h, modal, toast } from './dom';
import { challengeFor, learnTogether, patternCard, record } from './challenge';
import { speak, viMode, type Ctx } from './context';
import type { Activity } from './activity';

export type Task = { word: Word } | { drill: Drill };
export const taskId = (t: Task) => ('word' in t ? t.word.id : t.drill.id);

/** longer answers cannot be read off the ground */
const LABEL = 18;
/** seconds of standing still that make a choice: running across an answer is not one */
const DWELL = 500;

export const fitsGround = (d: Drill) => [d.answer, ...d.wrong].every((a) => a.length <= LABEL);

export interface OutingHost {
  where(id: string): { x: number; z: number } | null;
  isAwake(id: string): boolean;
  wake(id: string): void;
  /** put answers on the ground round the player; false when there is no room. `null` clears them */
  lay(labels: string[] | null): boolean;
  standing(): number;
  redraw(): void;
  /** finish these in a panel after all */
  inPanel(ids: string[]): void;
  /** `done` is false when the player left before the end */
  over(done: boolean): void;
}

/** What has to be shown before going out: new words on one screen, then patterns never seen. False when closed early. */
export async function prepare(c: Ctx, title: string, tasks: readonly Task[], intro?: Node): Promise<Set<string> | null> {
  const words = tasks.flatMap((t) => ('word' in t && !c.save.cards[t.word.id] ? [t.word.id] : []));
  const drills = tasks.flatMap((t) => ('drill' in t && !c.save.cards[t.drill.id] && viMode(c) === 'show' && PATTERNS[t.drill.point] ? [t.drill] : []));
  const shown = new Set<string>();
  if (!intro && !words.length && !drills.length) return shown;
  let closed = false;
  const m = modal(title, { onClose: () => { closed = true; } });
  const go = async (p: Promise<void>) => { await Promise.race([p, m.closed]); return !closed; };
  if (intro && !(await go(new Promise((next) => m.body.replaceChildren(intro, h('button', { class: 'primary', onclick: () => next() }, 'Bắt đầu →')))))) return null;
  if (words.length && !(await go(learnTogether(c, words, m.body)))) return null;
  const points = new Set<string>();
  for (const d of drills) {
    shown.add(d.id);
    if (points.has(d.point)) continue;
    points.add(d.point);
    if (!(await go(patternCard(c, PATTERNS[d.point]!, m.body)))) return null;
  }
  m.close();
  return shown;
}

/** `shown` holds the drills whose pattern was explained a moment ago: answering those is rehearsal. */
export function outingActivity(c: Ctx, npc: { id: string; name: string }, tasks: readonly Task[], shown: ReadonlySet<string>, host: OutingHost): Activity {
  const queue = [...tasks];
  const total = queue.length;
  let misses = 0, read = !canSpeak(), peeked = false, ended = false, solved = false;
  let labels: string[] = [], since = 0, at = -1;
  const now = () => queue[0];
  const say = () => { const t = now(); if (t && 'word' in t) speak(c, t.word.en); };

  const end = (done: boolean) => { if (ended) return; ended = true; host.lay(null); host.over(done); };
  const toPanel = () => { if (ended) return; ended = true; host.lay(null); host.inPanel(queue.map(taskId)); };
  const begin = () => {
    misses = 0;
    solved = false;
    peeked = false;
    read = !canSpeak();
    at = -1;
    const t = now();
    if (!t) return end(true);
    if ('drill' in t) {
      labels = drillChallenge(t.drill).options!.map((o) => o.label);
      // no room here (a wall, the shore): the rest is asked in a panel
      if (!host.lay(labels)) return toPanel();
    } else setTimeout(() => { if (!ended && now() === t) say(); }, 500);
    host.redraw();
  };
  const next = () => { queue.shift(); host.lay(null); begin(); };

  /** the first answer to each task is the one that counts */
  const note = (t: Task, ok: boolean, given: string) => {
    if (misses) return;
    const id = taskId(t), fresh = !c.save.cards[id];
    const ch = challengeFor(c, id, 'word' in t ? 'listen' : undefined)!;
    record(c, ch, { ok, given, hinted: peeked, skill: 'word' in t ? (read ? 'reading' : 'listening') : ch.skill }, fresh && ('word' in t || shown.has(id)));
  };

  const answer = (i: number) => {
    const t = now();
    if (solved || !t || !('drill' in t)) return;
    const ok = labels[i] === t.drill.answer;
    note(t, ok, labels[i] ?? '—');
    if (ok) { solved = true; sfx.good(); speak(c, t.drill.prompt.replace(/_+/, t.drill.answer)); host.lay(null); }
    else {
      misses++;
      sfx.bad();
      // the rest are laid out again in front of the player, who now stands with their back to them
      if (i >= 0) { labels = labels.filter((_, k) => k !== i); at = -1; if (!host.lay(labels)) { c.commit(); return toPanel(); } }
    }
    c.commit();
    host.redraw();
  };

  setTimeout(begin, 0);
  return {
    asks: () => { const t = now(); return !t || ended ? null : 'word' in t ? { word: t.word.id } : { stone: solved ? -1 : labels.indexOf(t.drill.answer) }; },
    panel: () => {
      const t = now();
      if (!t) return [];
      const head = h('b', {}, `🧭 ${npc.name} nhờ bạn (${total - queue.length + 1}/${total})`);
      const leave = [h('button', { class: 'ghost small', title: 'Trả lời trong bảng thay vì đi', onclick: toPanel }, '📋 Bảng'), h('button', { class: 'ghost small', onclick: () => end(false) }, 'Thôi')];
      if ('word' in t) return [head,
        h('div', {}, read ? `Tới chỗ: “${t.word.en}”` : 'Nghe rồi tới đúng vật.'),
        h('div', { class: 'row wrap' }, h('button', { class: 'speak', onclick: say }, '🔊 Nghe lại'),
          read ? '' : h('button', { class: 'ghost small', onclick: () => { read = peeked = true; host.redraw(); } }, '📄 Chữ'), ...leave)];
      const why = viMode(c) === 'english' ? t.drill.explainEn : t.drill.explainVi;
      return [head,
        h('div', { class: 'prompt' }, solved ? t.drill.prompt.replace(/_+/, t.drill.answer) : t.drill.prompt),
        solved || misses ? h('small', { class: 'why' }, `${solved ? '✨' : '💡'} ${why}`) : h('small', {}, 'Chạy tới đáp án đúng rồi đứng lại.'),
        solved ? '' : h('small', { class: 'vi' }, labels.join(' · ')),
        h('div', { class: 'row wrap' }, solved ? h('button', { class: 'primary small', onclick: next }, 'Tiếp tục →')
          : misses ? '' : h('button', { class: 'ghost small', onclick: () => answer(-1) }, '🤷 Chưa nhớ'), ...(solved ? [] : leave))];
    },
    // two misses bring the arrow, as when waking words
    arrow: () => { const t = now(); return t && 'word' in t && misses >= 2 ? host.where(t.word.id) : null; },
    wants: (id) => { const t = now(); return !ended && !!t && 'word' in t && !!host.where(id); },
    talk(id) {
      if (id !== npc.id) return false;
      const t = now();
      if (t && 'word' in t) say(); else toast('Đáp án nằm trên mặt đất quanh bạn.', 2500);
      return true;
    },
    touch(id) {
      const t = now();
      if (ended || !t || !('word' in t)) return false;
      const picked = c.words.find((w) => w.id === id)!, ok = id === t.word.id;
      note(t, ok, picked.vi);
      if (!ok) {
        misses++;
        sfx.bad();
        toast(`Đó là “${picked.en}” (${picked.vi}). Nghe lại nhé.`, 3500);
        say();
        c.commit();
        host.redraw();
        return true;
      }
      sfx.good();
      toast(`✨ ${t.word.en} = ${t.word.vi}`);
      if (!host.isAwake(id)) host.wake(id);
      c.commit();
      next();
      return true;
    },
    tick() {
      const t = now();
      if (ended || solved || !t || !('drill' in t)) return;
      const i = host.standing();
      if (i !== at) { at = i; since = performance.now(); return; }
      if (i >= 0 && performance.now() - since > DWELL) { at = -1; answer(i); }
    },
  };
}
