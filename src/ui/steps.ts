/** Quest steps that are their own mini-games. Each resolves true when completed, false if closed. */
import type { Step, Skill, Level } from '../content/types';
import { shuffle } from '../core/util';
import { applyAttempt } from '../game/rules';
import { normalize } from '../learning/challenge';
import { sfx } from '../audio/audio';
import { h, modal, type Modal } from './dom';
import { level, lineEl, speak, speakButton, viMode, type Ctx } from './context';
import { stretch } from '../game/ramp';

type Of<T extends Step['type']> = Extract<Step, { type: T }>;

function game(c: Ctx, title: string, run: (m: Modal, win: () => void) => void): Promise<boolean> {
  return new Promise((resolve) => {
    let won = false;
    const m = modal(title, { onClose: () => { c.commit(); resolve(won); } });
    run(m, () => {
      won = true;
      sfx.quest();
      m.body.append(h('button', { class: 'primary', onclick: m.close }, 'Hoàn thành →'));
    });
  });
}

/** Evidence for whole-task steps, keyed by quest so repeats review the same memory. */
function mark(c: Ctx, lv: Level, id: string, skill: Skill, ok: boolean, given: string, expected: string, hinted = false, noEvidence = false) {
  applyAttempt(c.save, { id, level: lv, skill, ok, hinted, given, expected, noEvidence });
}

export function serve(c: Ctx, key: string, step: Of<'serve'>, lv: Level): Promise<boolean> {
  const items = step.menu.map((id) => c.words.find((w) => w.id === id)!);
  return game(c, '🍽️ Phục vụ khách', (m, win) => {
    let n = 0;
    const next = () => {
      const order = step.orders[n];
      const tray = new Map<string, number>();
      let hinted = false, first = true;
      const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
      const trayEl = h('div', { class: 'tray' });
      const text = h('div', { class: 'line', hidden: true }, h('div', { class: 'en' }, order.say.en));
      const draw = () => trayEl.replaceChildren(...(tray.size ? [...tray].map(([id, q]) => {
        const w = items.find((x) => x.id === id)!;
        return h('button', { class: 'tile', title: 'Bỏ ra', onclick: () => { if (q > 1) tray.set(id, q - 1); else tray.delete(id); draw(); } }, `${w.icon} ×${q}`);
      }) : [h('span', { class: 'hint' }, 'Khay trống — chạm vào món để thêm')]));
      const serveIt = () => {
        const ok = order.items.length === tray.size && order.items.every((i) => tray.get(i.word) === i.qty);
        const want = order.items.map((i) => `${i.qty} ${items.find((w) => w.id === i.word)!.en}`).join(', ');
        if (first) mark(c, lv, `${key}:${n}`, 'listening', ok, [...tray].map(([id, q]) => `${q} ${items.find((w) => w.id === id)!.en}`).join(', '), `${want} (“${order.say.en}”)`, hinted);
        first = false;
        if (!ok) {
          sfx.bad();
          text.hidden = false;
          feedback.className = 'feedback bad';
          feedback.textContent = `Khách lắc đầu. Họ muốn: ${order.say.vi}`;
          return;
        }
        sfx.coin();
        c.save.coins += 5;
        if (++n < step.orders.length) next();
        else { m.body.replaceChildren(h('div', { class: 'big-icon' }, '🎉'), h('p', {}, 'Tất cả khách đều hài lòng!')); win(); }
      };
      m.body.replaceChildren(
        h('div', { class: 'instruction' }, `Khách ${n + 1}/${step.orders.length} — nghe và chuẩn bị đúng món`),
        h('div', { class: 'row' }, h('button', { class: 'speak huge', onclick: () => speak(c, order.say.en) }, '🔊'),
          h('button', { class: 'ghost small', onclick: () => { text.hidden = false; hinted = true; } }, 'Hiện chữ')),
        text,
        h('div', { class: 'menu' }, ...shuffle(items).map((w) => h('button', { class: 'dish', 'aria-label': `Món ${w.icon}`, onclick: () => { tray.set(w.id, (tray.get(w.id) ?? 0) + 1); sfx.click(); draw(); } }, w.icon))),
        trayEl,
        h('button', { class: 'primary', onclick: serveIt }, 'Đưa món'),
        feedback,
      );
      draw();
      speak(c, order.say.en);
    };
    next();
  });
}

