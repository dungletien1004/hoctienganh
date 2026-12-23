/** The five short word games of the corner: the secret word, pairs, loose sentences, dictation and the four baskets. */
import { BASKET_VI } from '../content/daily';
import type { Word } from '../content/types';
import { compareWords, firstToday, groupRound, keepPlace, lettersSeen, loosePieces, markGuess, placeOf, rightPlaces, rightStart, sayable, seeded, shuffled, together, tokens, type GameId } from '../game/daily';
import { applyAttempt } from '../game/rules';
import { blank, distractors } from '../learning/challenge';
import { littleWordsSwapped, otherOrders, sameSentence } from '../learning/orders';
import { sfx } from '../audio/audio';
import type { Missed } from './activity';
import { level, speak, speakButton, viMode, type Ctx } from './context';
import { h, onEnter, type Modal } from './dom';
import { attempt, easy, feedbackEl, lvOf, roundFor, tell, typed, type Done } from './round';

/** everyday words of three to six letters that the island does not teach but a player may well guess */
const COMMON = ('able about above add after again age ago air all almost alone along also always and angry animal any arm art ask aunt autumn away back bad ball band bank base bath beach bean bear beat bed been before began behind below best better big bike bill bird bit bite black block blood blow blue board body bone born both bottle bottom bowl bread break bridge bright bring broke brown build burn bus busy but buy cake call came camera camp candle card care carry case catch cause chair chance change cheap check child city class clean clear climb close cloud club coast coat coffee cold come cook cool copy corner cost cough count course cover crazy cross crowd cry cup cut dad dance danger dark date dead deal dear death deep desk did die dinner dirty dish does done door down draw dream dress drive drop dry during each early earth east easy edge eight either else empty end enjoy enter even ever every exam eye face fact fail fall family famous far fast fat father fear feel feet few field fight fill film find fine finger finish fire first five fix flat floor fly follow food foot forest forget form four free fresh from front fruit full fun funny game gave get gift girl give glad glass goal goat gold gone great green grew ground group grow guess guest guide had hair half hall hand happen hard has hat hate have head health hear heart heat heavy help her here high hill him his hit hobby hold hole home hope hot hotel hour how huge hurry hurt ice idea ill inside into iron island its job join joke jump just keep kept key kid kill kind king knee knew knife know lady land large last late laugh law lazy learn leave left leg lemon less let level life lift like line lion lip list listen live local lock long look lose lost lot loud love low luck lucky lunch mad made main make many march mark market may maybe meal mean meat meet men metal middle might mile milk mind mine minute mirror miss mix mobile model modern moment money monkey month moon more most mother mouse mouth move movie much museum must name near nearly neck need never new news next nice night nine none noise north nose note notice now number nurse off offer office often oil old once only onion open orange order other our out over own page pain paint pair paper parent park part party pass past path pay pen people pepper person phone photo pick piece pilot pink place plan plane plate play please plus point police pool poor post potato pound power press pretty price print prize public pull push put queen quick quiet quite race radio rain read ready real really red rest rice rich ride right ring river road rock roof room round rule run sad safe said salad salt same sand save saw say school score sea seat second see seem seen sell send sent seven shape share sharp she ship shirt shoe shop short should shout show shower shut sick side sign simple since sing sister sit six size skin skirt sky sleep slow smart smell smile smoke snow social sock soft some song soon sorry sort sound south space speak speed spell spend spoon sport spring stage stair stand star start state stay steal step still stone stop store storm story street strong such sugar suit summer sun sure sweet swim table take talk tall taste taxi tea teach team tell ten test text than that their them then there these they thin thing think third this those three throw ticket tidy tie time tired title today tooth top total touch tour tower town toy trade train travel treat tree trip truck true trust try turn twelve twenty twice two type uncle under unit until use useful usual very video view village visit voice wait wake walk wall want war warm was wash watch water wave way weak wear week weight well went were west wet what wheel when where which while white who whole why wide wife wild will win wind window wine winter wish with without woman wood word wore work world worry worse worst worth would write wrong yard year yellow yes yet young your zero zoo').split(' ');

const asMissed = (w: Word): Missed => ({ en: w.en, vi: w.vi });

// ---------- the secret word ----------

const KEYS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const SAYS = { hit: 'đúng chỗ', near: 'sai chỗ', miss: 'không có' };

