/** First-time flow: who are you, and how much English do you already have? */
import { LEVELS } from '../content/types';
import { answer, isDone, result, startPlacement, QUESTIONS } from '../learning/placement';
import { drillChallenge, wordChallenge, type Challenge } from '../learning/challenge';
import { wipe } from '../core/save';
import { initAudio, sfx } from '../audio/audio';
import { h, modal, ui } from './dom';
import type { Ctx } from './context';
import { ask } from './challenge';
import { LEVEL_NAMES } from './panels';

export function titleScreen(c: Ctx, hasSave: boolean, onNew: () => void, onContinue: () => void) {
  const start = (f: () => void) => () => { initAudio(c.save.settings.music, c.save.settings.sfx); sfx.quest(); el.remove(); f(); };
  const el = h('div', { class: 'title-screen' },
    h('h1', {}, 'Echo Isle'),
    h('p', { class: 'tag' }, 'Sương Im Lặng đã lấy mất lời nói của cả đảo. Hãy trả lại bằng tiếng Anh.'),
    hasSave ? h('button', { class: 'primary big', onclick: start(onContinue) }, `▶ Chơi tiếp, ${c.save.name}`) : null,
    h('button', { class: hasSave ? 'ghost' : 'primary big', onclick: start(() => {
      if (hasSave) {
        if (confirm('Tạo nhân vật mới sẽ xóa tiến trình hiện tại. Tiếp tục?')) wipe();
        return location.reload();
      }
      onNew();
    }) }, hasSave ? 'Chơi mới' : '▶ Bắt đầu'),
    h('p', { class: 'hint' }, 'Bật loa để nghe. Tiến trình lưu ngay trên thiết bị này.'));
  ui().append(el);
}

export function creator(c: Ctx, onLook: () => void): Promise<void> {
  return new Promise((resolve) => {
    const m = modal('Bạn là ai?', { closable: false });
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
      name,
      swatches('Da', 'skin', ['#f9d7b5', '#f2c49b', '#d9a06f', '#a86b43', '#6e4430']),
      swatches('Tóc', 'hair', ['#1d1a18', '#3b2a20', '#8a4f2a', '#e0b453', '#c1442e']),
      swatches('Áo', 'top', ['#e8684a', '#2f9e8f', '#4a7bd0', '#e5a93d', '#c2588f']),
      swatches('Quần', 'bottom', ['#3d5a80', '#2b2d42', '#6b705c', '#8d5a3b']),
      h('button', { class: 'primary', onclick: () => { c.save.name = name.value.trim() || 'Keeper'; m.close(); resolve(); } }, 'Xong →'),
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
    const m = modal('Kiểm tra lúc cập bến', { closable: false });
    m.body.append(
      h('p', {}, 'Người gác cảng muốn biết bạn hiểu tiếng Anh đến đâu, để đảo đưa ra thử thách vừa sức.'),
      h('button', { class: 'primary', onclick: () => { c.save.placed = 'PreA1'; finish(); } }, '🌱 Mình mới bắt đầu (bỏ qua)'),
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
          const r = await Promise.race([ask(c, ch, wrap), new Promise<null>((done) => (unsure = done))]);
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
      } }, '📝 Mình đã biết một ít — kiểm tra (≈2 phút)'),
    );
  });
}
