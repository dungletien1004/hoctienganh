/** Menus: notebook, map, shop, settings, garden, daily goals. */
import { canSpeak } from '../audio/audio';
import { applyAttempt } from '../game/rules';
import { shuffle } from '../core/util';
import { SKILLS, ZONES, LEVELS, type Level, type Skill, type ZoneId } from '../content/types';
import { newSave, replaceSave, migrate, wipe } from '../core/save';
import { skillLevel, accuracyAt, MIN_SAMPLES } from '../learning/proficiency';
import { dueIds, stage } from '../learning/srs';
import { DAILY, newWords, reviewQueue, openZones, rollDay } from '../game/rules';
import { wordModel } from '../world/models';
import { GAPS, GAPS_AFTER, LETTER, LETTER_AFTER } from '../content/letter';
import { storyOver } from '../game/after';
import { dayKey } from '../core/util';
import type { Line } from '../content/types';
import { SIGNS } from '../content/signs';
import { PATTERNS } from '../content/patterns';
import { PAGES } from '../content/pages';
import { readPage } from './pages';
import { BADGES } from '../game/achievements';
import { canRecognise, setVolumes, sfx } from '../audio/audio';
import { ISLAND_RADIUS, ZONE_INFO } from '../world/layout';
import { h, modal, toast } from './dom';
import { level, speakButton, type Ctx, lineEl, speak } from './context';
import { practice } from './challenge';

export const LEVEL_NAMES: Record<Level, string> = { PreA1: 'Pre-A1', A1: 'A1', A2: 'A2', B1: 'B1', B2: 'B2', C1: 'C1', C2: 'C2' };
const SKILL_NAMES: Record<Skill, string> = { listening: '👂 Nghe', speaking: '🗣️ Nói', reading: '📖 Đọc', writing: '✍️ Viết', vocabulary: '🔤 Từ vựng', grammar: '🧱 Ngữ pháp' };

function memory(c: Ctx) {
  const rows = ([[1, 'Sau ít nhất 1 ngày'], [7, 'Sau ít nhất 1 tuần']] as const).map(([days, label]) => {
    const list = c.save.recall.filter((r) => r.gapDays >= days);
    return h('div', {}, `${label}: `, h('b', {}, list.length >= 10 ? `nhớ ${Math.round((list.filter((r) => r.ok).length / list.length) * 100)}%` : `cần thêm dữ liệu (${list.length}/10)`));
  });
  return h('div', { class: 'clue' }, h('b', {}, '🧠 Trí nhớ'), ...rows);
}

function errorTitle(id: string) {
  const [kind, rest] = id.split(':');
  if (kind === 'sign') return `🪧 ${SIGNS.find((s) => s.id === rest)?.wrong ?? 'Biển hiệu'}`;
  if (kind === 'guide') return `🧭 Chỉ đường: ${rest}`;
  if (kind === 'after') return `🕊️ ${LETTER_AFTER[Number(rest)]?.en ?? 'Thư Wren'}`;
  if (kind === 'letter') return `✉️ ${LETTER[Number(rest)]?.en ?? 'Lá thư'}`;
  if (kind === 'price') return '💰 Nghe giá tiền';
  if (kind === 'place') return '🧺 Đặt vào đâu?';
  if (kind === 'pair') return `👂 Tai thính: ${rest}`;
  return 'Nhiệm vụ';
}

