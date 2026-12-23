/** Runs a queue of challenges in one panel. Misses come back once, with the reason explained. */
import type { Challenge } from '../learning/challenge';
import { patternFor, type Pattern } from '../content/patterns';
import { drillChallenge, isCorrect, otherRight, wordChallenge } from '../learning/challenge';
import { stage } from '../learning/srs';
import { applyAttempt, FORGOT } from '../game/rules';
import { canRecognise, canSpeak, listen, sfx } from '../audio/audio';
import { onEnter, h, modal, toast } from './dom';
import { level, speak, speakButton, viMode, type Ctx } from './context';
import { levelIndex } from '../learning/proficiency';

export interface PracticeResult { finished: boolean; right: number; total: number; }

export const micOn = (c: Ctx) => c.save.settings.mic && canRecognise();

/**
 * Asked once, at the first task that can be spoken: turn the microphone on?
 * Says plainly where the voice goes. Empty when there is nothing to ask.
 */
export function micOffer(c: Ctx, changed: () => void = () => {}): Node | '' {
  const s = c.save.settings;
  if (s.mic || s.micAsked || !canRecognise()) return '';
  const answer = (on: boolean) => { s.mic = on; s.micAsked = true; c.commit(); box.remove(); if (on) { toast('🎙️ Đã bật micro. Tắt lại được trong ⚙️ Cài đặt.', 4000); changed(); } };
  const box: HTMLElement = h('div', { class: 'mic-offer' },
    h('b', {}, '🎙️ Phần này luyện nói được. Bật micro nhé?'),
    h('small', {}, 'Trình duyệt sẽ xin quyền dùng micro và chuyển giọng bạn thành chữ để chấm; nó có thể gửi âm thanh tới máy chủ của hãng trình duyệt để làm việc đó. Echo Isle không ghi âm và không lưu giọng nói. Không bật thì mọi việc vẫn làm được bằng cách chạm.'),
    h('div', { class: 'row' },
      h('button', { class: 'primary small', onclick: () => answer(true) }, 'Bật micro'),
      h('button', { class: 'ghost small', onclick: () => answer(false) }, 'Để sau')));
  return box;
}

export function challengeFor(c: Ctx, id: string, kind?: Challenge['kind']): Challenge | null {
  const word = c.words.find((w) => w.id === id);
  if (word) return wordChallenge(word, c.words, stage(c.save.cards, id), { mic: micOn(c), kind, passed: c.save.passed[id] });
  const drill = c.drills.find((d) => d.id === id);
  return drill ? drillChallenge(drill) : null;
}

/** Introduce a never-seen word before testing it. */
export function learnCard(c: Ctx, id: string, body: HTMLElement): Promise<void> {
  const w = c.words.find((x) => x.id === id)!;
  speak(c, w.en);
  return new Promise((resolve) => {
    const heard = h('div', { class: 'hint' });
    // not in the first minutes: by the fifth word the player knows what a card is for
    const offer = Object.keys(c.save.cards).length >= 5 ? micOffer(c, () => draw()) : '';
    const draw = () => body.replaceChildren(
      h('div', { class: 'learn' },
        h('div', { class: 'big-icon' }, w.icon || '💬'),
        h('div', { class: 'big-word' }, w.en, ' ', speakButton(c, w.en)),
        h('div', { class: 'meaning' }, w.vi),
        h('div', { class: 'example' }, speakButton(c, w.ex), h('span', {}, w.ex)),
        viMode(c) === 'english' ? null : h('div', { class: 'vi' }, w.exVi),
        micOn(c)
          ? h('button', { class: 'ghost', onclick: async () => {
              heard.textContent = '🎙️ Đang nghe… hãy nhại lại cả câu';
              const alts = await listen();
              const said = alts[0] ?? '';
              heard.textContent = said ? `Momo nghe được: “${said}”` : 'Chưa nghe rõ, thử lại nhé.';
            } }, '🦜 Nhại theo Momo')
          : h('div', { class: 'hint' }, '🦜 Momo: đọc to theo mình nhé!'),
        heard,
        h('button', { class: 'primary go-on', autofocus: true, onclick: () => resolve() }, 'Mình nhớ rồi →'),
        c.save.settings.micAsked ? '' : offer),
    );
    draw();
  });
}

