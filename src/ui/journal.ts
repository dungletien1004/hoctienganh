/** "Một câu cho hôm nay": a neighbour asks about you; the answer goes into the island diary. */
import { FRAMES, QUESTIONS } from '../content/journal';
import { DRILLS } from '../content/drills';
import { SCENES } from '../content/tact';
import { checkAnswer, clash, DIARY_MAX, notPast, fillFrame, frameOf, pieces, todaysQuestion, vocabulary, wordUsed, type Verdict } from '../game/journal';
import { firstToday } from '../game/daily';
import { applyAttempt } from '../game/rules';
import { sfx } from '../audio/audio';
import { onEnter, h, type Modal } from './dom';
import { speak, speakButton, viMode, type Ctx } from './context';
import { lvOf, tell, type Done } from './round';

const HELP: Record<Exclude<Verdict, 'ok' | 'unsure' | 'broken'>, string> = {
  start: 'Hãy trả lời cả câu, mở đầu giống câu mẫu. Chỉ “Yes” hay “No” thì chưa đủ.',
  short: 'Câu hơi ngắn, thêm vài từ nữa.',
  link: 'Câu này luyện nối hai ý. Thêm từ nối như trong câu mẫu nhé.',
};

let known: ReadonlySet<string> | null = null;
/** every English word that stands somewhere in the game */
const island = (c: Ctx) => (known ??= vocabulary([...c.words.flatMap((w) => [w.en, w.ex]), ...QUESTIONS.flatMap((q) => [q.en, q.sample, ...q.extra, ...q.open]), ...Object.values(FRAMES).flatMap(([f, , fill]) => [f, ...fill.map((x) => x[0])]),
  ...DRILLS.flatMap((d) => [d.prompt, d.answer]), ...SCENES.flatMap((x) => x.turns.flatMap((t) => [t.say, ...t.replies.flatMap((r) => [r.text, r.answer])]))]));
/** things that are never something one does */
const things = (c: Ctx) => new Set(c.words.filter((w) => ['food', 'animals', 'home', 'objects', 'clothes', 'colours', 'numbers'].includes(w.topic) && !['fish', 'water', 'cook', 'dress', 'book', 'drink', 'shop', 'light', 'glass'].includes(w.en)).map((w) => w.en));

/** Everything written so far, newest first. */
export function diaryEl(c: Ctx): HTMLElement {
  const entries = [...c.save.journal].reverse();
  if (!entries.length) return h('p', { class: 'hint' }, 'Nhật ký còn trống. Vào 🎲 Trò chơi, chọn “Một câu cho hôm nay”.');
  return h('div', {}, ...entries.map((e) => h('div', { class: 'line' },
    h('small', {}, `${e.day} · ${QUESTIONS.find((q) => q.id === e.q)?.en ?? ''}`),
    h('div', { class: 'en' }, speakButton(c, e.a), h('span', {}, e.a)))));
}

