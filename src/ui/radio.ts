import { firstToday, keepPlace, placeOf, seeded } from '../game/daily';
import { pickWords } from '../learning/pick';
import type { SpotId, Word, ZoneId } from '../content/types';
import { SPOT_POS, ZONE_INFO, zoneAt } from '../world/layout';
import { PLACES } from '../game/jobs';
import { about, makeBulletin, PLACE_VI } from '../game/radio';
import { applyAttempt, openZones } from '../game/rules';
import { levelIndex } from '../learning/proficiency';
import { canSpeak, sfx } from '../audio/audio';
import { h, modal, toast } from './dom';
import { level, lineEl, speak, viMode, type Ctx } from './context';
import { person, slim, small, watchLost, zoneName } from './walk';
import type { Activity, Host, Missed } from './activity';

/** Things that carry the name of a place: "go to the library" and "find the library" would mean two different spots. */
const SAME_NAME: Partial<Record<SpotId, string>> = { library: 'w_library', fountain: 'w_fountain', barn: 'w_barn', old_bridge: 'w_bridge', clock_tower: 'w_tower' };
const NOT_A_THING = new Set(Object.values(SAME_NAME));
/** what stands on the island for a word that is not itself the name of a thing */
const THING: Record<string, { en: string; vi: string }> = { w_abandoned: { en: 'abandoned boat', vi: 'con thuyền bị bỏ hoang' } };

/** Woken things worth hearing again, the same ones all day. */
function heardToday(c: Ctx, open: ReadonlySet<ZoneId>, day: string) {
  const fit = (w: Word) => !!w.zone && open.has(w.zone) && c.save.awakened.includes(w.id) && !NOT_A_THING.has(w.id);
  const kept = c.save.games.rounds.radio?.map((id) => c.words.find((w) => w.id === id)).filter((w): w is Word => !!w && fit(w));
  if (kept?.length) return kept;
  const words = pickWords(c.save, c.words, level(c), 6, { fit, fresh: 0, rand: seeded(`radio-words:${day}`) });
  c.save.games.rounds.radio = words.map((w) => w.id);
  return words;
}

export function bulletinToday(c: Ctx, day: string) {
  const open = openZones(c.save);
  // up to A1 the errands stay near the square: the words are the task, not the walk
  if (levelIndex(level(c)) <= 1) for (const z of ['forest', 'town', 'lighthouse'] as const) open.delete(z);
  const reachable = (z: ZoneId | null) => !z || open.has(z);
  return makeBulletin(day, levelIndex(level(c)), {
    places: PLACES.filter(([s]) => reachable(zoneAt(...SPOT_POS[s]))).map(([spot, name, riddle]) => ({ spot, name: spot === 'library' ? 'the library building' : name, riddle })),
    npcs: c.npcs.filter((n) => reachable(zoneAt(...SPOT_POS[n.spot]))).map((n) => ({ id: n.id, name: n.name })),
    things: heardToday(c, open, day).map((w) => ({ id: w.id, ...(THING[w.id] ?? { en: w.en, vi: w.vi }) })),
  });
}