export function notebook(c: Ctx) {
  const m = modal('📒 Sổ tay', { wide: true });
  const tabs: Record<string, () => Node> = {
    'Năng lực': () => h('div', {},
      h('p', {}, `Mức đang luyện: `, h('b', {}, LEVEL_NAMES[level(c)]), c.save.placed ? ` · Kiểm tra đầu vào: ${LEVEL_NAMES[c.save.placed]}` : ''),
      h('div', { class: 'skills' }, ...SKILLS.map((s) => {
        const list = c.save.evidence[s];
        const lv = skillLevel(list);
        const recent = list.length ? Math.round((list.filter((e) => e.ok).length / list.length) * 100) : 0;
        const best = LEVELS.map((l) => accuracyAt(list, l).n).reduce((a, b) => Math.max(a, b), 0);
        return h('div', { class: 'skill' }, h('span', {}, SKILL_NAMES[s]),
          h('div', { class: 'bar' }, h('i', { style: `width:${recent}%` })),
          h('b', {}, lv ? LEVEL_NAMES[lv] : best >= MIN_SAMPLES ? 'đang luyện' : `cần thêm dữ liệu (${best}/${MIN_SAMPLES})`));
      })),
      memory(c),
      h('p', { class: 'hint' }, 'Chỉ tính từ câu trả lời của bạn (tối đa 40 câu gần nhất mỗi kỹ năng), không tính XP hay thời gian chơi. Đây là ước lượng trong game, không phải chứng chỉ CEFR.')),
    'Từ của tôi': () => {
      const mine = c.words.filter((w) => c.save.cards[w.id]).sort((a, b) => stage(c.save.cards, a.id) - stage(c.save.cards, b.id));
      const kept = c.words.filter((w) => c.save.owned.includes(w.id));
      return h('div', {}, kept.length ? h('p', {}, `🎁 Kỷ vật: ${kept.map((w) => `${w.icon} ${w.en}`).join(' · ')}`) : '', mine.length ? h('div', { class: 'wordlist' }, ...mine.map((w) =>
        h('div', { class: 'worditem' }, h('span', {}, w.icon || '💬'), h('b', {}, w.en), speakButton(c, w.en), h('span', {}, w.vi), h('small', {}, '●'.repeat(stage(c.save.cards, w.id)) + '○'.repeat(4 - stage(c.save.cards, w.id))))))
        : h('p', {}, 'Chưa có từ nào. Hãy đánh thức một bong bóng xám trên đảo!'));
    },
    'Lỗi hay gặp': () => h('div', {}, c.save.errors.length ? h('div', {}, ...[...c.save.errors].sort((a, b) => b.count - a.count).slice(0, 30).map((e) => {
      const d = c.drills.find((x) => x.id === e.id);
      const w = c.words.find((x) => x.id === e.id);
      return h('div', { class: 'error-note' },
        h('b', {}, d ? d.prompt : w ? `${w.en} — ${w.vi}` : errorTitle(e.id)),
        h('div', {}, `Bạn trả lời: ${e.given || '—'} · Đúng: ${e.expected} · Sai ${e.count} lần`),
        d ? h('div', { class: 'why' }, d.explainVi) : '');
    })) : h('p', {}, 'Chưa có lỗi nào được ghi lại.')),
  };
  // a pattern card is shown once in play; here it can be read again
  tabs['Mẫu câu'] = () => {
    const met = new Set(c.drills.filter((d) => c.save.cards[d.id]).map((d) => d.point));
    const cards = Object.entries(PATTERNS).filter(([point]) => met.has(point));
    return h('div', {}, cards.length ? h('div', {}, ...cards.map(([, p]) => h('div', { class: 'error-note' },
      h('b', {}, p.rule),
      ...p.examples.map((e) => h('div', {}, e, ' ', speakButton(c, e))))))
      : h('p', {}, 'Mẫu câu sẽ hiện ở đây sau khi bạn gặp chúng trong nhiệm vụ.'));
  };
  tabs['Thành tựu'] = () => h('div', { class: 'shop' }, ...BADGES.map((b) => {
    const has = c.save.badges.includes(b.id);
    return h('div', { class: `item${has ? '' : ' dim'}` }, h('div', { class: 'big-icon' }, has ? b.icon : '❔'), h('b', {}, b.name), h('small', {}, b.how));
  }));
  tabs['Trang sách'] = () => {
    const found = PAGES.filter((p) => c.save.pages.includes(p.id));
    return h('div', { class: 'answers' },
      h('p', {}, `Đã tìm ${found.length}/${PAGES.length} trang. Trang giấy bay lơ lửng ở rìa mỗi khu.`),
      ...found.map((p) => h('button', { class: 'option', onclick: () => readPage(c, p) }, `📄 ${p.title.en} · ${p.title.vi}`)));
  };
  const content = h('div', {});
  const bar = h('nav', { class: 'tabs' }, ...Object.keys(tabs).map((name, i) => h('button', { class: i ? '' : 'on', onclick: (e: Event) => {
    bar.querySelectorAll('button').forEach((b) => b.classList.remove('on'));
    (e.currentTarget as HTMLElement).classList.add('on');
    content.replaceChildren(tabs[name]());
  } }, name)));
  content.replaceChildren(tabs['Năng lực']());
  m.body.append(bar, content);
}

