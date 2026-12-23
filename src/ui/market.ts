/** Market day in the game corner: find the goods, hear the price, haggle. */
import { acceptLine, counterLine, offerLine, priceLine, SELLERS } from '../content/market';
import type { Line, Word } from '../content/types';
import { firstToday, seeded, shuffled } from '../game/daily';
import { apart, haggle, inWords, makeMarket, MAX_OFFERS, type Stall } from '../game/market';
import { applyAttempt } from '../game/rules';
import { wantedToday } from '../learning/pick';
import { levelIndex } from '../learning/proficiency';
import { canSpeak, sfx } from '../audio/audio';
import type { Missed } from './activity';
import { h, type Modal } from './dom';
import { level, lineEl, speak, speakButton, type Ctx } from './context';
import { glosses, tell, type Done } from './round';

export const marketToday = (c: Ctx, day: string) =>
  makeMarket(day, levelIndex(level(c)), wantedToday(c.save, c.words, level(c), 'market', (w) => SELLERS.some((s) => s.goods.some((g) => g.word === w.id))));

export function marketGame(c: Ctx, m: Modal, day: string, done: Done) {
  const lv = levelIndex(level(c));
  const tier = Math.min(lv, 3);
  const { stalls, purse } = marketToday(c, day);
  let money = purse, at = 0;
  const bought: boolean[] = [], missed: Missed[] = [];
  const word = (id: string) => c.words.find((w) => w.id === id)!;
  const wanted = (s: Stall) => (s.qty === 2 ? s.good.two : s.good.one);
  // from B2 the list only hints at a thing until it has been found
  const listed = (s: Stall, found: boolean) => (lv >= 4 && !found ? `${s.qty === 2 ? 'two of these' : 'one of these'}: “${s.good.clue.en}”` : wanted(s));
  const note = (w: Word, skill: 'reading' | 'listening', ok: boolean, given: string, expected: string, hinted: boolean) =>
    void (firstToday(c.save.games, `market:${skill}:${w.id}`) && applyAttempt(c.save, { id: w.id, level: w.level, skill, ok, hinted, given, expected, where: 'market' }));

  const screen = (...children: (Node | string | null)[]) => m.body.replaceChildren(
    h('div', { class: 'instruction' }, `👛 ${money} 🪙`),
    h('div', { class: 'row wrap' }, ...stalls.map((s, i) =>
      h('span', { class: 'hint' }, `${i < at ? (bought[i] ? '✅' : '➖') : i === at ? '👉' : '▫️'} ${i > at && lv >= 4 ? '…' : i === at && lv >= 4 ? 'món này' : wanted(s)}`))),
    ...children.filter((x): x is Node | string => x !== null));

  /** A seller's sentence: heard first, read on request (which counts as help). */
  const heardLine = (line: Line, onRead: () => void) => {
    const box = h('div', { class: 'row wrap' });
    box.append(h('button', { class: 'speak huge', 'aria-label': 'Nghe lại', onclick: () => speak(c, line.en) }, '🔊'),
      h('button', { class: 'ghost small', onclick: () => { onRead(); box.replaceChildren(lineEl(c, line)); } }, '📄 Chữ'));
    speak(c, line.en);
    return box;
  };

  const next = (got: boolean, gaveUp = false) => {
    bought[at] = got;
    if (!got) missed.push({ en: wanted(stalls[at]), vi: `${stalls[at].qty} ${stalls[at].good.vi}`, why: gaveUp ? 'Bạn bấm “No, thank you” nên bỏ mất món này.' : 'Món này chưa mua được.' });
    at++;
    if (at < stalls.length) return find();
    const n = bought.filter(Boolean).length, all = n === stalls.length;
    done(all ? `Mua đủ cả ${n} món, còn thừa ${money} 🪙 trong túi chợ.` : `Mua được ${n}/${stalls.length} món.`, all, missed, { review: stalls.map((s) => ({ en: wanted(s), vi: `${s.qty} ${s.good.vi}` })) });
  };

  /** Step 1: read the list, find the thing on the stall. */
  const find = () => {
    const s = stalls[at];
    const target = word(s.good.word);
    const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
    let slipped = false, hinted = false;
    // the meaning gives the thing away, so it has to be asked for
    const g = glosses(c, () => { hinted = true; }, true);
    tell(m, { icon: target.icon, ask: s.ask, offer: inWords(s.offers[1]) });
    screen(
      h('p', { class: 'prompt' }, listed(s, false), ' ', speakButton(c, lv >= 4 ? s.good.clue.en : wanted(s))),
      g.of(lv >= 4 ? s.good.clue.vi : `${s.qty} ${s.good.vi}`), g.button() || null,
      h('div', { class: 'instruction' }, `${s.seller.name} · ${s.seller.stall}: chạm món bạn cần.`),
      h('div', { class: 'cards' }, ...s.seller.goods.map((g) => {
        const w = word(g.word);
        return h('button', { class: 'card', style: 'font-size:32px', 'aria-label': w.icon, onclick: () => {
          if (!slipped) note(target, 'reading', w.id === target.id, w.en, target.en, hinted);
          if (w.id === target.id) { sfx.good(); return price(); }
          if (!slipped) missed.push({ en: target.en, vi: target.vi, why: `Bạn chạm ${w.icon} ${w.en} (${w.vi}).` });
          slipped = true;
          sfx.bad();
          feedback.className = 'feedback bad';
          feedback.textContent = `Đó là “${w.en}” (${w.vi}). Bạn đang tìm “${lv >= 4 ? s.good.clue.en : target.en}”.`;
        } }, w.icon);
      })),
      feedback);
  };

  /** Step 2: ask, and catch the number. */
  const price = () => {
    const s = stalls[at], g = glosses(c);
    screen(h('p', { class: 'prompt' }, `✓ ${wanted(s)}`), g.button() || null,
      h('button', { class: 'primary two-line', onclick: () => heard(s) }, s.qty === 2 ? 'How much are they?' : 'How much is it?', g.of('Hỏi: giá bao nhiêu?')));
  };

  const number = (n: number) => h('button', { class: 'speak', 'aria-label': `Nghe ${n}`, onclick: () => speak(c, inWords(n)) }, '🔊');
  /** The number chosen and the number said, one above the other, with the part that differs marked. */
  const side = (a: number, b: number) => {
    const [head, x, y] = apart(inWords(a), inWords(b));
    const line = (label: string, n: number, tail: string) => h('div', { class: 'number-row' }, number(n), h('span', {}, `${label} ${n} · `, head, h('b', { class: 'no' }, tail)));
    return h('div', { class: 'numbers' }, line('Bạn chọn', a, x), line('Giá là', b, y));
  };

  const heard = (s: Stall) => {
    const line = priceLine(s.qty === 2, s.ask, s.usual, inWords);
    let hinted = false, slipped = false;
    const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
    screen(
      h('div', { class: 'instruction' }, s.usual ? `Hôm nay ${s.seller.name} bán giá bao nhiêu?` : `${s.seller.name} nói giá bao nhiêu?`),
      // the Vietnamese gives the number away, so it stays out of the question
      canSpeak() ? heardLine({ ...line, vi: '' }, () => { hinted = true; }) : h('p', { class: 'prompt' }, line.en),
      h('div', { class: 'row wrap' }, ...s.choices.map((n) => h('button', { class: 'ghost big', onclick: () => {
        const ok = n === s.ask;
        const said = c.words.find((w) => w.id === `w_${inWords(s.ask)}`);
        if (!slipped && said) note(said, canSpeak() ? 'listening' : 'reading', ok, String(n), said.en, hinted);
        if (ok) { sfx.good(); return bargain(s, s.ask, MAX_OFFERS, line); }
        if (!slipped) missed.push({ en: inWords(s.ask), vi: String(s.ask), why: `Bạn nghe thành ${n} (${inWords(n)}).` });
        slipped = true;
        sfx.bad();
        feedback.className = 'feedback bad';
        feedback.replaceChildren(side(n, s.ask), s.usual ? h('div', { class: 'why' }, `${s.usual} (giá thường) − ${s.usual - s.ask} (bớt) = ${s.ask}.`) : '', h('div', {}, 'Nghe hai số rồi chọn lại.'));
      } }, String(n)))),
      feedback);
  };

  /** Step 3: buy, offer less, or walk away. */
  const bargain = (s: Stall, now: number, turns: number, last: Line, used: readonly number[] = []) => {
    // never in order of size: otherwise "press the middle one" works without reading the numbers.
    // An offer already turned down is gone: saying it again would wear the seller down for nothing
    const offers = turns ? shuffled(s.offers, seeded(`offers:${day}:${at}`)).filter((n) => n < now && !used.includes(n)) : [];
    const g = glosses(c, undefined, false, 'Dịch các câu');
    screen(
      lineEl(c, last),
      h('button', { class: 'primary two-line', disabled: now > money, onclick: () => {
        money -= now;
        sfx.coin();
        next(true);
      } }, `I will take ${s.qty === 2 ? 'them' : 'it'}. (${now} 🪙)`, g.of(`Mua luôn, giá ${now} xu.`)),
      now > money ? h('p', { class: 'hint' }, offers.length ? 'Túi chưa đủ. Trả giá thấp hơn, hoặc bỏ món này.' : 'Túi chưa đủ và người bán không bớt nữa. Đành bỏ món này.') : null,
      offers.length ? h('p', { class: 'hint' }, `Hoặc trả giá thấp hơn. ${Math.min(turns, offers.length) === 1 ? 'Đây là lần trả giá cuối' : `Còn ${Math.min(turns, offers.length)} lần trả giá`}; thấp quá thì người bán không chịu.`) : null,
      ...offers.map((n) => {
        const line = offerLine(tier, inWords(n));
        return h('button', { class: 'option two-line', onclick: () => {
          const r = haggle(s, now, n);
          r.deal ? sfx.good() : sfx.bad();
          const reply = (r.deal ? acceptLine : counterLine)(tier, inWords(r.price));
          speak(c, reply.en);
          bargain(s, r.price, r.deal ? 0 : turns - 1, reply, [...used, n]);
        } }, h('span', {}, line.en), g.of(`Trả ${n} xu. ${line.vi}`));
      }),
      h('div', { class: 'row wrap' }, h('button', { class: 'ghost small two-line', onclick: () => next(false, now <= money) }, 'No, thank you.', h('small', { class: 'gloss' }, 'Bỏ hẳn món này, ván sẽ thiếu món')), g.button()));
  };

  find();
}
