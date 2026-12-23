import type { SpotId } from '../content/types';
/** Paid work, available every day. */
import { cafeShift, delivery, priceQuestions, namesPlace, numberWord, placeSpot, SPOT_VI, visitors, FULL_PAY_SHIFTS, type Errand } from '../game/jobs';
import { applyAttempt, FORGOT, openZones, rollDay } from '../game/rules';
import { levelIndex } from '../learning/proficiency';
import { signGame } from './signs';
import { retellGame } from './retell';
import { SPOT_POS, zoneAt } from '../world/layout';
import { canSpeak, sfx } from '../audio/audio';
import { onEnter, h, modal, toast } from './dom';
import { level, lineEl, speak, type Ctx } from './context';
import { serve } from './steps';

/** After the orders: Nana names the price and the player takes the right amount. */
function takeMoney(c: Ctx): Promise<void> {
  return new Promise((resolve) => {
    if (!canSpeak()) return resolve();
    const m = modal('💰 Tính tiền', { onClose: () => resolve() });
    const list = priceQuestions(3);
    let i = 0;
    const next = () => {
      if (i >= list.length) return m.close();
      const q = list[i];
      let tries = 0;
      const note = h('div', { class: 'feedback', 'aria-live': 'polite' });
      m.body.replaceChildren(
        h('div', { class: 'instruction' }, `Khách ${i + 1}/${list.length}: nghe Nana báo giá, lấy đúng số xu.`),
        h('button', { class: 'speak huge', 'aria-label': 'Nghe lại', onclick: () => speak(c, q.say) }, '🔊'),
        h('div', { class: 'row' }, ...q.choices.map((n) => h('button', { class: 'ghost price', onclick: (e: Event) => {
          const ok = n === q.answer;
          if (tries++ === 0) applyAttempt(c.save, { id: `price:${q.answer}`, level: 'A1', skill: 'listening', ok, hinted: false, point: 'teen-ty', given: String(n), expected: `${q.answer} (“${q.say}”)` });
          if (!ok) {
            sfx.bad();
            (e.currentTarget as HTMLButtonElement).disabled = true;
            note.className = 'feedback bad';
            note.textContent = `Bạn chọn ${n}, đọc là “${numberWord(n)}”. Nghe đuôi: “-teen” kéo dài, “-ty” ngắn. Nghe lại nhé.`;
            return speak(c, q.say);
          }
          sfx.coin();
          i++;
          next();
        } }, `🪙 ${n}`))),
        note,
      );
      speak(c, q.say);
    };
    next();
  });
}

/** Beginners pick the place; from A2 the player writes the answer. */
function guide(c: Ctx, reachable: (s: SpotId) => boolean) {
  const m = modal('🧭 Chỉ đường cho khách', { onClose: () => c.commit() });
  const list = visitors(reachable);
  const writes = levelIndex(level(c)) >= levelIndex('A2');
  let i = 0, right = 0;
  const next = () => {
    if (i >= list.length) {
      const before = c.save.coins;
      payShift(c, right * 8);
      m.body.replaceChildren(h('div', { class: 'big-icon' }, '🧳'), h('p', { class: 'prompt' }, `Chỉ đúng ${right}/${list.length} khách · +${c.save.coins - before} 🪙`),
        h('button', { class: 'primary', onclick: m.close }, 'Xong'));
      return;
    }
    const v = list[i];
    const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const area = h('div', { class: 'answers' });
    let done = false, tries = 0;
    const submit = (given: string) => {
      if (done || !given.trim()) return;
      const ok = namesPlace(given, v.answer);
      // written, a first miss may be put right; only the first try says anything about ability
      if (!ok && writes && given !== FORGOT && !tries++) {
        applyAttempt(c.save, { id: `guide:${v.spot}`, level: 'A2', skill: 'writing', ok: false, hinted: false, point: 'places', given, expected: v.answer });
        sfx.bad();
        const other = v.choices.find((name) => namesPlace(given, name));
        feedback.className = 'feedback bad';
        feedback.replaceChildren(h('strong', {}, other ? `“${given}” = ${SPOT_VI[placeSpot(other)]}. Khách tìm chỗ khác.` : 'Mình chưa thấy tên chỗ nào trên đảo trong câu này.'), h('div', { class: 'why' }, `Khách hỏi: “${v.say.vi}” Sửa một lần nữa nhé.`));
        return;
      }
      done = true;
      area.querySelectorAll('button, input').forEach((b) => ((b as HTMLButtonElement).disabled = true));
      // picking one of four can be guessed; writing it cannot
      if (!tries) applyAttempt(c.save, { id: `guide:${v.spot}`, level: 'A2', skill: writes ? 'writing' : 'reading', ok, hinted: ok && !writes, point: 'places', given, expected: v.answer });
      if (ok) right++;
      (ok ? sfx.good : sfx.bad)();
      const reply = `It is ${v.answer}.`;
      speak(c, reply);
      feedback.className = `feedback ${ok ? 'good' : 'bad'}`;
      const picked = v.choices.find((name) => namesPlace(given, name));
      feedback.replaceChildren(h('strong', {}, ok ? '✨ “Thank you!”' : '💡 Chưa phải chỗ đó'),
        ok || given === FORGOT ? '' : h('div', {}, `Bạn ${writes ? 'viết' : 'chọn'} “${given}”${picked ? ` = ${SPOT_VI[placeSpot(picked)]}` : ''}.`),
        h('div', {}, `${ok ? '' : 'Đáp án: '}${reply} (${SPOT_VI[v.spot]})`), ok ? '' : h('div', { class: 'why' }, `Khách hỏi: “${v.say.vi}”`),
        h('button', { class: 'primary', onclick: () => { i++; next(); } }, 'Khách tiếp →'));
      feedback.querySelector('button')!.focus();
    };
    if (writes) {
      const input = h('input', { type: 'text', 'aria-label': 'Câu trả lời', placeholder: 'It is …', autocomplete: 'off', spellcheck: false });
      onEnter(input, () => submit(input.value));
      area.append(input, h('button', { class: 'primary', onclick: () => submit(input.value) }, 'Trả lời'), h('button', { class: 'ghost small', onclick: () => submit(FORGOT) }, '🤷 Chưa nhớ'));
    } else area.append(...v.choices.map((name) => h('button', { class: 'option guide-choice', onclick: () => submit(name) }, name)));
    m.body.replaceChildren(h('div', { class: 'instruction' }, `Khách ${i + 1}/${list.length}`), lineEl(c, v.say), area, feedback);
    speak(c, v.say.en);
    area.querySelector('input')?.focus();
  };
  next();
}