export function map(c: Ctx, player: [number, number], target: [number, number] | null, onTravel: (z: ZoneId) => void) {
  const m = modal('🗺️ Bản đồ');
  const size = 400, scale = size / (ISLAND_RADIUS * 2 + 8);
  const canvas = h('canvas', { width: size, height: size, class: 'map' });
  const x = canvas.getContext('2d')!;
  const P = (wx: number, wz: number) => [size / 2 + wx * scale, size / 2 + wz * scale] as const;
  const dot = (p: readonly [number, number], r: number, color: string) => { x.fillStyle = color; x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fill(); };
  dot(P(0, 0), ISLAND_RADIUS * scale, '#7fb567');
  const open = openZones(c.save);
  x.textAlign = 'center';
  x.font = '600 13px system-ui';
  for (const id of ZONES) {
    const z = ZONE_INFO[id];
    dot(P(z.x, z.z), z.r * scale, open.has(id) ? '#e8d9a8' : '#9d98b8');
    x.fillStyle = '#23304a';
    x.fillText(`${open.has(id) ? '' : '🔒 '}${z.en}`, ...P(z.x, z.z));
  }
  if (target) dot(P(...target), 7, '#ffd23f');
  dot(P(...player), 7, '#e8484a');
  const travel = h('div', { class: 'row wrap' }, ...ZONES.map((id) => h('button', { class: 'ghost', disabled: !open.has(id), onclick: () => { m.close(); onTravel(id); } },
    open.has(id) ? `Đến ${ZONE_INFO[id].vi}` : `🔒 ${ZONE_INFO[id].vi}: ${ZONE_INFO[id].need} từ / ${LEVEL_NAMES[ZONE_INFO[id].level]}`)));
  m.body.append(canvas, h('p', { class: 'hint' }, `Đã đánh thức ${c.save.awakened.length} từ. Khu vực mở khi đủ số từ, hoặc khi kiểm tra đầu vào đạt trình độ tương ứng.`), travel);
}

export interface ShopItem { id: string; name: string; icon: string; price: number; slot: 'hat' | 'top' | 'pet'; value: string; }
export const SHOP: ShopItem[] = [
  { id: 'hat_cap', name: 'a blue cap', icon: '🧢', price: 40, slot: 'hat', value: 'cap' },
  { id: 'hat_straw', name: 'a straw hat', icon: '👒', price: 80, slot: 'hat', value: 'straw' },
  { id: 'hat_wizard', name: 'a wizard hat', icon: '🧙', price: 250, slot: 'hat', value: 'wizard' },
  { id: 'top_green', name: 'a green shirt', icon: '👕', price: 60, slot: 'top', value: '#3f9d6b' },
  { id: 'top_purple', name: 'a purple shirt', icon: '👚', price: 60, slot: 'top', value: '#7a5cc0' },
  { id: 'top_yellow', name: 'a yellow jacket', icon: '🧥', price: 120, slot: 'top', value: '#f2b134' },
  { id: 'pet_pink', name: 'pink feathers for Momo', icon: '🌸', price: 100, slot: 'pet', value: '#f27aa8' },
  { id: 'pet_gold', name: 'golden feathers for Momo', icon: '✨', price: 300, slot: 'pet', value: '#e8b830' },
];

/** Buying is done in English: the clerk asks, and you must pick the item that was named. */
const YARD_PRICE = 20;

