/**
 * The practice of a quest step, done on the island instead of in a panel: a neighbour names a thing and the
 * player walks to it; a sentence has a gap and the answers lie on the ground, to be stood on.
 */
import type { Drill, Word } from '../content/types';
import { patternFor, type Pattern } from '../content/patterns';
import { blank, drillChallenge } from '../learning/challenge';
import { stage } from '../learning/srs';
import { canSpeak, sfx } from '../audio/audio';
import { h, modal, toast } from './dom';
import { FORGOT } from '../game/rules';
import { challengeFor, learnTogether, patternCard, record, youChose } from './challenge';
import { speak, viMode, type Ctx } from './context';
import type { Activity } from './activity';

/** `word`: a thing to walk to. `drill` and `gap`: a sentence with a gap, its answers on the ground */
export type Task = { word: Word } | { drill: Drill } | { gap: Word };
export const taskId = (t: Task) => ('word' in t ? t.word.id : 'gap' in t ? t.gap.id : t.drill.id);

/** longer answers cannot be read off the ground */
const LABEL = 18;
/** milliseconds of standing still that make a choice: running across an answer is not one, however slow the machine */
const DWELL = 400;

export const fitsGround = (d: Drill) => [d.answer, ...d.wrong].every((a) => a.length <= LABEL);
/** A word still being learned, with an example to put it back into. Better known ones are worth typing, in a panel. */
export const fitsGap = (c: Ctx, w: Word) => w.en.length <= LABEL && !!blank(w.ex, w.en) && stage(c.save.cards, w.id) < 2;

/** Sentences about words and about grammar take turns, so that no three in a row are alike. */
export function takeTurns<T>(a: readonly T[], b: readonly T[]): T[] {
  return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [a[i], b[i]]).flat().filter((x): x is T => x !== undefined);
}

export interface OutingHost {
  where(id: string): { x: number; z: number } | null;
  isAwake(id: string): boolean;
  wake(id: string): void;
  /** put answers on the ground round the player; false when there is no room. `null` clears them */
  lay(labels: string[] | null): boolean;
  standing(): number;
  redraw(): void;
  /** this task is behind the player, whatever happens next */
  solved(id: string): void;
  /** finish these in a panel after all */
  inPanel(ids: string[]): void;
  /** `done` is false when the player left before the end */
  over(done: boolean): void;
}

/** What has to be shown before going out: new words on one screen, then patterns never seen. False when closed early. */
export async function prepare(c: Ctx, title: string, tasks: readonly Task[], intro?: Node): Promise<Set<string> | null> {
  const words = tasks.flatMap((t) => (!('drill' in t) && !c.save.cards[taskId(t)] ? [taskId(t)] : []));
  const drills = tasks.flatMap((t) => ('drill' in t && !c.save.cards[t.drill.id] && viMode(c) === 'show' && patternFor(t.drill) ? [t.drill] : []));
  const shown = new Set<string>();
  if (!intro && !words.length && !drills.length) return shown;
  let closed = false;
  const m = modal(title, { onClose: () => { closed = true; } });
  const go = async (p: Promise<void>) => { await Promise.race([p, m.closed]); return !closed; };
  if (intro && !(await go(new Promise((next) => m.body.replaceChildren(intro, h('button', { class: 'primary go-on', onclick: () => next() }, 'Bắt đầu →')))))) return null;
  if (words.length && !(await go(learnTogether(c, words, m.body)))) return null;
  const cards = new Set<Pattern>();
  for (const d of drills) {
    shown.add(d.id);
    const p = patternFor(d)!;
    if (cards.has(p)) continue;
    cards.add(p);
    if (!(await go(patternCard(c, p, m.body)))) return null;
  }
  m.close();
  return shown;
}

