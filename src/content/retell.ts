/** Three-picture stories for retelling: full sentences, then key words only, then pictures only. */
export interface Retell { level: 0 | 1 | 2; title: string; cards: { icon: string; en: string; keys: string }[] }

const story = (level: 0 | 1 | 2, title: string, cards: [string, string, string][]): Retell =>
  ({ level, title, cards: cards.map(([icon, en, keys]) => ({ icon, en, keys })) });

export const RETELLS: Retell[] = [
  story(0, 'Buổi sáng của Momo', [['🌅', 'Momo gets up.', 'Momo · get up'], ['🍎', 'Momo eats an apple.', 'eat · apple'], ['⚽', 'Momo plays with a ball.', 'play · ball']]),
  story(0, 'Con mèo và cái hộp', [['🐱', 'This is a small cat.', 'small · cat'], ['📦', 'The cat is in the box.', 'in · box'], ['😴', 'Now the cat is sleeping.', 'sleeping']]),
  story(1, 'Đi chợ', [['🧺', 'Nana takes her basket to the market.', 'basket · market'], ['🐟', 'She buys two fish from Suri.', 'buy · two fish'], ['🍲', 'Then she makes hot soup.', 'make · soup']]),
  story(1, 'Chiếc chìa khoá', [['🔑', 'Pip lost the key yesterday.', 'lost · key · yesterday'], ['🌳', 'He looked under the apple tree.', 'looked · under · tree'], ['😄', 'He found it and laughed.', 'found · laughed']]),
  story(2, 'Cơn mưa', [['⛅', 'We were walking to the lighthouse when it started to rain.', 'walking · started to rain'], ['🏚️', 'We waited in the old barn until the rain stopped.', 'waited · barn · until'], ['🌈', 'On the way home, we saw a rainbow that covered the whole bay.', 'saw · rainbow · bay']]),
  story(2, 'Lá thư muộn', [['✉️', 'Someone had left a letter in the library many years before.', 'had left · letter · library'], ['📖', 'When Quill opened it, she realised it was meant for her.', 'opened · realised · for her'], ['🕊️', 'If she had read it earlier, she would have answered it.', 'if · had read · would have']]),
];