/** Words the player has restored can be bought as things for the yard, ordered by their English name. */
function yardShelf(c: Ctx, draw: () => void, onChange: () => void) {
  const items = c.words.filter((w) => c.save.awakened.includes(w.id) && wordModel(w.id));
  return h('div', {},
    h('h3', {}, `🏡 Trang trí sân nhà ở bến cảng (${c.save.yard.length})`),
    items.length ? '' : h('p', { class: 'hint' }, 'Đánh thức thêm từ để có đồ mua.'),
    h('div', { class: 'shop' }, ...items.map((w) => {
      const owned = c.save.yard.includes(w.id);
      return h('div', { class: owned ? 'item dim' : 'item' }, h('div', { class: 'big-icon' }, w.icon), h('div', {}, w.en, speakButton(c, `Can I have the ${w.en}, please?`)),
        h('button', { class: 'primary', disabled: owned || c.save.coins < YARD_PRICE, onclick: () => {
          c.save.coins -= YARD_PRICE;
          c.save.yard.push(w.id);
          sfx.coin();
          speak(c, `Here is your ${w.en}.`);
          c.commit();
          onChange();
          draw();
        } }, owned ? 'Đã đặt' : `🪙 ${YARD_PRICE}`));
    })));
}

export function shop(c: Ctx, onChange: () => void) {
  const m = modal('🛍️ Island Shop', { wide: true });
  const draw = () => {
    m.body.replaceChildren(
      h('p', {}, `Bạn có 🪙 ${c.save.coins}. Chạm vào món để mua hoặc mặc.`),
      h('div', { class: 'shop' }, ...SHOP.map((it) => {
        const owned = c.save.owned.includes(it.id);
        const worn = it.slot === 'hat' ? c.save.look.hat === it.value : it.slot === 'top' ? c.save.look.top === it.value : c.save.owned.includes(`wear:${it.id}`);
        return h('div', { class: 'item' }, h('div', { class: 'big-icon' }, it.icon), h('div', {}, it.name, speakButton(c, `I'd like ${it.name}, please.`)),
          h('button', { class: worn ? 'ghost' : 'primary', disabled: !owned && c.save.coins < it.price, onclick: () => {
            if (!owned) { c.save.coins -= it.price; c.save.owned.push(it.id); sfx.coin(); }
            if (it.slot === 'hat') c.save.look.hat = worn ? 'none' : it.value;
            else if (it.slot === 'top') c.save.look.top = it.value;
            else c.save.owned = [...c.save.owned.filter((o) => !o.startsWith('wear:pet_')), ...(worn ? [] : [`wear:${it.id}`])];
            c.commit();
            onChange();
            draw();
          } }, worn ? 'Đang dùng' : owned ? 'Dùng' : `🪙 ${it.price}`));
      })),
      yardShelf(c, draw, onChange),
    );
  };
  draw();
}

export function garden(c: Ctx) {
  const m = modal('🌱 Vườn từ');
  const known = new Set([...c.words, ...c.drills].map((x) => x.id));
  const planted = c.words.filter((w) => c.save.cards[w.id]);
  const due = dueIds(c.save.cards).filter((id) => known.has(id));
  const fresh = newWords(c.save, c.words, 5);
  m.body.append(
    h('p', {}, `Mỗi từ bạn học là một cái cây. Đang có ${planted.length} cây, `, h('b', {}, `${due.length} cây khát nước`), '.'),
    h('p', { class: 'hint' }, 'Tưới cây = nhớ lại từ. Cây được tưới đúng lúc sẽ lâu khát hơn (lặp lại ngắt quãng).'),
    h('button', { class: 'primary', disabled: !due.length && !planted.length, onclick: async () => {
      m.close();
      const ids = reviewQueue(c.save, known, 10);
      const r = await practice(c, '💧 Tưới cây', ids);
      if (r.finished) toast(`Đã tưới ${r.total} cây, đúng ${r.right}.`);
    } }, due.length ? `💧 Tưới ${Math.min(10, due.length)} cây` : '💧 Ôn thêm cây yếu nhất'),
    h('button', { class: 'ghost', disabled: !fresh.length, onclick: async () => {
      m.close();
      const drills = c.drills.filter((d) => d.level === level(c) && !c.save.cards[d.id]).slice(0, 2);
      await practice(c, '🌰 Gieo hạt mới', [...fresh.map((w) => w.id), ...drills.map((d) => d.id)]);
    } }, `🌰 Gieo ${fresh.length} từ mới (mức ${LEVEL_NAMES[level(c)]})`),
  );
}

