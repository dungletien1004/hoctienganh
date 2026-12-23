/**
 * One small card before a beginner's first question about a grammar point. A point with several forms is cut into
 * parts, and only the part about to be asked is shown. No example repeats a question.
 */
import type { Drill, Line } from './types';

export interface Pattern { rule: string; examples: Line[] }
/** `when`: which filled-in sentences the part is for */
interface Part extends Pattern { when: RegExp }

const card = (rule: string, ...examples: [string, string][]): Pattern => ({ rule, examples: examples.map(([en, vi]) => ({ en, vi })) });
const part = (when: RegExp, rule: string, ...examples: [string, string][]): Part => ({ when, ...card(rule, ...examples) });

const PARTS: Record<string, Part[]> = {
  'be-present': [
    part(/^I /, 'I đi với "am".', ['I am ready.', 'Tôi sẵn sàng rồi.'], ['I am a farmer.', 'Tôi là nông dân.']),
    part(/^You /, 'You đi với "are".', ['You are kind.', 'Bạn tốt bụng.'], ['You are here!', 'Bạn đây rồi!']),
    part(/^It /, 'It đi với "is".', ['It is a hat.', 'Đó là một cái mũ.'], ['It is big.', 'Nó to.']),
    part(/^He /, 'He đi với "is".', ['He is a farmer.', 'Ông ấy là nông dân.'], ['He is here.', 'Anh ấy ở đây.']),
    part(/^She /, 'She đi với "is".', ['She is a nurse.', 'Cô ấy là y tá.'], ['She is here.', 'Cô ấy ở đây.']),
    part(/^(We|They) /, 'We, they (nhiều người, nhiều vật) đi với "are".', ['We are at home.', 'Chúng tôi ở nhà.'], ['They are birds.', 'Chúng là chim.']),
  ],
  article: [
    part(/\bthe\b/, 'Chỉ có một, ai cũng biết là cái nào, thì dùng "the".', ['the moon', 'mặt trăng'], ['the sea', 'biển']),
    part(/\ban\b/, '"an" đứng trước từ bắt đầu bằng a, e, i, o, u.', ['an umbrella', 'một cái ô'], ['an old man', 'một ông cụ']),
    part(/\ba\b/, '"a" = một. Từ sau nó không bắt đầu bằng a, e, i, o, u.', ['a pencil', 'một cái bút chì'], ['a big egg', 'một quả trứng to']),
  ],
  plural: [part(/./, 'Từ hai trở lên thì thêm "s" vào tên đồ vật.', ['one dog, two dogs', 'một con chó, hai con chó'], ['one cup, five cups', 'một cái cốc, năm cái cốc'])],
  possessive: [
    part(/\bMy\b/, 'my = của tôi, đứng trước tên đồ vật.', ['my bag', 'túi của tôi'], ['my house', 'nhà của tôi']),
    part(/\byour\b/, 'your = của bạn, đứng trước tên đồ vật.', ['your hat', 'mũ của bạn'], ['your house', 'nhà của bạn']),
  ],
  demonstrative: [
    part(/^This\b/, 'this = cái này, một vật ở gần.', ['This is my pen.', 'Đây là bút của tôi.']),
    part(/^That\b/, 'that = cái kia, một vật ở xa.', ['That is a hill.', 'Kia là một ngọn đồi.']),
    part(/^These\b/, 'these = những cái này, nhiều vật ở gần.', ['These are my books.', 'Đây là những quyển sách của tôi.']),
  ],
  'question-word': [
    part(/^What\b/, 'What = gì, cái gì.', ['What is this?', 'Đây là cái gì?'], ['What day is it?', 'Hôm nay là thứ mấy?']),
    part(/^Who\b/, 'Who = ai.', ['Who is that girl?', 'Cô bé kia là ai?']),
    part(/^Where\b/, 'Where = ở đâu.', ['Where is Momo?', 'Momo ở đâu?']),
    part(/^When\b/, 'When = khi nào.', ['When is lunch?', 'Khi nào ăn trưa?']),
    part(/^How\b/, 'How = thế nào.', ['How is your mum?', 'Mẹ bạn khoẻ không?']),
  ],
  imperative: [
    part(/^Don't\b/, 'Don\'t + việc đó = đừng làm.', ['Don\'t touch it.', 'Đừng chạm vào.'], ['Don\'t go.', 'Đừng đi.']),
    part(/^Let's\b/, 'Let\'s + việc đó = mình cùng làm nhé.', ['Let\'s sing.', 'Mình hát nào.'], ['Let\'s eat.', 'Mình ăn thôi.']),
    part(/./, 'Nhờ ai làm gì: nói thẳng việc đó, không thêm s hay -ing.', ['Sit here, please.', 'Mời ngồi đây.'], ['Look at me.', 'Nhìn tôi này.']),
  ],
  'preposition-place': [
    part(/ in the /, 'in = ở trong.', ['a fish in the sea', 'một con cá ở trong biển'], ['a key in my bag', 'chìa khoá ở trong túi tôi']),
    part(/ on the /, 'on = ở trên.', ['a hat on your head', 'cái mũ ở trên đầu bạn'], ['a bird on the roof', 'con chim ở trên mái nhà']),
    part(/ under the /, 'under = ở dưới.', ['a shoe under the bed', 'chiếc giày ở dưới giường'], ['a cat under the table', 'con mèo ở dưới bàn']),
  ],
  like: [part(/./, 'I like … = Tôi thích … Từ "like" giữ nguyên.', ['I like milk.', 'Tôi thích sữa.'], ['I like music.', 'Tôi thích âm nhạc.'])],
  'colour-order': [part(/./, 'Tiếng Anh nói màu trước, đồ vật sau.', ['a green door', 'một cánh cửa màu xanh lá'], ['a yellow bird', 'một con chim màu vàng'])],
  'be-question': [part(/./, 'Khi hỏi, đưa am, is, are lên đầu câu.', ['Are you ready?', 'Bạn sẵn sàng chưa?'], ['Is she here?', 'Cô ấy có ở đây không?'])],
  'be-negative': [part(/./, 'Nói "không phải": it is → it isn\'t.', ['It isn\'t my hat.', 'Đó không phải mũ của tôi.'], ['It isn\'t cold.', 'Trời không lạnh.'])],
  pronoun: [
    part(/\. He\b/, 'he = anh ấy, cậu ấy, ông ấy.', ['Tom is here. He is tall.', 'Tom ở đây. Anh ấy cao.']),
    part(/\. She\b/, 'she = cô ấy, chị ấy, bà ấy.', ['Anna is here. She is tall.', 'Anna ở đây. Cô ấy cao.']),
    part(/\. They\b/, 'they = họ, chúng: từ hai trở lên.', ['The pens are new. They are blue.', 'Mấy cái bút còn mới. Chúng màu xanh dương.']),
  ],
  can: [
    part(/^Can\b/, 'Can I …? = Cho tôi … được không?', ['Can I sit here?', 'Tôi ngồi đây được không?'], ['Can I have some tea?', 'Cho tôi ít trà được không?']),
    part(/can't/, 'can\'t = không làm được.', ['I can\'t fly.', 'Tôi không bay được.'], ['She can\'t come.', 'Cô ấy không đến được.']),
    part(/./, 'can + việc làm = biết làm, làm được. Từ đứng sau giữ nguyên.', ['She can sing.', 'Cô ấy biết hát.'], ['Birds can fly.', 'Chim biết bay.']),
  ],
  'present-simple': [
    part(/^(We|My parents) /, 'Với I, you, we, they: từ chỉ việc làm giữ nguyên.', ['They play football.', 'Họ chơi bóng đá.'], ['We eat rice.', 'Chúng tôi ăn cơm.']),
    part(/./, 'Một người làm việc đó hằng ngày: thêm "s" hoặc "es".', ['He plays football.', 'Anh ấy chơi bóng đá.'], ['She watches birds.', 'Cô ấy ngắm chim.']),
  ],
  'present-simple-neg': [
    part(/doesn't/, 'Một người không làm gì: doesn\'t.', ['He doesn\'t swim.', 'Anh ấy không bơi.'], ['She doesn\'t eat meat.', 'Cô ấy không ăn thịt.']),
    part(/./, 'I, you, we, they không làm gì: don\'t.', ['We don\'t swim.', 'Chúng tôi không bơi.'], ['I don\'t know.', 'Tôi không biết.']),
  ],
  'present-simple-q': [
    part(/\bdoes\b/i, 'Hỏi về một người: Does.', ['Does she read?', 'Cô ấy có đọc sách không?'], ['Where does he live?', 'Anh ấy sống ở đâu?']),
    part(/./, 'Hỏi you, we, they: Do.', ['Do they work here?', 'Họ có làm ở đây không?'], ['Do you want tea?', 'Bạn muốn uống trà không?']),
  ],
  'there-is': [
    part(/^Is there/, 'Is there …? = Có … không?', ['Is there a shop?', 'Có cửa hàng nào không?']),
    part(/aren't/, 'There aren\'t any … = Không có … nào.', ['There aren\'t any birds.', 'Không có con chim nào.']),
    part(/^There are\b/, 'There are = có, nhiều vật.', ['There are two chairs.', 'Có hai cái ghế.']),
    part(/./, 'There is = có, một vật.', ['There is a bird.', 'Có một con chim.']),
  ],
  'some-any': [
    part(/\bsome\b/, 'some = một ít, khi có hoặc khi xin.', ['I have some rice.', 'Tôi có một ít cơm.'], ['Can I have some tea?', 'Cho tôi ít trà được không?']),
    part(/n't/, 'Câu có "không" thì dùng any.', ['I don\'t have any rice.', 'Tôi không có chút cơm nào.']),
    part(/./, 'Hỏi có … nào không thì dùng any.', ['Do you have any bread?', 'Bạn có bánh mì không?']),
  ],
  'how-many': [part(/./, 'How many = bao nhiêu, với thứ đếm được từng cái.', ['How many books?', 'Bao nhiêu quyển sách?'])],
  'how-much': [part(/./, 'How much = bao nhiêu tiền.', ['How much is the bag?', 'Cái túi bao nhiêu tiền?'])],
  'present-continuous': [part(/./, 'Đang xảy ra: am, is, are + từ thêm -ing.', ['I am cooking.', 'Tôi đang nấu ăn.'], ['They are singing.', 'Họ đang hát.'])],
  'object-pronoun': [
    part(/\bhim\b/, 'Người được nhắc tới sau việc làm: he → him.', ['Help him.', 'Giúp anh ấy đi.']),
    part(/\bthem\b/, 'Nhiều vật được nhắc tới sau việc làm: they → them.', ['I can hear them.', 'Tôi nghe thấy chúng.']),
    part(/\bme\b/, 'Sau việc làm, I đổi thành me.', ['Help me.', 'Giúp tôi với.']),
  ],
  'possessive-s': [part(/./, 'Của ai: thêm \'s sau tên người.', ['Anna\'s cat', 'con mèo của Anna'], ['my dad\'s car', 'xe của bố tôi'])],
  'preposition-time': [
    part(/\bat\b/, 'at + mấy giờ.', ['at six', 'lúc sáu giờ']),
    part(/\bon\b/, 'on + thứ mấy.', ['on Monday', 'vào thứ Hai']),
    part(/the morning/, 'in + buổi trong ngày.', ['in the evening', 'vào buổi tối']),
    part(/./, 'in + tháng.', ['in July', 'vào tháng Bảy']),
  ],
  adjective: [part(/./, 'a + thế nào + vật gì: "to", "nhỏ" đứng trước.', ['a big house', 'một ngôi nhà to'], ['an old tree', 'một cái cây già'])],
  'want-to': [part(/./, 'want to + việc làm = muốn làm gì.', ['I want to sleep.', 'Tôi muốn ngủ.'])],
  'would-like': [part(/./, 'Would you like …? = Bạn dùng … nhé? (mời lịch sự)', ['Would you like a drink?', 'Bạn uống gì nhé?'])],
  conjunction: [
    part(/, so /, 'so = nên.', ['It rains, so we stay in.', 'Trời mưa nên chúng tôi ở nhà.']),
    part(/, but /, 'but = nhưng.', ['It is small but heavy.', 'Nó nhỏ nhưng nặng.']),
    part(/ or /, 'or = hay là.', ['Red or blue?', 'Đỏ hay xanh dương?']),
  ],
  'possessive-adj': [
    part(/\bher\b/, 'her = của cô ấy.', ['her bag', 'túi của cô ấy']),
    part(/\bits\b/, 'its = của nó.', ['The cat likes its box.', 'Con mèo thích cái hộp của nó.']),
  ],
  'like-ing': [part(/./, 'like + từ thêm -ing = thích làm gì.', ['He likes reading.', 'Anh ấy thích đọc sách.'])],
};

/** The card for the very form this question asks about; none for points that need no card. */
export const patternFor = (d: Drill): Pattern | undefined => PARTS[d.point]?.find((p) => p.when.test(d.prompt.replace(/_+/, d.answer)));

/** The cards met through these questions, each once, for reading again. */
export const patternsMet = (drills: readonly Drill[]): Pattern[] => [...new Set(drills.map(patternFor))].filter((p): p is Pattern => !!p);
