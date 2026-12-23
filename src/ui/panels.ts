import { GIFTS, WEEKLY, thisWeek, type ShopItem } from '../game/shelf';
/** Menus: notebook, shop, settings, garden, daily goals. */
import { canSpeak } from '../audio/audio';
import { applyAttempt } from '../game/rules';
import { shuffle } from '../core/util';
import { SKILLS, LEVELS, type Level, type Skill } from '../content/types';
import { newSave, replaceSave, migrate, wipe } from '../core/save';
import { skillLevel, accuracyAt, MIN_SAMPLES } from '../learning/proficiency';
import { dueIds, stage } from '../learning/srs';
import { DAILY, FORGOT, newWords, reviewQueue, rollDay } from '../game/rules';
import { wordModel } from '../world/models';
import { GAPS, GAPS_AFTER, LETTER, LETTER_AFTER, WHY, WHY_AFTER } from '../content/letter';
import { storyOver } from '../game/after';
import { dayKey } from '../core/util';
import type { Line } from '../content/types';
import { SIGNS } from '../content/signs';
import { patternsMet } from '../content/patterns';
import { itemPicture, NAME_VI, showWorn, wear } from './shop-look';
import { QUESTS } from '../content/quests';
import { PAGES } from '../content/pages';
import { readPage } from './pages';
import { BADGES } from '../game/achievements';
import { canRecognise, setVolumes, sfx } from '../audio/audio';
import { h, modal, toast } from './dom';
import { level, speakButton, type Ctx, lineEl, speak } from './context';
import { practice } from './challenge';
import { diaryEl } from './journal';

export const LEVEL_NAMES: Record<Level, string> = { PreA1: 'Pre-A1', A1: 'A1', A2: 'A2', B1: 'B1', B2: 'B2', C1: 'C1', C2: 'C2' };
const SKILL_NAMES: Record<Skill, string> = { listening: '👂 Nghe', speaking: '🗣️ Nói', reading: '📖 Đọc', writing: '✍️ Viết', vocabulary: '🔤 Từ vựng', grammar: '🧱 Ngữ pháp' };

function memory(c: Ctx) {
  const rows = ([[1, 'Sau ít nhất 1 ngày'], [7, 'Sau ít nhất 1 tuần']] as const).map(([days, label]) => {
    const list = c.save.recall.filter((r) => r.gapDays >= days);
    return h('div', {}, `${label}: `, h('b', {}, list.length >= 10 ? `nhớ ${Math.round((list.filter((r) => r.ok).length / list.length) * 100)}%` : `cần thêm dữ liệu (${list.length}/10)`));
  });
  return h('div', { class: 'clue' }, h('b', {}, '🧠 Trí nhớ'), ...rows);
}

const STEP_NAMES: Record<string, string> = { dialogue: 'trả lời', serve: 'nghe gọi món', sequence: 'xếp thứ tự', build: 'ghép câu', mystery: 'phá án', write: 'viết' };
const GAME_TITLES: Record<string, string> = {
  basket: '🧺 Bốn giỏ', gate: '🛂 Trạm gác bến phà', lamp: '🏮 Đèn thời gian', lost: '🌫️ Lạc trong Sương', message: '🕊️ Người đưa lời', momo: '🦜 Momo làm theo lời', mystery: '🕵️ Vụ mất đồ',
  page: '📄 Trang sách', spill: '🧺 Nhặt đồ giúp cư dân', store: '📦 Kho của Rosa', story: '💛 Chuyện của cư dân', tact: '💬 Nói sao cho phải', job: '☕ Phục vụ ở quán Nana',
};

