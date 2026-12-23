import type { Level } from './types';

/** Biển hiệu bị Sương làm hỏng: mỗi biển có đúng một lỗi người Việt hay mắc. */
export interface Sign {
  id: string;
  level: Level;
  wrong: string;
  options: string[];
  answer: number;
  vi: string;
  explainVi: string;
  point: string; // trùng `point` của Drill
}

// [point, biển hỏng, câu đúng, nhiễu 1, nhiễu 2, nghĩa câu đúng, giải thích]
type Row = [string, string, string, string, string, string, string];

const PRE_A1: Row[] = [
  ['article', 'This is boat.', 'This is a boat.', 'This is an boat.', 'These is a boat.', 'Đây là một chiếc thuyền.', 'Nói về một vật thì phải có "a" đứng trước: a boat = một chiếc thuyền.'],
  ['article', 'I have a apple.', 'I have an apple.', 'I have apple.', 'I has an apple.', 'Tôi có một quả táo.', '"Apple" bắt đầu bằng chữ a nên dùng "an".'],
  ['plural', 'Two cat here.', 'Two cats here.', 'Two cat are here.', 'Two cat\'s here.', 'Ở đây có hai con mèo.', 'Từ hai trở lên thì thêm "s": two cats.'],
  ['plural', 'We sell five egg.', 'We sell five eggs.', 'We sell five egg\'s.', 'We sell five of egg.', 'Chúng tôi bán năm quả trứng.', 'Từ hai trở lên thì thêm "s": five eggs.'],
  ['be-present', 'The sea blue.', 'The sea is blue.', 'The sea are blue.', 'The sea be blue.', 'Biển màu xanh dương.', 'Tiếng Việt nói "biển xanh", tiếng Anh phải thêm "is": the sea is blue.'],
  ['be-present', 'I happy to see you!', 'I am happy to see you!', 'I is happy to see you!', 'I are happy to see you!', 'Tôi vui được gặp bạn!', 'I đi với "am", và không được bỏ "am".'],
  ['colour-order', 'A boat red for you.', 'A red boat for you.', 'Red a boat for you.', 'A boat of red for you.', 'Một chiếc thuyền đỏ cho bạn.', 'Tiếng Anh nói màu trước, đồ vật sau: a red boat.'],
  ['possessive', 'This is I bag.', 'This is my bag.', 'This is me bag.', 'This is mine bag.', 'Đây là túi của tôi.', '"Của tôi" là "my": my bag = túi của tôi.'],
  ['preposition-place', 'Welcome in Echo Isle!', 'Welcome to Echo Isle!', 'Welcome at Echo Isle!', 'Welcome on Echo Isle!', 'Chào mừng đến đảo Echo!', '"Chào mừng đến" luôn nói là "welcome to".'],
  ['imperative', 'Please closes the door.', 'Please close the door.', 'Please closing the door.', 'Please to close the door.', 'Làm ơn đóng cửa.', 'Nhờ ai làm gì thì nói thẳng việc đó: "close", không thêm s hay -ing.'],
];

const A1: Row[] = [
  ['present-simple', 'Nana make good soup.', 'Nana makes good soup.', 'Nana making good soup.', 'Nana is make good soup.', 'Bà Nana nấu súp ngon.', 'Nana là một người, làm việc này hằng ngày, nên "make" thêm "s".'],
  ['present-simple', 'The shop open at nine.', 'The shop opens at nine.', 'The shop opening at nine.', 'The shop is opens at nine.', 'Cửa hàng mở lúc chín giờ.', '"The shop" là một cửa hàng, nên "open" thêm "s".'],
  ['present-simple', 'The ferry leave every morning.', 'The ferry leaves every morning.', 'The ferry leaving every morning.', 'The ferry is leave every morning.', 'Phà rời bến mỗi sáng.', '"The ferry" là một chiếc phà, nên "leave" thêm "s".'],
  ['article', 'My mother is teacher.', 'My mother is a teacher.', 'My mother is an teacher.', 'My mother a is teacher.', 'Mẹ tôi là giáo viên.', 'Nói ai làm nghề gì thì cần "a" hoặc "an": a teacher.'],
  ['there-is', 'Have a café near here.', 'There is a café near here.', 'It has a café near here.', 'There has a café near here.', 'Gần đây có một quán cà phê.', '"Có" một nơi ở đâu đó là "there is", không phải "have".'],
  ['there-is', 'There is many apples.', 'There are many apples.', 'There have many apples.', 'There be many apples.', 'Có nhiều táo.', 'Nhiều quả táo nên dùng "there are".'],
  ['adjective', 'We have a dog small.', 'We have a small dog.', 'We have small a dog.', 'We have a dog is small.', 'Chúng tôi có một con chó nhỏ.', 'Tiếng Anh nói "nhỏ" trước, "chó" sau: a small dog.'],
  ['preposition-time', 'Closed in Sunday.', 'Closed on Sunday.', 'Closed at Sunday.', 'Closed of Sunday.', 'Chủ nhật đóng cửa.', 'Thứ mấy thì dùng "on": on Sunday.'],
  ['preposition-time', 'Market opens on six o\'clock.', 'Market opens at six o\'clock.', 'Market opens in six o\'clock.', 'Market opens to six o\'clock.', 'Chợ mở lúc sáu giờ.', 'Mấy giờ thì dùng "at": at six o\'clock.'],
  ['can', 'Children can to play here.', 'Children can play here.', 'Children can playing here.', 'Children can plays here.', 'Trẻ em được chơi ở đây.', 'Sau "can", từ chỉ việc làm giữ nguyên, không có "to": can play.'],
  ['present-continuous', 'Quiet! The baby sleeping.', 'Quiet! The baby is sleeping.', 'Quiet! The baby are sleeping.', 'Quiet! The baby is sleep.', 'Yên lặng! Em bé đang ngủ.', 'Đang ngủ là "is" + sleeping. Không được bỏ "is".'],
  ['want-to', 'Do you want buy fresh fish?', 'Do you want to buy fresh fish?', 'Do you want buying fresh fish?', 'Do you want for buy fresh fish?', 'Bạn muốn mua cá tươi không?', 'Sau "want" phải có "to": want to buy = muốn mua.'],
];

