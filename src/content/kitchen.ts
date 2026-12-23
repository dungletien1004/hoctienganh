/** "Bếp Nana": what she cooks, what goes in, and what you do with it. */
import type { Line } from './types';

export interface Ingredient { one: string; two: string; vi: string }

/** Keyed by word id: every ingredient is a thing that can be found on the island. */
export const INGREDIENTS: Record<string, Ingredient> = {
  w_apple: { one: 'an apple', two: 'two apples', vi: 'táo' },
  w_banana: { one: 'a banana', two: 'two bananas', vi: 'chuối' },
  w_orange: { one: 'an orange', two: 'two oranges', vi: 'cam' },
  w_fish: { one: 'a fish', two: 'two fish', vi: 'cá' },
  w_bread: { one: 'some bread', two: 'two loaves of bread', vi: 'bánh mì' },
  w_cheese: { one: 'some cheese', two: 'two pieces of cheese', vi: 'phô mai' },
  w_tea: { one: 'some tea', two: 'two bags of tea', vi: 'trà' },
  w_juice: { one: 'some juice', two: 'two bottles of juice', vi: 'nước ép' },
  w_cake: { one: 'a cake', two: 'two cakes', vi: 'bánh ngọt' },
  w_egg: { one: 'an egg', two: 'two eggs', vi: 'trứng' },
  w_milk: { one: 'some milk', two: 'two bottles of milk', vi: 'sữa' },
  w_honey: { one: 'some honey', two: 'two jars of honey', vi: 'mật ong' },
  w_flour: { one: 'some flour', two: 'two bags of flour', vi: 'bột mì' },
  w_carrot: { one: 'a carrot', two: 'two carrots', vi: 'cà rốt' },
  w_potato: { one: 'a potato', two: 'two potatoes', vi: 'khoai tây' },
  w_tomato: { one: 'a tomato', two: 'two tomatoes', vi: 'cà chua' },
  w_corn: { one: 'some corn', two: 'two ears of corn', vi: 'bắp' },
  w_strawberry: { one: 'a strawberry', two: 'two strawberries', vi: 'dâu tây' },
  w_pumpkin: { one: 'a pumpkin', two: 'two pumpkins', vi: 'bí đỏ' },
};

export const ACTIONS = {
  wash: { en: 'wash', vi: 'rửa', icon: '🚿' },
  cut: { en: 'cut', vi: 'cắt', icon: '🔪' },
  mix: { en: 'mix', vi: 'trộn', icon: '🥣' },
  boil: { en: 'boil', vi: 'luộc, đun sôi', icon: '♨️' },
  bake: { en: 'bake', vi: 'nướng', icon: '🔥' },
  fry: { en: 'fry', vi: 'chiên', icon: '🍳' },
  pour: { en: 'pour', vi: 'rót', icon: '🫗' },
} as const;
export type ActionId = keyof typeof ACTIONS;

export interface Recipe {
  id: string;
  en: string;
  vi: string;
  icon: string;
  /** word ids; a round takes as many as the level asks for, from those the player can reach */
  uses: string[];
  /** what will do when the kitchen has run out of the first */
  swaps: [out: string, instead: string][];
  steps: [ActionId, ActionId, ActionId];
}

export const RECIPES: Recipe[] = [
  { id: 'fruit_salad', en: 'fruit salad', vi: 'món trái cây trộn', icon: '🥗', uses: ['w_apple', 'w_banana', 'w_orange', 'w_strawberry', 'w_honey'], swaps: [['w_banana', 'w_orange'], ['w_orange', 'w_apple']], steps: ['wash', 'cut', 'mix'] },
  { id: 'fish_soup', en: 'fish soup', vi: 'canh cá', icon: '🍲', uses: ['w_fish', 'w_bread', 'w_tomato', 'w_carrot', 'w_potato'], swaps: [['w_bread', 'w_cheese']], steps: ['wash', 'cut', 'boil'] },
  { id: 'cheese_toast', en: 'cheese toast', vi: 'bánh mì phô mai nướng', icon: '🥪', uses: ['w_bread', 'w_cheese', 'w_apple', 'w_egg', 'w_tomato'], swaps: [['w_apple', 'w_banana']], steps: ['cut', 'mix', 'bake'] },
  { id: 'sweet_tea', en: 'sweet fruit tea', vi: 'trà trái cây', icon: '🍵', uses: ['w_tea', 'w_orange', 'w_apple', 'w_honey', 'w_strawberry'], swaps: [['w_orange', 'w_apple'], ['w_apple', 'w_banana']], steps: ['boil', 'mix', 'pour'] },
  { id: 'banana_cake', en: 'banana cake', vi: 'bánh chuối', icon: '🍰', uses: ['w_banana', 'w_cake', 'w_juice', 'w_egg', 'w_flour', 'w_milk'], swaps: [['w_juice', 'w_tea'], ['w_milk', 'w_juice']], steps: ['cut', 'mix', 'bake'] },
  { id: 'harbor_punch', en: 'harbor punch', vi: 'nước trái cây bến cảng', icon: '🍹', uses: ['w_juice', 'w_orange', 'w_apple', 'w_banana', 'w_strawberry'], swaps: [['w_banana', 'w_orange']], steps: ['cut', 'mix', 'pour'] },
  { id: 'fried_fish', en: 'fried fish', vi: 'cá chiên', icon: '🍤', uses: ['w_fish', 'w_orange', 'w_bread', 'w_egg', 'w_flour', 'w_corn'], swaps: [['w_orange', 'w_apple']], steps: ['wash', 'mix', 'fry'] },
  { id: 'pumpkin_soup', en: 'pumpkin soup', vi: 'súp bí đỏ', icon: '🎃', uses: ['w_pumpkin', 'w_milk', 'w_potato', 'w_bread', 'w_cheese'], swaps: [['w_milk', 'w_cheese']], steps: ['cut', 'boil', 'mix'] },
];

export const cooking = (a: ActionId, b: ActionId, c: ActionId): Line => ({
  en: `First ${ACTIONS[a].en} it, then ${ACTIONS[b].en} it, and then ${ACTIONS[c].en} it.`,
  vi: `Đầu tiên ${ACTIONS[a].vi}, rồi ${ACTIONS[b].vi}, sau đó ${ACTIONS[c].vi}.`,
});
