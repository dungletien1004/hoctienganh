/** Wren's letter: one more sentence can be read on each day the player visits the island. */
import type { Line } from './types';

const l = (en: string, vi: string): Line => ({ en, vi });

export const LETTER: Line[] = [
  l('Hello, my friend. My name starts with W.', 'Chào bạn của tôi. Tên tôi bắt đầu bằng chữ W.'),
  l('I am far away from you now.', 'Bây giờ tôi đang ở rất xa bạn.'),
  l('I like the sea and honey cake.', 'Tôi thích biển và bánh mật ong.'),
  l('This island is my home.', 'Hòn đảo này là nhà của tôi.'),
  l('Every morning, I think about the harbor.', 'Sáng nào tôi cũng nghĩ về bến cảng.'),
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
  ['starts', 'start', 'starting'], ['am', 'is', 'are'], ['the', 'a', 'an'],
  ['is', 'are', 'am'], ['the', 'a', 'an'], ['made', 'make', 'makes'], ['reads', 'read', 'reading'],
  ['took', 'take', 'taken'], ['was', 'am', 'were'], ['wanted', 'want', 'wants'], ['are', 'is', 'am'],
  ['makes', 'make', 'making'], ['been', 'be', 'being'], ['coming', 'come', 'came'],
];