/** `shown` holds the drills whose pattern was explained a moment ago: answering those is rehearsal. */
export function outingActivity(c: Ctx, npc: { id: string; name: string }, tasks: readonly Task[], shown: ReadonlySet<string>, host: OutingHost, before = 0): Activity {
  const queue = [...tasks];
  const total = queue.length;
  let misses = 0, read = !canSpeak(), peeked = false, ended = false, solved = false;
  /** what is said about the last miss: which answer it was, and what it means */
  let missed = '';
  let labels: string[] = [], since = 0, at = -1, was = { x: 0, z: 0 };
  const now = () => queue[0];
  const say = () => { const t = now(); if (t && 'word' in t) speak(c, t.word.en); };
  /** the sentence of a task answered on the ground */
  const sentence = (t: { drill: Drill } | { gap: Word }) => ('drill' in t
    ? { gapped: t.drill.prompt, answer: t.drill.answer, clue: '', vi: '', why: viMode(c) === 'english' ? t.drill.explainEn : t.drill.explainVi }
    : { gapped: blank(t.gap.ex, t.gap.en)!, answer: t.gap.en, clue: `💬 ${t.gap.vi}`, vi: viMode(c) === 'english' ? '' : t.gap.exVi, why: `${t.gap.en} = ${t.gap.vi}` });
  const whole = (s: { gapped: string; answer: string }) => s.gapped.replace(/_+/, s.answer);
  const choices = (t: { drill: Drill } | { gap: Word }) => {
    if ('drill' in t) return drillChallenge(t.drill).options!.map((o) => o.label);
    // three words, not four: they have to be read off the ground
    const all = challengeFor(c, t.gap.id, 'recall')!.options!.map((o) => o.label).filter((l) => l.length <= LABEL);
    const drop = all.filter((l) => l !== t.gap.en)[2];
    return all.filter((l) => l !== drop);
  };

  const end = (done: boolean) => { if (ended) return; ended = true; host.lay(null); host.over(done); };
  const toPanel = () => { if (ended) return; ended = true; host.lay(null); host.inPanel(queue.map(taskId)); };
  const begin = () => {
    misses = 0;
    missed = '';
    solved = false;
    peeked = false;
    read = !canSpeak();
    at = -1;
    const t = now();
    if (!t) return end(true);
    if (!('word' in t)) {
      labels = choices(t);
      // no room here (a wall, the shore): the rest is asked in a panel
      if (!host.lay(labels)) return toPanel();
    } else setTimeout(() => { if (!ended && now() === t) say(); }, 500);
    host.redraw();
  };
  const next = () => { host.solved(taskId(queue[0])); queue.shift(); host.lay(null); begin(); };

  /** the first answer to each task is the one that counts */
  const note = (t: Task, ok: boolean, given: string) => {
    if (misses) return;
    const id = taskId(t), fresh = !c.save.cards[id];
    const ch = challengeFor(c, id, 'word' in t ? 'listen' : 'gap' in t ? 'recall' : undefined)!;
    record(c, ch, { ok, given, hinted: peeked, skill: 'word' in t ? (read ? 'reading' : 'listening') : ch.skill }, fresh && (!('drill' in t) || shown.has(id)));
  };

  const answer = (i: number) => {
    const t = now();
    if (solved || !t || 'word' in t) return;
    const s = sentence(t), ok = labels[i] === s.answer;
    note(t, ok, labels[i] ?? FORGOT);
    if (ok) { solved = true; sfx.good(); speak(c, whole(s)); host.lay(null); }
    else {
      misses++;
      sfx.bad();
      missed = i >= 0 ? `✗ ${youChose(c, labels[i])}` : `Đáp án là “${s.answer}”. Chạy tới chữ đó nhé.`;
      // the rest are laid out again in front of the player, who now stands with their back to them
      if (i >= 0) { labels = labels.filter((_, k) => k !== i); at = -1; if (!host.lay(labels)) { c.commit(); return toPanel(); } }
    }
    c.commit();
    host.redraw();
  };

  setTimeout(begin, 0);
  return {
    helped: () => { peeked = true; },
    asks: () => { const t = now(); return !t || ended ? null : 'word' in t ? { word: t.word.id } : { stone: solved ? -1 : labels.indexOf(sentence(t).answer) }; },
    panel: () => {
      const t = now();
      if (!t) return [];
      const head = h('b', {}, `🧭 ${npc.name} nhờ bạn (${before + total - queue.length + 1}/${before + total})`);
      const leave = [h('button', { class: 'ghost small', title: 'Trả lời trong bảng thay vì đi', onclick: toPanel }, '📋 Bảng'), h('button', { class: 'ghost small', onclick: () => end(false) }, 'Thôi')];
      if ('word' in t) return [head,
        h('div', {}, read ? `Tới chỗ: “${t.word.en}”` : 'Nghe rồi tới đúng vật.'),
        h('div', { class: 'row wrap' }, h('button', { class: 'speak', onclick: say }, '🔊 Nghe lại'),
          read ? '' : h('button', { class: 'ghost small', onclick: () => { read = peeked = true; host.redraw(); } }, '📄 Chữ'), ...leave)];
      const s = sentence(t);
      return [head,
        h('div', { class: 'prompt' }, solved ? whole(s) : s.gapped),
        s.clue && !solved ? h('small', {}, s.clue) : '',
        s.vi ? h('small', { class: 'vi' }, s.vi) : '',
        missed && !solved ? h('small', { class: 'missed' }, missed) : '',
        solved || misses ? h('small', { class: 'why' }, `${solved ? '✨' : '💡'} ${s.clue && !solved ? 'Tìm từ có nghĩa là ' + s.clue.slice(3) + '.' : s.why}`) : h('small', {}, 'Chạy tới đáp án đúng rồi đứng lại.'),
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
        toast(`Đó là “${picked.en}” (${picked.vi}). Bạn cần tìm “${t.word.en}” (${t.word.vi}).`, 7000);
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
    tick(x, z) {
      const t = now();
      if (ended || solved || !t || 'word' in t) return;
      const i = host.standing();
      const moving = Math.hypot(x - was.x, z - was.z) > 0.02;
      was = { x, z };
      if (i !== at || moving) { at = i; since = performance.now(); return; }
      if (i >= 0 && performance.now() - since > DWELL) { at = -1; answer(i); }
    },
  };
}
