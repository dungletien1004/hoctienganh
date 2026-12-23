/** Rosa asks, the player fetches; then the player asks and Pip does exactly what was said. */
import { askLine, introLines, LEVEL_OF, makeShift, noun, right, says, shows, WHY, type Band, type Colour, type Det, type Kind, type Order, type Request, type StoreRound, type Thing } from '../game/store';
import type { Line } from '../content/types';
import { firstToday, keepPlace, placeOf } from '../game/daily';
import { applyAttempt } from '../game/rules';
import { sfx } from '../audio/audio';
import type { Missed } from './activity';
import { h, type Modal } from './dom';
import { lineEl, speak, speakButton, type Ctx } from './context';
import { needsTrial, trialHead } from './howto';
import { lvOf, tell, type Done } from './round';

const PAINT: Record<Colour, string> = { red: '#d9513f', blue: '#3f7fd0', green: '#3f9a57', yellow: '#e0ad1f' };
const SHAPE: Record<Kind, string> = {
  bucket: '<path d="M14 20h36l-5 34H19z" fill="C"/><ellipse cx="32" cy="20" rx="18" ry="5" fill="#0003"/><path d="M14 20a18 17 0 0 1 36 0" fill="none" stroke="#5b4a36" stroke-width="3"/>',
  ladder: '<path d="M20 6v52M44 6v52M20 16h24M20 27h24M20 38h24M20 49h24" stroke="C" stroke-width="6" stroke-linecap="round"/>',
  rope: '<g fill="none" stroke="C" stroke-width="6"><ellipse cx="32" cy="22" rx="20" ry="8"/><ellipse cx="32" cy="32" rx="20" ry="8"/><ellipse cx="32" cy="42" rx="20" ry="8"/></g>',
  box: '<path d="M10 22l22-10 22 10v26L32 58 10 48z" fill="C"/><path d="M10 22l22 10 22-10M32 32v26" fill="none" stroke="#0005" stroke-width="2.5"/>',
  cup: '<path d="M14 18h28v26a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="C"/><path d="M42 24h6a7 7 0 0 1 0 16h-6" fill="none" stroke="C" stroke-width="5"/>',
};

function picture(kind: Kind, colour: Colour) {
  const box = h('span', { class: 'store-pic', 'aria-hidden': 'true' });
  // fixed drawings from this file, never player text
  box.innerHTML = `<svg viewBox="0 0 64 64" width="40" height="40">${SHAPE[kind].replaceAll('"C"', `"${PAINT[colour]}"`)}</svg>`;
  return box;
}

export const storeBand = (lv: number) => Math.min(2, Math.max(0, lv - 1)) as Band;

const nameOf = (id: string, s: { things: Thing[] }) => { const t = s.things.find((x) => x.id === id)!; return `the ${t.colour} ${t.kind}`; };

