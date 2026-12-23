/** First-time flow: who are you, and how much English do you already have? */
import { LEVELS } from '../content/types';
import { answer, isDone, result, startPlacement, QUESTIONS } from '../learning/placement';
import { drillChallenge, wordChallenge, type Challenge } from '../learning/challenge';
import { damaged, wipe } from '../core/save';
import { initAudio, sfx } from '../audio/audio';
import { h, modal, ui } from './dom';
import { speakButton, type Ctx } from './context';
import { ask } from './challenge';
import { LEVEL_NAMES } from './panels';

export function titleScreen(c: Ctx, hasSave: boolean, onNew: () => void, onContinue: () => void) {
  const lostSave = hasSave ? null : damaged();
  const start = (f: () => void) => () => { initAudio(c.save.settings.music, c.save.settings.sfx); sfx.quest(); el.remove(); f(); };
  const el = h('div', { class: 'title-screen' },
    h('h1', {}, 'Echo Isle'),
    h('p', { class: 'tag' }, 'Sương Im Lặng đã lấy mất lời nói của cả đảo. Hãy trả lại bằng tiếng Anh.'),
    hasSave ? h('button', { class: 'primary big', onclick: start(onContinue) }, c.save.name ? `▶ Chơi tiếp, ${c.save.name}` : '▶ Chơi tiếp') : null,
    h('button', { class: hasSave ? 'ghost' : 'primary big', onclick: start(() => {
      if (hasSave) {
        if (confirm('Tạo nhân vật mới sẽ xóa tiến trình hiện tại. Tiếp tục?')) wipe();
        return location.reload();
      }
      onNew();
    }) }, hasSave ? 'Chơi mới' : '▶ Bắt đầu'),
    lostSave ? h('div', { class: 'title-note' }, 'File lưu cũ không đọc được. Mình đã giữ một bản sao, bắt đầu lại cũng không mất nó. ',
      h('button', { class: 'ghost small', onclick: () => h('a', { href: URL.createObjectURL(new Blob([lostSave], { type: 'application/json' })), download: 'echo-isle-save-cu.json' }).click() }, '⬇️ Tải bản sao')) : null,
    h('p', { class: 'hint' }, '🔊 Bật loa để nghe tiếng Anh. Tiến trình tự lưu trên máy này.'));
  ui().append(el);
}

/** Asked once the first quest is done: by then there is somebody to give a name to. Closing it keeps things as they are. */
export function creator(c: Ctx, onLook: () => void, who = 'Captain Marlo'): Promise<void> {
  return new Promise((resolve) => {
    const m = modal('Bạn tên gì?', { onClose: () => { c.save.name ||= 'Bạn'; resolve(); } });
    const name = h('input', { type: 'text', maxLength: 16, placeholder: 'Tên của bạn', 'aria-label': 'Tên của bạn', value: c.save.name });
    const swatches = (label: string, key: 'skin' | 'hair' | 'top' | 'bottom', colors: string[]) =>
      h('div', { class: 'swatches' }, h('span', {}, label), ...colors.map((col) =>
        h('button', { class: `swatch${c.save.look[key] === col ? ' on' : ''}`, style: `background:${col}`, 'aria-label': `${label} ${col}`, onclick: (e: Event) => {
          c.save.look[key] = col;
          const b = e.currentTarget as HTMLElement;
          b.parentElement!.querySelectorAll('.swatch').forEach((x) => x.classList.remove('on'));
          b.classList.add('on');
          onLook();
        } })));
    m.body.append(
      h('div', { class: 'line' }, h('div', { class: 'en' }, speakButton(c, 'What is your name?'), `${who}: “What is your name?”`), h('div', { class: 'vi' }, 'Tên bạn là gì?')),
      name,
      swatches('Da', 'skin', ['#f9d7b5', '#f2c49b', '#d9a06f', '#a86b43', '#6e4430']),
      swatches('Tóc', 'hair', ['#1d1a18', '#3b2a20', '#8a4f2a', '#e0b453', '#c1442e']),
      swatches('Áo', 'top', ['#e8684a', '#2f9e8f', '#4a7bd0', '#e5a93d', '#c2588f']),
      swatches('Quần', 'bottom', ['#3d5a80', '#2b2d42', '#6b705c', '#8d5a3b']),
      h('button', { class: 'primary', onclick: () => { c.save.name = name.value.trim() || 'Bạn'; m.close(); } }, 'Xong →'),
    );
  });
}

function question(c: Ctx, levelIdx: number, used: Set<string>): Challenge | null {
  const lv = LEVELS[levelIdx];
  const pick = <T extends { id: string }>(list: T[]) => {
    const free = list.filter((x) => !used.has(x.id));
    return free[Math.floor(Math.random() * free.length)];
  };
  const drill = pick(c.drills.filter((d) => d.level === lv));
  const word = pick(c.words.filter((w) => w.level === lv));
  // alternate vocabulary and grammar so the test is not only one kind of knowledge
  const useDrill = drill && (used.size % 2 === 1 || !word) && levelIdx > 0;
  if (useDrill) { used.add(drill.id); return drillChallenge(drill); }
  if (!word) return null;
  used.add(word.id);
  return wordChallenge(word, c.words, 1, { mic: false, kind: levelIdx === 0 ? 'listen' : used.size % 3 === 0 ? 'listen' : 'meaning' });
}

export function placementTest(c: Ctx): Promise<void> {
  return new Promise((resolve) => {
    const finish = () => { m.close(); resolve(); };
    const m = modal('Bạn đã biết tiếng Anh chưa?', { closable: false });
    m.body.append(
      h('p', {}, 'Chọn một câu để đảo đưa việc vừa sức. Đổi lại lúc nào cũng được, vì đảo tự theo câu trả lời của bạn.'),
      h('button', { class: 'primary', onclick: () => { c.save.placed = 'PreA1'; finish(); } }, '🌱 Chưa biết gì, mình mới bắt đầu'),
      h('button', { class: 'ghost', onclick: async () => {
        let p = startPlacement();
        const used = new Set<string>();
        let unsure: (v: null) => void = () => {};
        while (!isDone(p)) {
          const ch = question(c, p.index, used);
          if (!ch) break;
          const wrap = h('div', {});
          m.body.replaceChildren(h('div', { class: 'hint' }, `Câu ${p.asked + 1}/${QUESTIONS} · Không biết cũng không sao`), wrap,
            h('div', { class: 'row' },
              h('button', { class: 'ghost', onclick: () => unsure(null) }, '🤷 Không biết'),
              h('button', { class: 'ghost small', onclick: () => { c.save.placed = result(p); finish(); } }, 'Dừng ở đây')));
          const r = await Promise.race([ask(c, ch, wrap, { skip: true }), new Promise<null>((done) => (unsure = done))]);
          if (c.save.placed) return;
          p = answer(p, !!r?.ok);
        }
        c.save.placed = result(p);
        m.body.replaceChildren(
          h('div', { class: 'big-icon' }, '🧭'),
          h('p', {}, 'Điểm khởi đầu của bạn: ', h('b', {}, LEVEL_NAMES[c.save.placed])),
          h('p', { class: 'hint' }, 'Đây chỉ là ước lượng ban đầu. Đảo sẽ tự điều chỉnh theo câu trả lời của bạn.'),
          h('button', { class: 'primary', onclick: finish }, 'Lên đảo →'),
        );
      } }, '📝 Biết một ít, kiểm tra nhanh (khoảng 2 phút)'),
    );
  });
}
