// Khách chuyến phà: khách mẫu, câu hỏi và các thứ có thể gợi ý.
// Mỗi loại nhu cầu có hai trục có/không; mỗi lựa chọn nằm ở đúng một ô nên luôn chỉ một đáp án.
import type { Line, SpotId } from './types';

export const GUESTS: readonly (readonly [name: string, from: string])[] = [
  ['Mai', 'Hue'], ['Tom', 'London'], ['Yuki', 'Osaka'], ['Ana', 'Lima'], ['Omar', 'Cairo'],
  ['Lucy', 'Sydney'], ['Minh', 'Da Nang'], ['Carlos', 'Madrid'], ['Nia', 'Nairobi'], ['Ivan', 'Sofia'],
  ['Sara', 'Oslo'], ['Ben', 'Toronto'], ['Lina', 'Hanoi'], ['Paul', 'Lyon'], ['Priya', 'Delhi'],
  ['Jun', 'Seoul'], ['Rita', 'Porto'], ['Sam', 'Boston'], ['Elena', 'Rome'], ['Khoa', 'Can Tho'],
];

export type Kind = 'food' | 'place' | 'activity';
export const KINDS: readonly Kind[] = ['food', 'place', 'activity'];
export const KIND_ICON: Record<Kind, string> = { food: '🍜', place: '📍', activity: '🎈' };
export const KIND_VI: Record<Kind, string> = { food: 'Ăn, uống gì', place: 'Đi đâu', activity: 'Làm gì' };

const l = (en: string, vi: string): Line => ({ en, vi });

export interface Axis {
  /** A1 asks "Do you like…?", from A2 "Would you like…?" */
  ask: [a1: string, a2: string];
  askVi: [a1: string, a2: string];
  /** index 0 is the "no" side, 1 the "yes" side */
  answer: [a1: [Line, Line], a2: [Line, Line]];
  /** what the guest lets slip while saying hello */
  hint: [Line, Line];
  /** said when a suggestion misses on this point */
  complain: [Line, Line];
  /** the reason a B1 player gives, and what a card says */
  reason: [string, string];
  card: [Line, Line];
  /** from B2: a question asked the way people ask, and an answer that has to be followed to its end */
  wide: { ask: string; askVi: string; answer: [Line, Line] };
}

