/** Help for someone who has never steered a character: one line from Momo at a time, and a pointer that always knows the way. */
import { h, ui } from './dom';

export interface Moment {
  /** has walked a few steps already */
  moved: boolean;
  touch: boolean;
  /** what the button on the screen says, when there is one */
  button: string | null;
  /** what the arrow points at, in the player's own language */
  target: string | null;
  metres: number;
  /** the walk was started by the "take me there" button and is under way */
  walking: boolean;
  /** answers lie on the ground, to be stood on */
  choosing: boolean;
}

/** The one thing worth saying now; `glow` names what to light up. */
export function momoSays(m: Moment): { text: string; glow: 'button' | 'go' | null } | null {
  if (!m.moved && !m.walking) return {
    text: m.touch ? 'Chạm xuống đất, bạn sẽ đi tới đó. Thử nhé!' : 'Bấm chuột xuống đất, bạn sẽ đi tới đó. Thử nhé!', glow: null };
  if (m.choosing) return { text: 'Đi vào vòng có chữ bạn chọn rồi đứng yên. Sai cũng không sao!', glow: null };
  if (m.button) return { text: `Tới rồi! ${m.touch ? 'Chạm' : 'Bấm'} nút ${m.button}`, glow: 'button' };
  if (m.walking) return { text: 'Đang đi tới đó…', glow: null };
  if (m.target) return { text: `Đi theo vệt vàng tới ${m.target}. Hoặc ${m.touch ? 'chạm' : 'bấm'} “🚶 Tới đó”, mình dẫn đi.`, glow: 'go' };
  return null;
}

export const coach = (skip: () => void) => {
  const text = h('span', { 'aria-live': 'polite' });
  const el = h('div', { class: 'coach', hidden: true }, h('span', { class: 'coach-face', 'aria-hidden': 'true' }, '🦜'), text,
    h('button', { class: 'coach-skip', title: 'Tắt hướng dẫn', 'aria-label': 'Tắt hướng dẫn', onclick: skip }, 'Bỏ qua'));
  return { el, say(line: string | null) { el.hidden = !line; if (line && text.textContent !== line) text.textContent = line; } };
};

/** The pointer: rides over the target while it can be seen, and waits at the edge of the screen, turned the right way, when it cannot. */
export function pointer(go: () => void) {
  const arrow = h('i', {}, '➤'), far = h('b', {});
  const el = h('button', { class: 'aim', hidden: true, title: 'Đi tới đó', onclick: go }, arrow, far);
  return {
    el,
    /** `cover`: a panel that must not hide it */
    update(aim: { x: number; y: number; seen: boolean; metres: number } | null, cover: DOMRect | null) {
      if (!aim || aim.metres < 3.5) { el.hidden = true; return; }
      const w = innerWidth, t = innerHeight;
      let x = (aim.x + 1) / 2 * w, y = (1 - aim.y) / 2 * t, turn = 90;
      const inside = aim.seen && x > 46 && x < w - 84 && y > 40 && y < t - 90;
      const under = !!cover && x > cover.left - 20 && x < cover.right + 20 && y > cover.top - 20 && y < cover.bottom + 20;
      if (!inside) {
        const dx = aim.seen ? x - w / 2 : aim.x, dy = aim.seen ? y - t / 2 : -aim.y, len = Math.hypot(dx, dy) || 1;
        // behind the player is down, straight ahead is up: the way the thumb would push
        const ux = dx / len, uy = dy / len, k = Math.min((w / 2 - 96) / Math.max(0.001, Math.abs(ux)), (t / 2 - 150) / Math.max(0.001, Math.abs(uy)));
        x = w / 2 + ux * k;
        y = t / 2 + uy * k;
        turn = Math.atan2(uy, ux) * 180 / Math.PI;
      } else if (!under) y = Math.max(60, y - 74);
      if (cover && x > cover.left - 40 && x < cover.right + 40 && y < cover.bottom + 26) { y = cover.bottom + 30; if (inside) turn = -90; }
      el.hidden = false;
      el.style.left = `${Math.round(x)}px`;
      el.style.top = `${Math.round(y)}px`;
      arrow.style.transform = `rotate(${Math.round(turn)}deg)`;
      far.textContent = `${Math.round(aim.metres)} m`;
    },
  };
}

/** Something new on the menu: it glows until it is used once. */
export const glow = (el: HTMLElement, on: boolean) => el.classList.toggle('glow', on);
export const covers = () => ui().querySelector('.tracker')?.getBoundingClientRect() ?? null;