export function storeGame(c: Ctx, m: Modal, day: string, done: Done) {
  const band = storeBand(lvOf(c));
  const { rooms, orders } = makeShift(day, band);
  const at = placeOf<{ i: number; good: number; missed: Missed[] }>(c.save.games, 'store') ?? { i: 0, good: 0, missed: [] };

  /** `lit`: what the right answer was, shown once it is settled */
  const shelf = (things: Thing[], held: string | null, picked: Set<string>, touch: (id: string) => void, lit: readonly string[] | null) => h('div', { class: 'cards store' },
    ...things.map((t) => h('button', { class: `card${picked.has(t.id) ? ' picked' : ''}${lit?.includes(t.id) ? ' solved' : ''}`, 'data-id': t.id, 'aria-pressed': String(picked.has(t.id)), disabled: !!lit || t.id === held, onclick: () => touch(t.id) },
      picture(t.kind, t.colour), h('small', {}, t.id === held ? 'Rosa đang cầm' : `${t.colour} ${t.kind}`))));

  const judged = (ok: boolean, wrong: Missed) => {
    at.i++;
    if (ok) at.good++; else at.missed.push(wrong);
    keepPlace(c.save.games, 'store', at);
    c.commit();
  };
  const total = rooms.length * 2 + orders.length;
  const head = (text: string) => h('div', { class: 'instruction' }, `Việc ${at.i + 1}/${total} · ${text}`);

  const fetch = (s: StoreRound, r: Request, i: number, next: () => void) => {
    const picked = new Set<string>(), key = at.i, line: Line = askLine(r, key), intro = introLines(s);
    let lit: string[] | null = null, hinted = false;
    const note = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const area = h('div', { class: 'answers' });
    const hint = () => { hinted = true; };
    const ask = h('div', { class: 'store-ask' }, lineEl(c, line, hint, true));
    // up to A1 the two little words stay in sight; answered with them there, an answer was helped
    const words = lvOf(c) <= 1 && ['a', 'the'].includes(r.det) ? h('div', { class: 'who' }, h('span', {}, h('b', {}, 'a'), ' = một cái, cái nào cũng được'), h('span', {}, h('b', {}, 'the'), ' = đúng cái vừa nói tới')) : '';
    if (words) hinted = true;
    const submit = (any: boolean) => {
      if (lit) return;
      const ok = right(r.want, [...picked], any), one = 'any' in r.want;
      lit = 'any' in r.want ? r.want.any : r.want.exact;
      const brought = any ? 'cái nào cũng được' : [...picked].map((id) => nameOf(id, s)).join(', ');
      const expected = one ? `${noun(r.det, r.kind)}: cái nào cũng được` : `${noun(r.det, r.kind)}: ${lit.map((id) => nameOf(id, s)).join(', ')}`;
      if (firstToday(c.save.games, `store:ask:${key}`)) applyAttempt(c.save, {
        id: `store:${r.det.replace(' ', '-')}`, level: LEVEL_OF[r.det], skill: 'grammar', ok, hinted, noEvidence: ok && !shows(s, r, [...picked], any), point: 'article', given: brought, expected });
      judged(ok, { en: line.en, vi: line.vi, why: WHY[r.det] });
      (ok ? sfx.good : sfx.bad)();
      note.className = `feedback ${ok ? 'good' : 'bad'}`;
      note.replaceChildren(h('strong', {}, ok ? '✨ Đúng ý Rosa!' : '💡 Chưa đúng ý Rosa'),
        ok ? '' : h('div', {}, any ? 'Bạn nói cái nào cũng được, nhưng Rosa cần đúng ' : `Bạn đưa ${brought}. Rosa cần `, h('b', {}, one ? 'một cái, cái nào cũng được' : lit.map((id) => nameOf(id, s)).join(', ')), '.'),
        h('div', { class: 'why' }, WHY[r.det], r.det === 'the' && lit[0] === s.talked ? ` Rosa vừa nói: “${intro[0].en.split('. ')[1]}”` : '', one && ok && !any ? ' Các cái khác cũng được.' : ''),
        h('button', { class: 'primary', onclick: next }, 'Tiếp tục →'));
      draw();
      note.querySelector('button')!.focus();
    };
    const touch = (id: string) => { if (!picked.delete(id)) picked.add(id); draw(); };
    const draw = () => area.replaceChildren(
      // above the shelf: below it, a phone would hide that this is a possible answer at all
      lit ? '' : h('button', { class: 'ghost', onclick: () => submit(true) }, '🤷 Cái nào cũng được'),
      shelf(s.things, s.held, picked, touch, lit),
      lit || !picked.size ? '' : h('button', { class: 'primary store-give', onclick: () => submit(false) }, picked.size > 1 ? `Đưa ${picked.size} cái này` : 'Đưa cái này'));
    draw();
    tell(m, { want: r.want });
    m.body.replaceChildren(head('Rosa muốn cái nào?'), ...intro.map((l) => lineEl(c, l)), ask, words, area, note);
    speak(c, i === 0 ? [...intro.map((l) => l.en), line.en].join(' ') : line.en);
  };

  /** now the player is the one who speaks */
  const mine = (why: string) => why.replace('là Rosa chưa nói', 'là bạn chưa nói');
  const order = (s: StoreRound, o: Order, next: () => void) => {
    const note = h('div', { class: 'feedback', 'aria-live': 'polite' }), key = at.i;
    let settled = false;
    const say = (det: Det) => {
      if (settled) return;
      settled = true;
      const ok = says(s, o, det), text = `Pip, bring me ${noun(det, o.kind)}.`;
      const wanted = o.choices.find((d) => says(s, o, d))!, better = `Pip, bring me ${noun(wanted, o.kind)}.`;
      if (firstToday(c.save.games, `store:say:${key}`)) applyAttempt(c.save, { id: `store:say-${wanted.replace(' ', '-')}`, level: LEVEL_OF[wanted], skill: 'grammar', ok, point: 'article', given: noun(det, o.kind), expected: noun(wanted, o.kind) });
      judged(ok, { en: better, vi: o.need, why: WHY[wanted] });
      (ok ? sfx.good : sfx.bad)();
      speak(c, text);
      note.className = `feedback ${ok ? 'good' : 'bad'}`;
      note.replaceChildren(h('strong', {}, ok ? '✨ Pip mang đúng thứ bạn cần!' : '🤔 Pip làm theo lời bạn, nhưng không ra thứ bạn cần'),
        h('div', {}, `Bạn nói: “${text}”`), ok ? '' : h('div', { class: 'why' }, mine(WHY[det])), ok ? '' : h('div', {}, `Nên nói: “${better}”`), h('div', { class: 'why' }, mine(WHY[ok ? det : wanted])),
        h('button', { class: 'primary', onclick: next }, 'Tiếp tục →'));
      note.querySelector('button')!.focus();
    };
    tell(m, { say: noun(o.choices.find((d) => says(s, o, d))!, o.kind) });
    m.body.replaceChildren(head('đổi vai: bạn dặn Pip'), lineEl(c, introLines(s)[0]), shelf(s.things, null, new Set(), () => {}, []),
      h('p', { class: 'store-ask' }, o.need), h('div', {}, 'Pip, bring me …'),
      h('div', { class: 'row wrap' }, ...o.choices.map((d) => h('button', { class: 'ghost', onclick: () => say(d) }, noun(d, o.kind)))), note);
  };

  const steps: ((next: () => void) => void)[] = [
    ...rooms.flatMap((s) => s.requests.map((r, i) => (next: () => void) => fetch(s, r, i, next))),
    ...orders.map((o) => (next: () => void) => order(rooms[2], o, next)),
  ];
  const go = () => (at.i < steps.length ? steps[at.i](go) : done(`Rosa nhận đúng ${at.good}/${total} lần.`, at.good >= Math.ceil(total * 0.7), at.missed));

  /** One bucket is mentioned; then "a bucket" and "the bucket" are asked for, and the shelf shows what each one means. */
  const trial = () => {
    const things: Thing[] = (['blue', 'red', 'green'] as const).map((colour) => ({ id: `${colour} bucket`, kind: 'bucket', colour }));
    const part = (en: string, vi: string, want: string[], why: string, next: () => void) => {
      const note = h('div', { class: 'feedback', 'aria-live': 'polite' }), area = h('div', {});
      const touch = (id: string) => {
        const ok = want.includes(id);
        (ok ? sfx.good : sfx.count)();
        if (ok) area.replaceChildren(shelf(things, null, new Set([id]), () => {}, want));
        note.className = `feedback ${ok ? 'good' : ''}`;
        note.replaceChildren(h('div', {}, ok ? `✓ ${why}` : `Rosa cần đúng cái vừa nhắc: cái màu đỏ. ${why}`), ok ? h('button', { class: 'primary', onclick: next }, 'Tiếp →') : '');
      };
      area.append(shelf(things, null, new Set(), touch, null));
      m.body.replaceChildren(trialHead(go), h('div', { class: 'line' }, h('div', { class: 'en' }, speakButton(c, 'The red one is very old.'), h('span', {}, 'The red one is very old.')), h('div', { class: 'vi' }, 'Cái màu đỏ rất cũ.')),
        h('div', { class: 'store-ask' }, h('div', { class: 'en' }, speakButton(c, en), ' ', en), h('div', { class: 'vi' }, vi)), h('div', { class: 'instruction' }, '👆 Chạm thứ Rosa cần'), area, note);
      speak(c, en);
    };
    part('Bring me a bucket.', 'Mang cho cô một cái xô.', things.map((t) => t.id), '“a bucket”: cái nào cũng được, nên cả ba cái đều sáng.', () =>
      part('Bring me the bucket.', 'Mang cho cô cái xô đó.', ['red bucket'], '“the bucket”: đúng cái vừa nói tới, nên chỉ cái màu đỏ sáng.', go));
  };
  if (at.i === 0 && needsTrial(c, 'store')) trial(); else go();
}