export const AXES: Record<Kind, [Axis, Axis]> = {
  food: [
    {
      ask: ['Do you like hot things?', 'Would you like something hot?'],
      askVi: ['Bạn có thích đồ nóng không?', 'Bạn muốn thứ gì nóng không?'],
      answer: [
        [l('No, I don’t. I like cold things.', 'Không, mình thích đồ lạnh.'), l('Yes, I do. I like hot things.', 'Có, mình thích đồ nóng.')],
        [l('No, I wouldn’t. I’d like something cold.', 'Không, mình muốn thứ gì lạnh.'), l('Yes, I would. Something hot, please.', 'Có, cho mình thứ gì nóng.')],
      ],
      hint: [l('Phew, I am so warm after the trip.', 'Phù, đi đường nóng quá.'), l('Brr, the wind on the ferry was so cold.', 'Brr, gió trên phà lạnh quá.')],
      complain: [l('Oh, that is hot. I’d like something cold.', 'Ôi, nóng quá. Mình muốn đồ lạnh.'), l('Oh, that is cold. I’d like something hot.', 'Ôi, lạnh quá. Mình muốn đồ nóng.')],
      reason: ['it is cold', 'it is hot'],
      card: [l('cold', 'lạnh'), l('hot', 'nóng')],
      wide: { ask: 'Are you in the mood for something warming?', askVi: 'Bạn có muốn thứ gì ấm bụng không?', answer: [
        l('I nearly said soup, but after an hour of sun on deck, the more ice the better.', 'Suýt nữa mình nói súp, nhưng phơi nắng cả tiếng trên boong rồi, càng nhiều đá càng tốt.'),
        l('I was going to ask for ice cream, but my hands are still numb. The opposite, please.', 'Mình định xin kem, nhưng tay vẫn còn tê cóng. Cho mình thứ ngược lại nhé.'),
      ] },
    },
    {
      ask: ['Are you thirsty?', 'Would you like a drink?'],
      askVi: ['Bạn có khát không?', 'Bạn muốn uống gì không?'],
      answer: [
        [l('No, I’m not. I am hungry.', 'Không, mình đói.'), l('Yes, I am. I am very thirsty.', 'Có, mình khát lắm.')],
        [l('No, thanks. I’d like something to eat.', 'Không, mình muốn ăn gì đó.'), l('Yes, please. A drink would be lovely.', 'Có, được uống gì đó thì tuyệt.')],
      ],
      hint: [l('I have not eaten all day.', 'Cả ngày mình chưa ăn gì.'), l('My mouth is very dry.', 'Miệng mình khô quá.')],
      complain: [l('I can’t drink that now. I am hungry.', 'Giờ mình không uống đâu. Mình đói.'), l('I don’t want to eat. I am thirsty.', 'Mình không muốn ăn. Mình khát.')],
      reason: ['you are hungry', 'you are thirsty'],
      card: [l('something to eat', 'đồ ăn'), l('a drink', 'đồ uống')],
      wide: { ask: 'Shall I find you something to drink?', askVi: 'Mình tìm gì cho bạn uống nhé?', answer: [
        l('I’ve done nothing but sip water since dawn. What I haven’t done is have breakfast.', 'Từ sáng sớm mình chỉ toàn nhấp nước. Cái mình chưa có là bữa sáng.'),
        l('I thought I was hungry, but no. It’s my throat: it feels like sand.', 'Mình tưởng mình đói, nhưng không phải. Là cổ họng: khô như cát.'),
      ] },
    },
  ],
  place: [
    {
      ask: ['Do you like quiet places?', 'Would you like a quiet place?'],
      askVi: ['Bạn có thích chỗ yên tĩnh không?', 'Bạn muốn một chỗ yên tĩnh không?'],
      answer: [
        [l('No, I don’t. I like busy places.', 'Không, mình thích chỗ đông vui.'), l('Yes, I do. I like quiet places.', 'Có, mình thích chỗ yên tĩnh.')],
        [l('No, I wouldn’t. I’d like a busy place.', 'Không, mình muốn chỗ đông vui.'), l('Yes, I would. Somewhere quiet, please.', 'Có, chỗ nào yên tĩnh nhé.')],
      ],
      hint: [l('My village is so quiet. I want to see people!', 'Làng mình vắng lặng lắm. Mình muốn gặp nhiều người!'), l('The ferry was so noisy. My head hurts.', 'Trên phà ồn quá. Mình nhức đầu.')],
      complain: [l('It is too quiet there for me.', 'Chỗ đó yên quá.'), l('It is too busy there for me.', 'Chỗ đó đông quá.')],
      reason: ['it is busy', 'it is quiet'],
      card: [l('It is busy.', 'Chỗ đó đông vui.'), l('It is quiet.', 'Chỗ đó yên tĩnh.')],
      wide: { ask: 'Would you rather get away from the crowds?', askVi: 'Bạn có muốn tránh chỗ đông người không?', answer: [
        l('I thought so this morning. But I live alone, so honestly, the more faces the better.', 'Sáng nay thì mình nghĩ vậy. Nhưng mình sống một mình, nên thật ra càng nhiều người càng vui.'),
        l('I did plan to see the crowds. On second thoughts, I’d rather hear myself think.', 'Mình có định đi xem chỗ đông vui. Nghĩ lại thì mình muốn chỗ nào nghe được cả suy nghĩ của mình.'),
      ] },
    },
    {
      ask: ['Do you like the water?', 'Would you like to be near the water?'],
      askVi: ['Bạn có thích nước không?', 'Bạn muốn ở gần nước không?'],
      answer: [
        [l('No, I don’t. I like dry places.', 'Không, mình thích chỗ khô ráo.'), l('Yes, I do. I love the water.', 'Có, mình rất thích nước.')],
        [l('No, I wouldn’t. No more water today!', 'Không, hôm nay đủ nước rồi!'), l('Yes, I would. I love the water.', 'Có, mình rất thích nước.')],
      ],
      hint: [l('I felt sick on the boat. No more water!', 'Mình bị say sóng. Cho mình tránh xa nước nhé!'), l('I could look at water all day.', 'Mình ngắm nước cả ngày cũng được.')],
      complain: [l('Oh, there is water there. No, thank you.', 'Ôi, chỗ đó có nước. Thôi.'), l('But there is no water there!', 'Nhưng chỗ đó không có nước!')],
      reason: ['it is dry', 'it is near the water'],
      card: [l('There is no water.', 'Không có nước.'), l('There is water.', 'Có nước.')],
      wide: { ask: 'How do you feel about being near the water?', askVi: 'Bạn thấy sao nếu ở gần nước?', answer: [
        l('I used to love it. After that crossing, I’d be happy never to see a wave again.', 'Trước đây mình mê lắm. Sau chuyến phà vừa rồi thì cả đời không thấy sóng nữa cũng được.'),
        l('You’d think I’d had enough of it on the ferry. Not at all. I could watch it for hours.', 'Chắc bạn nghĩ đi phà là mình chán rồi. Không hề. Mình ngắm mấy tiếng cũng được.'),
      ] },
    },
  ],
  activity: [
    {
      ask: ['Do you like to be active?', 'Would you like to do something active?'],
      askVi: ['Bạn có thích vận động không?', 'Bạn muốn làm gì đó vận động không?'],
      answer: [
        [l('No, I don’t. I like to sit still.', 'Không, mình thích ngồi yên.'), l('Yes, I do. I like to be active.', 'Có, mình thích vận động.')],
        [l('No, I wouldn’t. I’d like to sit still.', 'Không, mình muốn ngồi yên.'), l('Yes, I would. I need to move.', 'Có, mình cần vận động.')],
      ],
      hint: [l('My legs are very tired.', 'Chân mình mỏi lắm.'), l('I sat on the ferry for hours.', 'Mình ngồi trên phà mấy tiếng liền.')],
      complain: [l('No, I can’t move any more today.', 'Không, hôm nay mình hết muốn cử động rồi.'), l('But I don’t want to sit still!', 'Nhưng mình không muốn ngồi yên!')],
      reason: ['you like to sit still', 'you like to be active'],
      card: [l('You sit still.', 'Ngồi yên.'), l('You move.', 'Vận động.')],
      wide: { ask: 'Do you feel like doing something active?', askVi: 'Bạn có muốn làm gì đó vận động không?', answer: [
        l('My head says yes, but my legs say otherwise. Let’s listen to my legs.', 'Đầu mình thì muốn, nhưng chân mình thì không. Nghe theo chân nhé.'),
        l('I thought I needed a rest, but I’ve been sitting since five. Anything but a chair!', 'Mình tưởng mình cần nghỉ, nhưng mình ngồi từ năm giờ rồi. Gì cũng được, miễn không phải ghế!'),
      ] },
    },
    {
      ask: ['Do you like doing things with friends?', 'Would you like some company?'],
      askVi: ['Bạn có thích làm gì đó cùng bạn bè không?', 'Bạn muốn có người đi cùng không?'],
      answer: [
        [l('No, not today. I like to be alone.', 'Hôm nay thì không. Mình thích một mình.'), l('Yes, I do. Friends are fun.', 'Có, có bạn vui mà.')],
        [l('No, thanks. I’d like to be alone.', 'Không, mình muốn ở một mình.'), l('Yes, please. I’d love some company.', 'Có, mình rất muốn có người cùng.')],
      ],
      hint: [l('Forty people talked to me on the ferry!', 'Trên phà có bốn mươi người bắt chuyện với mình!'), l('I don’t know anyone here yet.', 'Ở đây mình chưa quen ai.')],
      complain: [l('With other people? I’d like to be alone.', 'Với người khác à? Mình muốn ở một mình.'), l('All by myself? I’d like some friends.', 'Một mình à? Mình muốn có bạn.')],
      reason: ['you like to be alone', 'you like friends'],
      card: [l('By yourself.', 'Một mình.'), l('With friends.', 'Cùng bạn bè.')],
      wide: { ask: 'Would you mind some company?', askVi: 'Có người đi cùng thì bạn có phiền không?', answer: [
        l('It’s kind of you, but I’ve talked to forty strangers today. Just me and my thoughts, please.', 'Bạn tốt quá, nhưng hôm nay mình đã nói chuyện với bốn mươi người lạ. Cho mình một mình với suy nghĩ thôi.'),
        l('Mind? I’d be glad of it. I haven’t met a soul here yet.', 'Phiền ư? Mình mừng ấy chứ. Mình chưa quen một ai ở đây.'),
      ] },
    },
  ],
};

