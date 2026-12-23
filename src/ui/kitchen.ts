/** Nana's kitchen: hear the recipe, fetch it from the island, then cook it the way she says. */
import { ACTIONS, cooking, RECIPES, type ActionId } from '../content/kitchen';
import { wantedToday } from '../learning/pick';
import type { Line, Word } from '../content/types';
import { firstToday, keepPlace, placeOf, seeded, shuffled } from '../game/daily';
import { ingredientName, makeDish } from '../game/kitchen';
import { applyAttempt, openZones } from '../game/rules';
import { levelIndex } from '../learning/proficiency';
import { canSpeak, sfx } from '../audio/audio';
import { ZONE_INFO } from '../world/layout';
import { h, modal, toast } from './dom';
import { level, lineEl, speak, viMode, type Ctx } from './context';
import { person, slim, small, watchLost } from './walk';
import type { Activity, Host, Missed } from './activity';

const COOK = 'n_nana';

export const reachableFood = (c: Ctx) => {
  const open = openZones(c.save);
  return new Set(c.words.filter((w) => w.zone && open.has(w.zone)).map((w) => w.id));
};

/** A few emoji flying up from the middle of the screen. */
function burst(icon: string, n = 8) {
  for (let i = 0; i < n; i++) {
    const bit = h('div', { style: 'position:fixed;left:50%;top:55%;font-size:30px;pointer-events:none;z-index:99' }, icon);
    document.body.append(bit);
    const x = (Math.random() - 0.5) * 260, y = -80 - Math.random() * 180;
    bit.animate([{ transform: 'translate(-50%,0) scale(.4)', opacity: 1 }, { transform: `translate(${x}px,${y}px) scale(1.3)`, opacity: 0 }],
      { duration: 900, easing: 'ease-out' }).onfinish = () => bit.remove();
  }
}

export const dishToday = (c: Ctx, day: string) =>
  makeDish(day, levelIndex(level(c)), reachableFood(c), wantedToday(c.save, c.words, level(c), 'kitchen', (w) => RECIPES.some((r) => r.uses.includes(w.id))));

