import { firstToday } from '../game/daily';
import { SPOT_POS, zoneAt } from '../world/layout';
import type { ZoneId } from '../content/types';
import { PLACES } from '../game/jobs';
import { makeBulletin } from '../game/radio';
import { applyAttempt, openZones } from '../game/rules';
import { levelIndex } from '../learning/proficiency';
import { canSpeak, sfx } from '../audio/audio';
import { h, modal, toast } from './dom';
import { level, speak, viMode, type Ctx } from './context';
import type { Activity, Host } from './activity';

export function radioActivity(c: Ctx, day: string, host: Host): Activity {
  const open = openZones(c.save);
  const reachable = (z: ZoneId | null) => !z || open.has(z);
  const bulletin = makeBulletin(day, levelIndex(level(c)), {
    places: PLACES.filter(([s]) => reachable(zoneAt(...SPOT_POS[s]))).map(([spot, name]) => ({ spot, name })),
    npcs: c.npcs.filter((n) => reachable(zoneAt(...SPOT_POS[n.spot]))).map((n) => ({ id: n.id, name: n.name })),
    things: c.words.filter((w) => w.zone && open.has(w.zone) && c.save.awakened.includes(w.id)).map((w) => ({ id: w.id, en: w.en, vi: w.vi })),
  });
  let at = 0, hinted = false, missed = false;
  const full = () => bulletin.lines.map((l) => l.en).join(' ');
  const play = () => speak(c, full());

  const read = () => {
    hinted = true;
    const m = modal('📻 Bản tin hôm nay');
    m.body.append(...bulletin.lines.map((l) => h('div', { class: 'line' }, h('div', { class: 'en' }, l.en),
      viMode(c) === 'english' ? '' : h('div', { class: 'vi' }, l.vi))));
  };

  const advance = () => {
    at++;
    missed = false;
    sfx.good();
    if (at >= bulletin.tasks.length) return host.end('📻 Bản tin hoàn thành! Bạn đã làm đủ mọi việc đài nhờ.');
    toast('📻 Đúng rồi! Việc tiếp theo…');
    host.redraw();
  };
  const wrong = () => {
    missed = true;
    sfx.bad();
    toast('📻 Chưa phải. Nghe lại nhé.');
    speak(c, bulletin.lines[at + 1].en);
  };

  if (canSpeak()) play();
  else read();

  return {
    panel: () => [
      h('b', {}, `📻 Đài Tiếng Vọng (${at + 1}/${bulletin.tasks.length})`),
      h('div', {}, 'Làm theo bản tin, đúng thứ tự.'),
      h('div', { class: 'row' },
        h('button', { class: 'speak', onclick: play }, '🔊 Nghe lại'),
        h('button', { class: 'ghost small', onclick: read }, '📄 Chữ'),
        h('button', { class: 'ghost small', onclick: host.quit }, 'Thôi')),
    ],
    talk(id) {
      const task = bulletin.tasks[at];
      if (task.kind !== 'talk') return false;
      if (task.npc !== id) wrong();
      else { speak(c, 'Hello! So you heard the radio.'); advance(); }
      return true;
    },
    touch(id) {
      const task = bulletin.tasks[at];
      if (task.kind !== 'touch') return false;
      const word = c.words.find((w) => w.id === task.wordId)!;
      // a second guess says nothing about hearing, so only the first counts
      if (!missed && firstToday(c.save.games, `radio:${word.id}`)) applyAttempt(c.save, { id: word.id, level: word.level, skill: canSpeak() ? 'listening' : 'reading', ok: task.wordId === id, hinted, given: c.words.find((w) => w.id === id)!.en, expected: word.en });
      if (task.wordId !== id) wrong();
      else advance();
      return true;
    },
    tick(x, z) {
      const task = bulletin.tasks[at];
      if (task?.kind !== 'go') return;
      const [tx, tz] = SPOT_POS[task.spot];
      if (Math.hypot(x - tx, z - tz) <= 6.5) advance();
    },
  };
}
