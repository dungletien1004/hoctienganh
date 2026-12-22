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
  story(2, 'Con thỏ trong vườn', [['🥕', 'Rosa had just planted the carrots when a rabbit appeared.', 'just planted · rabbit appeared'], ['🏃', 'She chased it until it hid under the old barn.', 'chased · hid · barn'], ['🐰', 'Since then, she has been leaving one carrot there every evening.', 'since then · leaving · carrot']]),
  story(2, 'Chuyến phà lỡ', [['⏰', 'Marlo would have caught the tide if his clock had not stopped.', 'would have caught · tide · clock'], ['⛵', 'While he was waiting, a girl asked him to teach her to tie knots.', 'while waiting · girl · knots'], ['🪢', 'Now she can tie them faster than he can.', 'now · faster than']]),
  story(2, 'Bánh cháy', [['🎂', 'Nana was baking a cake while Pip was telling her a long story.', 'baking · while · story'], ['🔥', 'By the time she remembered it, the cake had turned black.', 'by the time · had turned black'], ['😋', 'She cut off the burnt part, and it still tasted wonderful.', 'cut off · still tasted']]),
  story(2, 'Cuốn sách trả muộn', [['📚', 'Fern found a library book that she had borrowed years ago.', 'found · had borrowed · years ago'], ['😳', 'She was so embarrassed that she returned it at night.', 'so embarrassed · returned · at night'], ['🙂', 'Mr. Quill said he had been expecting it all along.', 'said · had been expecting']]),
];