export function journalGame(c: Ctx, m: Modal, day: string, done: Done) {
  const lv = lvOf(c);
  const q = todaysQuestion(day, lv, c.save.journal);
  const asker = c.npcs.find((n) => n.id === q.npc)!.name;
  const frame = frameOf(q);
  // building from pieces or reading the sample is help, and helped answers prove less
  type Mode = 'frame' | 'pieces' | 'type';
  const ready: Mode = frame ? 'frame' : lv < 3 ? 'pieces' : 'type', other: Mode = ready === 'type' ? 'pieces' : 'type';
  let mode: Mode = ready;
  let peeked = false, finished = false, insisted = false;
  const bank = pieces(q, day);
  const picks: number[] = [];
  let fill = '';
  const input = h('input', { type: 'text', 'aria-label': 'Câu trả lời', placeholder: 'Write in English…', autocomplete: 'off' });
  const own = h('input', { type: 'text', 'aria-label': 'Từ khác của bạn', placeholder: 'hoặc gõ từ khác…', autocomplete: 'off', autocapitalize: 'off', oninput: () => { fill = own.value; line(); } });
  const note = h('div', { class: 'feedback', 'aria-live': 'polite' });
  const sample = h('div', { class: 'vi' });
  const area = h('div', { class: 'answers' });

  const answer = () => {
    const text = (mode === 'type' ? input.value : mode === 'frame' ? (fill.trim() ? fillFrame(frame![0], fill) : '') : picks.map((k) => bank[k]).join(' ')).trim().slice(0, 200);
    if (!text) return '';
    const sentence = text[0].toUpperCase() + text.slice(1);
    return /[.?!]$/.test(sentence) ? sentence : `${sentence}.`;
  };

  const send = () => {
    const a = answer();
    if (finished) return;
    if (!a) { note.className = 'feedback'; note.textContent = mode === 'frame' ? 'Chọn một từ để điền vào chỗ trống trước nhé.' : 'Viết câu trả lời trước nhé.'; return; }
    // a word from the list fits its frame by the way both were written
    const listed = mode === 'frame' && frame![2].some(([en]) => en === fill.trim());
    let verdict: Verdict = listed ? 'ok' : checkAnswer(q, a, island(c), things(c));
    // the day's link is practice, not a rule of English: someone who means it so may leave it out
    if (verdict === 'link' && insisted) verdict = 'unsure';
    const kept = verdict === 'ok' || verdict === 'unsure';
    const word = wordUsed(q, a, c.words);
    // only the frame of the sentence is checked, so this schedules the word but proves no ability
    if (word && verdict !== 'unsure' && firstToday(c.save.games, `writing:${word.id}`)) {
      applyAttempt(c.save, { id: word.id, level: word.level, skill: 'writing', ok: kept, hinted: peeked || mode !== 'type', given: a, expected: q.sample, noEvidence: true, where: 'journal' });
    }
    if (!kept) {
      sfx.bad();
      note.className = 'feedback bad';
      note.replaceChildren(h('div', {}, verdict === 'broken' && !clash(a) ? `Chuyện đã qua thì động từ đổi sang quá khứ (eat → ate, play → played). Xem lại “${notPast(a, q.en)}” nhé.` : verdict === 'broken' ? `“${clash(a)}” không đứng cạnh nhau như vậy được. Xem lại chỗ đó nhé.` : HELP[verdict as keyof typeof HELP]),
        verdict === 'link' ? h('button', { class: 'ghost small', onclick: () => { insisted = true; send(); } }, 'Vẫn ghi câu này') : '');
      c.commit();
      return show();
    }
    finished = true;
    c.save.journal = [...c.save.journal, { day: day.split('#')[0], q: q.id, a }].slice(-DIARY_MAX);
    sfx.good();
    speak(c, a);
    done(`Đã ghi vào Nhật ký đảo: “${a}”`, true, [], { icon: '📖', review: [{ en: a, vi: '', why: verdict === 'ok' ? undefined : 'Máy chỉ kiểm được mở đầu câu và vài lỗi rõ, chưa chắc cả câu đã đúng. So với câu mẫu dưới đây nhé.' }, { en: q.sample, vi: 'Câu mẫu để so. Đọc lại nhật ký trong 📒 Sổ tay.' }] });
  };
  onEnter(input, () => send());
  onEnter(own, () => send());

  const show = () => { peeked = true; sample.textContent = `Câu mẫu: ${q.sample}`; };

  const line = () => {
    const [before, after] = frame![0].split('___');
    area.querySelector('.journal-frame')?.replaceChildren(before, h('b', { class: 'demo-chip yes' }, fill.trim() || '_____'), after);
    area.querySelectorAll('.journal-fill').forEach((b) => b.classList.toggle('picked', b.getAttribute('data-en') === fill));
  };
  const draw = () => {
    note.className = 'feedback';
    note.textContent = '';
    if (mode === 'type') return area.replaceChildren(input);
    if (mode === 'frame') {
      area.replaceChildren(h('div', { class: 'prompt journal-frame' }), h('div', { class: 'vi', style: 'text-align:center' }, frame![1]),
        h('div', { class: 'row chips' }, ...frame![2].map(([en, vi]) => h('button', { class: 'ghost momo-word journal-fill', 'data-en': en, onclick: () => { fill = en; own.value = ''; speak(c, fillFrame(frame![0], en)); line(); } }, en, vi === en ? '' : h('small', { class: 'vi' }, vi)))), own);
      return line();
    }
    area.replaceChildren(
      h('div', { class: 'built' }, ...picks.map((k) => h('button', { class: 'ghost', onclick: () => { picks.splice(picks.indexOf(k), 1); draw(); } }, bank[k]))),
      h('div', { class: 'row chips' }, ...bank.map((w, k) => h('button', { class: 'ghost', disabled: picks.includes(k), onclick: () => { picks.push(k); draw(); } }, w))),
    );
  };

  const NAME: Record<Mode, string> = { frame: '🧩 Chọn từ', pieces: '🧩 Ghép mảnh', type: '⌨️ Tự gõ' };
  const toggle = h('button', { class: 'ghost small', onclick: () => {
    // the pieces stay in mind after switching to the keyboard
    peeked = true;
    mode = mode === ready ? other : ready;
    toggle.textContent = NAME[mode === ready ? other : ready];
    draw();
  } }, NAME[other]);
  const vi = h('div', { class: 'vi' }, q.vi);
  vi.hidden = viMode(c) !== 'show';

  tell(m, q.sample);
  m.body.replaceChildren(
    h('div', { class: 'instruction' }, `${asker} hỏi về bạn. Trả lời thật lòng nhé.`),
    h('div', { class: 'line' }, h('div', { class: 'en' }, speakButton(c, q.en), h('span', {}, q.en),
      vi.hidden ? h('button', { class: 'ghost small', onclick: () => { vi.hidden = !vi.hidden; } }, 'Dịch') : ''), vi),
    area, note,
    h('div', { class: 'row chips' }, h('button', { class: 'primary', onclick: send }, 'Ghi vào nhật ký'), toggle,
      h('button', { class: 'ghost small', onclick: show }, '👀 Câu mẫu'),
      h('button', { class: 'ghost small', onclick: (e: Event) => { (e.currentTarget as HTMLElement).remove(); m.body.append(diaryEl(c)); } }, '📖 Nhật ký')),
    sample, h('small', { class: 'hint' }, 'Máy kiểm mở đầu câu và vài lỗi rõ, không chấm ý của bạn.'),
  );
  draw();
  speak(c, q.en);
}
