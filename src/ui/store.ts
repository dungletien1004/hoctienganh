/** Rosa asks, the player fetches; then the player asks and Pip does exactly what was said. */
import { BANDS, LEVEL_OF, WHY, askLine, introLines, makeOrders, makeStore, noun, right, says, type Band, type Colour, type Det, type Kind, type Request, type StoreRound } from '../game/store';
import { firstToday } from '../game/daily';
import { applyAttempt } from '../game/rules';
import { levelIndex } from '../learning/proficiency';
import { sfx } from '../audio/audio';
import { h, type Modal } from './dom';
import { level, speak, speakButton, type Ctx } from './context';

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

export function storeGame(c: Ctx, m: Modal, day: string, done: (line: string, won?: boolean) => void) {
  const band = Math.min(2, Math.max(0, levelIndex(level(c)) - 1)) as Band;
  const rounds = [0, 1, 2].map((i) => makeStore(`store:${day}:${i}`, band));
  let total = 0, good = 0;

  const line = (en: string) => h('div', { class: 'line' }, h('div', { class: 'en' }, speakButton(c, en), h('span', {}, en)));
  const shelf = (s: StoreRound, picked: Set<string>, redraw: () => void, settled: () => string[] | null) => h('div', { class: 'cards store' },
    ...s.things.map((t) => h('button', { class: `card${picked.has(t.id) ? ' picked' : ''}${settled()?.includes(t.id) ? ' solved' : ''}`, 'aria-pressed': String(picked.has(t.id)), disabled: !!settled() || t.id === s.held, onclick: () => {
      if (!picked.delete(t.id)) picked.add(t.id);
      redraw();
    } }, picture(t.kind, t.colour), h('small', {}, t.id === s.held ? 'Rosa đang cầm' : `${t.colour} ${t.kind}`))));

  const fetch = (s: StoreRound, r: Request, i: number, next: () => void) => {
    const picked = new Set<string>();
    const text = askLine(r, i);
    let answer: string[] | null = null;
    const note = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const area = h('div', { class: 'answers' });
    const submit = (any: boolean) => {
      if (answer) return;
      const ok = right(r.want, [...picked], any);
      answer = 'any' in r.want ? r.want.any : r.want.exact;
      if (firstToday(c.save.games, `store:ask:${total}`)) applyAttempt(c.save, {
        id: `store:${r.det.replace(' ', '-')}`, level: LEVEL_OF[r.det], skill: 'grammar', ok, point: 'article',
        given: any ? 'cái nào cũng được' : [...picked].join(', '), expected: 'any' in r.want ? `${noun(r.det, r.kind)}: cái nào cũng được` : `${noun(r.det, r.kind)}: ${r.want.exact.join(', ')}` });
      total++;
      if (ok) good++;
      (ok ? sfx.good : sfx.bad)();
      c.commit();
      note.className = `feedback ${ok ? 'good' : 'bad'}`;
      note.replaceChildren(h('strong', {}, ok ? '✨ Đúng ý Rosa!' : '💡 Chưa đúng ý Rosa'), h('div', { class: 'why' }, WHY[r.det]), h('button', { class: 'primary', onclick: next }, 'Tiếp tục →'));
      draw();
      note.querySelector('button')!.focus();
    };
    const draw = () => area.replaceChildren(
      // above the shelf: below it, a phone would hide that this is a possible answer at all
      answer ? '' : h('button', { class: 'ghost', onclick: () => submit(true) }, '🤷 Cái nào cũng được'),
      shelf(s, picked, draw, () => answer),
      answer || !picked.size ? '' : h('button', { class: 'primary store-give', onclick: () => submit(false) }, picked.size > 1 ? `Đưa ${picked.size} cái này` : 'Đưa cái này'));
    draw();
    m.body.replaceChildren(h('div', { class: 'instruction' }, 'Rosa muốn cái nào?'), ...introLines(s).map(line), h('div', { class: 'store-ask' }, line(text)), area, note);
    speak(c, i === 0 ? [...introLines(s), text].join(' ') : text);
  };

  const order = (s: StoreRound, o: ReturnType<typeof makeOrders>[number], next: () => void) => {
    const note = h('div', { class: 'feedback', 'aria-live': 'polite' });
    let settled = false;
    const say = (det: Det) => {
      if (settled) return;
      settled = true;
      const ok = says(s, o, det);
      const text = `Pip, bring me ${noun(det, o.kind)}.`;
      total++;
      if (ok) good++;
      (ok ? sfx.good : sfx.bad)();
      speak(c, text);
      const wanted = o.choices.find((d) => says(s, o, d))!;
      note.className = `feedback ${ok ? 'good' : 'bad'}`;
      note.replaceChildren(h('strong', {}, ok ? '✨ Pip mang đúng thứ bạn cần!' : '🤔 Pip làm theo lời bạn, nhưng không ra thứ bạn cần'),
        h('div', {}, text), ok ? '' : h('div', {}, `Nên nói: “Pip, bring me ${noun(wanted, o.kind)}.”`), h('div', { class: 'why' }, WHY[ok ? det : wanted]),
        h('button', { class: 'primary', onclick: next }, 'Tiếp tục →'));
      note.querySelector('button')!.focus();
    };
    m.body.replaceChildren(h('div', { class: 'instruction' }, 'Đổi vai: bạn dặn Pip'), ...introLines(s).slice(0, 1).map(line), shelf(s, new Set(), () => {}, () => []),
      h('p', { class: 'store-ask' }, o.need), h('div', {}, 'Pip, bring me …'),
      h('div', { class: 'row wrap' }, ...o.choices.map((d) => h('button', { class: 'ghost', onclick: () => say(d) }, noun(d, o.kind)))), note);
  };

  const steps: ((next: () => void) => void)[] = [
    ...rounds.flatMap((s) => s.requests.map((r, i) => (next: () => void) => fetch(s, r, i, next))),
    ...makeOrders(rounds[2], band, `orders:${day}`, 3).map((o) => (next: () => void) => order(rounds[2], o, next)),
  ];
  const go = (i: number) => (i < steps.length ? steps[i](() => go(i + 1)) : done(`Rosa nhận đúng ${good}/${total} lần. ${good / total >= 0.7 ? '“Perfect, thank you!”' : 'Mai thử lại với kho khác nhé.'}`, good / total >= 0.7));
  m.body.replaceChildren(h('div', { class: 'big-icon' }, '🧺'), h('p', { class: 'prompt' }, 'Giúp Rosa dọn kho'),
    h('p', {}, 'Nghe Rosa nhờ rồi chạm đúng thứ cô ấy cần. Có lúc cô ấy cần một cái cụ thể, có lúc cái nào cũng được: từ đứng trước đồ vật cho bạn biết.'),
    h('div', { class: 'error-note' }, ...BANDS[band].slice(0, 2).map((d) => h('div', {}, WHY[d]))),
    h('button', { class: 'primary', onclick: () => go(0) }, 'Vào kho →'));
}
