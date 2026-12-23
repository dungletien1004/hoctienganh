/** How the shop shows its goods: drawn in the colour they really have, named in both languages, tried on before they are paid for. */
import type { ShopItem } from '../game/shelf';
import type { Ctx } from './context';
import { h } from './dom';

export const NAME_VI: Record<string, string> = {
  hat_cap: 'mũ lưỡi trai xanh dương', hat_straw: 'mũ rơm', hat_wizard: 'mũ phù thuỷ', top_green: 'áo màu xanh lá', top_purple: 'áo màu tím', top_yellow: 'áo khoác màu vàng',
  pet_pink: 'lông màu hồng cho Momo', pet_gold: 'lông vàng óng cho Momo',
  hat_chef: 'mũ đầu bếp', hat_pirate: 'mũ cướp biển', top_coral: 'áo len màu san hô (hồng cam)', top_navy: 'áo khoác thuỷ thủ', top_mint: 'áo thun màu xanh bạc hà',
  top_plum: 'áo khoác màu mận chín', top_snow: 'áo sơ mi trắng như tuyết', top_leaf: 'áo ghi-lê xanh lá cây', pet_sky: 'lông xanh da trời cho Momo', pet_fire: 'lông đỏ như lửa cho Momo',
  pet_night: 'lông màu đêm khuya cho Momo', top_sunrise: 'áo màu bình minh', hat_flower: 'vòng hoa đội đầu', pet_pearl: 'lông màu ngọc trai cho Momo', hat_crown: 'vương miện vàng',
};

const HATS: Record<string, string> = {
  cap: '<path d="M10 40a20 20 0 0 1 40 0z" fill="#2f6fb0"/><path d="M34 36h24a4 4 0 0 1-4 7H34z" fill="#23568a"/>',
  straw: '<ellipse cx="32" cy="42" rx="29" ry="8" fill="#e3c56a"/><path d="M18 40q0-22 14-22t14 22z" fill="#e3c56a"/><path d="M17 36h30v5H17z" fill="#b8433a"/>',
  wizard: '<ellipse cx="32" cy="48" rx="28" ry="7" fill="#5b4b9a"/><path d="M17 46 34 6l13 40z" fill="#5b4b9a"/><circle cx="32" cy="32" r="4" fill="#ffd24a"/>',
  chef: '<path d="M18 32a11 11 0 0 1 4-21 12 12 0 0 1 20 0 11 11 0 0 1 4 21v18H18z" fill="#fff" stroke="#b9b2a0" stroke-width="2"/><path d="M18 42h28" stroke="#b9b2a0" stroke-width="2"/>',
  pirate: '<path d="M4 44Q10 14 32 14t28 30q-28-10-56 0z" fill="#2b2630"/><circle cx="32" cy="29" r="5" fill="#f4f0e4"/><path d="m22 38 20-4m-20-4 20 8" stroke="#f4f0e4" stroke-width="3"/>',
};
const shirt = (c: string) => `<path d="M22 10 6 20l6 13 7-4v27h26V29l7 4 6-13-16-10q-10 9-20 0z" fill="${c}" stroke="#0003" stroke-width="2" stroke-linejoin="round"/>`;
const feather = (c: string) => `<path d="M12 54Q8 20 50 8q6 34-32 40z" fill="${c}" stroke="#0003" stroke-width="2"/><path d="M10 58Q24 34 42 18" fill="none" stroke="#fff9" stroke-width="3"/>`;

export function itemPicture(it: ShopItem): HTMLElement {
  const art = it.slot === 'top' ? shirt(it.value) : it.slot === 'pet' ? feather(it.value) : HATS[it.value];
  const box = h('div', { class: 'big-icon shop-art', 'aria-hidden': 'true' });
  if (art) box.innerHTML = `<svg viewBox="0 0 64 64">${art}</svg>`;
  else box.textContent = it.icon;
  return box;
}

/** Put it on or take it off, in the save. */
export function wear(c: Ctx, it: ShopItem, on = true) {
  if (it.slot === 'hat') c.save.look.hat = on ? it.value : 'none';
  else if (it.slot === 'top') c.save.look.top = it.value;
  else c.save.owned = [...c.save.owned.filter((o) => !o.startsWith('wear:pet_')), ...(on ? [`wear:${it.id}`] : [])];
}

/** Dresses the figure on the island without writing anything down: what is only tried must not be kept, even if the page closes now. */
export function showWorn(c: Ctx, it: ShopItem, dress: () => void) {
  const look = { ...c.save.look }, owned = c.save.owned;
  wear(c, it);
  dress();
  Object.assign(c.save.look, look);
  c.save.owned = owned;
}
