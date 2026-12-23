/** Lost in the Fog: find someone from what they say they see, then take them where they ask. */
import { LOST_PLACES } from '../content/lost';
import type { Line, SpotId } from '../content/types';
import { seeded } from '../game/daily';
import { isNear, LOST_TRIES, makeLost } from '../game/lost';
import { applyAttempt, openZones } from '../game/rules';
import { firstToday } from '../game/daily';
import { levelIndex } from '../learning/proficiency';
import { canSpeak, sfx } from '../audio/audio';
import { SPOT_POS, zoneAt } from '../world/layout';
import { h, modal, toast } from './dom';
import { level, lineEl, speak, viMode, type Ctx } from './context';
import type { Activity, Host } from './activity';

export const lostSpots = (c: Ctx) => {
  const open = openZones(c.save);
  return (Object.keys(LOST_PLACES) as SpotId[]).filter((s) => { const z = zoneAt(...SPOT_POS[s]); return !z || open.has(z); });
};

export function lostActivity(c: Ctx, day: string, host: Host): Activity {
  const lost = makeLost(day, levelIndex(level(c)), lostSpots(c))!;
  const nameOf = (s: SpotId) => LOST_PLACES[s]!.name;
  let stage: 'search' | 'ask' | 'walk' = 'search';
  let here = { x: 0, z: 0 };
  // read instead of heard, and with the Vietnamese under it for a beginner: that answer was helped
  let read = !canSpeak();
  const band = levelIndex(level(c)) >= 3 ? 'B1' : 'A1';
  /** one answer for finding the place described, one for understanding where they want to go; first try of the day only */
  const record = (what: 'describe' | 'want', ok: boolean, given: string, expected: string) => {
    if (!firstToday(c.save.games, `lost:${what}`)) return;
    applyAttempt(c.save, { id: `lost:${what}`, level: band, skill: read ? 'reading' : 'listening', ok, hinted: read && viMode(c) === 'show', point: 'listening', given, expected });
    c.commit();
  };
  // wrong tries are kept in the save: giving up and starting again must not refill them
  const spent = () => c.save.games.tried.filter((t) => t.startsWith('lost:miss:')).length;
  const say = (lines: Line[]) => speak(c, lines.map((l) => l.en).join(' '));

  /** false once there are no tries left and the game has ended */
  const miss = () => {
    c.save.games.tried.push(`lost:miss:${spent()}`);
    c.commit();
    sfx.bad();
    if (spent() < LOST_TRIES) return true;
    host.end(`🌫️ Sương dày quá, ${lost.name} tự mò ra ${nameOf(lost.at)} rồi về. Mai thử lại nhé.`, false);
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

  const describe = () => void hear(`🌫️ ${lost.name} gọi từ trong Sương`, lost.lines);

  const ask = () => {
    const note = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const m = hear(`🙋 ${lost.name}`, [{ en: 'You found me! Thank you.', vi: 'Bạn tìm thấy mình rồi! Cảm ơn.' }, lost.want],
      h('p', { class: 'hint' }, 'Nói cho bạn ấy biết hai người sẽ đi đâu.'),
      h('div', {}, ...lost.choices.map((s) => h('button', { class: 'option', onclick: () => {
        record('want', s === lost.home, nameOf(s), `${lost.want.en} → ${nameOf(lost.home)}`);
        if (s !== lost.home) {
          if (!miss()) return m.close();
          note.textContent = `Không phải chỗ đó. Nghe lại nhé. (còn ${LOST_TRIES - spent()} lần)`;
          return say([lost.want]);
        }
        m.close();
        stage = 'walk';
        sfx.good();
        speak(c, `Follow me. We are going to ${nameOf(s)}.`);
        host.redraw();
      } }, `Follow me. We are going to ${nameOf(s)}.`))), note);
  };

  const call = () => {
    record('describe', isNear(here.x, here.z, lost.at), 'gọi ở chỗ khác', `${lost.lines.map((l) => l.en).join(' ')} → ${nameOf(lost.at)}`);
    if (!isNear(here.x, here.z, lost.at)) {
      if (miss()) {
        toast(`📣 Không ai trả lời. Nghe lại xem bạn ấy thấy gì. (còn ${LOST_TRIES - spent()} lần)`, 3500);
        host.redraw();
      }
      return;
    }
    stage = 'ask';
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
  if (spent() >= LOST_TRIES) setTimeout(() => host.end(`🌫️ Hôm nay ${lost.name} đã tự về rồi. Mai thử lại nhé.`, false), 0);
  else describe();

  return {
    // nobody to see until they are found, so looking around is no substitute for listening
    actors: () => (stage === 'search' ? [] : [{ spot: lost.at, look, name: lost.name, follow: stage === 'walk' }]),
    panel: () => [
      h('b', {}, `🌫️ Lạc trong Sương ${'❤️'.repeat(Math.max(0, LOST_TRIES - spent()))}`),
      h('small', {}, stage === 'search' ? `Đi tới chỗ ${lost.name} tả rồi gọi.` : stage === 'ask' ? `Trả lời ${lost.name}.` : `Dẫn ${lost.name} đi.`),
      h('div', { class: 'row wrap' },
        stage === 'search' ? h('button', { class: 'primary', onclick: call }, '📣 Gọi ở đây') : null,
        stage === 'ask' ? h('button', { class: 'primary', onclick: ask }, '💬 Trả lời') : null,
        h('button', { class: 'speak', 'aria-label': 'Nghe lại', onclick: () => say(stage === 'search' ? lost.lines : [lost.want]) }, '🔊'),
        stage === 'search' ? h('button', { class: 'ghost small', onclick: describe }, '📄') : null,
        h('button', { class: 'ghost small', onclick: host.quit }, 'Thôi')),
    ],
    marker: () => (stage === 'walk' ? lost.home : null),
    tick(x, z) {
      here = { x, z };
      if (stage !== 'walk' || !isNear(x, z, lost.home)) return;
      const thanks = `Here we are. Thank you so much!`;
      speak(c, thanks);
      host.end(`🌫️ ${lost.name}: “${thanks}” Bạn đã đưa bạn ấy tới ${nameOf(lost.home)}.`);
    },
  };
}
