import type { Chatter, Line } from './types';

// Mỗi dòng là [tiếng Anh, tiếng Việt]. Độ khó theo khu NPC đứng.
const say = (...rows: [string, string][]): Line[] => rows.map(([en, vi]) => ({ en, vi }));

export const CHATTER: Chatter[] = [
  {
    npc: 'n_marlo', // PreA1
    day: say(
      ['Good boat. Old boat.', 'Thuyền tốt. Thuyền cũ.'],
      ['The sea is big.', 'Biển rộng.'],
      ['Sit, young one.', 'Ngồi đi, cháu.'],
      ['One boat, one captain.', 'Một thuyền, một thuyền trưởng.'],
      ['Look. A bird.', 'Nhìn kìa. Con chim.'],
      ['My hat is old.', 'Mũ ta cũ rồi.'],
    ),
    night: say(['No boat now.', 'Giờ không có thuyền.'], ['Go to bed, young one.', 'Đi ngủ đi, cháu.'], ['I do not like nine.', 'Ta không thích số chín.']),
    rain: say(['Rain. Cold rain.', 'Mưa. Mưa lạnh.'], ['Come in the boat.', 'Vào thuyền đi.'], ['The sea is grey.', 'Biển xám.']),
  },
  {
    npc: 'n_pip', // PreA1
    day: say(
      ['Look! A red box!', 'Nhìn! Hộp đỏ!'],
      ['What is it? What is it?', 'Cái gì đó? Cái gì đó?'],
      ['I have a little book.', 'Mình có một quyển sổ nhỏ.'],
      ['Is it a clue?', 'Đó là manh mối hả?'],
      ['I can count to ten!', 'Mình đếm được đến mười!'],
      ['You are my friend.', 'Bạn là bạn của mình.'],
    ),
    night: say(['I see one star.', 'Mình thấy một ngôi sao.'], ['Shh. I am a detective.', 'Suỵt. Mình là thám tử.'], ['The moon is white.', 'Mặt trăng màu trắng.']),
    rain: say(['My book! It is wet!', 'Sổ của mình! Ướt rồi!'], ['Rain, rain, go away!', 'Mưa ơi, đi đi!'], ['Come under the box!', 'Chui xuống dưới hộp đi!']),
  },
  {
    npc: 'n_suri', // PreA1
    day: say(
      ['Fish! Big fish!', 'Cá đây! Cá to!'],
      ['Two fish, five coins!', 'Hai con cá, năm xu!'],
      ['Apples! Red apples!', 'Táo đây! Táo đỏ!'],
      ['Yes, please? What do you want?', 'Mời bạn? Bạn muốn gì?'],
      ['Say "please", and it is cheap!', 'Nói "please" là được rẻ!'],
      ['Thank you! Come again!', 'Cảm ơn! Lại ghé nhé!'],
    ),
    night: say(['No fish now. Goodbye!', 'Hết cá rồi. Tạm biệt!'], ['One, two, three... my coins!', 'Một, hai, ba... xu của tôi!'], ['I am so tired.', 'Tôi mệt quá.']),
    rain: say(['Water, water, everywhere!', 'Nước, nước khắp nơi!'], ['The fish like rain. I do not!', 'Cá thích mưa. Tôi thì không!'], ['My hair is wet!', 'Tóc tôi ướt rồi!']),
  },
  {
    npc: 'n_nana', // A1
    day: say(
      ['Are you hungry, dear?', 'Con đói không?'],
      ['The soup is nearly ready.', 'Súp sắp xong rồi.'],
      ['Where is my... my spoon?', 'Cái... cái thìa của bà đâu?'],
      ['Sit down and have some tea.', 'Ngồi xuống uống chút trà.'],
      ['I like to see happy faces.', 'Bà thích thấy những gương mặt vui.'],
      ['You walk too much. Eat something.', 'Con đi nhiều quá. Ăn gì đi.'],
    ),
    night: say(['It is late, dear. Go and sleep.', 'Muộn rồi con. Đi ngủ đi.'], ['I always leave one lamp on.', 'Bà luôn để một ngọn đèn.'], ['This smell... I remember a little girl.', 'Mùi này... bà nhớ một cô bé.']),
    rain: say(['Come in! You are all wet.', 'Vào đây! Con ướt hết rồi.'], ['Rainy days are soup days.', 'Ngày mưa là ngày ăn súp.'], ['Do you have a hat, dear?', 'Con có mũ không?']),
  },
  {
    npc: 'n_rosa', // A1-A2
    day: say(
      ['The cows are hungry again.', 'Đàn bò lại đói rồi.'],
      ['Can you carry this bucket?', 'Bạn xách cái xô này được không?'],
      ['Carrots do not grow by talking.', 'Cà rốt không lớn nhờ nói chuyện.'],
      ['Close the gate behind you.', 'Đi qua nhớ đóng cổng.'],
      ['That sheep is clever. Too clever.', 'Con cừu đó khôn. Khôn quá.'],
      ['I got up before the sun.', 'Tôi dậy trước cả mặt trời.'],
    ),
    night: say(['The animals are asleep. Be quiet.', 'Vật nuôi ngủ rồi. Khẽ thôi.'], ['I heard something in the barn.', 'Tôi nghe có gì trong kho.'], ['I talk to the horse at night. Do not laugh.', 'Đêm tôi hay nói với con ngựa. Đừng cười.']),
    rain: say(['Good. The plants need water.', 'Tốt. Cây đang cần nước.'], ['Help me get the ducks in. No, they are fine.', 'Giúp tôi lùa vịt. Thôi, chúng ổn.'], ['My boots are full of mud.', 'Ủng tôi đầy bùn.']),
  },
  {
    npc: 'n_fern', // A2-B1
    day: say(
      ['Walk slowly and you will see more.', 'Đi chậm thì thấy được nhiều hơn.'],
      ['A deer passed here this morning.', 'Sáng nay có một con hươu đi qua.'],
      ['Every footprint tells a story.', 'Mỗi dấu chân kể một câu chuyện.'],
      ['I have been watching that fox for a week.', 'Tôi theo dõi con cáo đó cả tuần rồi.'],
      ['Do not believe it until you find a trace.', 'Chưa thấy dấu vết thì đừng tin.'],
      ['Here is a riddle: what grows when you take from it?', 'Đố nhé: cái gì càng lấy đi càng lớn?'],
    ),
    night: say(['The owl knows more than it says.', 'Con cú biết nhiều hơn nó nói.'], ['Stay near the fire.', 'Ở gần lửa thôi.'], ['Someone used to wait on that bridge.', 'Từng có người đợi trên cây cầu đó.']),
    rain: say(['Rain washes footprints away. Hurry.', 'Mưa xoá dấu chân. Nhanh lên.'], ['Listen to the leaves.', 'Nghe tiếng lá đi.'], ['The mushrooms will be happy.', 'Lũ nấm sẽ vui lắm.']),
  },
  {
    npc: 'n_quill', // B1
    day: say(
      ['Have you returned all your books?', 'Bạn đã trả hết sách chưa?'],
      ['It is "fewer" pages, not "less". Forgive me.', 'Phải là "fewer", không phải "less". Xin lỗi nhé.'],
      ['Some of these pages have been blank for years.', 'Vài trang ở đây trắng đã nhiều năm.'],
      ['If you find a lost page, please bring it to me.', 'Thấy trang sách lạc thì mang cho tôi nhé.'],
      ['Although I love silence, this one frightens me.', 'Dù thích yên tĩnh, sự im lặng này làm tôi sợ.'],
      ['A dictionary is excellent company.', 'Từ điển là bạn đồng hành tuyệt vời.'],
    ),
    night: say(['The library closed an hour ago.', 'Thư viện đóng cửa một tiếng rồi.'], ['I read aloud so the words stay.', 'Tôi đọc to để chữ ở lại.'], ['Did you hear a page turn?', 'Bạn có nghe tiếng lật trang không?']),
    rain: say(['Please do not drip on the books.', 'Xin đừng để nước nhỏ lên sách.'], ['Damp paper is my worst enemy.', 'Giấy ẩm là kẻ thù lớn nhất của tôi.'], ['Perfect weather for a long novel.', 'Thời tiết tuyệt cho một tiểu thuyết dài.']),
  },
  {
    npc: 'n_odile', // B2
    day: say(
      ['The council meets on Thursday, weather permitting.', 'Hội đồng họp thứ Năm, nếu thời tiết cho phép.'],
      ['I would rather not alarm anyone.', 'Tôi không muốn làm ai hoảng.'],
      ['Bring me evidence, not rumours.', 'Mang bằng chứng cho tôi, đừng mang tin đồn.'],
      ['Our budget does not stretch to miracles.', 'Ngân sách của ta không đủ cho phép màu.'],
      ['I will look into it, I promise.', 'Tôi sẽ xem xét, tôi hứa.'],
      ['Every decision has a consequence.', 'Quyết định nào cũng có hậu quả.'],
    ),
    night: say(['I should have gone home hours ago.', 'Đáng lẽ tôi phải về từ mấy tiếng trước.'], ['Some files are better read after dark.', 'Có hồ sơ nên đọc khi trời tối.'], ['Did I do the right thing by sealing it?', 'Niêm phong nó có đúng không nhỉ?']),
    rain: say(['The drains had better hold this time.', 'Lần này cống phải chịu được đấy.'], ['Residents will complain, whatever the weather.', 'Thời tiết nào dân cũng phàn nàn.'], ['Do share my umbrella.', 'Che chung ô với tôi đi.']),
  },
  {
    npc: 'n_bram', // B2
    day: say(
      ['I told you, it is not broken.', 'Đã bảo là nó không hỏng.'],
      ['Mind the gears. They bite.', 'Coi chừng bánh răng. Chúng cắn đấy.'],
      ['A clock can be stopped. Time cannot.', 'Đồng hồ dừng được. Thời gian thì không.'],
      ['If you have nothing to fix, move along.', 'Không có gì cần sửa thì đi đi.'],
      ['I used to like visitors.', 'Tôi từng thích có khách.'],
      ['Hand me that spring. Gently!', 'Đưa cái lò xo đây. Nhẹ thôi!'],
    ),
    night: say(['I still hear that horn.', 'Tôi vẫn nghe tiếng còi ấy.'], ['Sleep is for people with quiet minds.', 'Giấc ngủ dành cho người lòng yên.'], ['Had I only said yes...', 'Giá mà tôi gật đầu...']),
    rain: say(['Damp ruins good brass.', 'Ẩm làm hỏng đồng tốt.'], ['It was not raining that night.', 'Đêm đó trời không mưa.'], ['Shut the door before the wheels rust.', 'Đóng cửa trước khi bánh răng rỉ.']),
  },
  {
    npc: 'n_ione', // C1
    day: say(
      ['I used to talk without weighing anything.', 'Ta từng nói mà chẳng cân nhắc gì.'],
      ['Few visitors climb this far, and fewer stay.', 'Ít ai leo đến tận đây, ở lại càng ít.'],
      ['The sea keeps no record; I keep a meticulous one.', 'Biển không ghi chép gì; còn ta ghi rất tỉ mỉ.'],
      ['Say what you mean, or spare us both.', 'Nói điều bạn nghĩ, không thì tha cho cả hai.'],
      ['Some apologies grow heavier the longer you carry them.', 'Có những lời xin lỗi mang càng lâu càng nặng.'],
      ['Do not mistake my silence for indifference.', 'Đừng tưởng ta im lặng là ta dửng dưng.'],
    ),
    night: say(['This is when the light ought to be turning.', 'Giờ này lẽ ra đèn đang quay.'], ['I still count the ships that are not there.', 'Ta vẫn đếm những con tàu không có ở đó.'], ['Were she to return, would I know what to say?', 'Nếu nó trở về, ta có biết nói gì không?']),
    rain: say(['Rain at least has the decency to make a noise.', 'Ít ra mưa còn biết phát ra tiếng.'], ['On nights like this, a lamp saves lives.', 'Những đêm thế này, một ngọn đèn cứu người.'], ['Come inside. I will not ask twice.', 'Vào đi. Ta không mời lần hai đâu.']),
  },
];
