/** "Một câu cho hôm nay": a neighbour asks about you; the answer goes into the island diary. */
import { QUESTIONS } from '../content/journal';
import { checkAnswer, DIARY_MAX, pieces, todaysQuestion, wordUsed, type Verdict } from '../game/journal';
import { firstToday } from '../game/daily';
import { applyAttempt } from '../game/rules';
import { levelIndex } from '../learning/proficiency';
import { sfx } from '../audio/audio';
import { h, type Modal } from './dom';
import { level, speak, speakButton, viMode, type Ctx } from './context';

const HELP: Record<Exclude<Verdict, 'ok'>, string> = {
  start: 'Thử mở đầu câu như câu mẫu nhé.',
  short: 'Câu hơi ngắn, thêm vài từ nữa.',
  link: 'Thêm từ nối cho rõ ý (xem câu mẫu).',
};

/** Everything written so far, newest first. */
export function diaryEl(c: Ctx): HTMLElement {
  const entries = [...c.save.journal].reverse();
  if (!entries.length) return h('p', { class: 'hint' }, 'Nhật ký còn trống. Vào 🎲 Trò chơi, chọn “Một câu cho hôm nay”.');
  return h('div', {}, ...entries.map((e) => h('div', { class: 'line' },
    h('small', {}, `${e.day} · ${QUESTIONS.find((q) => q.id === e.q)?.en ?? ''}`),
    h('div', { class: 'en' }, speakButton(c, e.a), h('span', {}, e.a)))));
}

export function journalGame(c: Ctx, m: Modal, day: string, done: (line: string) => void) {
  const lv = levelIndex(level(c));
  const q = todaysQuestion(day, lv, c.save.journal);
  const asker = c.npcs.find((n) => n.id === q.npc)!.name;
  // building from pieces or reading the sample is help, and helped answers prove less
  let mode: 'pieces' | 'type' = lv < 3 ? 'pieces' : 'type';
  let peeked = false, finished = false;
  const bank = pieces(q, day);
  const picks: number[] = [];
  const input = h('input', { type: 'text', 'aria-label': 'Câu trả lời', placeholder: 'Write in English…', autocomplete: 'off' });
  const note = h('div', { class: 'feedback', 'aria-live': 'polite' });
  const sample = h('div', { class: 'vi' });
  const area = h('div', {});

  const answer = () => {
    const text = (mode === 'type' ? input.value : picks.map((k) => bank[k]).join(' ')).trim().slice(0, 200);
    if (!text) return '';
    const sentence = text[0].toUpperCase() + text.slice(1);
    return /[.?!]$/.test(sentence) ? sentence : `${sentence}.`;
  };

  const send = () => {
    const a = answer();
    if (!a || finished) return;
    const verdict = checkAnswer(q, a);
    const word = wordUsed(q, a, c.words);
    // only the frame of the sentence is checked, so this schedules the word but proves no ability
    if (word && firstToday(c.save.games, `writing:${word.id}`)) {
      applyAttempt(c.save, { id: word.id, level: word.level, skill: 'writing', ok: verdict === 'ok', hinted: peeked || mode === 'pieces', given: a, expected: q.sample, noEvidence: true, where: 'journal' });
    }
    if (verdict !== 'ok') {
      sfx.bad();
      note.textContent = HELP[verdict];
      c.commit();
      return show();
    }
    finished = true;
    c.save.journal = [...c.save.journal, { day, q: q.id, a }].slice(-DIARY_MAX);
    sfx.good();
    speak(c, a);
    done(`📖 Đã ghi vào Nhật ký đảo: “${a}” Câu mẫu để so: “${q.sample}” (Đọc lại trong 📒 Sổ tay.)`);
  };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });

  const show = () => { peeked = true; sample.textContent = `Câu mẫu: ${q.sample}`; };

  const draw = () => {
    note.textContent = '';
    if (mode === 'type') {
      area.replaceChildren(input);
      return;
    }
    area.replaceChildren(
      h('div', { class: 'built' }, ...picks.map((k) => h('button', { class: 'ghost', onclick: () => { picks.splice(picks.indexOf(k), 1); draw(); } }, bank[k]))),
      h('div', { class: 'row chips' }, ...bank.map((w, k) => h('button', { class: 'ghost', disabled: picks.includes(k), onclick: () => { picks.push(k); draw(); } }, w))),
    );
  };

  const toggle = h('button', { class: 'ghost small', onclick: () => {
    // the pieces stay in mind after switching to the keyboard
    peeked = true;
    mode = mode === 'type' ? 'pieces' : 'type';
    toggle.textContent = mode === 'type' ? '🧩 Ghép mảnh' : '⌨️ Tự gõ';
    draw();
  } }, mode === 'type' ? '🧩 Ghép mảnh' : '⌨️ Tự gõ');
  const vi = h('div', { class: 'vi' }, q.vi);
  vi.hidden = viMode(c) !== 'show';

  m.body.replaceChildren(
    h('div', { class: 'instruction' }, `${asker} hỏi về bạn. Trả lời thật lòng, không có đáp án sai.`),
    h('div', { class: 'line' }, h('div', { class: 'en' }, speakButton(c, q.en), h('span', {}, q.en),
      vi.hidden && viMode(c) === 'tap' ? h('button', { class: 'ghost small', onclick: () => { vi.hidden = !vi.hidden; } }, 'Dịch') : ''), vi),
    area,
    h('div', { class: 'row chips' }, h('button', { class: 'primary', onclick: send }, 'Ghi vào nhật ký'), toggle,
      h('button', { class: 'ghost small', onclick: show }, '👀 Câu mẫu'),
      h('button', { class: 'ghost small', onclick: () => m.body.append(diaryEl(c)) }, '📖 Nhật ký')),
    note, sample,
  );
  draw();
  speak(c, q.en);
}