/** A reason to come back: each visiting day uncovers one more sentence. */
function letter(c: Ctx) {
  // once the story is over the first letter lies open, with the second one under it
  if (storyOver(c.save)) return h('div', {},
    h('div', { class: 'clue' }, h('b', {}, '✉️ Lá thư đầu tiên của “W.”'), ...LETTER.map((line) => lineEl(c, line, undefined, true))),
    wrenLetter(c));
  const box = h('div', { class: 'clue' });
  const draw = () => {
    const shown = Math.min(Math.max(1, c.save.streak.days), LETTER.length);
    // older sentences are readable; the newest one has to be cleared first
    const clear = Math.max(Math.min(c.save.letter, shown), shown - 1);
    box.replaceChildren(
      h('b', {}, `✉️ Lá thư ký tên “W.” (${shown}/${LETTER.length} câu)`),
      ...LETTER.slice(0, clear).map((line) => lineEl(c, line, undefined, true)),
      clear < shown ? foggy(c, `letter:${clear}`, LETTER[clear], GAPS[clear], () => { c.save.letter = clear + 1; c.commit(); draw(); }) : '',
      shown < LETTER.length ? h('p', { class: 'hint' }, 'Ngày mai ghé đảo và trả lời một câu, nét chữ sẽ hiện thêm.') : '');
  };
  draw();
  return box;
}

/** After the story Wren keeps writing: one new sentence a day. */
function wrenLetter(c: Ctx) {
  const box = h('div', { class: 'clue' });
  const draw = () => {
    const read = Math.min(c.save.afterLetter, LETTER_AFTER.length);
    const today = read < LETTER_AFTER.length && c.save.afterDay !== dayKey();
    box.replaceChildren(
      h('b', {}, `🕊️ Thư Wren gửi từ đảo (${read}/${LETTER_AFTER.length} câu)`),
      ...LETTER_AFTER.slice(0, read).map((line) => lineEl(c, line, undefined, true)),
      today ? foggy(c, `after:${read}`, LETTER_AFTER[read], GAPS_AFTER[read], () => { c.save.afterLetter = read + 1; c.save.afterDay = dayKey(); c.commit(); draw(); })
        : read < LETTER_AFTER.length ? h('p', { class: 'hint' }, 'Mai sẽ có câu mới.') : '');
  };
  draw();
  return box;
}

function foggy(c: Ctx, id: string, line: Line, gap: [string, string, string], done: () => void) {
  const [word, ...wrong] = gap;
  let tries = 0;
  const note = h('div', { class: 'hint', 'aria-live': 'polite' }, 'Sương che mất một chỗ. Nghe rồi chọn.');
  return h('div', {},
    h('div', {}, line.en.replace(new RegExp(`\\b${word}\\b`), '____'), ' ', speakButton(c, line.en)),
    h('div', { class: 'row wrap' }, ...shuffle([word, ...wrong]).map((o) => h('button', { class: 'ghost letter-gap', onclick: (e: Event) => {
      const ok = o === word;
      if (tries++ === 0) applyAttempt(c.save, { id, level: 'A1', skill: canSpeak() ? 'listening' : 'grammar', ok, given: o, expected: word });
      if (!ok) {
        sfx.bad();
        (e.currentTarget as HTMLButtonElement).disabled = true;
        note.textContent = 'Chưa đúng, nghe lại nhé.';
        return;
      }
      sfx.good();
      done();
    } }, o))),
    note);
}

