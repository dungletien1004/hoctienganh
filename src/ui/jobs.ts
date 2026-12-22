/** Paid work, available every day. */
import { cafeShift, delivery, priceQuestions, FULL_PAY_SHIFTS, type Errand } from '../game/jobs';
import { applyAttempt, openZones, rollDay } from '../game/rules';
import { levelIndex } from '../learning/proficiency';
import { signGame } from './signs';
import { SPOT_POS, zoneAt } from '../world/layout';
import { canSpeak, sfx } from '../audio/audio';
import { h, modal, toast } from './dom';
import { level, speak, type Ctx } from './context';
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
            note.textContent = '-teen nhấn âm sau và kéo dài; -ty nhấn âm đầu. Nghe lại nhé.';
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
    h('button', { class: 'option quest', onclick: () => {
      m.close();
      onPlace();
    } }, h('span', {}, '🧺 Đặt vào đâu?'), h('small', {}, 'Nghe rồi đặt đồ: trước, sau, trái, phải')),
    h('button', { class: 'option quest', onclick: () => {
      m.close();
      signGame(c);
    } }, h('span', {}, '🪧 Sửa biển hiệu'), h('small', {}, 'Sương làm sai ngữ pháp trên các biển, chọn câu đúng')),
  );
}
