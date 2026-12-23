import { RECIPES } from '../content/kitchen';
import { wantedToday } from '../learning/pick';
/** Nana's kitchen: hear the recipe, fetch it from the island, then cook it the way she says. */
import { ACTIONS, cooking, type ActionId } from '../content/kitchen';
import type { Line, Word } from '../content/types';
import { firstToday, seeded, shuffled } from '../game/daily';
import { ingredientName, makeDish } from '../game/kitchen';
import { applyAttempt, openZones } from '../game/rules';
import { levelIndex } from '../learning/proficiency';
import { canSpeak, sfx } from '../audio/audio';
import { ZONE_INFO } from '../world/layout';
import { h, modal, toast } from './dom';
import { level, lineEl, speak, viMode, type Ctx } from './context';
import type { Activity, Host } from './activity';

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
  let at = 0, got = 0, hinted = false, missed = false;
  /** the arrow points at the thing wanted: asked for, or, up to A2, after looking for half a minute */
  let guided = false, since = performance.now();
  const PATIENCE = 30_000;
  const guide = () => { if (guided || gathered()) return; guided = true; host.redraw(); };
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
      h('p', { class: 'hint' }, '🧺 Các món là những vật đứng trên bệ tròn khắp đảo. Đi tới từng món theo đúng thứ tự rồi bấm nút. Không thấy thì bấm 💡 Chỉ đường.'),
      h('button', { class: 'primary', onclick: () => { since = performance.now(); m.close(); } }, button));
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
    let step = 0;
    const choices = shuffled([...new Set([...dish.actions, ...shuffled(Object.keys(ACTIONS) as ActionId[], seeded(`cook:${day}`))])].slice(0, 5), seeded(`pan:${day}`));
    m.body.append(pot,
      h('div', { class: 'row' },
        h('button', { class: 'speak huge', 'aria-label': 'Nghe lại', onclick: () => say([line]) }, '🔊'),
        h('button', { class: 'ghost small', onclick: () => text.replaceChildren(...show([line])) }, '📄 Chữ')),
      text,
      h('div', { class: 'cards' }, ...choices.map((id) => h('button', { class: 'card', onclick: () => {
        if (step >= 3) return;
        if (id !== dish.actions[step]) {
          sfx.bad();
          note.textContent = 'Chưa đến việc đó. Nghe lại nhé.';
          return say([line]);
        }
        step++;
        sfx.good();
        burst(ACTIONS[id].icon, 4);
        pot.animate([{ transform: 'rotate(-12deg) scale(1.2)' }, { transform: 'rotate(10deg)' }, { transform: 'none' }], { duration: 500 });
        note.textContent = '✓'.repeat(step);
        if (step < 3) return;
        sfx.awaken();
        burst(dish.recipe.icon, 14);
        pot.textContent = dish.recipe.icon;
        setTimeout(() => { m.close(); host.end(`${dish.recipe.icon} Món ${dish.recipe.vi} (${dish.recipe.en}) thơm phức! Nana Bo: “Delicious! Thank you, dear.”`); speak(c, 'Delicious! Thank you, dear.'); }, 900);
      } }, `${ACTIONS[id].icon} ${ACTIONS[id].vi}`))),
      note);
    say([line]);
  };

  recipe();

  return {
    panel: () => {
      const next = dish.needs[at];
      const zone = next ? word(next.word).zone : null;
      return [
        h('b', {}, `🍲 Bếp Nana (${at}/${dish.needs.length})`),
        h('div', {}, dish.needs.map((n, i) => (i < at ? word(n.word).icon.repeat(n.qty) : '❔')).join(' ')),
        h('div', { class: 'hint' }, gathered() ? 'Đủ rồi! Mang về cho Nana Bo ở quán cà phê.'
          : guided ? `Theo mũi tên tới ${word(next.word).icon} ${ingredientName(next.word, next.qty)}${next.qty - got > 1 ? ' (chạm hai lần)' : ''}.`
          : `Món thứ ${at + 1}: tìm và chạm đúng vật.${zone ? ` 🧭 Ở khu ${ZONE_INFO[zone].vi}` : ''}`),
        h('div', { class: 'row wrap' },
          h('button', { class: 'speak', onclick: () => say(dish.lines) }, '🔊 Công thức'),
          h('button', { class: 'ghost small', onclick: recipe }, '📄 Chữ'),
          guided || gathered() ? '' : h('button', { class: 'ghost small', onclick: guide }, '💡 Chỉ đường'),
          h('button', { class: 'ghost small', onclick: host.quit }, 'Thôi')),
      ];
    },
    marker: () => (gathered() ? 'cafe' : null),
    arrow: () => (guided && !gathered() ? host.where(dish.needs[at].word) : null),
    tick() { if (levelIndex(level(c)) <= 2 && performance.now() - since > PATIENCE) guide(); },
    wants: (id) => !gathered() && !!host.where(id),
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
      if (!missed && got === 0 && firstToday(c.save.games, `kitchen:${target.id}`)) {
        applyAttempt(c.save, { id: target.id, level: target.level, skill: canSpeak() ? 'listening' : 'reading', ok: id === target.id, hinted: hinted || guided, given: touched.en, expected: target.en, where: 'kitchen' });
      }
      if (id !== target.id) {
        missed = true;
        sfx.bad();
        toast(`Đó là “${touched.en}” (${touched.vi}). Nghe lại công thức nhé.`);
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
        got = 0;
        missed = guided = false;
        since = performance.now();
        if (gathered()) sfx.good();
      }
      host.redraw();
      return true;
    },
  };
}