const A2: Row[] = [
  ['past-simple', 'Yesterday we close early.', 'Yesterday we closed early.', 'Yesterday we closing early.', 'Yesterday we are closed early.', 'Hôm qua chúng tôi đóng cửa sớm.', 'Có "yesterday" thì dùng quá khứ: "closed".'],
  ['past-irregular', 'Last night a fox eat our eggs.', 'Last night a fox ate our eggs.', 'Last night a fox eated our eggs.', 'Last night a fox eaten our eggs.', 'Đêm qua một con cáo ăn trứng của chúng tôi.', 'Quá khứ của "eat" là "ate".'],
  ['past-irregular', 'I lose my cat last Monday.', 'I lost my cat last Monday.', 'I losed my cat last Monday.', 'I losing my cat last Monday.', 'Tôi lạc mất mèo hôm thứ Hai tuần trước.', 'Quá khứ của "lose" là "lost".'],
  ['past-simple-neg', 'We didn\'t found the key.', 'We didn\'t find the key.', 'We didn\'t finding the key.', 'We don\'t found the key.', 'Chúng tôi đã không tìm thấy chìa khoá.', 'Sau "didn\'t" dùng động từ nguyên mẫu.'],
  ['comparative', 'Our fish is more fresh than theirs.', 'Our fish is fresher than theirs.', 'Our fish is freshest than theirs.', 'Our fish is more fresher than theirs.', 'Cá của chúng tôi tươi hơn của họ.', 'Tính từ ngắn so sánh hơn thêm "er".'],
  ['superlative', 'The most old tree on the island.', 'The oldest tree on the island.', 'The older tree on the island.', 'The most oldest tree on the island.', 'Cái cây già nhất đảo.', '"Old" so sánh nhất là "the oldest".'],
  ['adverb', 'Please walk careful on the bridge.', 'Please walk carefully on the bridge.', 'Please walk care on the bridge.', 'Please walk with careful on the bridge.', 'Xin đi cẩn thận trên cầu.', 'Bổ nghĩa cho động từ "walk" cần trạng từ "carefully".'],
  ['must', 'You must to close the gate.', 'You must close the gate.', 'You must closing the gate.', 'You must closes the gate.', 'Bạn phải đóng cổng.', 'Sau "must" không có "to".'],
  ['countable', 'How many money is the ticket?', 'How much money is the ticket?', 'How many moneys is the ticket?', 'How much moneys is the ticket?', 'Vé hết bao nhiêu tiền?', '"Money" không đếm được: "how much".'],
  ['gerund-like', 'Do you enjoy to swim? Join us!', 'Do you enjoy swimming? Join us!', 'Do you enjoy swim? Join us!', 'Do you enjoy for swim? Join us!', 'Bạn thích bơi không? Tham gia nhé!', 'Sau "enjoy" là V-ing.'],
  ['preposition-move', 'No jumping into the pond from of the bridge.', 'No jumping into the pond from the bridge.', 'No jumping at the pond from the bridge.', 'No jumping into the pond since the bridge.', 'Cấm nhảy từ cầu xuống ao.', 'Chuyển động vào trong dùng "into", xuất phát từ đâu dùng "from".'],
  ['too-enough', 'This water is not enough clean to drink.', 'This water is not clean enough to drink.', 'This water is not too clean enough to drink.', 'This water is not clean to enough drink.', 'Nước này không đủ sạch để uống.', '"Enough" đứng sau tính từ.'],
];