/** when each word's card was last read: moving a task from the island into a panel must not show it all over again */
const carded = new Map<string, number>();
const justRead = (id: string) => performance.now() - (carded.get(id) ?? -1e9) < 180_000;

/** Several never-seen words on one screen: a step of a quest should not open with a row of cards. */
export function learnTogether(c: Ctx, ids: readonly string[], body: HTMLElement): Promise<void> {
  const list = ids.map((id) => c.words.find((x) => x.id === id)!);
  ids.forEach((id) => carded.set(id, performance.now()));
  speak(c, list.map((w) => w.en).join('. '));
  return new Promise((resolve) => body.replaceChildren(h('div', { class: 'learn together' },
    h('div', { class: 'instruction' }, `${list.length} từ mới cho việc này. Chạm 🔊 để nghe từng từ.`),
    ...list.map((w) => h('div', { class: 'met-row' },
      h('span', { class: 'met-icon' }, w.icon || '💬'),
      h('div', {}, h('b', {}, w.en), ' ', speakButton(c, w.en), h('span', { class: 'meaning' }, ` ${w.vi}`),
        h('div', { class: 'example' }, w.ex), viMode(c) === 'english' ? '' : h('small', { class: 'vi' }, w.exVi)))),
    h('button', { class: 'primary go-on', autofocus: true, onclick: () => resolve() }, 'Mình nhớ rồi →'))));
}

export function patternCard(c: Ctx, p: Pattern, body: HTMLElement): Promise<void> {
  return new Promise((resolve) => body.replaceChildren(h('div', { class: 'learn' },
    h('div', { class: 'instruction' }, '🧩 Mẫu câu mới'),
    h('p', {}, h('b', {}, p.rule)),
    ...p.examples.map((e) => h('div', {}, h('div', { class: 'prompt' }, e.en, ' ', speakButton(c, e.en)), viMode(c) === 'english' ? '' : h('div', { class: 'vi' }, e.vi))),
    h('button', { class: 'primary go-on', onclick: () => resolve() }, 'Mình nhớ rồi →'))));
}

/** What the player just chose, and what it means when it is a word they may not know. Empty when nothing was chosen. */
export function youChose(c: Ctx, given: string, typed = false): string {
  const said = given.trim();
  if (!said || said === FORGOT) return '';
  const w = c.words.find((x) => x.id === said || x.en.toLowerCase() === said.toLowerCase());
  return `Bạn ${typed ? 'viết' : 'chọn'} “${w?.en ?? said}”${w ? ` = ${w.vi}` : ''}.`;
}

/** Show one challenge; resolves with what the player did (null = skipped, no penalty). */
/** `kind` and `skill` are how it was really answered: the player may choose to type instead. */
export interface Answer { ok: boolean; given: string; hinted: boolean; kind?: Challenge['kind']; skill?: Challenge['skill'] }

