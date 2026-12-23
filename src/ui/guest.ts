/** The ferry guest: three needs, one at a time (ask, then suggest), then walk to the place. */
import { AXES, KIND_ICON, KIND_VI, KINDS, type Kind, type Option } from '../content/guest';
import type { Line, SpotId } from '../content/types';
import { complaint, fits, makeVisit, PATIENCE, suggestion, talk, wrongAxis } from '../game/guest';
import { firstToday, keepPlace, placeOf, plain, seeded } from '../game/daily';
import { applyAttempt, openZones } from '../game/rules';
import { levelIndex } from '../learning/proficiency';
import { SPOT_POS, zoneAt } from '../world/layout';
import { sfx } from '../audio/audio';
import { h, modal, toast, type Modal } from './dom';
import { level, lineEl, speak, viMode, type Ctx } from './context';
import { mixed, person, piecesEl, slim, withZone } from './walk';
import type { Activity, Host, Missed } from './activity';

export function guestActivity(c: Ctx, day: string, host: Host): Activity {
  const lv = levelIndex(level(c));
  const open = openZones(c.save);
  const spots = (Object.keys(SPOT_POS) as SpotId[]).filter((s) => { const z = zoneAt(...SPOT_POS[s]); return !z || open.has(z); });
  const visit = makeVisit(day, spots);
  const hintAxis = AXES[visit.hint.kind][visit.hint.axis];
  const hello: Line[] = [
    { en: `Hello! I’m ${visit.name}, from ${visit.from}.`, vi: `Chào bạn! Mình là ${visit.name}, đến từ ${visit.from}.` },
    hintAxis.hint[Number(visit.wants[visit.hint.kind][visit.hint.axis])],
  ];
  /** left or reloaded, the visit goes on: what was heard, what was settled, how often the guest shook their head */
  const kept = placeOf<{ heard: { a: Line; kind: Kind; axis: number }[]; chosen: Partial<Record<Kind, string>>; tried: Kind[]; refused: string[]; slips: number; missed: Missed[]; met: boolean }>(c.save.games, 'guest');
  const heard = kept?.heard ?? [];
  const chosen: Partial<Record<Kind, Option>> = {};
  for (const k of KINDS) { const o = visit.choices[k].find((x) => x.name === kept?.chosen[k]); if (o) chosen[k] = o; }
  const tried = new Set<Kind>(kept?.tried);
  let view: 'ask' | 'suggest' = 'ask';
  // up to A1: what was learned stays in sight, a wrong card goes away, and the first need is shown how
  const gentle = lv <= 1;
  const refused = new Set<string>(kept?.refused);
  let met = kept?.met ?? false, hinted = false, reply: Line | null = null;
  /** what was offered last, when it would not do */
  let clash: Option | null = null;
  let slips = kept?.slips ?? 0;
  const missed: Missed[] = kept?.missed ?? [];
  const keep = () => { keepPlace(c.save.games, 'guest', { heard, chosen: Object.fromEntries(Object.entries(chosen).map(([k, o]) => [k, o.name])), tried: [...tried], refused: [...refused], slips, missed, met }); c.commit(); };
  let m: Modal | null = null;

  const target = () => (KINDS.every((k) => chosen[k]) ? chosen.place! : null);
  const word = (id?: string) => c.words.find((w) => w.id === id);
  const line = (l: Line) => lineEl(c, l, () => { hinted = true; });
  const bare = (vi: string) => vi.replace(/\.$/, '').toLowerCase();

  /** The guest answers a question; it stays on the panel. */
  const answer = (kind: Kind, axis: 0 | 1) => {
    const a = talk(kind, axis, lv).answer[Number(visit.wants[kind][axis])];
    heard.push({ a, kind, axis });
    keep();
    return a;
  };
  /** what the guest has let on about a need, by greeting or when asked */
  const knows = (kind: Kind, axis: number) => (visit.hint.kind === kind && visit.hint.axis === axis) || heard.some((x) => x.kind === kind && x.axis === axis);

  const right = (o: Option) => {
    chosen[o.kind] = o;
    keep();
    view = 'ask'; // each need starts with its own questions
    sfx.good();
    reply = { en: 'Oh, lovely! Thank you.', vi: 'Ôi, hay quá! Cảm ơn bạn.' };
    speak(c, reply.en);
    if (!target()) return draw();
    m?.close();
    host.redraw();
    toast(`🛳️ Dẫn ${visit.name} tới ${withZone(target()!.vi, target()!.spot!)} nhé!`, 4000);
  };

  /** The suggestion has to be said: put the sentence together. */
  const say = (o: Option, box: HTMLElement) => {
    const sentence = suggestion(o, lv), target = word(o.wordId);
    const vi = o.kind === 'food' ? `Bạn có thể ${o.at[1] ? 'uống' : 'ăn'} ${o.vi}.` : o.kind === 'place' ? `Bạn có thể tới ${o.vi}.` : `Bạn có thể ${o.vi}.`;
    // the cards make way, so the pieces fit on a small screen
    m?.body.querySelectorAll('button.option, .known, p, .hint').forEach((b) => b.remove());
    box.replaceChildren(
      h('div', { class: 'instruction' }, `Hợp ý rồi! Ghép câu để mời ${visit.name}: ${o.name}`),
      viMode(c) === 'show' ? h('div', { class: 'vi' }, `“${vi}” Chạm lại một từ để gỡ ra.`) : '',
      piecesEl({
        sentence, bank: mixed(sentence, c.words, `${day}:${sentence}`),
        // the first sentence of the visit is begun for a beginner
        given: gentle && o.kind === KINDS[0] ? 1 : 0,
        done: (given, tries) => {
          const ok = plain(given) === plain(sentence);
          if (target && tries === 1 && firstToday(c.save.games, `guest:grammar:${target.id}`)) applyAttempt(c.save, { id: target.id, level: target.level, skill: 'grammar', ok, hinted: false, given, expected: sentence, where: 'guest' });
          if (ok) { speak(c, sentence); right(o); }
          else if (tries === 1) missed.push({ en: sentence, vi, why: `Bạn ghép: “${given}”.` });
          return ok;
        },
      }));
    box.scrollIntoView({ block: 'nearest' });
  };

  const suggest = (o: Option) => {
    const wants = visit.wants[o.kind], ok = fits(o, wants);
    const want = visit.choices[o.kind].find((x) => fits(x, wants))!;
    const w = word(want.wordId);
    // only the first pick says whether the answers were understood
    if (w && !tried.has(o.kind) && firstToday(c.save.games, `guest:reading:${w.id}`)) applyAttempt(c.save, { id: w.id, level: w.level, skill: 'reading', ok, hinted: hinted || viMode(c) === 'show', given: o.name, expected: want.name, noEvidence: true });
    tried.add(o.kind);
    reply = clash = null; // an earlier complaint must not sit above the right pick
    if (ok) {
      draw();
      return say(o, m!.body.querySelector<HTMLElement>('.say')!);
    }
    sfx.bad();
    slips++;
    if (gentle) refused.add(o.name);
    const axis = wrongAxis(o, wants), said = talk(o.kind, axis, lv).answer[Number(wants[axis])];
    missed.push({ ...said, why: `Bạn mời “${o.name}” (${o.vi}): ${bare(card(o)[axis].vi)}.` });
    clash = o;
    keep();
    speak(c, complaint(o, wants).en);
    draw();
  };

  const card = (o: Option) => AXES[o.kind].map((a, i) => a.card[Number(o.at[i])]);

  /** The guest's words and the thing offered, side by side: what does not go together stands out. */
  const versus = (o: Option) => {
    const axis = wrongAxis(o, visit.wants[o.kind]), is = card(o)[axis];
    return h('div', { class: 'versus' },
      h('div', {}, h('small', {}, `🗣️ ${visit.name} nói`), line(complaint(o, visit.wants[o.kind]))),
      h('div', {}, h('small', {}, `❌ Bạn vừa mời “${o.name}”${viMode(c) === 'english' ? '' : ` (${o.vi})`}`),
        h('div', {}, h('span', { class: 'fact no' }, is.en), viMode(c) === 'show' ? h('span', { class: 'vi' }, is.vi) : '')));
  };

  const optionButton = (o: Option) => {
    // the first need shows what to look for, and so does one already got wrong
    const show = gentle && (o.kind === KINDS[0] || visit.choices[o.kind].some((x) => refused.has(x.name)));
    return h('button', { class: 'option quest', onclick: () => suggest(o) },
      h('span', {}, o.name),
      // from B2 what is hot and what is drunk is for the player to know
      lv >= 4 && o.kind === 'food' ? '' : h('small', {}, ...card(o).map((x, i) => {
        const match = show && knows(o.kind, i) && o.at[i] === visit.wants[o.kind][i];
        return h('span', { class: `fact${match ? ' yes' : ''}` }, `${match ? '✓ ' : ''}${x.en}`);
      })),
      viMode(c) === 'show' ? h('small', { class: 'vi' }, `${o.vi}: ${card(o).map((x) => bare(x.vi)).join(', ')}`) : '');
  };

  const draw = () => {
    if (!m) return;
    const kind = KINDS.find((k) => !chosen[k])!;
    const go = (id: typeof view, text: string, cls: string) => h('button', { class: cls, onclick: () => { view = id; reply = clash = null; draw(); } }, text);
    const body: HTMLElement[] = [
      h('div', { class: 'row guest-steps' }, ...KINDS.map((k) => h('span', { class: k === kind ? 'now' : '' }, `${chosen[k] ? '✅' : KIND_ICON[k]} ${chosen[k]?.name ?? KIND_VI[k]}`))),
      ...(kind === KINDS[0] && view === 'ask' ? hello.map(line) : []),
      ...(clash ? [versus(clash)] : reply ? [line(reply)] : []),
      ...(slips ? [h('small', { class: 'hint' }, slips < PATIENCE ? `🙂 ${visit.name} đã lắc đầu ${slips} lần. Tới ${PATIENCE} lần thì ván này không đủ thưởng.` : `😮‍💨 ${visit.name} đã lắc đầu ${slips} lần. Cứ làm nốt nhé.`)] : []),
      h('p', {}, h('b', {}, `${KINDS.indexOf(kind) + 1}/3 · ${KIND_VI[kind]}? ${view === 'ask' ? `Hỏi ${visit.name} đã nhé.` : `Chọn thứ hợp ý ${visit.name}.`}`)),
    ];
    if (view === 'ask') {
      const all = heard.filter((x) => x.kind === kind).length === AXES[kind].length;
      body.push(
        ...(gentle && kind === KINDS[0] && !all ? [h('small', { class: 'hint' }, 'Làm mẫu: mình hỏi hộ một câu. Bạn hỏi câu còn lại nhé.')] : []),
        // an answer takes the place of its question, so nothing dead is left on the panel
        ...AXES[kind].map((_, i) => {
          const axis = i as 0 | 1, t = talk(kind, axis, lv), x = heard.find((y) => y.kind === kind && y.axis === i);
          return x
            ? h('div', {}, h('small', {}, `Bạn hỏi: ${t.ask}`), line(x.a))
            : h('button', { class: 'option ask', onclick: () => { speak(c, answer(kind, axis).en); draw(); } }, h('span', {}, `❓ ${t.ask}`), viMode(c) === 'show' ? h('small', { class: 'vi' }, t.askVi) : '');
        }),
        // with nothing to go on, a suggestion would be a blind guess
        h('div', { class: 'row' }, knows(kind, 0) || knows(kind, 1) ? go('suggest', '💡 Gợi ý cho khách', all ? 'primary' : 'ghost') : h('small', { class: 'hint' }, 'Hỏi đủ hai câu cho chắc. Hỏi một câu là gợi ý được, nhưng dễ bị lắc đầu.')),
      );
    } else {
      const known = [...(visit.hint.kind === kind ? [hello[1]] : []), ...heard.filter((x) => x.kind === kind).map((x) => x.a)];
      body.push(
        ...(gentle ? [h('div', { class: 'known' }, h('small', {}, `📝 ${visit.name} đã nói:`), ...known.map(line))] : []),
        ...visit.choices[kind].filter((o) => !refused.has(o.name)).map(optionButton),
        h('div', { class: 'say' }),
        h('div', { class: 'row' }, go('ask', '❓ Quay lại hỏi', 'ghost small')),
      );
    }
    m.body.replaceChildren(...body);
  };

  const meet = () => {
    if (!met) {
      met = true;
      if (gentle) answer(KINDS[0], visit.hint.kind === KINDS[0] && visit.hint.axis === 0 ? 1 : 0);
      speak(c, hello.map((l) => l.en).join(' '));
      host.redraw();
    }
    m = modal(`🛳️ ${visit.name}`);
    draw();
  };

  // the same visitor looks the same all day
  const pick = seeded(`look:${day}`);
  const one = <T>(list: readonly T[]) => list[Math.floor(pick() * list.length)];
  const look = {
    skin: one(['#f2c49b', '#c98e66', '#a8714c', '#e8b48c']), hair: one(['#2a1c14', '#8a4a1f', '#e0b45c', '#1c1a1a']),
    top: one(['#f2b134', '#ff6f91', '#2fae9a', '#7a5cc0']), bottom: one(['#3d5a80', '#4b3a2a', '#3a3a3a']), hat: one(['straw', 'cap', 'bun'] as const),
  };

  toast(target() ? `🛳️ Dẫn ${visit.name} tới ${withZone(target()!.vi, target()!.spot!)} nhé!` : met ? `🛳️ ${visit.name} vẫn đang đợi bạn ở chỗ Captain Marlo.` : '🛳️ Phà vừa cập bến! Đến gặp Captain Marlo để đón khách.', 4000);
  return {
    // once every choice is made the visitor walks along to the place
    actors: () => [{ spot: 'dock' as const, look, name: visit.name, follow: !!target(), ferry: true }],
    panel: () => slim('🛳️ Khách chuyến phà',
      target() ? `Dẫn ${visit.name} tới ${withZone(target()!.vi, target()!.spot!)}.`
        : `${met ? `Nói tiếp với ${visit.name}: gặp` : 'Đón khách: tới gặp'} ${withZone('Captain Marlo', 'dock')}.`,
      h('button', { class: 'ghost small', onclick: host.quit }, 'Thôi')),
    marker: () => target()?.spot ?? null,
    arrow: () => person('dock'),
    help: () => (target() ? { spot: target()!.spot! } : person('dock')),
    talk(id) {
      if (id !== 'n_marlo') return false;
      if (target()) toast(`🛳️ ${visit.name} đang chờ bạn dẫn đường tới ${target()!.vi}.`);
      else meet();
      return true;
    },
    tick(x, z) {
      const to = target();
      if (!to) return;
      const [tx, tz] = SPOT_POS[to.spot!];
      if (Math.hypot(x - tx, z - tz) > 6.5) return;
      const thanks = `This is perfect. Thank you for showing me ${to.name}!`;
      speak(c, thanks);
      const won = slips < PATIENCE;
      host.end(`🛳️ ${visit.name}: “${thanks}” ${!slips ? 'Cả ba thứ đều hợp ý ngay lần đầu!' : won ? 'Bạn đã chọn được cả ba thứ hợp ý.' : `${visit.name} đã phải lắc đầu ${slips} lần. Lần sau hỏi đủ hai câu rồi hãy chọn nhé.`}`, won, missed);
    },
  };
}
