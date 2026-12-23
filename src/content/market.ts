/** "Chợ phiên mặc cả": who sells what, and what is said over the price. */
import type { Line } from './types';

export interface Good { word: string; one: string; two: string; vi: string; /** what the list says instead of the name from B2 on */ clue: Line }
export interface Seller { npc: string; name: string; stall: string; goods: Good[] }

const g = (word: string, one: string, two: string, vi: string, clue: string, clueVi: string): Good => ({ word, one, two, vi, clue: { en: clue, vi: clueVi } });

export const SELLERS: Seller[] = [
  {
    npc: 'n_suri', name: 'Suri', stall: 'Fish stall',
    goods: [
      g('w_fish', 'one fish', 'two fish', 'con cá', 'It once swam in the bay', 'Nó từng bơi trong vịnh'),
      g('w_rice', 'a bag of rice', 'two bags of rice', 'túi gạo', 'Boil it and it grows', 'Luộc lên thì nở ra'),
      g('w_noodles', 'a bowl of noodles', 'two bowls of noodles', 'bát mì', 'Long, thin and slippery', 'Dài, mảnh và trơn'),
      g('w_soup', 'a bowl of soup', 'two bowls of soup', 'bát súp', 'You would need a spoon for this', 'Ăn món này phải có thìa'),
    ],
  },
  {
    npc: 'n_nana', name: 'Nana Bo', stall: 'Cake stall',
    goods: [
      g('w_bread', 'a loaf of bread', 'two loaves of bread', 'ổ bánh mì', 'Sliced and toasted at breakfast', 'Cắt lát, nướng ăn sáng'),
      g('w_cake', 'one cake', 'two cakes', 'cái bánh ngọt', 'Candles usually go on top', 'Thường có nến cắm trên'),
      g('w_milk', 'a bottle of milk', 'two bottles of milk', 'chai sữa', 'It comes from a cow and is poured', 'Lấy từ bò và rót ra được'),
      g('w_cookie', 'one cookie', 'two cookies', 'cái bánh quy', 'Small, flat and crunchy', 'Nhỏ, dẹt và giòn'),
    ],
  },
  {
    npc: 'n_rosa', name: 'Rosa', stall: 'Farm stall',
    goods: [
      g('w_apple', 'one apple', 'two apples', 'quả táo', 'It is said to keep the doctor away', 'Người ta nói ăn nó thì khỏi gặp bác sĩ'),
      g('w_egg', 'one egg', 'two eggs', 'quả trứng', 'Handle it carefully or the shell cracks', 'Cầm cẩn thận kẻo nứt vỏ'),
      g('w_carrot', 'one carrot', 'two carrots', 'củ cà rốt', 'It is pulled out of the ground', 'Phải nhổ từ dưới đất lên'),
      g('w_tomato', 'one tomato', 'two tomatoes', 'quả cà chua', 'Red, juicy and at home in a salad', 'Đỏ, mọng, hay nằm trong món trộn'),
    ],
  },
];

/** Sentences get longer with the level; `n` arrives already written out as words. */
export const offerLine = (tier: number, n: string): Line =>
  tier === 0 ? { en: `${cap(n)} coins, OK?`, vi: 'Giá này được không ạ?' }
  : tier === 1 ? { en: `Will you take ${n} coins?`, vi: 'Cháu trả giá này được không ạ?' }
  : tier === 2 ? { en: `That is too expensive. How about ${n} coins?`, vi: 'Đắt quá. Giá này được không ạ?' }
  : { en: `I would buy now if you could make it ${n} coins.`, vi: 'Nếu bớt còn giá này thì cháu mua luôn.' };

export const acceptLine = (tier: number, n: string): Line =>
  tier < 3 ? { en: `OK. ${cap(n)} coins.`, vi: 'Được, giá đó nhé.' }
  : { en: `All right, since you asked so nicely: ${n} coins.`, vi: 'Thôi được, cháu nói khéo quá.' };

export const counterLine = (tier: number, n: string): Line =>
  tier < 2 ? { en: `No, sorry. ${cap(n)} coins.`, vi: 'Không được, tiếc quá. Giá này nhé.' }
  : tier === 2 ? { en: `That is too low. How about ${n} coins?`, vi: 'Thấp quá. Giá này nhé?' }
  : { en: `I cannot go that low, but I could do ${n} coins.`, vi: 'Thấp thế không bán được, nhưng bớt còn chừng này thì được.' };

/** What the thing costs. From B2 the seller names the usual price and what comes off it, and the player has to work it out. */
export const priceLine = (many: boolean, ask: number, usual: number | null, words: (n: number) => string): Line => (usual
  ? { en: `${many ? 'They are' : 'It is'} normally ${words(usual)} coins, but I can take ${words(usual - ask)} off today.`, vi: `Bình thường ${usual} xu, nhưng hôm nay bớt ${usual - ask} xu.` }
  : { en: `${many ? 'They are' : 'It is'} ${words(ask)} coins.`, vi: `Giá ${ask} xu.` });

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