export function ask(c: Ctx, ch: Challenge, body: HTMLElement, opts: { grade?: boolean; /** the caller has its own way past the question */ skip?: boolean } = {}): Promise<Answer | null> {
  return new Promise((resolve) => {
    let hinted = false;
    let answered = false;
    const voice = canSpeak();
    const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const area = h('div', { class: 'answers' });

    const submit = (given: string, button?: HTMLElement) => {
      if (answered) return;
      answered = true;
      body.querySelector('.forgot')?.remove();
      const ok = isCorrect(ch, given);
      area.querySelectorAll('button, input').forEach((b) => ((b as HTMLButtonElement).disabled = true));
      button?.classList.add(ok ? 'right' : 'wrong');
      if (!ok) area.querySelector(`[data-v="${CSS.escape(ch.answer)}"]`)?.classList.add('right');
      (ok ? sfx.good : sfx.bad)();
      if (ch.word && voice) speak(c, ch.word.en);
      const label = ch.word ? `${ch.word.en} = ${ch.word.vi}` : ch.drill ? ch.prompt.replace(/_+/, ch.answer) : ch.answer;
      // a sentence of its own language is no help to someone who cannot read it yet
      const why = ch.drill ? (viMode(c) === 'english' ? ch.drill.explainEn : ch.drill.explainVi)
        : ch.word ? `${ch.word.ex}${viMode(c) === 'english' ? '' : ` (${ch.word.exVi})`}` : '';
      const chose = ok ? '' : youChose(c, given, !ch.options);
      feedback.className = `feedback ${ok ? 'good' : 'bad'}`;
      feedback.replaceChildren(
        h('strong', {}, ok ? '✨ Chính xác!' : given === FORGOT ? '💡 Nhớ lại nhé' : '💡 Chưa đúng'),
        chose ? h('div', {}, chose) : '',
        h('div', {}, chose ? `Đáp án: ${label}` : label),
        ok && otherRight(ch, given) ? h('div', { class: 'why' }, `“${given.trim()}” cũng đúng. Từ của bài này là “${ch.answer}”.`) : '',
        !ok || ch.drill ? h('div', { class: 'why' }, why) : '',
        h('button', { class: 'primary go-on', onclick: () => resolve({ ok, given, hinted, kind: ch.kind, skill: ch.skill }) }, 'Tiếp tục →'),
      );
      (feedback.querySelector('button') as HTMLButtonElement).focus();
    };

    const options = () => {
      for (const o of ch.options!) {
        const b = h('button', { class: 'option', 'data-v': o.value, onclick: () => submit(o.value, b) },
          ch.kind === 'listen' && o.icon ? h('span', { class: 'opt-icon' }, o.icon) : null, h('span', {}, o.label));
        area.append(b);
      }
    };

    const typeBox = () => {
      const input = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, 'aria-label': 'Câu trả lời', placeholder: 'Gõ tiếng Anh…' });
      onEnter(input, () => { if (input.value.trim()) submit(input.value); });
      const first = h('button', { class: 'ghost small', onclick: () => { hinted = true; input.value = ch.answer.slice(0, Math.ceil(ch.answer.length / 3)); input.focus(); } }, 'Gợi ý');
      area.append(input, h('div', { class: 'row' }, first, h('button', { class: 'primary', onclick: () => input.value.trim() && submit(input.value) }, 'Kiểm tra')));
      setTimeout(() => input.focus(), 30);
    };

    const tiles = () => {
      const picked: HTMLButtonElement[] = [];
      const slots = h('div', { class: 'slots' });
      const draw = () => {
        slots.replaceChildren(...picked.map((t) => h('button', { class: 'tile', onclick: () => { picked.splice(picked.indexOf(t), 1); t.disabled = false; draw(); } }, t.textContent!)));
        check.disabled = picked.length !== ch.answer.length;
      };
      // submitting by itself would punish a mistap on the last tile
      const check = h('button', { class: 'primary', disabled: true, onclick: () => submit(picked.map((t) => t.textContent).join('')) }, 'Kiểm tra');
      const rack = h('div', { class: 'rack' }, ...ch.tiles!.map((l) => {
        const t = h('button', { class: 'tile', onclick: () => { t.disabled = true; picked.push(t); draw(); } }, l);
        return t;
      }));
      area.append(slots, rack, check);
    };

    const speakIt = () => {
      const status = h('div', { class: 'hint' }, 'Nhấn micro rồi đọc to.');
      area.append(
        h('button', { class: 'primary mic', onclick: async (e: Event) => {
          const btn = e.currentTarget as HTMLButtonElement;
          btn.disabled = true;
          status.textContent = '🎙️ Đang nghe…';
          const alts = await listen();
          btn.disabled = false;
          if (!alts.length) { status.textContent = 'Chưa nghe được. Thử lại hoặc bỏ qua.'; return; }
          submit(alts.find((a) => isCorrect(ch, a)) ?? alts[0]);
        } }, '🎙️ Nói'),
        h('button', { class: 'ghost', onclick: () => resolve(null) }, 'Bỏ qua (không tính lỗi)'),
        status,
      );
    };

    const isListening = ch.kind === 'listen';
    const head: (Node | string)[] = [];
    if (isListening && voice) {
      head.push(h('div', { class: 'instruction' }, ch.prompt), h('button', { class: 'speak huge', 'aria-label': 'Nghe lại', onclick: () => speak(c, ch.say!) }, '🔊'));
      setTimeout(() => speak(c, ch.say!), 150);
    } else {
      const instruction: Record<string, string> = {
        meaning: 'Từ này nghĩa là gì?', recall: 'Tiếng Anh là gì?', spell: 'Ghép thành từ tiếng Anh', type: 'Viết bằng tiếng Anh',
        cloze: 'Điền từ còn thiếu', speak: 'Đọc to từ này', gap: 'Chọn đáp án đúng', listen: 'Chọn đúng nghĩa (máy không có giọng đọc)',
      };
      head.push(h('div', { class: 'instruction' }, instruction[ch.kind]),
        h('div', { class: 'prompt' }, isListening ? ch.say! : ch.prompt, ch.say && ch.kind !== 'spell' && voice ? speakButton(c, ch.say) : ''));
      // without the meaning a dozen words would fit the gap, and only one is taken
      if (ch.kind === 'cloze') head.push(h('div', { class: 'hint' }, levelIndex(level(c)) < 4 ? ch.word!.exVi : `${ch.word!.vi} · bắt đầu bằng “${ch.word!.en[0]}”`));
    }

    if (ch.kind === 'type' || ch.kind === 'cloze') typeBox();
    else if (ch.kind === 'spell') tiles();
    else if (ch.kind === 'speak') speakIt();
    else if (ch.kind === 'recall' && stage(c.save.cards, ch.id) >= 2) {
      // a familiar word is worth trying from memory before the choices appear
      const gate = h('div', { class: 'row wrap' },
        h('button', { class: 'primary', onclick: () => {
          gate.remove();
          ch = { ...ch, kind: 'type', skill: 'writing', options: undefined };
          typeBox();
        } }, '✍️ Tự gõ (nhớ lâu hơn)'),
        h('button', { class: 'ghost', onclick: () => { gate.remove(); options(); } }, 'Hiện lựa chọn'));
      area.append(gate);
    } else options();

    // admitting it beats a lucky guess: it counts as a miss and shows the answer
    const forgot = opts.grade !== false && !opts.skip && ch.kind !== 'speak' ? h('button', { class: 'ghost small forgot', onclick: () => { forgot!.remove(); submit(FORGOT); } }, '🤷 Chưa nhớ') : null;
    const box = h('div', { class: 'challenge' }, ...head, area, forgot ?? '', feedback);
    // development only: lets the simulated players in tests/playtest.mjs know what a right answer is
    if (import.meta.env.DEV) Object.assign(box.dataset, { answer: ch.answer, level: ch.level, kind: ch.kind });
    body.replaceChildren(box);
    if (opts.grade === false) return;
  });
}

