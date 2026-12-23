import { SELLERS } from '../content/market';
import { wantedToday } from '../learning/pick';
import { firstToday, seeded, shuffled } from '../game/daily';
/** Market day in the game corner: find the goods, hear the price, haggle. */
import { acceptLine, counterLine, offerLine } from '../content/market';
import type { Line, Word } from '../content/types';
import { haggle, inWords, makeMarket, MAX_OFFERS, type Stall } from '../game/market';
import { applyAttempt } from '../game/rules';
import { levelIndex } from '../learning/proficiency';
import { canSpeak, sfx } from '../audio/audio';
import { h, type Modal } from './dom';
import { level, lineEl, speak, type Ctx } from './context';

export const marketToday = (c: Ctx, day: string) =>
  makeMarket(day, levelIndex(level(c)), wantedToday(c.save, c.words, level(c), 'market', (w) => SELLERS.some((s) => s.goods.some((g) => g.word === w.id))));

export function marketGame(c: Ctx, m: Modal, day: string, done: (line: string) => void) {
  const lv = levelIndex(level(c));
  const tier = Math.min(lv, 3);
  const { stalls, purse } = marketToday(c, day);
  let money = purse, at = 0;
  const bought: boolean[] = [];
  const word = (id: string) => c.words.find((w) => w.id === id)!;
  const wanted = (s: Stall) => (s.qty === 2 ? s.good.two : s.good.one);
  const note = (w: Word, skill: 'reading' | 'listening', ok: boolean, given: string, expected: string, hinted: boolean) =>
    void (firstToday(c.save.games, `market:${skill}:${w.id}`) && applyAttempt(c.save, { id: w.id, level: w.level, skill, ok, hinted, given, expected, where: 'market' }));

  const screen = (...children: (Node | string | null)[]) => m.body.replaceChildren(
    h('div', { class: 'instruction' }, `👛 ${money} 🪙`),
    h('div', { class: 'row wrap' }, ...stalls.map((s, i) =>
      h('span', { class: 'hint' }, `${i < at ? (bought[i] ? '✅' : '➖') : i === at ? '👉' : '▫️'} ${wanted(s)}`))),
    ...children.filter((x): x is Node | string => x !== null));

  /** A seller's sentence: heard first, read on request (which counts as help). */
  const said = (line: Line, onRead: () => void) => {
    if (!canSpeak()) return lineEl(c, line);
    const box = h('div', { class: 'row wrap' });
    box.append(h('button', { class: 'speak huge', 'aria-label': 'Nghe lại', onclick: () => speak(c, line.en) }, '🔊'),
      h('button', { class: 'ghost small', onclick: () => { onRead(); box.replaceChildren(lineEl(c, line)); } }, '📄 Chữ'));
    speak(c, line.en);
    return box;
  };

  const next = (got: boolean) => {
    bought[at] = got;
    at++;
    if (at < stalls.length) return find();
    const n = bought.filter(Boolean).length;
    done(n === stalls.length
      ? `Mua đủ cả ${n} món, còn thừa ${money} 🪙 trong túi chợ.`
      : `Mua được ${n}/${stalls.length} món. Trả giá thêm chút là đủ; mai lại có phiên mới.`);
  };

  /** Step 1: read the list, find the thing on the stall. */
  const find = () => {
    const s = stalls[at];
    const target = word(s.good.word);
    const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
    let missed = false;
    screen(
      h('p', { class: 'prompt' }, wanted(s)),
      h('div', { class: 'instruction' }, `${s.seller.name} · ${s.seller.stall}: chạm món bạn cần.`),
      h('div', { class: 'cards' }, ...s.seller.goods.map((g) => {
        const w = word(g.word);
        return h('button', { class: 'card', style: 'font-size:32px', 'aria-label': w.icon, onclick: () => {
          if (!missed) note(target, 'reading', w.id === target.id, w.en, target.en, false);
          if (w.id === target.id) { sfx.good(); return price(); }
          missed = true;
          sfx.bad();
          feedback.textContent = `Đó là “${w.en}” (${w.vi}). Tìm lại nhé.`;
        } }, w.icon);
      })),
      feedback);
  };

  /** Step 2: ask, and catch the number. */
  const price = () => {
    const s = stalls[at];
    screen(h('button', { class: 'primary', onclick: () => heard(s) }, s.qty === 2 ? 'How much are they?' : 'How much is it?'));
  };

  const heard = (s: Stall) => {
    const line = { en: `${s.qty === 2 ? 'They are' : 'It is'} ${inWords(s.ask)} coins.`, vi: `Giá ${s.ask} xu.` };
    // the Vietnamese gives the number away, so it stays out of the question
    let hinted = false, missed = false;
    const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
    screen(
      h('div', { class: 'instruction' }, `${s.seller.name} nói giá bao nhiêu?`),
      canSpeak() ? said({ ...line, vi: '' }, () => { hinted = true; }) : h('p', { class: 'prompt' }, line.en),
      h('div', { class: 'row wrap' }, ...s.choices.map((n) => h('button', { class: 'ghost big', onclick: () => {
        const ok = n === s.ask;
        const number = c.words.find((w) => w.id === `w_${inWords(s.ask)}`);
        if (!missed && number) note(number, canSpeak() ? 'listening' : 'reading', ok, String(n), number.en, hinted);
        if (ok) { sfx.good(); return bargain(s, s.ask, MAX_OFFERS, line); }
        missed = true;
        sfx.bad();
        feedback.textContent = 'Chưa đúng. Nghe lại nhé.';
        speak(c, line.en);
      } }, String(n)))),
      feedback);
  };

  /** Step 3: buy, offer less, or walk away. */
  const bargain = (s: Stall, now: number, turns: number, last: Line) => {
    // never in order of size: otherwise "press the middle one" works without reading the numbers
    const offers = turns ? shuffled(s.offers, seeded(`offers:${day}:${at}`)).filter((n) => n < now) : [];
    screen(
      lineEl(c, last),
      h('button', { class: 'primary', disabled: now > money, onclick: () => {
        money -= now;
        sfx.coin();
        next(true);
      } }, `I will take ${s.qty === 2 ? 'them' : 'it'}. (${now} 🪙)`),
      now > money ? h('p', { class: 'hint' }, 'Túi chưa đủ. Trả giá thấp hơn, hoặc bỏ món này.') : null,
      ...offers.map((n) => {
        const line = offerLine(tier, inWords(n));
        return h('button', { class: 'option', onclick: () => {
          const r = haggle(s, now, n);
          r.deal ? sfx.good() : sfx.bad();
          const reply = (r.deal ? acceptLine : counterLine)(tier, inWords(r.price));
          speak(c, reply.en);
          bargain(s, r.price, r.deal ? 0 : turns - 1, reply);
        } }, line.en);
      }),
      h('button', { class: 'ghost small', onclick: () => next(false) }, 'No, thank you.'));
  };

  find();
}