export function daily(c: Ctx) {
  rollDay(c.save);
  const m = modal('📅 Mục tiêu hôm nay');
  const d = c.save.daily;
  const rows: [string, number, number][] = [
    ['Trả lời câu hỏi', d.reviews, DAILY.reviews],
    ['Đánh thức từ mới', d.awakened, DAILY.awakened],
    ['Xoa dịu một đốm Sương', d.wisps, DAILY.wisps],
  ];
  const done = rows.every(([, a, b]) => a >= b);
  m.body.append(
    h('p', {}, `📆 Số ngày bạn đã ghé đảo: ${c.save.streak.days}`),
    h('div', { class: 'skills' }, ...rows.map(([name, a, b]) => h('div', { class: 'skill' }, h('span', {}, name), h('div', { class: 'bar' }, h('i', { style: `width:${Math.min(100, (a / b) * 100)}%` })), h('b', {}, `${Math.min(a, b)}/${b}`)))),
    h('button', { class: 'primary', disabled: !done || d.claimed, onclick: () => {
      d.claimed = true;
      c.save.coins += DAILY.reward;
      sfx.coin();
      c.commit();
      m.close();
      toast(`+${DAILY.reward} 🪙`);
    } }, d.claimed ? 'Đã nhận hôm nay' : `Nhận 🪙 ${DAILY.reward}`),
    letter(c),
  );
}

export function settings(c: Ctx, onApply: () => void) {
  const m = modal('⚙️ Cài đặt');
  const s = c.save.settings;
  const apply = () => { setVolumes(s.music, s.sfx); document.body.classList.toggle('big-text', s.bigText); c.commit(); onApply(); };
  const slider = (label: string, key: 'music' | 'sfx' | 'voiceRate', min: number, max: number) =>
    h('label', {}, label, h('input', { type: 'range', min, max, step: 0.05, value: String(s[key]), oninput: (e: Event) => { s[key] = +(e.target as HTMLInputElement).value; apply(); } }));
  const select = (label: string, value: string, options: [string, string][], set: (v: string) => void) =>
    h('label', {}, label, h('select', { onchange: (e: Event) => { set((e.target as HTMLSelectElement).value); apply(); } },
      ...options.map(([v, t]) => h('option', { value: v, selected: v === value }, t))));
  const file = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async (e: Event) => {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (!f) return;
    let data = null;
    try { data = migrate(JSON.parse(await f.text())); } catch { /* reported below */ }
    if (!data) return toast('File lưu không hợp lệ.');
    if (!replaceSave(data)) return toast('Trình duyệt không cho ghi file lưu.');
    location.reload();
  } });
  m.body.append(
    slider('Nhạc & âm thanh môi trường', 'music', 0, 1),
    slider('Hiệu ứng', 'sfx', 0, 1),
    slider('Tốc độ giọng đọc', 'voiceRate', 0.5, 1.2),
    select('Hỗ trợ tiếng Việt', s.viHints, [['auto', 'Tự giảm theo trình độ'], ['always', 'Luôn hiện'], ['never', 'Chỉ khi bấm']], (v) => (s.viHints = v as typeof s.viHints)),
    select('Đồ họa (áp dụng khi tải lại)', s.quality, [['high', 'Đẹp'], ['low', 'Nhẹ máy']], (v) => (s.quality = v as typeof s.quality)),
    h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: s.bigText, onchange: (e: Event) => { s.bigText = (e.target as HTMLInputElement).checked; apply(); } }), 'Chữ to'),
    canRecognise()
      ? h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: s.mic, onchange: (e: Event) => { s.mic = (e.target as HTMLInputElement).checked; apply(); } }),
          'Bật luyện nói bằng micro. Lưu ý: trình duyệt có thể gửi giọng nói của bạn đến máy chủ của hãng trình duyệt để nhận dạng.')
      : h('p', { class: 'hint' }, 'Trình duyệt này không hỗ trợ nhận dạng giọng nói, nên phần luyện nói được ẩn.'),
    h('div', { class: 'row wrap' },
      h('button', { class: 'ghost', onclick: () => {
        const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(c.save)], { type: 'application/json' })), download: 'echo-isle-save.json' });
        a.click();
      } }, '⬇️ Xuất file lưu'),
      h('button', { class: 'ghost', onclick: () => file.click() }, '⬆️ Nhập file lưu'),
      h('button', { class: 'ghost danger', onclick: () => {
        if (!confirm('Xóa toàn bộ tiến trình trên thiết bị này?')) return;
        wipe();
        Object.assign(c.save, newSave());
        location.reload();
      } }, 'Chơi lại từ đầu')),
    file,
  );
}