export interface Option {
  kind: Kind;
  /** shown on the card */
  name: string;
  vi: string;
  /** the word this practises, if the island teaches one */
  wordId?: string;
  /** which side of the two axes of its kind */
  at: [boolean, boolean];
  /** what the player says to suggest it */
  say: string;
  spot?: SpotId;
}

// food: [hot, drink] · place: [quiet, water] · activity: [move, together]
const food = (name: string, vi: string, hot: boolean, drink: boolean): Option =>
  ({ kind: 'food', name, vi, wordId: `w_${name.replace(' ', '_')}`, at: [hot, drink], say: `You can ${drink ? 'drink' : 'eat'} ${name === 'sandwich' ? 'a sandwich' : name}.` });
const place = (spot: SpotId, name: string, vi: string, quiet: boolean, water: boolean, wordId?: string): Option =>
  ({ kind: 'place', name, vi, wordId, at: [quiet, water], say: `You can go to ${name}.`, spot });
const act = (word: string, name: string, vi: string, move: boolean, together: boolean): Option =>
  ({ kind: 'activity', name, vi, wordId: `w_${word}`, at: [move, together], say: `You can ${name}.` });

export const OPTIONS: readonly Option[] = [
  food('soup', 'súp', true, false), food('noodles', 'mì', true, false), food('rice', 'cơm', true, false),
  food('tea', 'trà', true, true), food('coffee', 'cà phê', true, true),
  food('salad', 'rau trộn', false, false), food('ice cream', 'kem', false, false), food('sandwich', 'bánh mì kẹp', false, false),
  food('juice', 'nước ép', false, true), food('water', 'nước lọc', false, true), food('milk', 'sữa', false, true),

  place('well', 'the well', 'cái giếng', true, true, 'w_well'),
  place('pond', 'the pond', 'cái ao', true, true, 'w_pond'),
  place('fountain', 'the fountain', 'đài phun nước', false, true, 'w_fountain'), place('fish_stall', 'the fish stall', 'sạp cá', false, true),
  place('bench', 'the bench', 'ghế dài', true, false, 'w_bench'), place('library', 'the library', 'thư viện', true, false, 'w_library'),
  place('garden', 'the garden', 'khu vườn', true, false, 'w_garden'),
  place('market_stall', 'the market', 'khu chợ', false, false, 'w_market'), place('cafe', 'the café', 'quán cà phê', false, false),

  act('read', 'read a book', 'đọc sách', false, false), act('write', 'write a letter', 'viết thư', false, false), act('sleep', 'sleep on the grass', 'ngủ trên cỏ', false, false),
  act('sing', 'sing with friends', 'hát cùng bạn bè', false, true), act('drink', 'drink tea with friends', 'uống trà cùng bạn bè', false, true),
  act('run', 'run on the sand', 'chạy trên cát', true, false), act('swim', 'swim in the sea', 'bơi ở biển', true, false), act('walk', 'walk by yourself', 'đi dạo một mình', true, false),
  act('play', 'play football with friends', 'đá bóng cùng bạn bè', true, true),
];