export function record(c: Ctx, ch: Challenge, r: Answer, rehearsal = false) {
  const kind = r.kind ?? ch.kind;
  if (r.ok && ch.word && !c.save.passed[ch.id]?.includes(kind)) (c.save.passed[ch.id] ??= []).push(kind);
  applyAttempt(c.save, {
    where: ch.word ? 'review' : undefined,
    noEvidence: rehearsal,
    id: ch.id, level: ch.level, skill: r.skill ?? ch.skill, ok: r.ok, hinted: r.hinted,
    point: ch.drill?.point ?? ch.word?.topic, given: ch.options?.find((o) => o.value === r.given)?.label ?? r.given,
    expected: ch.word && (ch.kind === 'listen' || ch.kind === 'meaning') ? ch.word.vi : ch.answer,
  });
}

/** `finished` is false if the player closed the panel early; answers already given still count. */
export function practice(c: Ctx, title: string, ids: string[], opts: { intro?: Node; kinds?: Challenge['kind'][]; summary?: boolean } = {}): Promise<PracticeResult> {
  return new Promise((resolve) => {
    let right = 0, total = 0, streak = 0, closed = false, finished = false;
    const before = c.save.coins;
    const m = modal(title, { onClose: () => { closed = true; c.commit(); resolve({ finished, right, total }); } });
    const run = async () => {
      if (opts.intro) {
        await new Promise<void>((next) => m.body.replaceChildren(opts.intro!, h('button', { class: 'primary go-on', onclick: () => next() }, 'Bắt đầu →')));
      }
      const queue: { id: string; retry: boolean; kind?: Challenge['kind']; tries?: number }[] = ids.map((id, i) => ({ id, retry: false, kind: opts.kinds?.[i] }));
      // two or three new words are introduced together; each is still asked on its own, as rehearsal
      const together = [...new Set(ids)].filter((id) => !c.save.cards[id] && c.words.some((w) => w.id === id));
      const introduced = new Set<string>(together.filter(justRead));
      if (together.length >= 2 && together.length <= 4 && introduced.size < together.length) {
        await Promise.race([learnTogether(c, together, m.body), m.closed]);
        if (closed) return;
        together.forEach((id) => introduced.add(id));
      }
      for (let i = 0; i < queue.length && !closed; i++) {
        const item = queue[i];
        const fresh = !c.save.cards[item.id];
        if (fresh && !introduced.has(item.id) && c.words.some((w) => w.id === item.id)) await learnCard(c, item.id, m.body);
        // a beginner is shown the very form about to be asked, and no other
        const drill = c.drills.find((d) => d.id === item.id);
        const pattern = fresh && drill && viMode(c) === 'show' ? patternFor(drill) : undefined;
        if (pattern) await patternCard(c, pattern, m.body);
        // only an answer given right after seeing a card is rehearsal
        const rehearsal = fresh && (!drill || !!pattern);
        if (closed) return;
        const ch = challengeFor(c, item.id, item.kind);
        if (!ch) continue;
        const r = await ask(c, ch, m.body);
        if (!r) continue;
        if (!item.retry) {
          total++;
          if (r.ok) right++;
          streak = r.ok ? streak + 1 : 0;
          if (streak >= 3) toast(`🔥 Đúng ${streak} liền!`, 1600);
          record(c, ch, r, rehearsal);
          c.commit();
        }
        const tries = (item.tries ?? 0) + 1;
        if (!r.ok && tries < 3) {
          // missing the same sentence twice calls for another with the same grammar, not an echo
          const other = tries > 1 && drill ? c.drills.find((d) => d.point === drill.point && d.level === drill.level && d.id !== drill.id) : undefined;
          // asked again at once, the answer is only remembered from a moment ago
          const between = i === queue.length - 1 ? queue.find((q) => q.id !== item.id) : undefined;
          if (between) queue.push({ id: between.id, retry: true, tries: 2 });
          queue.push({ id: other?.id ?? item.id, retry: true, kind: undefined, tries });
        }
      }
      finished = true;
      if (opts.summary && total && !closed) {
        const coins = c.save.coins - before;
        await new Promise<void>((next) => m.body.replaceChildren(
          h('div', { class: 'big-icon' }, right === total ? '🌟' : '🌱'),
          h('p', { class: 'prompt' }, `Đúng ${right}/${total} câu ngay lần đầu${coins > 0 ? ` · +${coins} 🪙` : ''}`),
          h('p', { class: 'vi' }, right === total ? 'Không sai câu nào!' : 'Những câu chưa đúng sẽ quay lại sớm.'),
          h('button', { class: 'primary', onclick: () => next() }, 'Tiếp tục →')));
      }
      m.close();
    };
    void run();
  });
}
