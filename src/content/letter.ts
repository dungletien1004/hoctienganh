/** Wren's letter: one more sentence can be read on each day the player visits the island. */
import type { Line } from './types';

const l = (en: string, vi: string): Line => ({ en, vi });

export const LETTER: Line[] = [
  l('Hello, my friend. My name starts with W.', 'Chào bạn của tôi. Tên tôi bắt đầu bằng chữ W.'),
  l('I am far away from you now.', 'Bây giờ tôi đang ở rất xa bạn.'),
  l('I like the sea and honey cake.', 'Tôi thích biển và bánh mật ong.'),
  l('This island is my home.', 'Hòn đảo này là nhà của tôi.'),
  l('Every morning, I think about the harbour.', 'Sáng nào tôi cũng nghĩ về bến cảng.'),
  l('Old Nana made tea for me every day.', 'Ngày trước, hôm nào bà Nana cũng pha trà cho tôi.'),
  l('My sister reads many books.', 'Chị tôi đọc rất nhiều sách.'),
  l('One night, I took the last boat and left.', 'Một đêm nọ, tôi lên chuyến thuyền cuối và ra đi.'),
  l('I was angry, and I did not look back.', 'Tôi giận, và tôi không ngoảnh lại.'),
  l('I wanted to come home, but I was afraid.', 'Tôi muốn về nhà, nhưng tôi sợ.'),
  l('If you can read this, the words are coming back.', 'Nếu bạn đọc được dòng này, thì các từ đang trở lại.'),
  l('Every word you learn makes the island a little brighter.', 'Mỗi từ bạn học làm hòn đảo sáng thêm một chút.'),
  l('I have been waiting for someone who does not give up.', 'Tôi đã chờ một người không bỏ cuộc.'),
  l('Thank you for coming back, day after day.', 'Cảm ơn bạn đã quay lại, hết ngày này qua ngày khác.'),
];

/**
 * The fog hides one small piece of each new sentence: [hidden word, two wrong forms].
 * Mostly the bits Vietnamese has no equivalent for: articles, plural and third-person -s, past tense.
 */
export const GAPS: [string, string, string][] = [
  ['starts', 'start', 'starting'], ['am', 'is', 'are'], ['the', 'an', 'many'],
  ['is', 'are', 'am'], ['the', 'an', 'much'], ['made', 'make', 'making'], ['reads', 'reading', 'are reading'],
  ['took', 'take', 'taken'], ['was', 'am', 'were'], ['wanted', 'want', 'wants'], ['are', 'is', 'am'],
  ['makes', 'make', 'making'], ['been', 'be', 'being'], ['coming', 'come', 'came'],
];

/** After the ending: Wren is back on the island (A2–B1), one new sentence a day. */
export const LETTER_AFTER: Line[] = [
  l('Yesterday the spring ferry brought me home.', 'Hôm qua chuyến phà mùa xuân đã đưa tôi về nhà.'),
  l('From the deck, I saw a light on the cliff.', 'Từ trên boong, tôi thấy một ánh đèn trên vách đá.'),
  l('My sister was waiting at the dock with two cups of tea.', 'Chị tôi đang đợi ở bến với hai tách trà.'),
  l('At first, neither of us knew what to say.', 'Lúc đầu, cả hai chị em đều không biết nói gì.'),
  l('Then she said sorry, and I apologised too.', 'Rồi chị nói xin lỗi, và tôi cũng xin lỗi.'),
  l('Nana has baked an enormous honey cake for us.', 'Bà Nana đã nướng cho hai chị em một chiếc bánh mật ong khổng lồ.'),
  l('Old Bram has started the clock again.', 'Ông Bram đã cho đồng hồ chạy lại.'),
  l('Captain Marlo still pretends that he did not cry.', 'Thuyền trưởng Marlo vẫn làm như mình đã không khóc.'),
  l('Pip asks me many questions about the city.', 'Pip hỏi tôi rất nhiều câu về thành phố.'),
  l('Every evening, my sister teaches me to light the lamp.', 'Tối nào chị cũng dạy tôi thắp đèn.'),
  l('Sometimes we still argue, but we do not walk away.', 'Đôi khi chị em vẫn cãi nhau, nhưng không ai bỏ đi nữa.'),
  l('I used to think that home was a place I had lost.', 'Tôi từng nghĩ nhà là nơi mình đã đánh mất.'),
  l('Tomorrow I am going to open a small music school.', 'Ngày mai tôi sẽ mở một trường nhạc nhỏ.'),
  l('If you visit us, you will find an extra chair at our table.', 'Nếu bạn ghé thăm, bạn sẽ thấy bàn chúng tôi có thêm một chiếc ghế.'),
];

/** Same shape as GAPS, one for each sentence of LETTER_AFTER. */
export const GAPS_AFTER: [string, string, string][] = [
  ['brought', 'bring', 'bringing'], ['a', 'an', 'two'], ['cups', 'cup', 'cup\'s'],
  ['knew', 'knowing', 'known'], ['said', 'say', 'says'], ['an', 'a', 'two'], ['started', 'start', 'starting'],
  ['pretends', 'pretend', 'pretending'], ['questions', 'question', 'question\'s'], ['teaches', 'teach', 'teaching'],
  ['argue', 'argues', 'arguing'], ['was', 'were', 'be'], ['am', 'is', 'are'], ['will', 'are', 'did'],
];

/** Why the hidden word is the right one, in plain words; one for each entry of GAPS and of GAPS_AFTER. */
export const WHY: string[] = [
  '“My name” là một thứ nên “start” thêm “s”.', 'I luôn đi với “am”.', 'Biển thì ai cũng biết là biển nào, nên dùng “the”.', '“This island” là một hòn đảo nên đi với “is”.',
  'Người viết nói tới đúng bến cảng của đảo này, nên dùng “the”.', 'Chuyện ngày trước: “make” đổi thành “made”.', '“My sister” là một người nên “read” thêm “s”.',
  'Chuyện đã qua: “take” đổi thành “took”.', 'Chuyện đã qua, đi với “I”: “was”.', 'Chuyện đã qua: “want” thêm “ed”.', '“The words” là nhiều từ nên đi với “are”.',
  '“Every word” là từng từ một, nên “make” thêm “s”.', '“have been waiting” = đã và vẫn đang chờ.', 'Sau “for” là từ thêm -ing: “for coming back”.',
];
export const WHY_AFTER: string[] = [
  'Chuyện hôm qua: “bring” đổi thành “brought”.', 'Một ánh đèn, và “light” không bắt đầu bằng a, e, i, o, u, nên dùng “a”.', 'Hai tách nên “cup” thêm “s”.',
  'Chuyện đã qua: “know” đổi thành “knew”.', 'Chuyện đã qua: “say” đổi thành “said”.', '“Enormous” bắt đầu bằng chữ e nên dùng “an”.', '“has started” = đã cho chạy rồi.',
  '“Captain Marlo” là một người nên “pretend” thêm “s”.', '“Many” là nhiều nên “question” thêm “s”.', '“My sister” là một người, nên “teach” thêm “es”.',
  'Sau “we”, từ “argue” giữ nguyên.', 'Chuyện đã qua, nói về một thứ (home): “was”.', 'I luôn đi với “am”.', 'Chuyện sẽ xảy ra nếu bạn ghé: “will find”.',
];