export function radioActivity(c: Ctx, day: string, host: Host): Activity {
  const lv = levelIndex(level(c));
  const bulletin = bulletinToday(c, day);
  const kept = placeOf<{ at: number; shown: number; missed: Missed[] }>(c.save.games, 'radio');
  let at = kept?.at ?? 0, hinted = false, slips = 0, opened = !canSpeak();
  // a complete beginner is shown the way to the first errand
  let guided = lv === 0 && !at;
  /** errands done by following the arrow */
  let shown = kept?.shown ?? 0;
  const missed: Missed[] = kept?.missed ?? [], astray = watchLost(lv);
  let here = { x: 0, z: 0 }, still = 0, last = performance.now(), told: SpotId | null = null, from: { x: number; z: number } | null = null;
  const task = () => bulletin.tasks[at];
  const line = () => bulletin.said[at];
  const play = () => speak(c, bulletin.lines.map((l) => l.en).join(' '));
  const vi = (text: string) => (viMode(c) === 'english' ? '' : ` (${text})`);

  /** the spot or thing the errand is about */
  const place = () => {
    const t = task();
    if (!t) return null;
    if (t.kind === 'touch') return host.where(t.wordId);
    if (t.kind === 'talk') return person(c.npcs.find((n) => n.id === t.npc)!.spot);
    const [x, z] = SPOT_POS[t.spot];
    return { x, z };
  };
  const zone = () => {
    const t = task();
    return t.kind === 'go' ? zoneName(t.spot) : t.kind === 'talk' ? zoneName(c.npcs.find((n) => n.id === t.npc)!.spot) : ZONE_INFO[c.words.find((w) => w.id === t.wordId)!.zone!].vi;
  };

  /** The bulletin in writing. From A2 first with the names left out: something to listen for, and not yet the answer. */
  const read = () => {
    const m = modal('📻 Bản tin hôm nay');
    const hide = (en: string) => bulletin.names.reduce((s, n) => s.replaceAll(n, '____'), en);
    const full = () => {
      hinted = opened = true;
      m.body.replaceChildren(h('button', { class: 'speak', onclick: play }, '🔊 Nghe cả bản tin'),
        ...bulletin.lines.map((l) => { const el = lineEl(c, l); if (l === line()) el.prepend(h('small', { class: 'hint' }, '👉 Việc đang làm')); return el; }));
      host.redraw();
    };
    if (lv < 2 || !canSpeak() || opened) return full();
    m.body.append(h('button', { class: 'speak', onclick: play }, '🔊 Nghe cả bản tin'),
      ...bulletin.lines.map((l) => h('div', { class: 'line' }, h('div', { class: 'en' }, hide(l.en)))),
      h('p', { class: 'hint' }, 'Nghe lại và tự điền chỗ trống trong đầu nhé.'),
      h('button', { class: 'ghost', onclick: full }, '📄 Hiện cả câu và nghĩa (tính là có gợi ý)'));
  };

  const advance = () => {
    if (guided) shown++;
    at++;
    slips = 0;
    guided = false;
    told = null;
    // standing where the last errand ended is not a wrong guess at the next one
    from = { ...here };
    sfx.good();
    if (at >= bulletin.tasks.length) {
      // walking after the arrow all the way is not listening; up to A1 it is how the game is learned
      const alone = at - shown;
      if (!alone && lv >= 2) return host.end('📻 Việc nào cũng nhờ mũi tên chỉ, nên lần này chưa tính là nghe được.', false, bulletin.said.map((l) => ({ ...l })));
      return host.end(`📻 Bản tin hoàn thành! ${shown ? `Bạn tự nghe ra ${alone}/${at} việc, ${shown} việc nhờ mũi tên.` : missed.length ? 'Bạn đã làm đủ mọi việc đài nhờ.' : 'Bạn làm đúng ngay mọi việc đài nhờ.'}`, true, missed);
    }
    keepPlace(c.save.games, 'radio', { at, shown, missed });
    c.commit();
    toast('📻 Đúng rồi! Việc tiếp theo…');
    host.redraw();
    if (canSpeak()) speak(c, line().en);
  };
  /** `what` the player did, in Vietnamese, with the English name in it */
  const wrong = (what: string) => {
    if (!slips++) missed.push({ ...line(), why: `${what}.` });
    sfx.bad();
    toast(`📻 ${what}. Đài bảo: “${line().en}”${vi(line().vi)}`, 7000);
    speak(c, line().en);
  };

  if (canSpeak()) play();
  else read();

  return {
    panel: () => {
      const [en, viName] = about(task());
      return slim(`📻 Đài Tiếng Vọng (${at + 1}/${bulletin.tasks.length})`,
        guided ? `Theo mũi tên tới ${en}${en === viName ? '' : vi(viName)} · ${zone()}` : opened ? `“${line().en}”` : `Việc ${at + 1}: nghe rồi làm theo.`,
        small('🔊', 'Nghe việc này', () => speak(c, line().en), 'speak'),
        small('📄', 'Chữ của bản tin', read),
        guided ? null : small('💡 Chỉ đường', 'Chỉ đường', () => { guided = true; if (lv >= 2) toast('💡 Việc này tính là có gợi ý. Tự nghe ra ít nhất một việc thì mới thắng nhé.', 4500); host.redraw(); }),
        h('button', { class: 'ghost small', onclick: host.quit }, 'Thôi'));
    },
    arrow: () => (guided ? place() : null),
    help: () => (guided ? place() : null),
    wants: (id) => task()?.kind === 'touch' && !!host.where(id),
    label: () => (task()?.kind === 'touch' ? '📻 Chạm vật này' : null),
    // there for main.ts to put a wanted thing before a passer-by; the answer itself stays here, or the arrow would give it away unmarked
    asks: () => null,
    talk(id) {
      const t = task();
      if (t.kind !== 'talk') return false;
      if (t.npc !== id) wrong(`Bạn vừa chào ${c.npcs.find((n) => n.id === id)!.name}`);
      else { toast('👋 “Hello! So you heard the radio.”'); advance(); }
      return true;
    },
    touch(id) {
      const t = task();
      if (t.kind !== 'touch') return false;
      const word = c.words.find((w) => w.id === t.wordId)!, touched = c.words.find((w) => w.id === id)!;
      // a second guess says nothing about hearing, so only the first counts
      if (!slips && firstToday(c.save.games, `radio:${word.id}`)) applyAttempt(c.save, { id: word.id, level: word.level, skill: canSpeak() ? 'listening' : 'reading', ok: t.wordId === id, hinted: hinted || guided, given: touched.en, expected: word.en, where: 'radio' });
      if (t.wordId !== id) wrong(`Bạn vừa chạm “${touched.en}” (${touched.vi})`);
      else advance();
      return true;
    },
    tick(x, z) {
      const now = performance.now(), dt = Math.min(1, (now - last) / 1000);
      last = now;
      still = Math.hypot(x - here.x, z - here.z) < 0.05 ? still + dt : 0;
      here = { x, z };
      const t = task(), goal = place();
      if (!t || !goal) return;
      if (t.kind === 'go') {
        const near = (p: { x: number; z: number } | null, r: number) => !!p && Math.hypot(x - p.x, z - p.z) <= r;
        const twin = SAME_NAME[t.spot];
        // the thing with the same name in writing over it will do as well
        if (near(goal, 6.5) || (twin && near(host.where(twin), 3))) return advance();
        // stopped at another place: say which one this is, once
        const other = still > 1.8 && (!from || Math.hypot(x - from.x, z - from.z) > 4) ? PLACES.find(([s]) => s !== t.spot && Math.hypot(x - SPOT_POS[s][0], z - SPOT_POS[s][1]) < 5) : undefined;
        if (other && told !== other[0]) {
          told = other[0];
          toast(`📻 Đây là ${other[1]} (${PLACE_VI[other[0]]}), chưa phải chỗ đài bảo.`, 4500);
        }
      }
      if (astray(String(at), x, z, guided ? null : goal)) {
        guided = true;
        toast(`💡 Lạc rồi à? Mũi tên chỉ đường nhé: khu ${zone()}.`, 3500);
        host.redraw();
      }
    },
  };
}