const B1: Row[] = [
  ['present-perfect', 'The library is closed since Monday.', 'The library has been closed since Monday.', 'The library was being closed since Monday.', 'The library has being closed since Monday.', 'Thư viện đóng cửa từ thứ Hai.', '"Since" + việc còn tiếp diễn: has been.'],
  ['passive-present', 'Dogs are not allow in the library.', 'Dogs are not allowed in the library.', 'Dogs are not allowing in the library.', 'Dogs do not allowed in the library.', 'Không được mang chó vào thư viện.', 'Bị động: be + quá khứ phân từ "allowed".'],
  ['passive-past', 'This statue was build in 1850.', 'This statue was built in 1850.', 'This statue has built in 1850.', 'This statue is build in 1850.', 'Bức tượng này được dựng năm 1850.', 'Bị động quá khứ: was + quá khứ phân từ "built".'],
  ['relative', 'A reward for the person which finds my ring.', 'A reward for the person who finds my ring.', 'A reward for the person whose finds my ring.', 'A reward for the person where finds my ring.', 'Hậu tạ người nào tìm được nhẫn của tôi.', 'Chỉ người thì dùng "who".'],
  ['used-to', 'This house use to be a school.', 'This house used to be a school.', 'This house was use to be a school.', 'This house used to being a school.', 'Ngôi nhà này từng là trường học.', 'Câu khẳng định viết "used to".'],
  ['gerund-infinitive', 'Please avoid to feed the gulls.', 'Please avoid feeding the gulls.', 'Please avoid feed the gulls.', 'Please avoid for feeding the gulls.', 'Xin đừng cho mòng biển ăn.', 'Sau "avoid" là V-ing.'],
  ['indirect-question', 'Ask inside where is the key.', 'Ask inside where the key is.', 'Ask inside where does the key is.', 'Ask inside where is being the key.', 'Vào trong hỏi xem chìa khoá ở đâu.', 'Câu hỏi gián tiếp không đảo "is".'],
  ['although', 'Although it rains, but the market stays open.', 'Although it rains, the market stays open.', 'Despite it rains, the market stays open.', 'Although of the rain, the market stays open.', 'Dù trời mưa, chợ vẫn mở.', 'Đã có "although" thì không dùng thêm "but".'],
];

const B2: Row[] = [
  ['despite', 'Despite of the fog, the ferry will run.', 'Despite the fog, the ferry will run.', 'In spite the fog, the ferry will run.', 'Although of the fog, the ferry will run.', 'Dù có sương, phà vẫn chạy.', '"Despite" không đi với "of".'],
  ['third-conditional', 'If we had known, we would helped.', 'If we had known, we would have helped.', 'If we had known, we will have helped.', 'If we would know, we would have helped.', 'Nếu biết, chúng tôi đã giúp.', 'Loại 3: would have + quá khứ phân từ.'],
  ['causative', 'Have your boat paint here.', 'Have your boat painted here.', 'Have your boat to paint here.', 'Have painted your boat by here.', 'Sơn thuyền của bạn tại đây.', '"Have + vật + V3": nhờ người khác làm.'],
  ['so-such', 'It is so a lovely day for a lantern walk.', 'It is such a lovely day for a lantern walk.', 'It is too a lovely day for a lantern walk.', 'It is such lovely a day for a lantern walk.', 'Một ngày thật đẹp để đi dạo đèn lồng.', 'Trước "a + tính từ + danh từ" dùng "such".'],
  ['passive-report', 'The bridge is said be unsafe.', 'The bridge is said to be unsafe.', 'The bridge is said being unsafe.', 'The bridge is saying to be unsafe.', 'Nghe nói cây cầu không an toàn.', '"Is said to + V".'],
  ['non-defining-relative', 'The clock tower, that is closed, will reopen soon.', 'The clock tower, which is closed, will reopen soon.', 'The clock tower, what is closed, will reopen soon.', 'The clock tower, who is closed, will reopen soon.', 'Tháp đồng hồ, hiện đang đóng, sẽ sớm mở lại.', 'Sau dấu phẩy dùng "which", không dùng "that".'],
];

const build = (level: Level, rows: Row[]): Sign[] =>
  rows.map(([point, wrong, right, d1, d2, vi, explainVi], i) => {
    const answer = i % 3;
    const options = [d1, d2];
    options.splice(answer, 0, right);
    return { id: `s_${level.toLowerCase()}_${String(i + 1).padStart(2, '0')}`, level, wrong, options, answer, vi, explainVi, point };
  });

// Chỉ thêm biển mới vào CUỐI mỗi cấp để id cũ không đổi.
export const SIGNS: Sign[] = [
  ...build('PreA1', PRE_A1),
  ...build('A1', A1),
  ...build('A2', A2),
  ...build('B1', B1),
  ...build('B2', B2),
];