export function sequence(c: Ctx, key: string, step: Of<'sequence'>, lv: Level): Promise<boolean> {
  return game(c, '📜 Sắp xếp thứ tự', (m, win) => {
    let at = 0, misses = 0;
    const done = h('ol', { class: 'ordered' });
    const pool = h('div', { class: 'answers' });
    const feedback = h('div', { class: 'hint', 'aria-live': 'polite' });
    for (const line of shuffle(step.steps)) {
      const b = h('button', { class: 'option', onclick: () => {
        speak(c, line.en);
        if (line !== step.steps[at]) {
          sfx.bad();
          misses++;
          b.classList.add('wrong');
          setTimeout(() => b.classList.remove('wrong'), 500);
          feedback.textContent = `Chưa đến lượt bước này. (${line.vi})`;
          // guessing on does not get there faster: every third miss stops to show the step that comes next
          if (misses % 3 === 0) {
            const next = step.steps[at];
            const right = [...pool.querySelectorAll('button')].find((x) => x.textContent === next.en);
            right?.classList.add('right');
            pool.querySelectorAll('button').forEach((x) => { if (x !== right) (x as HTMLButtonElement).disabled = true; });
            feedback.textContent = `Đọc chậm lại nhé. Bước tiếp theo là: “${next.en}” (${next.vi}).`;
            speak(c, next.en);
          }
          return;
        }
        sfx.good();
        feedback.textContent = '';
        pool.querySelectorAll('button').forEach((x) => { (x as HTMLButtonElement).disabled = false; x.classList.remove('right'); });
        done.append(h('li', {}, line.en, viMode(c) === 'show' ? h('small', {}, ` — ${line.vi}`) : ''));
        b.remove();
        if (++at === step.steps.length) {
          mark(c, lv, key, 'reading', misses <= 1, `${misses} lần sai`, step.steps.map((s) => s.en).join(' → '));
          win();
        }
      } }, line.en);
      pool.append(b);
    }
    m.body.replaceChildren(lineEl(c, step.title), h('div', { class: 'instruction' }, 'Chạm vào các bước theo đúng thứ tự'), done, pool, feedback);
  });
}

export function build(c: Ctx, key: string, step: Of<'build'>, lv: Level): Promise<boolean> {
  return game(c, '🧩 Ghép câu', (m, win) => {
    const words = step.answer.split(' ');
    const picked: HTMLButtonElement[] = [];
    let tries = 0;
    const slots = h('div', { class: 'slots sentence' });
    const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const draw = () => slots.replaceChildren(...picked.map((t) => h('button', { class: 'tile', onclick: () => { picked.splice(picked.indexOf(t), 1); t.disabled = false; draw(); } }, t.textContent!)));
    const rack = h('div', { class: 'rack' }, ...shuffle(words).map((w) => {
      const t = h('button', { class: 'tile', onclick: () => { t.disabled = true; picked.push(t); sfx.click(); draw(); } }, w);
      return t;
    }));
    const check = h('button', { class: 'primary', onclick: () => {
      const given = picked.map((t) => t.textContent).join(' ');
      const ok = normalize(given) === normalize(step.answer);
      if (tries++ === 0) mark(c, lv, key, 'writing', ok, given, step.answer);
      feedback.className = `feedback ${ok ? 'good' : 'bad'}`;
      if (!ok) {
        sfx.bad();
        feedback.textContent = tries >= 2 ? `Gợi ý: câu bắt đầu bằng “${words.slice(0, Math.ceil(words.length / 2)).join(' ')}…”` : 'Chưa đúng thứ tự. Thử lại nhé.';
        return;
      }
      feedback.textContent = step.answer;
      speak(c, step.answer);
      check.remove();
      win();
    } }, 'Kiểm tra');
    m.body.replaceChildren(lineEl(c, step.prompt), slots, rack, check, feedback);
  });
}

export function mystery(c: Ctx, key: string, step: Of<'mystery'>, lv: Level): Promise<boolean> {
  return game(c, '🔍 Phá án', (m, win) => {
    let tries = 0, hinted = false;
    const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const options = h('div', { class: 'answers' }, ...shuffle(step.options.map((o, i) => ({ o, i }))).map(({ o, i }) => {
      const b = h('button', { class: 'option', onclick: () => {
        const ok = i === step.answer;
        if (tries++ === 0) mark(c, lv, key, 'reading', ok, o.en, step.options[step.answer].en, hinted);
        b.classList.add(ok ? 'right' : 'wrong');
        feedback.className = `feedback ${ok ? 'good' : 'bad'}`;
        if (!ok) { sfx.bad(); b.disabled = true; feedback.textContent = 'Manh mối không khớp. Đọc lại nhé.'; return; }
        feedback.textContent = step.explainVi;
        options.querySelectorAll('button').forEach((x) => (x.disabled = true));
        win();
      } }, o.en);
      return b;
    }));
    m.body.replaceChildren(
      lineEl(c, step.title, () => (hinted = true)),
      h('div', { class: 'clues' }, ...step.clues.map((cl, i) => h('div', { class: 'clue' }, h('b', {}, `Manh mối ${i + 1}`), lineEl(c, cl, () => (hinted = true), true)))),
      h('h3', {}, step.question.en, speakButton(c, step.question.en)),
      viMode(c) === 'show' ? h('div', { class: 'vi' }, step.question.vi) : '',
      options, feedback,
    );
  });
}

