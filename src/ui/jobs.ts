/** Paid work, available every day. */
import { cafeShift, delivery, FULL_PAY_SHIFTS, type Errand } from '../game/jobs';
import { openZones, rollDay } from '../game/rules';
import { levelIndex } from '../learning/proficiency';
import { SPOT_POS, zoneAt } from '../world/layout';
import { sfx } from '../audio/audio';
import { h, modal, toast } from './dom';
import { level, type Ctx } from './context';
import { serve } from './steps';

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

export function jobBoard(c: Ctx, onErrands: (list: Errand[]) => void, onHunt: () => void) {
  rollDay(c.save);
  const open = openZones(c.save);
  const left = Math.max(0, FULL_PAY_SHIFTS - c.save.daily.jobs);
  const m = modal('💼 Việc làm thêm');
  const lv = () => levelIndex(level(c));
  m.body.append(
    h('p', {}, left ? `Còn ${left} ca trả lương đầy đủ hôm nay.` : 'Hết ca lương đầy đủ hôm nay, làm thêm vẫn được một phần ba.'),
    h('button', { class: 'option quest', disabled: !open.has('village'), onclick: async () => {
      m.close();
      if (await serve(c, 'job:cafe', cafeShift(lv()), level(c))) payShift(c, 30);
    } }, h('span', {}, '☕ Phục vụ ở quán Nana Bo'), h('small', {}, open.has('village') ? 'Nghe khách gọi món, mang đúng món đúng số lượng' : '🔒 Cần mở khu Làng')),
    h('button', { class: 'option quest', onclick: () => {
      m.close();
      onErrands(delivery(lv(), (s) => { const z = zoneAt(...SPOT_POS[s]); return !z || open.has(z); }));
    } }, h('span', {}, '📦 Giao hàng cho Captain Marlo'), h('small', {}, 'Nghe địa chỉ rồi tự tìm đường, không có mũi tên')),
    h('button', { class: 'option quest', onclick: () => {
      m.close();
      onHunt();
    } }, h('span', {}, '🔊 Săn tiếng vọng'), h('small', {}, 'Nghe tên rồi tìm đúng vật trên đảo, chữ bị giấu đi')),
  );
}
