/** What the shop has besides its usual goods: a few things that change every week, and gifts for days visited. */
import type { SaveData } from '../core/save';
import { seeded, shuffled } from './daily';

export interface ShopItem { id: string; name: string; icon: string; price: number; slot: 'hat' | 'top' | 'pet'; value: string }

export const WEEKLY: ShopItem[] = [
  { id: 'hat_chef', name: 'a chef’s hat', icon: '👨‍🍳', price: 280, slot: 'hat', value: 'chef' },
  { id: 'hat_pirate', name: 'a pirate hat', icon: '🏴‍☠️', price: 320, slot: 'hat', value: 'pirate' },
  { id: 'top_coral', name: 'a coral jumper', icon: '👕', price: 150, slot: 'top', value: '#f08a6b' },
  { id: 'top_navy', name: 'a sailor’s jacket', icon: '🧥', price: 180, slot: 'top', value: '#2a3f6f' },
  { id: 'top_mint', name: 'a mint-green T-shirt', icon: '👕', price: 150, slot: 'top', value: '#8fd9b6' },
  { id: 'top_plum', name: 'a plum-coloured coat', icon: '🧥', price: 200, slot: 'top', value: '#6d2f56' },
  { id: 'top_snow', name: 'a snow-white shirt', icon: '👔', price: 160, slot: 'top', value: '#f4f4f0' },
  { id: 'top_leaf', name: 'a leaf-green vest', icon: '🦺', price: 170, slot: 'top', value: '#5d7a35' },
  { id: 'pet_sky', name: 'sky-blue feathers for Momo', icon: '🩵', price: 220, slot: 'pet', value: '#6fb8f0' },
  { id: 'pet_fire', name: 'flame-red feathers for Momo', icon: '❤️‍🔥', price: 260, slot: 'pet', value: '#e2573a' },
  { id: 'pet_night', name: 'midnight feathers for Momo', icon: '🌌', price: 260, slot: 'pet', value: '#3b3a6b' },
];

/** Cannot be bought: they thank the player for coming, however far apart the days were. */
export const GIFTS: (ShopItem & { days: number })[] = [
  { days: 3, id: 'top_sunrise', name: 'a sunrise shirt', icon: '🌅', price: 0, slot: 'top', value: '#ff9e7a' },
  { days: 7, id: 'hat_flower', name: 'a flower crown', icon: '💐', price: 0, slot: 'hat', value: 'flower' },
  { days: 14, id: 'pet_pearl', name: 'pearl feathers for Momo', icon: '🦪', price: 0, slot: 'pet', value: '#e9e2f5' },
  { days: 30, id: 'hat_crown', name: 'a golden crown', icon: '👑', price: 0, slot: 'hat', value: 'crown' },
];

/** Weeks start on Monday, by the player's own calendar day. */
export function weekOf(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const noon = Date.UTC(y, m - 1, d) / 86_400_000;
  return `week:${Math.floor((noon + 3) / 7)}`;
}

/** This week's three, one of them not a shirt, and anything bought in earlier weeks. */
export function thisWeek(day: string, owned: readonly string[]): ShopItem[] {
  const list = shuffled(WEEKLY, seeded(weekOf(day)));
  const special = list.find((i) => i.slot !== 'top')!;
  const now = [special, ...list.filter((i) => i !== special)].slice(0, 3);
  return [...now, ...WEEKLY.filter((i) => owned.includes(i.id) && !now.includes(i))];
}

/** Adds the gifts earned by days visited and returns the new ones. */
export function giveGifts(s: SaveData): typeof GIFTS {
  const fresh = GIFTS.filter((g) => s.streak.days >= g.days && !s.owned.includes(g.id));
  s.owned.push(...fresh.map((g) => g.id));
  return fresh;
}