/** Where a mistake was made, in words the player will recognise. */
export function errorTitle(id: string): string {
  const [kind, rest, step] = id.split(':');
  if (kind === 'q') {
    const q = QUESTS.find((x) => x.id === rest), type = q?.steps[Number(step)]?.type ?? '';
    return `📜 ${q?.title.vi ?? 'Nhiệm vụ'}${STEP_NAMES[type] ? ` · ${STEP_NAMES[type]}` : ''}`;
  }
  if (kind === 'sign') return `🪧 ${SIGNS.find((s) => s.id === rest)?.wrong ?? 'Biển hiệu'}`;
  if (kind === 'guide') return `🧭 Chỉ đường: ${rest}`;
  if (kind === 'after') return `🕊️ ${LETTER_AFTER[Number(rest)]?.en ?? 'Thư Wren'}`;
  if (kind === 'letter') return `✉️ ${LETTER[Number(rest)]?.en ?? 'Lá thư'}`;
  if (kind === 'price') return '💰 Nghe giá tiền';
  if (kind === 'place') return '🧺 Đặt vào đâu?';
  if (kind === 'pair') return `👂 Tai thính: ${rest}`;
  return GAME_TITLES[kind] ?? '🎲 Trò chơi';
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
        const best = Math.min(MIN_SAMPLES, LEVELS.map((l) => accuracyAt(list, l).n).reduce((a, b) => Math.max(a, b), 0));
        const known = best >= MIN_SAMPLES;
        return h('div', { class: 'skill' }, h('span', {}, SKILL_NAMES[s]),
          h('div', { class: 'bar' }, h('i', { style: `width:${known ? recent : (best / MIN_SAMPLES) * 100}%` })),
          h('b', {}, known ? `${lv ? LEVEL_NAMES[lv] : 'đang luyện'} · đúng ${recent}%` : `mới có ${best}/${MIN_SAMPLES} câu`));
      })),
      memory(c),
      h('p', { class: 'hint' }, 'Chỉ tính từ câu trả lời của bạn (tối đa 40 câu gần nhất mỗi kỹ năng), không tính XP hay thời gian chơi. Đây là ước lượng trong game, không phải chứng chỉ CEFR.')),
    'Từ của tôi': () => {
      const mine = c.words.filter((w) => c.save.cards[w.id]).sort((a, b) => stage(c.save.cards, a.id) - stage(c.save.cards, b.id));
      const kept = c.words.filter((w) => c.save.owned.includes(w.id));
      return h('div', {}, kept.length ? h('p', {}, `🎁 Kỷ vật: ${kept.map((w) => `${w.icon} ${w.en}`).join(' · ')}`) : '', mine.length ? h('div', { class: 'wordlist' }, ...mine.map((w) =>
        h('div', { class: 'worditem' }, h('span', {}, w.icon || '💬'), h('b', {}, w.en), speakButton(c, w.en), h('span', {}, w.vi), h('small', {}, '●'.repeat(stage(c.save.cards, w.id)) + '○'.repeat(4 - stage(c.save.cards, w.id)), (c.save.uses[w.id]?.length ?? 0) > 1 ? ` · dùng đúng ở ${c.save.uses[w.id].length} nơi` : ''))))
        : h('p', {}, 'Chưa có từ nào. Hãy đánh thức một bong bóng xám trên đảo!'));
    },
    'Lỗi hay gặp': () => h('div', {}, c.save.errors.length ? h('div', {}, ...[...c.save.errors].sort((a, b) => b.count - a.count).slice(0, 30).map((e) => {
      const d = c.drills.find((x) => x.id === e.id);
      const w = c.words.find((x) => x.id === e.id);
      return h('div', { class: 'error-note' },
        h('b', {}, d ? d.prompt : w ? `${w.en} — ${w.vi}` : errorTitle(e.id)),
        h('div', {}, `${e.given && e.given !== FORGOT ? `Bạn trả lời: ${e.given} · ` : ''}Đúng: ${e.expected} · Sai ${e.count} lần`),
        d ? h('div', { class: 'why' }, d.explainVi) : '');
    })) : h('p', {}, 'Chưa có lỗi nào được ghi lại.')),
  };
  // a pattern card is shown once in play; here it can be read again
  tabs['Mẫu câu'] = () => {
    const cards = patternsMet(c.drills.filter((d) => c.save.cards[d.id]));
    return h('div', {}, cards.length ? h('div', {}, ...cards.map((p) => h('div', { class: 'error-note' },
      h('b', {}, p.rule),
      ...p.examples.map((e) => h('div', {}, e.en, ' ', speakButton(c, e.en), h('small', { class: 'vi' }, ` ${e.vi}`))))))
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
  tabs['Nhật ký đảo'] = () => diaryEl(c);
  const content = h('div', {});
  const bar = h('nav', { class: 'tabs' }, ...Object.keys(tabs).map((name, i) => h('button', { class: i ? '' : 'on', onclick: (e: Event) => {
    bar.querySelectorAll('button').forEach((b) => b.classList.remove('on'));
    (e.currentTarget as HTMLElement).classList.add('on');
    content.replaceChildren(tabs[name]());
  } }, name)));
  content.replaceChildren(tabs['Năng lực']());
  m.body.append(bar, content);
}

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

/** Everything that can be worn, from whichever shelf it came. */
export const WEARABLE: readonly ShopItem[] = [...SHOP, ...WEEKLY, ...GIFTS];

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
      return h('div', { class: owned ? 'item dim' : 'item' }, h('div', { class: 'big-icon' }, w.icon), h('div', {}, w.en, speakButton(c, `Can I have the ${w.en}, please?`), h('small', { class: 'item-vi' }, w.vi)),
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

/** The panel steps aside so that the figure can be seen wearing it; nothing is paid until "Mua". */
function fitting(c: Ctx, it: ShopItem, onChange: () => void, over: () => void) {
  let bought = false;
  const short = it.price - c.save.coins;
  const m = modal(`👀 Mặc thử: ${it.name}`, { onClose: () => { if (!bought) onChange(); over(); } });
  m.el.classList.add('fitting');
  showWorn(c, it, onChange);
  m.body.append(
    h('div', {}, `${NAME_VI[it.id] ?? ''} · 🪙 ${it.price}`, short > 0 ? ` (bạn có ${c.save.coins}, còn thiếu ${short})` : ` (bạn có ${c.save.coins})`),
    h('div', { class: 'row' },
      h('button', { class: 'primary', disabled: short > 0, onclick: () => {
        bought = true;
        c.save.coins -= it.price;
        c.save.owned.push(it.id);
        wear(c, it);
        sfx.coin();
        speak(c, `Here you are: ${it.name}.`);
        c.commit();
        onChange();
        m.close();
      } }, `Mua · 🪙 ${it.price}`),
      h('button', { class: 'ghost', onclick: () => m.close() }, 'Thôi, để lại')));
}

export function shop(c: Ctx, onChange: () => void) {
  const m = modal('🛍️ Island Shop', { wide: true });
  const draw = () => {
    const shelf = (list: readonly ShopItem[]) => h('div', { class: 'shop' }, ...list.map((it) => {
        const owned = c.save.owned.includes(it.id);
        const worn = it.slot === 'hat' ? c.save.look.hat === it.value : it.slot === 'top' ? c.save.look.top === it.value : c.save.owned.includes(`wear:${it.id}`);
        return h('div', { class: 'item' }, itemPicture(it), h('div', {}, it.name, speakButton(c, `I'd like ${it.name}, please.`), h('small', { class: 'item-vi' }, NAME_VI[it.id] ?? '')),
          h('button', { class: worn ? 'ghost' : 'primary', onclick: () => {
            // out of the way while it is tried on, so that the island can be seen
            if (!owned) { m.el.hidden = true; return fitting(c, it, onChange, () => { m.el.hidden = false; draw(); }); }
            wear(c, it, !worn);
            c.commit();
            onChange();
            draw();
          } }, worn ? 'Đang dùng' : owned ? 'Dùng' : `Thử · 🪙 ${it.price}`));
      }));
    const gifts = GIFTS.filter((g) => c.save.owned.includes(g.id)), next = GIFTS.find((g) => !c.save.owned.includes(g.id));
    m.body.replaceChildren(
      h('p', {}, `Bạn có 🪙 ${c.save.coins}. Mặc thử trước, ưng thì mới mua.`),
      h('h3', {}, '🗓️ Hàng tuần này'), shelf(thisWeek(dayKey(), c.save.owned)),
      h('h3', {}, '🧢 Hàng quen'), shelf(SHOP),
      h('h3', {}, '🎁 Quà ghé đảo'), gifts.length ? shelf(gifts) : '',
      next ? h('p', { class: 'hint' }, `Ngày ghé đảo thứ ${next.days}: ${next.icon} ${next.name}, ${NAME_VI[next.id] ?? ''} (đã ghé ${c.save.streak.days} ngày, không cần liên tục).`) : '',
      yardShelf(c, draw, onChange),
    );
  };
  draw();
}

export function garden(c: Ctx) {
  const m = modal('🌱 Vườn từ');
  const known = new Set(c.words.map((x) => x.id));
  const planted = c.words.filter((w) => c.save.cards[w.id]);
  const due = dueIds(c.save.cards).filter((id) => known.has(id));
  const fresh = newWords(c.save, c.words, 5);
  // a day's share, not the whole debt: a long list of thirsty trees only drives people away
  const share = Math.min(5, due.length);
  m.body.append(
    h('p', {}, `Mỗi từ bạn học là một cái cây. Vườn có ${planted.length} cây. `, h('b', {}, share ? `Hôm nay ôn ${share} cây là đủ.` : planted.length ? 'Hôm nay không cây nào khát.' : '')),
    h('p', { class: 'hint' }, 'Tưới cây = nhớ lại từ. Cây được tưới đúng lúc sẽ lâu khát hơn (lặp lại ngắt quãng).'),
    h('button', { class: 'primary', disabled: !due.length && !planted.length, onclick: async () => {
      m.close();
      const ids = reviewQueue(c.save, known, share || 5);
      const r = await practice(c, '💧 Tưới cây', ids, { summary: true });
      if (r.finished) toast(`Đã tưới ${r.total} cây, đúng ${r.right}. Còn sức thì mở vườn tưới tiếp nhé.`);
    } }, due.length ? `💧 Tưới ${share} cây` : '💧 Ôn thêm cây yếu nhất'),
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
      clear < shown ? foggy(c, `letter:${clear}`, LETTER[clear], GAPS[clear], WHY[clear], () => { c.save.letter = clear + 1; c.commit(); draw(); }) : '',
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
      today ? foggy(c, `after:${read}`, LETTER_AFTER[read], GAPS_AFTER[read], WHY_AFTER[read], () => { c.save.afterLetter = read + 1; c.save.afterDay = dayKey(); c.commit(); draw(); })
        : read < LETTER_AFTER.length ? h('p', { class: 'hint' }, 'Mai sẽ có câu mới.') : '');
  };
  draw();
  return box;
}

function foggy(c: Ctx, id: string, line: Line, gap: [string, string, string], why: string, done: () => void) {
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
        note.textContent = `Bạn chọn “${o}”: chưa hợp ở đây. ${why}`;
        speak(c, line.en);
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
    const sum = (s: typeof data) => `${s.name || 'chưa đặt tên'} · ${Object.keys(s.cards).filter((id) => id.startsWith('w_')).length} từ đã gặp · ${s.questsDone.length} nhiệm vụ · ${s.coins} xu`;
    // the same file may be chosen again after saying no
    (e.target as HTMLInputElement).value = '';
    if (!confirm(`Thay tiến trình trên máy này bằng file vừa chọn?\n\nTrong file: ${sum(data)}\nĐang có: ${sum(c.save)}\n\nTiến trình đang có sẽ mất.`)) return;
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
