/** Lost in the Fog: find someone from what they say they see, then take them where they ask. */
import { LOST_PLACES } from '../content/lost';
import type { Line, SpotId } from '../content/types';
import { firstToday, keepPlace, placeOf, seeded } from '../game/daily';
import { isNear, judgeCall, LOST_TRIES, makeLost } from '../game/lost';
import { applyAttempt, openZones } from '../game/rules';
import { levelIndex } from '../learning/proficiency';
import { canSpeak, sfx } from '../audio/audio';
import { SPOT_POS, zoneAt } from '../world/layout';
import { h, modal, toast } from './dom';
import { level, lineEl, speak, viMode, type Ctx } from './context';
import { slim, small, watchLost, withZone, zoneName } from './walk';
import type { Activity, Host, Missed } from './activity';

export const lostSpots = (c: Ctx) => {
  const open = openZones(c.save);
  // up to A1 nobody is lost further off than the farm: the words are the search, not the walk
  if (levelIndex(level(c)) <= 1) for (const z of ['forest', 'town', 'lighthouse'] as const) open.delete(z);
  return (Object.keys(LOST_PLACES) as SpotId[]).filter((s) => { const z = zoneAt(...SPOT_POS[s]); return !z || open.has(z); });
};

export function lostActivity(c: Ctx, day: string, host: Host): Activity {
  const lv = levelIndex(level(c));
  const lost = makeLost(day, lv, lostSpots(c))!;
  const nameOf = (s: SpotId) => LOST_PLACES[s]!.name, viOf = (s: SpotId) => LOST_PLACES[s]!.vi;
  const both = (s: SpotId) => `${nameOf(s)} (${viOf(s)})`;
  // found is found: left or reloaded, the game goes on from there
  let stage: 'search' | 'ask' | 'walk' = placeOf<'ask' | 'walk'>(c.save.games, 'lost') ?? 'search';
  const reached = (s: 'ask' | 'walk') => { stage = s; keepPlace(c.save.games, 'lost', s); c.commit(); };
  let here = { x: 0, z: 0 };
  // read instead of heard, or shown the way: that answer was helped
  let read = !canSpeak(), guided = false;
  const missed: Missed[] = [], astray = watchLost(lv, 45);
  const band = lv >= 3 ? 'B1' : 'A1';
  /** one answer for finding the place described, one for understanding where they want to go; first try of the day only */
  const record = (what: 'describe' | 'want', ok: boolean, given: string, expected: string) => {
    if (!firstToday(c.save.games, `lost:${what}`)) return;
    applyAttempt(c.save, { id: `lost:${what}`, level: band, skill: read ? 'reading' : 'listening', ok, hinted: guided || (viMode(c) === 'show' && (read || what === 'want')), point: 'listening', given, expected });
    c.commit();
  };
  // wrong tries are kept in the save: giving up and starting again must not refill them
  const spent = () => c.save.games.tried.filter((t) => t.startsWith('lost:miss:')).length;
  const left = () => Math.max(0, LOST_TRIES - spent());
  const say = (lines: Line[]) => speak(c, lines.map((l) => l.en).join(' '));

  /** false once there are no tries left and the game has ended */
  const miss = () => {
    c.save.games.tried.push(`lost:miss:${spent()}`);
    c.commit();
    sfx.bad();
    if (left()) return true;
    host.end(`🌫️ Hết lượt gọi rồi. ${lost.name} đứng ở ${both(lost.at)}, khu ${zoneName(lost.at)}, và muốn tới ${both(lost.home)}.`, false, missed);
    return false;
  };

  /** What they say, heard first and read on request. */
  const hear = (title: string, lines: Line[], ...more: HTMLElement[]) => {
    const m = modal(title);
    const show = () => lines.map((l) => lineEl(c, l));
    const text = h('div', {}, ...(canSpeak() ? [] : show()));
    m.body.append(
      h('div', { class: 'row' },
        h('button', { class: 'speak huge', 'aria-label': 'Nghe lại', onclick: () => say(lines) }, '🔊'),
        h('button', { class: 'ghost small', onclick: () => { read = true; text.replaceChildren(...show()); } }, '📄 Chữ')),
      text, ...more);
    say(lines);
    return m;
  };

  const describe = () => {
    const m = hear(`🌫️ ${lost.name} gọi từ trong Sương`, lost.lines,
      h('p', { class: 'hint' }, `Đi tới chỗ giống lời tả rồi bấm 📣 Gọi. Bạn còn được gọi sai ${left()} lần; chọn nhầm nơi bạn ấy muốn tới cũng tính một lần.`));
    m.body.append(h('button', { class: 'primary', onclick: m.close }, 'Đi tìm →'));
  };

  const ask = () => {
    const note = h('div', { class: 'feedback bad', 'aria-live': 'polite' });
    const m = hear(`🙋 ${lost.name}`, [{ en: 'You found me! Thank you.', vi: 'Bạn tìm thấy mình rồi! Cảm ơn.' }, lost.want],
      h('p', { class: 'hint' }, `${lost.name} muốn đi đâu? Nói cho bạn ấy biết hai người sẽ tới đó.`),
      h('div', {}, ...lost.choices.map((s) => h('button', { class: 'option', onclick: () => {
        record('want', s === lost.home, nameOf(s), `${lost.want.en} → ${nameOf(lost.home)}`);
        if (s !== lost.home) {
          missed.push({ ...lost.want, why: `Bạn chọn ${both(s)}. Đúng là ${both(lost.home)}.` });
          if (!miss()) return m.close();
          note.replaceChildren(h('strong', {}, `${nameOf(s)} = ${viOf(s)}. Chưa phải chỗ đó.`),
            h('div', {}, `${lost.name} nói: “${lost.want.en}”${viMode(c) === 'english' ? '' : ` (${lost.want.vi})`}`), h('div', { class: 'why' }, `Còn ${left()} lần.`));
          return say([lost.want]);
        }
        m.close();
        reached('walk');
        sfx.good();
        speak(c, `Follow me. We are going to ${nameOf(s)}.`);
        host.redraw();
      } }, `Follow me. We are going to ${nameOf(s)}.`, viMode(c) === 'show' ? h('small', { class: 'vi', style: 'display:block' }, `Đi theo mình. Mình sẽ tới ${viOf(s)}.`) : ''))), note);
  };

  const call = () => {
    const found = isNear(here.x, here.z, lost.at);
    record('describe', found, 'gọi ở chỗ khác', `${lost.lines.map((l) => l.en).join(' ')} → ${nameOf(lost.at)}`);
    if (!found) {
      const { here: place, far } = judgeCall(here.x, here.z, lost.at), [key] = lost.lines;
      missed.push({ ...key, why: `Bạn gọi ở ${place ? both(place) : 'chỗ không có gì khớp'}. Đúng là ${both(lost.at)}.` });
      // up to A1 the first wrong call is for learning how the game goes
      // close by is close: "near the café" can be read more than one way
      const free = (lv <= 1 && firstToday(c.save.games, 'lost:free')) || (far === 'near' && firstToday(c.save.games, 'lost:close'))
        // the map sets the player down in the right part of the island, some way from the place itself
        || (far === 'zone' && firstToday(c.save.games, 'lost:zone'));
      if (free) sfx.bad();
      if (!free && !miss()) return;
      // the next step down: from the second miss a beginner is told which part of the island to go to
      const way = far === 'near' ? 'Gần lắm rồi, đi vòng quanh đây xem.' : far === 'zone' ? 'Đúng khu rồi, nhưng ở chỗ khác.' : lv <= 1 || left() === 1 ? `Còn xa: tìm ở khu ${zoneName(lost.at)}.` : 'Còn xa lắm, thử khu khác.';
      const m = modal('📣 Không ai trả lời');
      m.body.append(
        h('div', { class: 'versus' },
          h('div', {}, h('small', {}, `🌫️ ${lost.name} nói`), lineEl(c, key, () => { read = true; })),
          h('div', {}, h('small', {}, '📍 Còn bạn'), h('div', {}, place ? `Bạn đang ở ${both(place)}. Ở đây không có điều đó.` : 'Quanh chỗ bạn đứng không có điều đó.'))),
        h('p', {}, `🧭 ${way}`),
        h('small', { class: 'hint' }, free ? 'Lần này không mất lượt.' : `Còn ${left()} lần gọi.`),
        h('button', { class: 'primary', onclick: m.close }, 'Đi tìm tiếp →'));
      speak(c, key.en);
      host.redraw();
      return;
    }
    reached('ask');
    guided = false;
    sfx.awaken();
    host.redraw();
    ask();
  };

  // the same person looks the same all day
  const rand = seeded(`lost-look:${day}`);
  const one = <T>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
  const look = {
    skin: one(['#f2c49b', '#c98e66', '#a8714c', '#e8b48c']), hair: one(['#2a1c14', '#8a4a1f', '#e0b45c', '#1c1a1a']),
    top: one(['#9b7bd4', '#4fb3d9', '#f28c5a', '#7ab55c']), bottom: one(['#3d5a80', '#4b3a2a', '#3a3a3a']), hat: one(['straw', 'cap', 'bun'] as const),
  };

  // already out of tries (the game was left after the last miss): settle it once the panel is up
  if (!left()) setTimeout(() => host.end(`🌫️ Hôm nay ${lost.name} đã tự về rồi.`, false), 0);
  else if (stage === 'search') describe();
  else if (stage === 'ask') setTimeout(ask, 0);

  return {
    // nobody to see until they are found, so looking around is no substitute for listening
    actors: () => (stage === 'search' ? [] : [{ spot: lost.at, look, name: lost.name, follow: stage === 'walk' }]),
    panel: () => slim(`🌫️ Lạc trong Sương ${'❤️'.repeat(left())}`,
      stage === 'ask' ? `Trả lời ${lost.name}.` : stage === 'walk' ? `Dẫn ${lost.name} tới ${withZone(viOf(lost.home), lost.home)}.`
        : guided ? `Theo mũi tên tới khu ${zoneName(lost.at)}, rồi gọi.` : `Tìm ${lost.name}: tới chỗ giống lời tả, rồi gọi.`,
      stage === 'search' ? h('button', { class: 'primary small', onclick: call }, '📣 Gọi ở đây') : null,
      stage === 'ask' ? h('button', { class: 'primary small', onclick: ask }, '💬 Trả lời') : null,
      // with the arrow on there is a button more in the row, and nothing left to work out
      stage === 'walk' || guided ? null : small('🔊', 'Nghe lại', () => say(stage === 'search' ? lost.lines : [lost.want]), 'speak'),
      stage === 'search' && !guided ? small('📄', 'Lời tả', describe) : null,
      h('button', { class: 'ghost small', onclick: host.quit }, 'Thôi')),
    marker: () => (stage === 'walk' ? lost.home : guided ? lost.at : null),
    help: () => (stage === 'walk' ? { spot: lost.home } : stage === 'ask' || guided ? { spot: lost.at } : null),
    tick(x, z) {
      here = { x, z };
      // up to A1 the arrow ends a search that is going nowhere; above that, working out the place is the game
      if (stage === 'search' && lv <= 1 && astray('at', x, z, guided ? null : { x: SPOT_POS[lost.at][0], z: SPOT_POS[lost.at][1] })) {
        guided = true;
        toast('💡 Khó tìm nhỉ? Đi theo mũi tên nhé.', 3500);
        host.redraw();
      }
      if (stage !== 'walk' || !isNear(x, z, lost.home)) return;
      const thanks = 'Here we are. Thank you so much!';
      speak(c, thanks);
      host.end(`🌫️ ${lost.name}: “${thanks}” Bạn đã đưa bạn ấy tới ${both(lost.home)}.`, true, missed);
    },
  };
}