export function secretGame(c: Ctx, m: Modal, day: string, done: Done) {
  const [w] = roundFor(c, 'secret', day), n = w.en.length, lv = lvOf(c);
  const turns = easy(c) ? 8 : 6;
  // up to A1 it is a spelling game: nobody can guess their way to a word they have never seen
  const given = lv <= 1 || easy(c);
  const guesses: string[] = [];
  let doubted = '';
  const board = h('div', { class: 'guesses' }), note = feedbackEl(), keys = h('div', { class: 'letter-keys' }), clue = h('div', { class: 'secret-clue' });
  const input = h('input', { type: 'text', 'aria-label': 'Gõ một từ tiếng Anh', placeholder: `${n} chữ cái`, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', maxLength: n });
  // the letters below are the keyboard on a phone; its own one would cover them
  if (matchMedia('(pointer: coarse)').matches) input.inputMode = 'none';
  const left = () => turns - guesses.length;
  const known = new Set([...c.words.map((x) => x.en), ...COMMON]);

  const draw = () => {
    const seen = lettersSeen(guesses, w.en);
    board.replaceChildren(...guesses.map((g) => h('div', { class: 'guess' }, ...markGuess(g, w.en).map((mark, i) =>
      h('span', { class: `tile ${mark}`, 'aria-label': `${g[i]}: ${SAYS[mark]}` }, g[i])))),
      h('div', { class: 'guess', 'aria-hidden': 'true' }, ...Array.from({ length: n }, () => h('span', { class: 'tile empty' }, '·'))));
    const key = (label: string, press: () => void, cls = '', aria = label) =>
      h('button', { class: `letter ${cls}`, 'aria-label': aria, onpointerdown: (e: Event) => e.preventDefault(), onclick: press }, label);
    keys.replaceChildren(...KEYS.map((row, r) => h('div', { class: 'key-row' },
      ...[...row].map((l) => key(l, () => { if (input.value.length < n) input.value += l; input.focus(); }, seen[l] ?? '', seen[l] ? `${l}: ${SAYS[seen[l]]}` : l)),
      r === 2 ? key('⌫', () => { input.value = input.value.slice(0, -1); input.focus(); }, 'wide', 'Xoá') : '')));
    clue.replaceChildren(...(given || left() <= 3 ? [h('span', { class: 'met-icon' }, w.icon), h('span', {}, `Nghĩa là: ${w.vi}`)] : [h('span', {}, 'Còn 3 lượt thì có nghĩa tiếng Việt.')]),
      ...(left() <= 2 ? [speakButton(c, w.en, '🔊 Nghe từ')] : []));
  };
  const say = (text = '') => { note.className = 'feedback'; note.textContent = `${text}Từ có ${n} chữ cái. Còn ${left()} lượt.`; };

  const submit = (value: string, replaying = false) => {
    const guess = value.toLowerCase();
    if (!/^[a-z]+$/.test(guess) || guess.length !== n) { note.textContent = `Cần đúng ${n} chữ cái (a–z). Bạn gõ ${guess.length}. Chưa mất lượt.`; return input.focus(); }
    if (!replaying && !sayable(guess)) { note.textContent = `“${guess}” không phải là từ: từ nào cũng có a, e, i, o, u hoặc y. Chưa mất lượt.`; return input.focus(); }
    // the island knows few words, so a stranger is only asked about, never refused
    if (!replaying && guess !== w.en && !known.has(guess) && doubted !== guess) {
      doubted = guess;
      note.textContent = `Sổ của mình chưa có từ “${guess}”. Bạn thấy đúng là từ tiếng Anh thì bấm Gửi lần nữa. Chưa mất lượt.`;
      return input.focus();
    }
    input.value = '';
    guesses.push(guess);
    if (!replaying) { c.save.games.tried.push(`guess:${guess}`); c.commit(); }
    const won = guess === w.en;
    draw();
    if (!won && left() > 0) { say(); return input.focus(); }
    // a lucky or unlucky guess says little; only a solved word counts, and lightly
    if (won) attempt(c, 'secret', w, 'writing', true, guess, w.en, true);
    won ? sfx.good() : sfx.bad();
    speak(c, w.en);
    const item: Missed = { en: w.en, vi: w.vi, why: `${w.ex} = ${w.exVi}` };
    done(`${won ? `Đoán ra sau ${guesses.length} lượt:` : 'Từ cần tìm là:'} ${w.icon} ${w.en} = ${w.vi}`, won, won ? [] : [item], { review: [item] });
  };
  const send = () => { const v = input.value.trim(); if (v) submit(v); else input.focus(); };
  onEnter(input, send);
  m.body.replaceChildren(h('div', { class: 'instruction secret-key' }, '🟩 đúng chỗ · 🟨 sai chỗ · ⬜ không có'), clue, board, note,
    h('div', { class: 'row' }, input, h('button', { class: 'primary', onclick: send }, 'Gửi')), keys);
  tell(m, w.en);
  draw();
  say();
  input.focus();
  for (const t of c.save.games.tried.filter((t) => t.startsWith('guess:'))) submit(t.slice(6), true);
}

// ---------- pairs ----------

export function pairsGame(c: Ctx, m: Modal, day: string, done: Done) {
  const words = roundFor(c, 'pairs', day);
  // from B1 a word is matched with a sentence it fits, not with its translation
  const gap = lvOf(c) >= 3;
  const other = (w: Word) => (gap ? blank(w.ex, w.en) : null) ?? w.vi;
  const cards = shuffled(words.flatMap((w) => [{ w, text: w.en, en: true }, { w, text: other(w), en: false }]), seeded(`board:${day}`));
  let open: number[] = [], turns = 0, peeking = true;
  const solved = new Set<string>();
  const note = feedbackEl(), bar = h('div', { class: 'row peek' });
  const grid = h('div', { class: `cards${gap ? ' long' : ''}` });

  const flip = (k: number) => {
    if (peeking) return;
    // a pair that did not match lies open until the next touch: the player sets the pace, not a clock
    if (open.length === 2) open = [];
    if (open.includes(k)) return;
    open.push(k);
    if (cards[k].en) speak(c, cards[k].text);
    if (open.length === 2) {
      turns++;
      const [a, b] = open.map((j) => cards[j].w);
      if (a.id === b.id) {
        // finding a pair is partly remembering where a card lay: it renews the memory but says nothing about ability
        if (firstToday(c.save.games, `pairs:${a.id}`)) applyAttempt(c.save, { id: a.id, level: a.level, skill: 'vocabulary', ok: true, hinted: true, noEvidence: true, expected: a.vi });
        c.commit();
        solved.add(a.id);
        open = [];
        sfx.good();
        note.className = 'feedback good';
        note.textContent = `✓ ${a.en} = ${a.vi}`;
      } else {
        note.className = 'feedback';
        note.replaceChildren(h('div', {}, 'Chưa phải một cặp. Nhớ nhé:'), ...[a, b].map((w) => h('div', {}, h('b', {}, w.en), ` = ${w.vi}`)));
      }
    }
    draw();
    if (solved.size === words.length) done(`Tìm đủ ${words.length} cặp sau ${turns} lượt.`, true, [], { review: words.map(asMissed) });
  };
  const draw = () => {
    bar.replaceChildren(...(peeking ? [h('span', {}, '👀 Nhớ chỗ từng cặp.'), h('button', { class: 'primary', onclick: hide }, 'Úp thẻ lại')] : [h('span', {}, `Lượt: ${turns} · Đã tìm: ${solved.size}/${words.length}`)]));
    grid.replaceChildren(...cards.map((card, k) => {
      const done = solved.has(card.w.id), up = peeking || open.includes(k) || done;
      return h('button', { class: `card${done ? ' solved' : open.includes(k) ? ' picked' : ''}${card.en ? ' en' : ''}`, 'data-pair': import.meta.env.DEV ? card.w.id : undefined, disabled: done,
        'aria-label': up ? card.text : `Thẻ ${k + 1}`, onclick: () => flip(k) }, up ? card.text : '❔');
    }));
  };
  const hide = () => { if (!peeking) return; peeking = false; draw(); };
  draw();
  m.body.replaceChildren(bar, grid, note);
  // in the gentle game the cards stay up until the player is ready
  if (!easy(c)) setTimeout(hide, gap ? 15000 : 8000);
}

// ---------- one question at a time ----------

interface Place { i: number; right: number; missed: Missed[] }
/** `judge` when the answer is known, `next` when the player has read what came of it */
interface Go { judge(ok: boolean, why?: string): void; next(): void }

/** Five questions; a round that is left goes on where it stopped. */
function series(c: Ctx, id: GameId, words: Word[], m: Modal, ask: (w: Word, i: number, go: Go) => (Node | string)[], done: Done) {
  const at: Place = placeOf<Place>(c.save.games, id) ?? { i: 0, right: 0, missed: [] };
  const show = () => {
    if (at.i >= words.length) return done(`Đúng ${at.right}/${words.length} câu.`, at.right * 2 > words.length, at.missed, { review: words.map((w) => ({ en: w.ex, vi: w.exVi })) });
    const n = at.i, w = words[n];
    m.body.replaceChildren(h('div', { class: 'instruction' }, `Câu ${n + 1}/${words.length}`), ...ask(w, n, { next: show, judge: (ok, why) => {
      // counted now and not at "next": closing the panel in between must not ask it again
      if (ok) at.right++;
      else at.missed.push({ en: w.ex, vi: w.exVi, why });
      at.i++;
      keepPlace(c.save.games, id, at);
      c.commit();
    } }));
  };
  show();
}

const nextButton = (go: Go) => h('button', { class: 'primary', onclick: go.next }, 'Tiếp →');
const focusNext = (note: HTMLElement) => note.querySelector<HTMLElement>('.primary')?.focus();

// ---------- loose sentences ----------

/** Why the right piece stands where the first wrong one was put. */
function orderWhy(ex: string, at: number, words: readonly Word[]): string {
  const list = tokens(ex), it = list[at]?.replace(/[^\w'’-]/g, '').toLowerCase() ?? '';
  if (ex.includes('?') && at <= 1) return 'Câu hỏi bắt đầu bằng từ để hỏi hoặc do, is, can…, rồi mới tới người.';
  if (words.some((w) => w.en === it && ['adjectives', 'colours'].includes(w.topic)) && at < list.length - 1) return 'Từ tả (red, big, old…) đứng trước tên đồ vật: a red car.';
  if (['a', 'an', 'the', 'my', 'your', 'his', 'her', 'our', 'their'].includes(it)) return `“${it}” đứng ngay trước tên người hay đồ vật.`;
  if (['in', 'on', 'at', 'to', 'under', 'from', 'with', 'of', 'for'].includes(it)) return `“${it}” đứng trước nơi chốn, thời gian hay người đi cùng nó.`;
  return 'Câu tiếng Anh thường đi theo thứ tự: ai → làm gì → cái gì → ở đâu, khi nào.';
}

export function orderGame(c: Ctx, m: Modal, day: string, done: Done) {
  const lv = lvOf(c), chances = easy(c) ? 3 : 2;
  series(c, 'order', roundFor(c, 'order', day), m, (w, i, go) => {
    const answers = [w.ex, ...otherOrders(w.ex)], answer = loosePieces(w.ex, c.words);
    let bank = shuffled(answer, seeded(`${day}:${i}`));
    if (bank.join(' ') === answer.join(' ')) bank = [...bank.slice(1), bank[0]];
    // the very first sentences of a beginner come with their first word in place
    const fixed = (lv === 0 && i < 2) || easy(c) ? 1 : 0;
    /** which piece stands at each place; -1 where one was taken out and the next tap puts another */
    const chosen: number[] = fixed ? [bank.indexOf(answer[0])] : [];
    /** places found to be right */
    let right: ReadonlySet<number> = new Set(fixed ? [0] : []);
    let tries = 0, settled = false, hinted = false;
    const line = h('div', { class: 'built' }), chips = h('div', { class: 'row chips' }), note = feedbackEl();
    const check = h('button', { class: 'primary', onclick: () => judge() }, 'Kiểm tra');
    // from B2 the meaning would give half the order away
    const mode = viMode(c), vi = h('div', { class: 'vi' }, w.exVi);
    vi.hidden = mode === 'english';
    const show = vi.hidden ? h('button', { class: 'ghost small mid', onclick: (e: Event) => { hinted = true; vi.hidden = false; (e.currentTarget as HTMLElement).remove(); } }, 'Dịch') : '';
    const draw = () => {
      while (chosen.at(-1) === -1) chosen.pop();
      line.replaceChildren(...chosen.map((k, at) => (k < 0 ? h('span', { class: 'gap-here' }, '____')
        : h('button', { class: `ghost${right.has(at) ? ' set' : settled ? ' off' : ''}`, disabled: right.has(at) || settled, onclick: () => { chosen[at] = -1; draw(); } }, bank[k]))));
      chips.replaceChildren(...bank.map((word, k) => h('button', { class: 'ghost', disabled: settled || chosen.includes(k), onclick: () => { const gap = chosen.indexOf(-1); if (gap < 0) chosen.push(k); else chosen[gap] = k; draw(); } }, word)));
      check.hidden = settled;
      check.disabled = chosen.length < bank.length || chosen.includes(-1);
    };
    const judge = () => {
      const pieces = chosen.map((k) => bank[k]), given = pieces.join(' ');
      const ok = answers.some((a) => sameSentence(given, a) || littleWordsSwapped(given, a));
      const start = ok ? pieces.length : Math.min(rightStart(pieces, answers), pieces.length - 1);
      tries++;
      if (tries === 1) attempt(c, 'order', w, 'grammar', ok, given, w.ex, hinted);
      if (!ok && tries < chances) {
        sfx.bad();
        // what is right stays: only the rest has to be thought about again
        const wrong = pieces[start];
        right = rightPlaces(pieces, answers);
        chosen.forEach((_, at) => { if (!right.has(at)) chosen[at] = -1; });
        note.className = 'feedback bad';
        note.replaceChildren(h('div', {}, right.size ? `✓ ${right.size} từ đã đúng chỗ (tô xanh). “${wrong}” chưa đứng ở chỗ thứ ${start + 1}.` : `Câu này không bắt đầu bằng “${wrong}”.`), h('div', { class: 'why' }, orderWhy(w.ex, start, c.words)));
        return draw();
      }
      settled = true;
      right = ok ? new Set(pieces.keys()) : rightPlaces(pieces, answers);
      const why = ok ? undefined : orderWhy(w.ex, start, c.words);
      go.judge(ok, why && `Bạn xếp: “${given}”. ${why}`);
      ok ? sfx.good() : sfx.bad();
      speak(c, w.ex);
      draw();
      const said = sameSentence(given, w.ex) ? '' : ok ? `Cách xếp của bạn đúng. Cũng có thể nói: ${w.ex}` : '';
      note.className = `feedback ${ok ? 'good' : 'bad'}`;
      note.replaceChildren(h('div', {}, ok ? (said ? `✓ ${given}` : `✓ ${w.ex}`) : `Đúng là: ${w.ex}`), said ? h('div', { class: 'why' }, said) : '', h('div', { class: 'vi' }, w.exVi),
        ok ? '' : h('div', { class: 'why' }, `Bạn xếp: “${given}”. ${why}`), nextButton(go));
      focusNext(note);
    };
    tell(m, w.ex);
    draw();
    return [vi, show, line, chips, check, note];
  }, done);
}

// ---------- dictation ----------

export function dictationGame(c: Ctx, m: Modal, day: string, done: Done) {
  const lv = lvOf(c), chances = easy(c) ? 3 : 2;
  series(c, 'dictation', roundFor(c, 'dictation', day), m, (w, i, go) => {
    const note = feedbackEl();
    let tries = 0, settled = false, hinted = false;
    // one missing word first; whole sentences from A2
    const gap = lv <= 1 ? blank(w.ex, w.en) : null, wanted = gap ? w.en : w.ex;
    const vi = h('div', { class: 'vi' }, w.exVi);
    vi.hidden = true;
    const show = h('button', { class: 'ghost small mid', onclick: () => { hinted = true; vi.hidden = false; show.remove(); } }, 'Dịch');
    const finish = (ok: boolean, given: string) => {
      settled = true;
      go.judge(ok, ok ? undefined : `Bạn ghi: “${given}”.`);
      show.remove();
      const words = compareWords(given, w.ex);
      note.className = `feedback ${ok ? 'good' : 'bad'}`;
      note.replaceChildren(h('div', {}, ok ? `✓ ${w.ex}` : gap ? `Đúng là “${w.en}”: ${w.ex}` : ''),
        ok || gap ? '' : h('div', { class: 'compare' }, 'Đúng là: ', ...words.map((x) => h('span', { class: x.ok ? 'yes' : 'no' }, x.text, ' '))),
        ok ? '' : h('div', { class: 'why' }, gap ? `Bạn chọn “${given}”${meaning(given)}. ${w.en} = ${w.vi}.` : `Bạn ghi: “${given}”. Từ gạch chân là từ thiếu hoặc khác.`),
        h('div', { class: 'vi' }, w.exVi), nextButton(go));
      focusNext(note);
    };
    const meaning = (en: string) => { const x = c.words.find((o) => o.en === en); return x ? ` = ${x.vi}` : ''; };
    const judge = (value: string, button?: HTMLButtonElement) => {
      if (settled) return;
      const ok = sameSentence(value, wanted);
      tries++;
      if (tries === 1) attempt(c, 'dictation', w, 'listening', ok, value, wanted, hinted || (!!gap && lv === 0));
      (ok ? sfx.good : sfx.bad)();
      if (ok || tries >= chances || (button && lv === 0 && !easy(c) && tries >= 2)) return finish(ok, value);
      if (button) button.disabled = true;
      speak(c, w.ex);
      note.className = 'feedback bad';
      if (gap) return note.replaceChildren(h('div', {}, `Bạn ghi “${value}”${meaning(value)}. Chưa phải từ đó, nghe lại nhé.`), h('div', { class: 'why' }, `Từ cần tìm có ${w.en.length} chữ, bắt đầu bằng “${w.en[0]}”.`));
      // one more go, knowing where: the words heard right are shown, the others can be heard one by one
      note.replaceChildren(h('div', { class: 'compare' }, ...compareWords(value, w.ex).map((x) => (x.ok ? h('span', { class: 'yes' }, x.text, ' ') : h('button', { class: 'speak', 'aria-label': 'Nghe từ còn thiếu', onclick: () => speak(c, x.text) }, '🔊 …')))),
        h('div', { class: 'why' }, 'Chạm 🔊 để nghe riêng từ còn thiếu, rồi sửa lại một lần.'));
    };
    speak(c, w.ex);
    tell(m, wanted);
    const head = [h('div', { class: 'row' },
      h('button', { class: 'speak huge', 'aria-label': 'Nghe lại', onclick: () => speak(c, w.ex) }, '🔊'),
      h('button', { class: 'ghost', onclick: () => speak(c, tokens(w.ex).join(', ')) }, '🐢 Từng từ'))];
    if (gap) head.push(h('p', { class: 'prompt' }, gap));
    if (gap && lv === 0) return [...head, h('div', { class: 'answers' }, ...shuffled([w, ...distractors(w, c.words.filter((x) => x.level === 'PreA1'), 2, seeded(`${day}:${i}`))], seeded(`${day}:o${i}`)).map((o) => {
      const b: HTMLButtonElement = h('button', { class: 'option', onclick: () => judge(o.en, b) }, o.en);
      return b;
    })), vi, show, note];
    const { input, row } = typed(gap ? 'Gõ từ còn thiếu' : 'Gõ câu bạn nghe', (v) => judge(v));
    setTimeout(() => input.focus(), 0);
    return [...head, row, vi, show, note];
  }, done);
}

// ---------- four baskets ----------

export function groupsGame(c: Ctx, m: Modal, day: string, done: Done) {
  const puzzle = groupRound(level(c), day), lv = lvOf(c), chances = easy(c) ? 7 : 4;
  const name = (g: (typeof puzzle.groups)[number]) => (g.en === g.vi ? g.en : `${g.en} (${g.vi})`);
  const known = (word: string) => c.words.find((w) => w.en === word);
  const meaning = (word: string) => known(word)?.vi ?? BASKET_VI[word] ?? '';
  // a beginner cannot group words they have never met: every card says what it is from the start
  const shown = lv <= 1;
  let left = shuffled(puzzle.groups.flatMap((g) => g.words), seeded(`baskets:${day}`));
  let mistakes = 0;
  const picked = new Set<string>(lv === 0 || easy(c) ? puzzle.groups[0].words.slice(0, 2) : []);
  const solved: typeof puzzle.groups = [];
  const note = feedbackEl(), area = h('div', {});
  if (picked.size) note.textContent = `Làm mẫu: “${[...picked].join('” và “')}” cùng là ${puzzle.groups[0].vi.toLowerCase()}. Tìm thêm 2 từ nữa.`;
  const end = () => {
    const lost = puzzle.groups.filter((g) => !solved.includes(g)).map((g) => ({ en: g.words.join(', '), vi: name(g) }));
    done(lost.length ? `Xếp được ${solved.length}/4 giỏ.` : `Đủ bốn giỏ!${mistakes ? '' : ' Không sai lần nào.'}`, !lost.length, lost, { review: puzzle.groups.map((g) => ({ en: g.words.join(', '), vi: name(g) })) });
  };
  // up to A2, two misses bring the names of the baskets: sorting into known boxes still takes knowing the words
  const named = () => lv <= 2 && mistakes >= 2;
  let last = '';
  const check = () => {
    const now = [...picked].sort().join();
    // the same four again is a slip of the finger, not another try
    if (now === last) { note.className = 'feedback bad'; note.textContent = 'Bốn từ này vừa thử rồi. Đổi ít nhất một từ nhé.'; return; }
    last = now;
    const hit = puzzle.groups.find((g) => g.words.every((w) => picked.has(w)));
    // four of sixteen cannot be guessed: a basket filled right shows its words are understood. In a wrong
    // one, the words that do not belong with most of the others are the ones mistaken
    const helped = shown || named();
    const home = (word: string) => puzzle.groups.find((g) => g.words.includes(word))!;
    const most = puzzle.groups.map((g) => ({ g, n: [...picked].filter((w) => g.words.includes(w)).length })).sort((x, y) => y.n - x.n)[0];
    for (const word of picked) {
      const w = known(word);
      if (!hit && (most.n < 2 || home(word) === most.g)) continue;
      const given = home(word).en === most.g.en ? most.g.en : `${word} → ${most.g.en}`;
      if (w) attempt(c, 'groups', w, 'vocabulary', !!hit, given, home(word).en, helped);
      // most words of the harder puzzles are not taught anywhere else: they are kept under the puzzle's own level
      else if (firstToday(c.save.games, `basket:${word}`)) applyAttempt(c.save, { id: `basket:${word}`, level: puzzle.level, skill: 'vocabulary', ok: !!hit, hinted: helped, point: 'vocabulary', given, expected: `${word}: ${home(word).en}` });
    }
    c.commit();
    if (hit) {
      picked.clear();
      solved.push(hit);
      left = left.filter((w) => !hit.words.includes(w));
      sfx.good();
      note.className = 'feedback good';
      note.textContent = `✓ ${name(hit)}: ${hit.words.join(', ')}`;
      if (!left.length) return end();
    } else {
      mistakes++;
      sfx.bad();
      if (mistakes >= chances) return end();
      const n = together(puzzle, [...picked]);
      note.className = 'feedback bad';
      note.replaceChildren(h('div', {}, n === 3 ? 'Gần đúng: 3 từ cùng nhóm, lạc 1 từ.' : n === 2 ? 'Mới có 2 từ cùng nhóm.' : 'Bốn từ này ở bốn nhóm khác nhau.', ` Còn ${chances - mistakes} lần thử sai.`),
        named() ? h('div', { class: 'why' }, `Các giỏ còn lại: ${puzzle.groups.filter((g) => !solved.includes(g)).map(name).join(' · ')}.`) : '');
    }
    draw();
  };
  const draw = () => {
    tell(m, puzzle.groups.filter((g) => !solved.includes(g)).map((g) => g.words));
    area.replaceChildren(
      ...solved.map((g) => h('div', { class: 'basket' }, h('b', {}, g.en === g.vi ? g.en : `${g.en} · ${g.vi}`), h('div', {}, g.words.join(', ')))),
      h('div', { class: `cards four${shown ? ' glossed' : ''}` }, ...left.map((word) => h('button', { class: `card${picked.has(word) ? ' picked' : ''}${word.length > 11 ? ' lengthy' : ''}`, 'aria-pressed': String(picked.has(word)), onclick: () => {
        if (picked.has(word)) picked.delete(word);
        else if (picked.size < 4) { picked.add(word); speak(c, word); }
        draw();
      } }, h('span', {}, word), shown && meaning(word) ? h('small', { class: 'vi' }, meaning(word)) : ''))),
      h('div', { class: 'row basket-go' }, h('button', { class: 'primary', disabled: picked.size !== 4, onclick: check }, picked.size === 4 ? 'Kiểm tra' : `Đã chọn ${picked.size}/4`),
        picked.size ? h('button', { class: 'ghost', onclick: () => { picked.clear(); draw(); } }, 'Bỏ chọn') : ''),
    );
  };
  draw();
  // above the cards: below sixteen of them nobody would see it
  m.body.replaceChildren(h('div', { class: 'instruction' }, 'Chọn 4 từ cùng một nhóm.'), note, area);
}