export function kitchenActivity(c: Ctx, day: string, host: Host): Activity {
  const dish = dishToday(c, day)!;
  const word = (id: string) => c.words.find((w) => w.id === id) as Word;
  const lv = levelIndex(level(c));
  const kept = placeOf<{ at: number; shown: number; missed: Missed[] }>(c.save.games, 'kitchen');
  let at = kept?.at ?? 0, got = 0, hinted = false, slips = 0;
  const missed: Missed[] = kept?.missed ?? [];
  /** the arrow points at the thing wanted: asked for, or after a while without getting nearer. A complete beginner is shown the first one */
  let guided = lv === 0 && !at;
  const astray = watchLost(lv);
  /** things found by following the arrow */
  let shown = kept?.shown ?? 0;
  const guide = () => { if (guided || gathered()) return; guided = true; host.redraw(); };
  const vi = (text: string) => (viMode(c) === 'english' ? '' : ` (${text})`);
  const say = (lines: Line[]) => speak(c, lines.map((l) => l.en).join(' '));
  const gathered = () => at >= dish.needs.length;

  /** Her words in writing. Where the Vietnamese shows (or is asked for), the answer was helped. */
  const show = (lines: Line[]) => {
    if (viMode(c) === 'show') hinted = true;
    return lines.map((l) => lineEl(c, l, () => { hinted = true; }));
  };

  /** Nana talking: heard first, read on request (which counts as help). */
  const listen = (title: string, lines: Line[], button: string) => {
    const m = modal(title);
    const text = h('div', {}, ...(canSpeak() ? [] : show(lines)));
    m.body.append(h('div', { class: 'big-icon' }, '👵'),
      h('div', { class: 'row' },
        h('button', { class: 'speak huge', 'aria-label': 'Nghe lại', onclick: () => say(lines) }, '🔊'),
        h('button', { class: 'ghost small', onclick: () => { hinted = true; text.replaceChildren(...show(lines)); } }, '📄 Chữ')),
      text,
      h('p', { class: 'hint' }, '🧺 Các món là những vật đứng trên bệ tròn khắp đảo. Đi tới từng món theo đúng thứ tự rồi bấm nút.'),
      h('button', { class: 'primary', onclick: m.close }, button));
    say(lines);
  };

  const recipe = () => listen(`🍲 Bếp Nana: ${dish.recipe.icon}`, dish.lines, 'Đi lấy nguyên liệu →');

  const cook = () => {
    const [a, b, d] = dish.actions as [ActionId, ActionId, ActionId];
    const line = cooking(a, b, d);
    const m = modal('👩‍🍳 Vào bếp');
    const text = h('div', {}, ...(canSpeak() ? [] : show([line])));
    const pot = h('div', { class: 'big-icon' }, '🥘');
    const note = h('div', { class: 'feedback', 'aria-live': 'polite' });
    let step = 0, stumbles = 0, clean = true;
    const ORDER = ['First', 'then', 'and then'], done = h('div', { class: 'instruction' });
    const progress = () => done.replaceChildren(dish.actions.map((x, i) => (i < step ? `✅ ${ACTIONS[x].en}` : i === step ? `👉 Việc ${i + 1}` : `⬜ Việc ${i + 1}`)).join('  '));
    progress();
    const choices = shuffled([...new Set([...dish.actions, ...shuffled(Object.keys(ACTIONS) as ActionId[], seeded(`cook:${day}`))])].slice(0, 5), seeded(`pan:${day}`));
    m.body.append(pot,
      h('div', { class: 'row' },
        h('button', { class: 'speak huge', 'aria-label': 'Nghe lại', onclick: () => say([line]) }, '🔊'),
        h('button', { class: 'ghost small', onclick: () => { hinted = true; text.replaceChildren(...show([line])); } }, '📄 Chữ')),
      text, done,
      h('div', { class: 'cards' }, ...choices.map((id) => h('button', { class: 'card', onclick: () => {
        if (step >= 3) return;
        if (id !== dish.actions[step]) {
          sfx.bad();
          clean = false;
          const later = dish.actions.indexOf(id), want = ACTIONS[dish.actions[step]];
          note.className = 'feedback bad';
          note.replaceChildren(h('strong', {}, `Bạn chọn “${ACTIONS[id].en}” (${ACTIONS[id].vi})`),
            h('div', {}, later < 0 ? 'Nana không nói việc này.' : later < step ? 'Việc này làm rồi.' : `Nana có nói, nhưng đó là việc thứ ${later + 1}.`),
            h('div', {}, ++stumbles === 1 ? `Nghe từ ngay sau “${ORDER[step]}” nhé.` : `Nana nói: “${ORDER[step]} ${want.en} it”. “${want.en}” = ${want.vi}.`));
          return say([line]);
        }
        step++;
        stumbles = 0;
        progress();
        speak(c, ACTIONS[id].en);
        sfx.good();
        burst(ACTIONS[id].icon, 4);
        pot.animate([{ transform: 'rotate(-12deg) scale(1.2)' }, { transform: 'rotate(10deg)' }, { transform: 'none' }], { duration: 500 });
        note.className = 'feedback';
        note.replaceChildren();
        if (step < 3) return;
        if (!clean) missed.push({ ...line, why: 'Thứ tự các việc: First… then… and then…' });
        if (firstToday(c.save.games, 'kitchen:cook')) applyAttempt(c.save, { id: 'kitchen:cook', level: lv >= 2 ? 'A2' : 'A1', skill: canSpeak() ? 'listening' : 'reading', ok: clean, hinted: hinted, point: 'listening', given: clean ? line.en : 'chọn nhầm thứ tự', expected: line.en });
        sfx.awaken();
        burst(dish.recipe.icon, 14);
        pot.textContent = dish.recipe.icon;
        setTimeout(() => { m.close(); host.end(`${dish.recipe.icon} Món ${dish.recipe.vi} (${dish.recipe.en}) thơm phức! Nana Bo: “Delicious! Thank you, dear.” (Ngon tuyệt! Cảm ơn con.)${shown ? ` ${shown}/${dish.needs.length} món tìm nhờ mũi tên.` : ''}`, true, missed); speak(c, 'Delicious! Thank you, dear.'); }, 900);
      } }, `${ACTIONS[id].icon} ${ACTIONS[id].vi}`))),
      note);
    say([line]);
  };

  recipe();

  return {
    panel: () => {
      const next = dish.needs[at];
      const zone = next ? word(next.word).zone : null;
      const title = `🍲 Bếp Nana (${at}/${dish.needs.length}) ${dish.needs.slice(0, at).map((n) => word(n.word).icon.repeat(n.qty)).join('')}`;
      const quit = h('button', { class: 'ghost small', onclick: host.quit }, 'Thôi');
      if (!next) return slim(title, 'Đủ rồi! Mang về cho Nana Bo · quán cà phê, Làng.', quit);
      const more = next.qty - got > 1 ? ', chạm hai lần' : '';
      return slim(title,
        guided ? `Theo mũi tên: ${word(next.word).icon} ${ingredientName(next.word, next.qty)}${more}. Ở khu ${ZONE_INFO[zone!].vi}`
          : `Món ${at + 1}: ${got ? 'lấy thêm một nữa' : 'nghe rồi tìm'}.${zone ? ` Ở khu ${ZONE_INFO[zone].vi}` : ''}`,
        small('🔊', 'Nghe món này', () => speak(c, next.line.en), 'speak'),
        small('📄', 'Công thức', recipe),
        guided ? null : small('💡 Chỉ đường', 'Chỉ đường', guide),
        quit);
    },
    arrow: () => (gathered() ? person('cafe') : guided ? host.where(dish.needs[at].word) : null),
    help: () => (gathered() ? person('cafe') : guided ? host.where(dish.needs[at].word) : null),
    // lets main.ts put a wanted thing before a passer-by; the answer itself is not given out
    asks: () => null,
    tick(x, z) {
      if (astray(String(at), x, z, gathered() || guided ? null : host.where(dish.needs[at].word))) guide();
    },
    wants: (id) => !gathered() && !!host.where(id),
    label: () => (gathered() ? null : '🧺 Lấy món này'),
    talk(id) {
      if (id !== COOK) return false;
      if (gathered()) cook();
      else recipe();
      return true;
    },
    touch(id) {
      if (gathered()) return false;
      const need = dish.needs[at];
      const target = word(need.word), touched = word(id);
      // a second guess says nothing about hearing, so only the first counts
      if (!slips && got === 0 && firstToday(c.save.games, `kitchen:${target.id}`)) {
        applyAttempt(c.save, { id: target.id, level: target.level, skill: canSpeak() ? 'listening' : 'reading', ok: id === target.id, hinted: hinted || guided, given: touched.en, expected: target.en, where: 'kitchen' });
      }
      if (id !== target.id) {
        if (!slips++) missed.push({ ...need.line, why: `Bạn lấy “${touched.en}” (${touched.vi}).` });
        sfx.bad();
        toast(`Bạn lấy “${touched.en}” (${touched.vi}). Nana bảo: “${need.line.en}”${vi(need.line.vi)}`, 7000);
        speak(c, need.line.en);
        return true;
      }
      got++;
      sfx.coin();
      burst(target.icon);
      speak(c, target.en);
      if (got < need.qty) toast(`${target.icon} Một! Lấy thêm một nữa.`);
      else {
        toast(`${target.icon} ${ingredientName(target.id, need.qty)} ✓`);
        at++;
        if (guided) shown++;
        keepPlace(c.save.games, 'kitchen', { at, shown, missed });
        c.commit();
        got = 0;
        slips = 0;
        guided = false;
        if (gathered()) sfx.good();
      }
      host.redraw();
      return true;
    },
  };
}
