/** Wren's letter: one more sentence can be read on each day the player visits the island. */
import type { Line } from './types';

const l = (en: string, vi: string): Line => ({ en, vi });

export const LETTER: Line[] = [
  l('Hello, my friend.', 'Chào bạn của tôi.'),
  l('My name is Wren.', 'Tên tôi là Wren.'),
  l('I like the sea and honey cake.', 'Tôi thích biển và bánh mật ong.'),
  l('This island is my home.', 'Hòn đảo này là nhà của tôi.'),
  l('In the morning, I walk to the harbor.', 'Buổi sáng, tôi đi bộ ra bến cảng.'),
  l('Nana makes tea for me every day.', 'Ngày nào bà Nana cũng pha trà cho tôi.'),
  l('My sister reads many books.', 'Chị tôi đọc rất nhiều sách.'),
  l('One night, the fog came to the village.', 'Một đêm nọ, sương mù tràn vào làng.'),
  l('People forgot the names of things.', 'Mọi người quên mất tên của đồ vật.'),
  l('I wanted to help them, but I was afraid.', 'Tôi muốn giúp họ, nhưng tôi sợ.'),
  l('If you can read this, the words are coming back.', 'Nếu bạn đọc được dòng này, thì các từ đang trở lại.'),
  l('Every word you learn makes the island a little brighter.', 'Mỗi từ bạn học làm hòn đảo sáng thêm một chút.'),
  l('I have been waiting for someone who does not give up.', 'Tôi đã chờ một người không bỏ cuộc.'),
  l('Thank you for coming back, day after day.', 'Cảm ơn bạn đã quay lại, hết ngày này qua ngày khác.'),
];
