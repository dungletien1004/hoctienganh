import { firstToday } from '../game/daily';
/** The ferry guest: three needs, one at a time (ask, then suggest), then walk to the place. */
import { AXES, KIND_ICON, KIND_VI, KINDS, type Kind, type Option } from '../content/guest';
import type { Line, SpotId } from '../content/types';
import { fits, makeVisit, suggestion, complaint } from '../game/guest';
import { seeded, shuffled, loosePieces, plain } from '../game/daily';
import { applyAttempt, openZones } from '../game/rules';
import { levelIndex } from '../learning/proficiency';
import { SPOT_POS, zoneAt } from '../world/layout';
import { sfx } from '../audio/audio';
import { h, modal, toast, type Modal } from './dom';
import { level, lineEl, speak, viMode, type Ctx } from './context';
import type { Activity, Host } from './activity';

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
  const heard: { q: string; a: Line; kind: Kind }[] = [];
  const chosen: Partial<Record<Kind, Option>> = {};
  const tried = new Set<Kind>();
  let view: 'ask' | 'suggest' = 'ask';
  // up to A1: what was learned stays in sight, a wrong card goes away, a slip brings the model sentence
  const gentle = lv <= 1;
  const refused = new Set<string>();
  let met = false, hinted = false, reply: Line | null = null;
  let m: Modal | null = null;

  const target = () => (KINDS.every((k) => chosen[k]) ? chosen.place! : null);
  const word = (id?: string) => c.words.find((w) => w.id === id);
  const line = (l: Line) => lineEl(c, l, () => { hinted = true; });
  const tell = (l: Line) => { reply = l; speak(c, l.en); };

  const ask = (kind: Kind, axis: 0 | 1) => {
    const a = AXES[kind][axis];
    const a2 = lv >= 2 ? 1 : 0;
    const q = a.ask[a2];
    const answer = a.answer[a2][Number(visit.wants[kind][axis])];
    heard.push({ q, a: answer, kind });
    speak(c, answer.en);
    draw();
  };

  const right = (o: Option) => {
    chosen[o.kind] = o;
    view = 'ask'; // each need starts with its own questions
    sfx.good();
    tell({ en: 'Oh, lovely! Thank you.', vi: 'Ôi, hay quá! Cảm ơn bạn.' });
    if (!target()) return draw();
    m?.close();
    host.redraw();
    toast(`🛳️ Dẫn ${visit.name} tới ${o.kind === 'place' ? o.vi : target()!.vi} nhé!`, 4000);
  };

  /** The suggestion has to be said: put the sentence together. */
  const say = (o: Option, box: HTMLElement) => {
    const sentence = suggestion(o, lv);
    const words = loosePieces(sentence, c.words);
    let bank = shuffled(words, seeded(`${day}:${sentence}`));
    if (plain(bank.join(' ')) === plain(sentence)) bank = [...bank.slice(1), bank[0]];
    const picks: number[] = [];
    let slipped = false;
    const paint = (note = '') => box.replaceChildren(
      h('div', { class: 'instruction' }, `${o.name}: ghép câu để nói với ${visit.name}.`),
      h('div', { class: 'built' }, picks.map((k) => bank[k]).join(' ')),
      h('div', { class: 'row chips' }, ...bank.map((w, k) => h('button', { class: 'ghost', disabled: picks.includes(k), onclick: () => {
        picks.push(k);
        if (picks.length < bank.length) return paint();
        const given = picks.map((i) => bank[i]).join(' ');
        const ok = plain(given) === plain(sentence);
        const target = word(o.wordId);
        if (target && !slipped && firstToday(c.save.games, `guest:grammar:${target.id}`)) applyAttempt(c.save, { id: target.id, level: target.level, skill: 'grammar', ok, hinted: false, given, expected: sentence, where: 'guest' });
        if (ok) { speak(c, sentence); return right(o); }
        slipped = true;
        sfx.bad();
        picks.length = 0;
        paint(gentle ? `Chưa đúng thứ tự. Câu mẫu: “${sentence}”` : 'Câu chưa đúng thứ tự, thử lại nhé.');
        if (gentle) speak(c, sentence);
      } }, w))),
      h('div', { class: 'feedback', 'aria-live': 'polite' }, note));
    // the cards make way, so the pieces fit on a small screen
    m?.body.querySelectorAll('button.option').forEach((b) => b.remove());
    paint();
    box.scrollIntoView({ block: 'nearest' });
  };

  const suggest = (o: Option) => {
    const ok = fits(o, visit.wants[o.kind]);
    const want = visit.choices[o.kind].find((x) => fits(x, visit.wants[o.kind]))!;
    const w = word(want.wordId);
    // only the first pick says whether the answers were understood
    if (w && !tried.has(o.kind) && firstToday(c.save.games, `guest:reading:${w.id}`)) applyAttempt(c.save, { id: w.id, level: w.level, skill: 'reading', ok, hinted: hinted || viMode(c) === 'show', given: o.name, expected: want.name, noEvidence: true });
    tried.add(o.kind);
    if (ok) {
      reply = null; // an earlier complaint must not sit above the right pick
      draw();
      return say(o, m!.body.querySelector<HTMLElement>('.say')!);
    }
    sfx.bad();
    if (gentle) refused.add(o.name);
    tell(complaint(o, visit.wants[o.kind]));
    draw();
  };

  const card = (o: Option) => AXES[o.kind].map((a, i) => a.card[Number(o.at[i])]);

  const draw = () => {
    if (!m) return;
    const kind = KINDS.find((k) => !chosen[k])!;
    const go = (id: typeof view, text: string, cls: string) => h('button', { class: cls, onclick: () => { view = id; reply = null; draw(); } }, text);
    const body: HTMLElement[] = [
      h('div', { class: 'instruction' }, `🎯 Chọn giúp ${visit.name} 3 thứ. Mỗi thứ: hỏi ${visit.name} thích gì, rồi chọn thứ hợp ý.`),
      h('div', { class: 'row guest-steps' }, ...KINDS.map((k) => h('span', { class: k === kind ? 'now' : '' }, `${chosen[k] ? '✅' : KIND_ICON[k]} ${chosen[k]?.name ?? KIND_VI[k]}`))),
      ...(kind === KINDS[0] && view === 'ask' ? hello.map(line) : []),
      ...(reply ? [line(reply)] : []),
      h('p', {}, h('b', {}, `${KINDS.indexOf(kind) + 1}/3 · ${KIND_VI[kind]}? ${view === 'ask' ? `Hỏi ${visit.name} đã nhé.` : `Chọn thứ hợp ý ${visit.name}.`}`)),
    ];
    if (view === 'ask') {
      const form = lv >= 2 ? 1 : 0;
      const asked = heard.filter((x) => x.kind === kind);
      const all = asked.length === AXES[kind].length;
      body.push(
        // an answer takes the place of its question, so nothing dead is left on the panel
        ...AXES[kind].map((a, i) => {
          const q = a.ask[form], x = asked.find((y) => y.q === q);
          return x
            ? h('div', {}, h('small', {}, `Bạn hỏi: ${q}`), line(x.a))
            : h('button', { class: 'option ask', onclick: () => ask(kind, i as 0 | 1) }, h('span', {}, `❓ ${q}`), viMode(c) === 'show' ? h('small', { class: 'vi' }, a.askVi[form]) : '');
        }),
        h('div', { class: 'row' }, go('suggest', all ? '💡 Gợi ý cho khách' : '💡 Gợi ý luôn', all ? 'primary' : 'ghost')),
      );
    } else {
      const box = h('div', { class: 'say' });
      const known = [...(visit.hint.kind === kind ? [hello[1]] : []), ...heard.filter((x) => x.kind === kind).map((x) => x.a)];
      body.push(
        ...(gentle ? [h('div', { class: 'known' }, h('small', {}, known.length ? `📝 ${visit.name} đã nói:` : '📝 Bạn chưa hỏi gì về việc này. Bấm “Quay lại hỏi” nhé.'), ...known.map(line))] : []),
        ...visit.choices[kind].filter((o) => !refused.has(o.name)).map((o) => h('button', { class: 'option quest', onclick: () => suggest(o) },
          h('span', {}, o.name), h('small', {}, card(o).map((x) => x.en).join(' · ')),
          viMode(c) === 'show' ? h('small', { class: 'vi' }, `${o.vi}: ${card(o).map((x) => x.vi.replace(/\.$/, '')).join(', ')}`) : '')),
        box,
        h('div', { class: 'row' }, go('ask', '❓ Quay lại hỏi', 'ghost small')),
      );
    }
    m.body.replaceChildren(...body);
  };

  const meet = () => {
    if (!met) { met = true; speak(c, hello.map((l) => l.en).join(' ')); host.redraw(); }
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

  toast('🛳️ Phà vừa cập bến! Đến gặp Captain Marlo để đón khách.', 4000);
  return {
    // once every choice is made the visitor walks along to the place
    actors: () => [{ spot: 'dock' as const, look, name: visit.name, follow: !!target(), ferry: true }],
    panel: () => [
      h('b', {}, '🛳️ Khách chuyến phà'),
      h('small', {}, target() ? `Dẫn ${visit.name} tới ${target()!.vi}.` : met ? `Gặp lại Captain Marlo để nói chuyện với ${visit.name}.` : 'Đến gặp Captain Marlo đón khách.'),
      h('div', { class: 'row' }, h('button', { class: 'ghost small', onclick: host.quit }, 'Thôi')),
    ],
    marker: () => target()?.spot ?? 'dock',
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
      host.end(`🛳️ ${visit.name}: “${thanks}”`);
    },
  };
}