export function payShift(c: Ctx, full: number) {
  rollDay(c.save);
  const pay = c.save.daily.jobs < FULL_PAY_SHIFTS ? full : Math.round(full / 3);
  c.save.daily.jobs++;
  c.save.shifts++;
  c.save.coins += pay;
  c.save.xp += 20;
  sfx.coin();
  c.commit();
  toast(`💼 Xong ca làm · +${pay} 🪙`);
}

export function jobBoard(c: Ctx, onErrands: (list: Errand[]) => void, onHunt: () => void, onPlace: () => void) {
  rollDay(c.save);
  const open = openZones(c.save);
  const left = Math.max(0, FULL_PAY_SHIFTS - c.save.daily.jobs);
  const m = modal('💼 Việc làm thêm');
  const lv = () => levelIndex(level(c));
  m.body.append(
    h('p', {}, left ? `Còn ${left} ca trả lương đầy đủ hôm nay.` : 'Hết ca lương đầy đủ hôm nay, làm thêm vẫn được một phần ba.'),
    h('button', { class: 'option quest', disabled: !open.has('village'), onclick: async () => {
      m.close();
      if (await serve(c, 'job:cafe', cafeShift(lv()), level(c))) {
        await takeMoney(c);
        payShift(c, 30);
      }
    } }, h('span', {}, '☕ Phục vụ ở quán Nana Bo'), h('small', {}, open.has('village') ? 'Nghe khách gọi món, mang đúng món đúng số lượng' : '🔒 Cần mở khu Làng')),
    h('button', { class: 'option quest', onclick: () => {
      m.close();
      onErrands(delivery(lv(), (s) => { const z = zoneAt(...SPOT_POS[s]); return !z || open.has(z); }));
    } }, h('span', {}, '📦 Giao hàng cho Captain Marlo'), h('small', {}, 'Nghe địa chỉ rồi tự tìm đường, không có mũi tên')),
    h('button', { class: 'option quest', onclick: () => {
      m.close();
      onHunt();
    } }, h('span', {}, '🔊 Săn tiếng vọng'), h('small', {}, 'Nghe tên rồi tìm đúng vật trên đảo, chữ bị giấu đi')),
    h('button', { class: 'option quest', disabled: !open.has('village'), onclick: () => {
      m.close();
      onPlace();
    } }, h('span', {}, '🧺 Đặt vào đâu?'), h('small', {}, open.has('village') ? 'Nghe rồi đặt đồ: trước, sau, trái, phải' : '🔒 Cần mở khu Làng')),
    h('button', { class: 'option quest', disabled: !open.has('village'), onclick: () => {
      m.close();
      guide(c, (s) => { const z = zoneAt(...SPOT_POS[s]); return !z || open.has(z); });
    } }, h('span', {}, '🧭 Chỉ đường cho khách'), h('small', {}, open.has('village') ? 'Nghe khách tả một nơi, nói cho họ đó là đâu' : '🔒 Cần mở khu Làng')),
    h('button', { class: 'option quest', onclick: () => {
      m.close();
      retellGame(c);
    } }, h('span', {}, '🗣️ Kể lại cho Momo'), h('small', {}, 'Nói ba lần, mỗi lần ít gợi ý hơn, tự nghe lại')),
    h('button', { class: 'option quest', onclick: () => {
      m.close();
      signGame(c);
    } }, h('span', {}, '🪧 Sửa biển hiệu'), h('small', {}, 'Sương làm sai ngữ pháp trên các biển, chọn câu đúng')),
  );
}