function frameTask(c: Ctx, m: Modal, win: () => void, step: Of<'write'>, key: string, lv: Level) {
  let tries = 0;
  const picks: HTMLSelectElement[] = [];
  const sentence = h('p', { class: 'frame' }, ...step.frame!.map((part) => {
    if (typeof part === 'string') return ` ${part} `;
    const select = h('select', { 'aria-label': 'Chọn từ' }, h('option', { value: '' }, '…'),
      ...shuffle(part).map((o) => h('option', { value: o }, o.replace('*', ''))));
    picks.push(select);
    return select;
  }));
  const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
  // a model to lean on: there from the start when the task is above the player, one tap away otherwise
  const model = h('div', { class: 'model', hidden: true }, h('small', {}, 'Câu mẫu (ô nào có nhiều cách đúng thì bạn chọn khác cũng được):'), h('div', {}, speakButton(c, step.sample), ' ', step.sample));
  const peek = h('button', { class: 'ghost small', onclick: () => { model.hidden = false; peek.remove(); } }, '👀 Xem câu mẫu');
  if (stretch(lv, level(c)) >= 1) { model.hidden = false; peek.hidden = true; }
  const check = h('button', { class: 'primary', onclick: () => {
    if (picks.some((p) => !p.value)) return void (feedback.textContent = 'Chọn đủ các ô đã nhé.');
    const wrong = picks.filter((p) => p.value.startsWith('*'));
    picks.forEach((p) => p.classList.toggle('wrong', wrong.includes(p)));
    const written = [...sentence.childNodes].map((n) => (n instanceof HTMLSelectElement ? n.value.replace('*', '') : n.textContent)).join(' ').replace(/\s+/g, ' ').replace(/ \./g, '.').trim();
    if (tries++ === 0) mark(c, lv, key, 'writing', !wrong.length, written, step.sample, false, true);
    feedback.className = `feedback ${wrong.length ? 'bad' : 'good'}`;
    if (wrong.length) { sfx.bad(); feedback.textContent = 'Ô màu đỏ chưa đúng ngữ pháp. Xem câu mẫu ở trên nhé.'; model.hidden = false; peek.remove(); return; }
    check.remove();
    picks.forEach((p) => (p.disabled = true));
    feedback.replaceChildren(h('strong', {}, 'Câu của bạn:'), h('div', {}, written, ' ', speakButton(c, written)));
    win();
  } }, 'Kiểm tra');
  m.body.replaceChildren(lineEl(c, step.prompt), model, sentence, h('div', { class: 'row' }, check, peek), feedback);
}

export function write(c: Ctx, key: string, step: Of<'write'>, lv: Level): Promise<boolean> {
  return game(c, '✍️ Viết', (m, win) => {
    let tries = 0;
    const area = h('textarea', { rows: 4, spellcheck: true, 'aria-label': 'Bài viết', placeholder: 'Write in English…' });
    const list = h('ul', { class: 'checks' });
    const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const peek = h('button', { class: 'ghost small', onclick: () => { peek.textContent = `Mẫu: ${step.sample}`; } }, '👀 Xem mẫu');
    const check = h('button', { class: 'primary', onclick: () => {
      const text = ` ${normalize(area.value)} `;
      const count = text.trim().split(' ').filter(Boolean).length;
      const rows = [
        ...step.mustInclude.map((p) => ({ label: `Có dùng “${p}”`, ok: text.includes(` ${normalize(p)} `) })),
        { label: `Ít nhất ${step.minWords} từ (đang có ${count})`, ok: count >= step.minWords },
        { label: 'Viết thành câu, không lặp một từ cho đủ số', ok: new Set(text.trim().split(' ')).size >= count * 0.55 },
      ];
      list.replaceChildren(...rows.map((r) => h('li', { class: r.ok ? 'ok' : 'no' }, `${r.ok ? '✅' : '⬜'} ${r.label}`)));
      const ok = rows.every((r) => r.ok);
      if (tries++ === 0) mark(c, lv, key, 'writing', ok, area.value.slice(0, 80), step.mustInclude.join(', '), false, true);
      if (!ok) { sfx.bad(); return; }
      check.remove();
      area.disabled = true;
      feedback.className = 'feedback good';
      // only the listed requirements are checked; grammar is for the player to compare
      feedback.replaceChildren(h('strong', {}, 'Đủ yêu cầu! So sánh với bài mẫu:'), h('div', {}, step.sample));
      win();
    } }, 'Kiểm tra');
    // beginners finish sentences by choosing instead of facing an empty box
    if (step.frame) return frameTask(c, m, win, step, key, lv);
    m.body.replaceChildren(lineEl(c, step.prompt), area, list, peek, check, feedback);
  });
}
