import type { Line, Quest, Step } from './types';

const l = (en: string, vi: string): Line => ({ en, vi });
type Order = Extract<Step, { type: 'serve' }>['orders'][number];
const order = (en: string, vi: string, ...items: [string, number][]): Order => ({
  say: l(en, vi),
  items: items.map(([word, qty]) => ({ word, qty })),
});

/* Cốt truyện (người viết nội dung cần biết):
 * Mười năm trước, Ione — người giữ hải đăng — cãi nhau với em gái Wren và nói "I wish you would never speak to me again".
 * Wren lên phà của Marlo đi ngay đêm đó lúc 9:15. Ione tắt đèn; Sương Im Lặng (the Hush) bắt đầu từ đó.
 * Wren vẫn sống và vẫn viết thư, nhưng Sương xoá trắng chữ. Người chơi khôi phục từ ngữ để thư hiện lại.
 */

const MAIN: Quest[] = [
  // ───────── Harbor ─────────
  {
    id: 'q_arrival', npc: 'n_marlo', level: 'PreA1', main: true,
    title: l('Hello, Island', 'Chào hòn đảo'),
    hookVi: 'Cả bến cảng xám xịt. Một lời chào có đủ để gọi màu trở lại?',
    requires: [],
    steps: [
      {
        type: 'dialogue',
        lines: [l('Hello!', 'Xin chào!')],
        choices: [l('Hello!', 'Xin chào!'), l('Goodbye!', 'Tạm biệt!')],
        answer: 0,
        explainVi: '"Hello" là lời chào khi gặp nhau. "Goodbye" là khi chia tay.',
      },
      { type: 'find', instruction: l('Go to the boat.', 'Đi tới con thuyền.'), spot: 'boat' },
      { type: 'practice', words: ['w_boat', 'w_red'], intro: l('Look! A boat. It is red.', 'Nhìn kìa! Con thuyền. Nó màu đỏ.') },
    ],
    reward: { coins: 20, xp: 30 },
    outro: [
      l('Red! I can see red!', 'Màu đỏ! Ta thấy màu đỏ rồi!'),
      l('You are a Word Keeper.', 'Cháu là Người Giữ Chữ.'),
    ],
  },
  {
    id: 'q_colours', npc: 'n_pip', level: 'PreA1', main: true,
    title: l('Grey Boxes', 'Những chiếc hộp xám'),
    hookVi: 'Pip bảo trong đống hộp có một thứ không chịu lên màu.',
    requires: ['q_arrival'],
    steps: [
      { type: 'practice', words: ['w_blue', 'w_yellow', 'w_green', 'w_box'], drills: [], intro: l('Say the colours with me!', 'Đọc tên màu cùng mình!') },
      { type: 'find', instruction: l('Look at the boxes.', 'Nhìn mấy cái hộp.'), spot: 'harbor_crates' },
      { type: 'practice', words: [], drills: ['g_prea1_03'], intro: l('Now say what you see.', 'Giờ hãy nói thứ bạn thấy.') },
      { type: 'build', prompt: l('Say: it is a small box.', 'Nói: đó là một cái hộp nhỏ.'), answer: 'It is a small box' },
      {
        type: 'mystery', title: l('The grey letter', 'Lá thư xám'),
        clues: [l('A letter is in the box.', 'Trong hộp có một lá thư.'), l('The letter is white.', 'Lá thư màu trắng.'), l('It has a big W.', 'Trên đó có chữ W to.')],
        question: l('What is in the box?', 'Trong hộp có gì?'),
        options: [l('A fish', 'Một con cá'), l('A letter', 'Một lá thư'), l('A cat', 'Một con mèo')],
        answer: 1,
        explainVi: '"A letter is in the box" = có một lá thư trong hộp.',
      },
    ],
    reward: { coins: 30, xp: 40, item: 'w_letter' },
    outro: [l('No words on the paper. Only W.', 'Giấy không có chữ. Chỉ có chữ W.'), l('Who is W?', 'W là ai?')],
  },
  {
    id: 'q_fish_stall', npc: 'n_suri', level: 'PreA1', main: true,
    title: l('One Fish, Please', 'Cho một con cá'),
    hookVi: 'Suri đổi một manh mối lấy một buổi phụ bán hàng.',
    requires: ['q_colours'],
    steps: [
      {
        type: 'serve',
        menu: ['w_fish', 'w_apple', 'w_banana', 'w_water'],
        orders: [
          order('One fish, please.', 'Cho một con cá.', ['w_fish', 1]),
          order('Two apples, please.', 'Cho hai quả táo.', ['w_apple', 2]),
          order('One banana and one water, please.', 'Cho một quả chuối và một phần nước.', ['w_banana', 1], ['w_water', 1]),
        ],
      },
      {
        type: 'dialogue',
        lines: [l('Thank you! Good job!', 'Cảm ơn! Bạn làm tốt lắm.'), l('W is for Wren. She liked apples.', 'W là Wren. Cô ấy thích táo.')],
        choices: [l('Who is Wren?', 'Wren là ai?'), l('I am ten.', 'Tôi mười tuổi.'), l('It is a pen.', 'Đó là cái bút.')],
        answer: 0,
        explainVi: 'Muốn biết một người là ai thì hỏi "Who is...?".',
      },
    ],
    reward: { coins: 40, xp: 50, item: 'w_fish' },
    outro: [l('Ask Nana Bo at the café.', 'Đến quán cà phê hỏi bà Nana Bo đi.')],
  },
  // ───────── Village ─────────
  {
    id: 'q_cafe', npc: 'n_nana', level: 'A1', main: true,
    title: l('The Quiet Café', 'Quán cà phê lặng tiếng'),
    hookVi: 'Bà Nana quên tên các món. Không gọi được món thì quán không có màu.',
    requires: ['q_fish_stall'],
    steps: [
      { type: 'practice', words: ['w_soup', 'w_cheese', 'w_juice', 'w_sandwich'], drills: ['g_a1_10', 'g_a1_15'], intro: l('Help me remember my menu, dear.', 'Giúp bà nhớ lại thực đơn nhé.') },
      {
        type: 'serve',
        menu: ['w_soup', 'w_sandwich', 'w_juice', 'w_cake', 'w_tea', 'w_bread'],
        orders: [
          order('Can I have some soup and some bread, please?', 'Cho tôi súp và bánh mì nhé?', ['w_soup', 1], ['w_bread', 1]),
          order('I would like two sandwiches and a juice.', 'Tôi muốn hai bánh mì kẹp và một nước ép.', ['w_sandwich', 2], ['w_juice', 1]),
          order('Three cups of tea and one cake, please.', 'Cho ba tách trà và một bánh ngọt.', ['w_tea', 3], ['w_cake', 1]),
        ],
      },
      {
        type: 'dialogue',
        lines: [l('Do you like my café, dear?', 'Con thích quán của bà không?')],
        choices: [l('Yes, I am. I like.', 'Vâng, tôi là. Tôi thích.'), l('Yes, I do. It is lovely.', 'Có ạ. Quán dễ thương lắm.'), l('Yes, it does. It does like me.', 'Vâng, nó có. Nó có thích tôi.')],
        answer: 1,
        explainVi: 'Câu hỏi "Do you...?" trả lời "Yes, I do".',
      },
    ],
    reward: { coins: 50, xp: 60, item: 'w_cake' },
    outro: [l('A girl called Wren always ordered honey cake.', 'Có cô bé tên Wren lúc nào cũng gọi bánh mật ong.'), l('I cannot remember the recipe.', 'Bà không nhớ nổi công thức.')],
  },
  {
    id: 'q_recipe', npc: 'n_nana', level: 'A1', main: true,
    title: l('Wren\'s Honey Cake', 'Bánh mật ong của Wren'),
    hookVi: 'Mùi bánh có thể gọi lại một ký ức đã mất.',
    requires: ['q_cafe'],
    steps: [
      {
        type: 'mystery', title: l('The torn recipe', 'Công thức bị rách'),
        clues: [l('The note says: "Wren likes it very sweet."', 'Mẩu giấy ghi: "Wren thích thật ngọt."'), l('There is no sugar in this cake.', 'Bánh này không dùng đường.'), l('A bee is on the note.', 'Trên mẩu giấy có vẽ con ong.')],
        question: l('What makes the cake sweet?', 'Cái gì làm bánh ngọt?'),
        options: [l('Salt', 'Muối'), l('Sugar', 'Đường'), l('Honey', 'Mật ong')],
        answer: 2,
        explainVi: 'Không có đường, lại có con ong: bánh ngọt nhờ mật ong (honey).',
      },
      {
        type: 'sequence', title: l('Make the honey cake', 'Làm bánh mật ong'),
        steps: [
          l('First, wash your hands.', 'Đầu tiên, rửa tay.'),
          l('Then put butter and honey in a bowl.', 'Rồi cho bơ và mật ong vào tô.'),
          l('Next, add two eggs.', 'Tiếp theo, thêm hai quả trứng.'),
          l('After that, add flour and mix.', 'Sau đó, thêm bột và trộn.'),
          l('Finally, bake the cake for thirty minutes.', 'Cuối cùng, nướng bánh ba mươi phút.'),
        ],
      },
      { type: 'build', prompt: l('Tell Nana: Wren likes honey cake.', 'Nói với bà: Wren thích bánh mật ong.'), answer: 'Wren likes honey cake' },
    ],
    reward: { coins: 60, xp: 70, item: 'w_honey' },
    outro: [l('I remember now! Wren had a big sister.', 'Bà nhớ rồi! Wren có một người chị.'), l('Rosa at the farm saw them that day.', 'Rosa ở nông trại đã thấy hai chị em hôm đó.')],
  },
  // ───────── Farm ─────────
  {
    id: 'q_farm', npc: 'n_rosa', level: 'A1', main: true,
    title: l('Hungry Animals', 'Đàn vật đói'),
    hookVi: 'Lũ vật im bặt từ khi Sương đến. Rosa không còn gọi được chúng.',
    requires: ['q_recipe'],
    steps: [
      { type: 'practice', words: ['w_cow', 'w_sheep', 'w_horse', 'w_chicken', 'w_rabbit'], drills: ['g_a1_08', 'g_a1_09'], intro: l('Call each animal by its name.', 'Gọi đúng tên từng con.') },
      { type: 'find', instruction: l('Take this carrot to the horse in the barn.', 'Mang củ cà rốt này vào kho cho ngựa.'), spot: 'barn', carry: 'w_carrot', done: l('The horse eats the carrot.', 'Con ngựa ăn củ cà rốt.') },
      { type: 'find', instruction: l('Take this apple to the sheep by the apple tree.', 'Mang quả táo này cho đàn cừu ở chỗ cây táo.'), spot: 'apple_tree', carry: 'w_apple', done: l('The sheep like the apple.', 'Đàn cừu thích quả táo.') },
      { type: 'build', prompt: l('Tell Rosa the good news about the animals.', 'Nói với Rosa: bây giờ đàn vật vui rồi.'), answer: 'The animals are happy now' },
    ],
    reward: { coins: 60, xp: 80, item: 'w_egg' },
    outro: [l('Listen! They are loud again.', 'Nghe kìa! Chúng lại ồn ào rồi.'), l('About Wren... help me with the harvest and I will tell you.', 'Còn chuyện Wren... giúp tôi thu hoạch rồi tôi kể.')],
  },
  {
    id: 'q_harvest', npc: 'n_rosa', level: 'A2', main: true,
    title: l('The Last Harvest', 'Mùa gặt cuối'),
    hookVi: 'Rosa nhớ tiếng khóc trong vườn đúng đêm đèn biển tắt.',
    requires: ['q_farm'],
    steps: [
      {
        type: 'serve',
        menu: ['w_pumpkin', 'w_carrot', 'w_potato', 'w_tomato', 'w_corn', 'w_strawberry'],
        orders: [
          order('Could you put two pumpkins and five potatoes on the cart?', 'Xếp hai quả bí và năm củ khoai lên xe nhé?', ['w_pumpkin', 2], ['w_potato', 5]),
          order('The café needs three tomatoes, but no corn today.', 'Quán cà phê cần ba quả cà chua, hôm nay không lấy ngô.', ['w_tomato', 3]),
          order('Suri wants four carrots and six strawberries.', 'Suri muốn bốn củ cà rốt và sáu quả dâu.', ['w_carrot', 4], ['w_strawberry', 6]),
        ],
      },
      {
        type: 'dialogue',
        lines: [
          l('Ten years ago, I heard two women shouting near the apple tree.', 'Mười năm trước, tôi nghe hai người phụ nữ quát nhau gần cây táo.'),
          l('Then one of them ran into the forest.', 'Rồi một người chạy vào rừng.'),
        ],
        choices: [l('What did she do in the forest?', 'Cô ấy làm gì trong rừng?'), l('What does she doing in the forest?', 'Cô ấy đang làm gì trong rừng?'), l('What did she did?', 'Cô ấy đã làm gì?')],
        answer: 0,
        explainVi: 'Câu hỏi quá khứ: What did + chủ ngữ + động từ nguyên mẫu.',
      },
    ],
    reward: { coins: 80, xp: 100, item: 'w_pumpkin' },
    outro: [l('Ask Fern in the forest. Fern never forgets a footprint.', 'Vào rừng hỏi Fern. Fern không bao giờ quên một dấu chân.')],
  },
  // ───────── Forest ─────────
  {
    id: 'q_forest', npc: 'n_fern', level: 'A2', main: true,
    title: l('Into the Grey Forest', 'Vào rừng xám'),
    hookVi: 'Trong rừng có một lối đi chỉ hiện ra khi bạn hiểu chỉ dẫn.',
    requires: ['q_harvest'],
    steps: [
      { type: 'find', instruction: l('Take this torch to the forest gate. Do not go left.', 'Cầm đuốc này tới cổng rừng. Đừng rẽ trái.'), spot: 'forest_gate', carry: 'w_torch', done: l('The torch lights the path.', 'Ngọn đuốc soi sáng lối đi.') },
      { type: 'practice', words: ['w_footprint', 'w_torch', 'w_owl', 'w_fox'], drills: ['g_a2_04', 'g_a2_05', 'g_a2_14'], intro: l('Before we go, tell me what you saw and where you went.', 'Trước khi đi, kể tôi nghe bạn thấy gì, đã đi đâu.') },
      { type: 'find', instruction: l('Walk past the gate to the pond. Stop where the frogs are.', 'Qua cổng rồi đi tới cái ao. Dừng ở chỗ có ếch.'), spot: 'pond' },
      {
        type: 'mystery', title: l('Footprints by the pond', 'Dấu chân bên ao'),
        clues: [
          l('There are two sets of footprints: one small, one large.', 'Có hai loại dấu chân: một nhỏ, một to.'),
          l('The small footprints go to the old bridge.', 'Dấu nhỏ đi về phía cầu cũ.'),
          l('The large footprints stop at the pond and turn back.', 'Dấu to dừng ở ao rồi quay lại.'),
        ],
        question: l('What happened?', 'Chuyện gì đã xảy ra?'),
        options: [
          l('Both of them crossed the old bridge and did not come back.', 'Cả hai cùng qua cây cầu cũ và không quay lại.'),
          l('One person followed, but gave up before the bridge.', 'Một người đuổi theo nhưng bỏ cuộc trước cầu.'),
          l('They met at the pond and then walked home together.', 'Hai người gặp nhau ở ao rồi cùng đi về.'),
        ],
        answer: 1,
        explainVi: '"Turn back" = quay lại. Người to chân đi theo đến ao rồi về.',
      },
    ],
    reward: { coins: 90, xp: 120, item: 'w_torch' },
    outro: [l('Someone stopped following her. I wonder why.', 'Có người đã thôi đuổi theo cô ấy. Tại sao nhỉ?')],
  },
  {
    id: 'q_bridge', npc: 'n_fern', level: 'B1', main: true,
    title: l('What the Bridge Remembers', 'Cây cầu còn nhớ'),
    hookVi: 'Trên ván cầu có khắc chữ. Ai đó đã đợi ở đây rất lâu.',
    requires: ['q_forest'],
    steps: [
      { type: 'find', instruction: l('The footprints end where the planks are broken. Go and look.', 'Dấu chân hết ở chỗ ván cầu gãy. Đến xem đi.'), spot: 'old_bridge' },
      {
        type: 'mystery', title: l('Carved words', 'Chữ khắc trên gỗ'),
        clues: [
          l('"I waited until nine. You did not come."', '"Em đợi đến chín giờ. Chị không đến."'),
          l('"The captain leaves at a quarter past."', '"Thuyền trưởng rời bến lúc chín giờ mười lăm."'),
          l('"If you still want me to stay, ring the bell."', '"Nếu chị còn muốn em ở lại, hãy rung chuông."'),
        ],
        question: l('What was Wren hoping for?', 'Wren đã mong điều gì?'),
        options: [
          l('That the captain would be late.', 'Thuyền trưởng đến muộn.'),
          l('That someone would ask her to stay.', 'Có người giữ cô ở lại.'),
          l('That nobody would find her.', 'Không ai tìm ra cô.'),
        ],
        answer: 1,
        explainVi: '"If you still want me to stay, ring the bell" cho thấy Wren muốn được giữ lại.',
      },
      {
        type: 'write', prompt: l('Write Fern a short report. Use "have found" and "because".', 'Viết báo cáo ngắn cho Fern. Dùng "have found" và "because".'),
        mustInclude: ['have found', 'because'], minWords: 15,
        frame: ['I have', ['found', '*find', '*finding'], 'a message on the bridge. Wren', ['waited', '*wait', '*waiting'], 'there because she', ['wanted', '*want', '*wanting'], 'her sister', ['to stop', '*stop', '*stopping'], 'her.'],
        sample: 'I have found a message on the bridge. Wren waited there because she wanted her sister to stop her.',
      },
    ],
    reward: { coins: 110, xp: 150, item: 'w_map' },
    outro: [l('The bell never rang. The records will be in the town library.', 'Chuông đã không reo. Sổ ghi chép chắc nằm ở thư viện thị trấn.')],
  },
  // ───────── Town ─────────
  {
    id: 'q_library', npc: 'n_quill', level: 'B1', main: true,
    title: l('The Blank Pages', 'Những trang trắng'),
    hookVi: 'Mọi tờ báo đều còn nguyên, trừ đúng một ngày.',
    requires: ['q_bridge'],
    steps: [
      { type: 'practice', words: ['w_newspaper', 'w_evidence', 'w_witness', 'w_rumour'], drills: ['g_b1_03', 'g_b1_05', 'g_b1_12'], intro: l('The letters will only return to someone who uses them properly.', 'Chữ chỉ trở về với người dùng chúng cho đúng.') },
      {
        type: 'sequence', title: l('Put the night back in order', 'Sắp lại đêm hôm ấy'),
        steps: [
          l('The two sisters had a terrible argument in the afternoon.', 'Buổi chiều, hai chị em cãi nhau kịch liệt.'),
          l('After the argument, the younger one ran to the forest and waited at the bridge.', 'Cãi xong, người em chạy vào rừng đợi ở cầu.'),
          l('When nobody came, she walked down to the harbor.', 'Không thấy ai đến, cô đi xuống bến.'),
          l('The ferry left at a quarter past nine with one passenger.', 'Phà rời bến lúc 9:15 với một hành khách.'),
          l('A few minutes later, the lighthouse went dark.', 'Vài phút sau, hải đăng tắt.'),
        ],
      },
    ],
    reward: { coins: 120, xp: 160, item: 'w_newspaper' },
    outro: [l('A quarter past nine. Look up at our clock tower.', 'Chín giờ mười lăm. Hãy nhìn lên tháp đồng hồ.')],
  },
  {
    id: 'q_clock', npc: 'n_bram', level: 'B2', main: true,
    title: l('Nine Fifteen', 'Chín giờ mười lăm'),
    hookVi: 'Đồng hồ tháp đứng im mười năm. Bram thề nó không hỏng.',
    requires: ['q_library'],
    steps: [
      { type: 'find', instruction: l('If you insist on asking questions, you had better come to the clock tower.', 'Nếu cứ nhất định hỏi thì ra tháp đồng hồ đi.'), spot: 'clock_tower' },
      {
        type: 'mystery', title: l('The clockmaker\'s account', 'Lời kể của người thợ đồng hồ'),
        clues: [
          l('"Ione ran up here that evening, out of breath."', '"Tối đó Ione chạy lên đây, thở không ra hơi."'),
          l('"She begged me to hold back the hands, as though that could hold back the ferry."', '"Cô ấy xin tôi giữ kim lại, như thể làm thế giữ được chiếc phà."'),
          l('"I refused. I stopped the clock only after the horn had sounded."', '"Tôi từ chối. Tôi chỉ dừng đồng hồ sau khi còi phà đã vang."'),
          l('"Had I helped her ring the bell instead, things might have been different."', '"Giá tôi giúp cô ấy rung chuông, mọi chuyện có lẽ đã khác."'),
        ],
        question: l('Why does Bram feel responsible?', 'Vì sao Bram thấy mình có lỗi?'),
        options: [
          l('He broke the tower clock by accident and never repaired it.', 'Ông vô tình làm hỏng đồng hồ tháp và không hề sửa lại.'),
          l('He was the one who sailed the night ferry away.', 'Chính ông là người lái chuyến phà đêm đưa cô đi.'),
          l('He did not help Ione reach her sister in time.', 'Ông đã không giúp Ione níu em lại kịp lúc.'),
        ],
        answer: 2,
        explainVi: '"Had I helped her..." là đảo ngữ của "If I had helped her": ông tiếc vì đã không giúp.',
      },
      { type: 'practice', drills: ['g_b2_01', 'g_b2_02', 'g_b2_04'], words: ['w_regret', 'w_reluctant', 'w_conceal'], intro: l('Say what should have happened. Perhaps then I can bear to hear it.', 'Hãy nói lẽ ra phải thế nào. Có thể khi đó tôi nghe nổi.') },
    ],
    reward: { coins: 140, xp: 200, item: 'w_clock' },
    outro: [l('The mayor has the lighthouse key. She will not hand it over easily.', 'Thị trưởng giữ chìa khoá hải đăng. Bà ấy không dễ đưa đâu.')],
  },
  {
    id: 'q_council', npc: 'n_odile', level: 'B2', main: true,
    title: l('Persuade the Council', 'Thuyết phục hội đồng'),
    hookVi: 'Hải đăng bị niêm phong "vì an toàn". An toàn cho ai?',
    requires: ['q_clock'],
    steps: [
      {
        type: 'dialogue',
        lines: [l('The council decided to leave the lighthouse closed. Why should we reconsider?', 'Hội đồng đã quyết định đóng hải đăng. Vì sao phải xét lại?')],
        choices: [
          l('Because I have asked you politely several times already, and I am getting tired of waiting. Give me the key.', 'Vì tôi đã lịch sự hỏi bà mấy lần rồi và tôi chờ đến phát mệt. Đưa chìa khoá đây.'),
          l('I understand your concern; however, the evidence suggests the fog began the night the light went out.', 'Tôi hiểu bà lo ngại; tuy vậy, bằng chứng cho thấy sương bắt đầu đúng đêm đèn tắt.'),
          l('Whatever you decide is fine by me; the fog was never really my problem in the first place.', 'Bà quyết sao cũng được; ngay từ đầu sương đâu phải việc của tôi.'),
        ],
        answer: 1,
        explainVi: 'Thuyết phục trang trọng: thừa nhận lo ngại, rồi nêu bằng chứng.',
      },
      {
        type: 'write', prompt: l('Write a short proposal to reopen the lighthouse. Use "evidence", "therefore" and "propose".', 'Viết đề xuất ngắn xin mở lại hải đăng. Dùng "evidence", "therefore" và "propose".'),
        mustInclude: ['evidence', 'therefore', 'propose'], minWords: 30,
        frame: ['There is clear evidence that the fog', ['began', '*begun', '*has began'], 'on the night the lighthouse', ['went', '*gone', '*going'], 'dark. I therefore propose that the council', ['reopen', '*reopening', '*to reopen'], 'it for one week and', ['record', '*recording', '*to recording'], 'any change in the harbor.'],
        sample: 'There is clear evidence that the fog began on the night the lighthouse went dark. I therefore propose that the council reopen it for one week and record any change in the harbor.',
      },
    ],
    reward: { coins: 160, xp: 220, item: 'w_key' },
    outro: [l('One week. And... I sealed it because she asked me to.', 'Một tuần. Và... tôi niêm phong nó vì chính cô ấy nhờ.')],
  },
  // ───────── Lighthouse ─────────
  {
    id: 'q_keeper', npc: 'n_ione', level: 'C1', main: true,
    title: l('The Keeper\'s Silence', 'Sự im lặng của người giữ đèn'),
    hookVi: 'Ione không đuổi bạn đi. Bà chỉ không chịu nói thành lời điều đã xảy ra.',
    requires: ['q_council'],
    steps: [
      { type: 'find', instruction: l('If you must pry, take my spyglass out to the cliff, where I watched her go.', 'Nếu cứ muốn đào bới thì cầm ống nhòm của ta ra vách đá, nơi ta đã nhìn con bé đi.'), spot: 'cliff', carry: 'w_spyglass', done: l('Through the spyglass, the clock tower is perfectly clear.', 'Qua ống nhòm, tháp đồng hồ hiện rõ mồn một.') },
      {
        type: 'mystery', title: l('The keeper\'s logbook', 'Sổ nhật trình'),
        clues: [
          l('"18:02. W. accused me of caring more for the lamp than for her."', '"18:02. W. trách tôi quý ngọn đèn hơn em."'),
          l('"18:05. I said I wished she would never speak to me again. I did not mean a word of it."', '"18:05. Tôi nói ước gì em đừng bao giờ nói với tôi nữa. Tôi không hề có ý đó."'),
          l('"21:17. Lamp extinguished. No vessel deserves to be guided away from home."', '"21:17. Tắt đèn. Không con thuyền nào đáng được dẫn đi xa nhà."'),
        ],
        question: l('What can we infer about why Ione put out the lamp?', 'Suy ra được gì về lý do Ione tắt đèn?'),
        options: [
          l('The lamp had run out of oil, and in her distress she simply failed to notice until morning.', 'Đèn hết dầu, và vì đang rối bời nên bà mãi đến sáng mới nhận ra.'),
          l('She acted out of anguish, as if darkness might stop her sister from leaving.', 'Bà hành động trong đau đớn, như thể bóng tối giữ được em lại.'),
          l('The council had ordered her to put it out, fearing the ferry might be drawn onto the rocks.', 'Hội đồng ra lệnh tắt đèn vì sợ con phà bị dẫn vào bãi đá.'),
        ],
        answer: 1,
        explainVi: 'Câu cuối không nhắc dầu hay mệnh lệnh; nó cho thấy bà không muốn đèn dẫn em mình đi xa.',
      },
      { type: 'practice', drills: ['g_c1_01', 'g_c1_03', 'g_c1_07', 'g_c1_14'], words: ['w_remorse', 'w_reconcile', 'w_deliberately'], intro: l('Say it precisely or do not say it at all.', 'Hoặc nói cho chính xác, hoặc đừng nói.') },
      {
        type: 'dialogue',
        lines: [l('So now you know. I suppose you think me a monster.', 'Giờ bạn biết rồi. Chắc bạn nghĩ ta là quái vật.')],
        choices: [
          l('Frankly, yes. It was entirely your fault, and nothing you do now can possibly change that.', 'Thật tình là vâng. Lỗi hoàn toàn do bà, và giờ bà làm gì cũng chẳng thay đổi được.'),
          l('Oh, I would not worry. Sisters say such things all the time, and it means nothing at all.', 'Ôi, đừng lo. Chị em nói thế suốt ấy mà, chẳng có ý nghĩa gì đâu.'),
          l('What you said was cruel, but it need not be the last thing you ever say to her.', 'Lời bà nói thật tàn nhẫn, nhưng nó không nhất thiết là lời cuối bà nói với cô ấy.'),
        ],
        answer: 2,
        explainVi: 'Câu trả lời khéo: thành thật, không phủ nhận lỗi, nhưng mở ra hy vọng.',
      },
    ],
    reward: { coins: 200, xp: 280, item: 'w_logbook' },
    outro: [l('There is a chest of envelopes downstairs. Every page inside is blank.', 'Dưới nhà có một rương phong bì. Trang nào bên trong cũng trắng.')],
  },
  {
    id: 'q_last_letter', npc: 'n_ione', level: 'C2', main: true,
    title: l('The Letter That Lights the Lamp', 'Lá thư thắp đèn'),
    hookVi: 'Wren vẫn viết thư suốt mười năm. Liệu còn kịp trả lời?',
    requires: ['q_keeper'],
    steps: [
      { type: 'practice', drills: ['g_c2_01', 'g_c2_02', 'g_c2_04', 'g_c2_10'], words: ['w_irrevocable', 'w_assuage', 'w_ineffable'], intro: l('Be that as it may, the ink will not return by itself.', 'Dù sao đi nữa, mực sẽ không tự hiện lại.') },
      {
        type: 'mystery', title: l('The newest envelope', 'Phong bì mới nhất'),
        clues: [
          l('"I shall not pretend the words did not land; they did, and they stayed."', '"Em sẽ không giả vờ là lời ấy không làm em đau; nó đã làm em đau, và vết đau vẫn còn đó."'),
          l('"Yet I have long since ceased to believe you meant them."', '"Nhưng từ lâu em đã thôi tin rằng chị thật lòng nói thế."'),
          l('"The spring ferry passes the island. I will be on deck. If the lamp is lit, I shall take it as your answer."', '"Phà mùa xuân đi ngang đảo. Em sẽ đứng trên boong. Nếu đèn sáng, em coi đó là câu trả lời của chị."'),
        ],
        question: l('Which best describes Wren\'s attitude?', 'Câu nào tả đúng nhất thái độ của Wren?'),
        options: [
          l('Entirely unhurt, and rather indifferent to whatever happened that night.', 'Hoàn toàn không tổn thương và chẳng mấy bận tâm chuyện đêm đó.'),
          l('Wounded, yet willing to forgive if Ione reaches out.', 'Bị tổn thương, nhưng sẵn lòng tha thứ nếu Ione đưa tay ra.'),
          l('Still so bitter that she is determined never to set eyes on the island again.', 'Vẫn cay đắng đến mức quyết không bao giờ nhìn lại hòn đảo nữa.'),
        ],
        answer: 1,
        explainVi: 'Cô thừa nhận lời nói đã làm đau, nhưng không còn tin chị thật lòng, và chờ ánh đèn làm câu trả lời.',
      },
      {
        type: 'write', prompt: l('Help Ione reply. Include "I never meant", "had I" and "come home".', 'Giúp Ione viết thư đáp. Có "I never meant", "had I" và "come home".'),
        mustInclude: ['I never meant', 'had I', 'come home'], minWords: 40,
        frame: ['I never meant', ['what I said', '*what did I say', '*that what I said'], 'that night. Had I', ['found', '*find', '*finding'], 'the courage to ring the bell, you might', ['have stayed', '*had stayed', '*stayed have'], '. I', ['have regretted', '*am regretting', '*regret have'], 'my pride every day since. The lamp', ['is', '*are', '*be'], 'lit now. Please come home, if you still wish', ['to', '*for', '*too'], '.'],
        sample: 'I never meant what I said that night. Had I found the courage to ring the bell, you might have stayed. I have regretted my pride every day since. The lamp is lit now. Please come home, if you still wish to.',
      },
      { type: 'find', instruction: l('Now carry your letter up to the lighthouse lamp. It is time.', 'Giờ mang lá thư của bạn lên chỗ đèn hải đăng. Đến lúc rồi.'), spot: 'lighthouse', carry: 'w_letter', done: l('Ione reads the letter once more and lights the lamp.', 'Ione đọc lại lá thư lần nữa rồi thắp đèn.') },
    ],
    reward: { coins: 300, xp: 500, item: 'w_beacon' },
    outro: [
      l('The beam swept the bay, and for the first time in ten years, the sea was blue.', 'Luồng sáng quét qua vịnh, và lần đầu sau mười năm, biển lại xanh.'),
      l('Far out, a ship sounded its horn. Three times.', 'Ngoài xa, một con tàu kéo còi. Ba tiếng.'),
    ],
  },
];

const SIDE: Quest[] = [
  {
    id: 'q_side_lost_cat', npc: 'n_pip', level: 'PreA1', main: false,
    title: l('Where Is the Cat?', 'Mèo đâu rồi?'),
    hookVi: 'Con mèo của Pip trốn đâu đó, xám lẫn vào xám.',
    requires: ['q_arrival'],
    steps: [
      { type: 'practice', words: ['w_cat', 'w_dog', 'w_bird'], drills: ['g_prea1_15', 'g_prea1_18'], intro: l('My cat! Where is my cat?', 'Mèo của mình! Mèo đâu rồi?') },
      { type: 'find', instruction: l('Take this fish. Go to the fish stall.', 'Cầm con cá này. Ra sạp cá.'), spot: 'fish_stall', carry: 'w_fish', done: l('Look! The cat likes the fish.', 'Nhìn kìa! Mèo thích con cá.') },
      { type: 'build', prompt: l('Tell Pip: the cat is black.', 'Nói với Pip: con mèo màu đen.'), answer: 'The cat is black' },
    ],
    reward: { coins: 25, xp: 30 },
    outro: [l('My cat! Thank you!', 'Mèo của mình! Cảm ơn!')],
  },
  {
    id: 'q_side_captain', npc: 'n_marlo', level: 'A1', main: false,
    title: l('The Captain\'s Morning', 'Buổi sáng của thuyền trưởng'),
    hookVi: 'Marlo không bao giờ cho phà chạy buổi tối. Vì sao?',
    requires: ['q_fish_stall'],
    steps: [
      {
        type: 'sequence', title: l('Marlo\'s day', 'Một ngày của Marlo'),
        steps: [
          l('I get up at five.', 'Ta dậy lúc năm giờ.'),
          l('Then I have breakfast.', 'Rồi ăn sáng.'),
          l('After breakfast, I clean my boat.', 'Ăn sáng xong, ta lau thuyền.'),
          l('At night, I go to bed early.', 'Buổi tối, ta đi ngủ sớm.'),
        ],
      },
      {
        type: 'dialogue',
        lines: [l('I do not sail at night. Not any more.', 'Ta không chạy đêm. Không còn nữa.')],
        choices: [l('Why not?', 'Sao vậy ạ?'), l('I am fine, thank you.', 'Tôi khoẻ, cảm ơn.'), l('It is a boat.', 'Đó là thuyền.')],
        answer: 0,
        explainVi: '"Why not?" = sao lại không?',
      },
    ],
    reward: { coins: 40, xp: 50, item: 'w_anchor' },
    outro: [l('Another day, child.', 'Để hôm khác, cháu ạ.')],
  },
  {
    id: 'q_side_fountain', npc: 'n_nana', level: 'A1', main: false,
    title: l('Wake the Fountain', 'Đánh thức đài phun nước'),
    hookVi: 'Đài phun nước chỉ chảy khi được hỏi han tử tế.',
    requires: ['q_cafe'],
    steps: [
      { type: 'practice', drills: ['g_a1_14', 'g_a1_16', 'g_a1_20'], words: ['w_fountain', 'w_happy'], intro: l('The children used to play there. Let us wake it.', 'Lũ trẻ từng chơi ở đó. Ta đánh thức nó đi.') },
      { type: 'find', instruction: l('Take this flower to the fountain in the square.', 'Mang bông hoa này ra đài phun nước ở quảng trường.'), spot: 'fountain', carry: 'w_flower', done: l('You put the flower by the water.', 'Bạn đặt bông hoa cạnh mặt nước.') },
      {
        type: 'write', prompt: l('Write at least eight words about your family. Use "I have" and "My".', 'Viết ít nhất tám từ về gia đình. Dùng "I have" và "My".'),
        mustInclude: ['I have', 'My'], minWords: 8,
        frame: ['I have one', ['sister', 'brother', 'cat'], '. My', ['mother', 'father', 'grandmother'], ['is', '*are', '*am'], 'a', ['teacher', 'doctor', 'farmer'], '.'],
        sample: 'I have one sister. My mother is a teacher.',
      },
    ],
    reward: { coins: 40, xp: 60 },
    outro: [l('Water! Look at it sparkle.', 'Nước rồi! Nhìn lấp lánh chưa.')],
  },
  {
    id: 'q_side_barn', npc: 'n_rosa', level: 'A2', main: false,
    title: l('Noises in the Barn', 'Tiếng động trong kho'),
    hookVi: 'Đêm nào kho cũng có tiếng sột soạt. Rosa nghi có trộm.',
    requires: ['q_farm'],
    steps: [
      {
        type: 'mystery', title: l('Who took the eggs?', 'Ai lấy trứng?'),
        clues: [
          l('Three eggs disappeared last night.', 'Đêm qua mất ba quả trứng.'),
          l('The door was closed, but there was a small hole in the wall.', 'Cửa đóng, nhưng tường có lỗ nhỏ.'),
          l('We found red fur next to the hole.', 'Cạnh lỗ có lông đỏ.'),
        ],
        question: l('Who took the eggs?', 'Ai đã lấy trứng?'),
        options: [l('A horse', 'Con ngựa'), l('A fox', 'Con cáo'), l('A neighbour', 'Người hàng xóm')],
        answer: 1,
        explainVi: 'Lỗ nhỏ và lông đỏ: là cáo (fox).',
      },
      {
        type: 'write', prompt: l('Leave Rosa a note. Use "fox" and "should".', 'Để lại lời nhắn cho Rosa. Dùng "fox" và "should".'),
        mustInclude: ['fox', 'should'], minWords: 10,
        frame: ['A fox', ['took', '*take', '*taking'], 'your eggs. You should', ['close', '*closes', '*closed'], 'the', ['hole', 'door', 'gate'], ['today', 'tonight', 'now'], '.'],
        sample: 'A fox took your eggs. You should close the hole today.',
      },
    ],
    reward: { coins: 60, xp: 80, item: 'w_ladder' },
    outro: [l('A fox! Well, even foxes get hungry.', 'Cáo à! Thôi, cáo cũng biết đói.')],
  },
  {
    id: 'q_side_stones', npc: 'n_fern', level: 'B1', main: false,
    title: l('The Stone Circle', 'Vòng đá cổ'),
    hookVi: 'Người xưa khắc lên đá lời cảnh báo về một màn sương khác.',
    requires: ['q_forest'],
    steps: [
      { type: 'find', instruction: l('Take this map to the ring of ancient stones beyond the trees.', 'Mang bản đồ này đến vòng đá cổ sau rặng cây.'), spot: 'stone_circle', carry: 'w_map', done: l('The map matches the marks on the stones.', 'Bản đồ khớp với các dấu khắc trên đá.') },
      {
        type: 'mystery', title: l('The old warning', 'Lời cảnh báo xưa'),
        clues: [
          l('"When a word is used to wound and never taken back, grey comes from the sea."', '"Khi một lời dùng để làm đau mà không được rút lại, màu xám từ biển kéo vào."'),
          l('"No sword can cut it. No wall can stop it."', '"Không gươm nào chém được. Không tường nào ngăn được."'),
          l('"What was broken by speaking is mended by speaking."', '"Cái gì vỡ vì lời nói thì lành bằng lời nói."'),
        ],
        question: l('How can the fog be defeated?', 'Đánh bại màn sương bằng cách nào?'),
        options: [l('By building a high wall', 'Xây tường cao'), l('By fighting it with weapons', 'Đánh bằng vũ khí'), l('By saying what needs to be said', 'Nói ra điều cần nói')],
        answer: 2,
        explainVi: '"Mended by speaking" = được hàn gắn bằng lời nói.',
      },
      { type: 'practice', words: ['w_ancient', 'w_silence', 'w_truth'], drills: ['g_b1_07', 'g_b1_09'], intro: l('Read the carvings aloud.', 'Đọc to những chữ khắc.') },
    ],
    reward: { coins: 90, xp: 120, item: 'w_stone' },
    outro: [l('So it is not a monster. It is something somebody did not say.', 'Vậy nó không phải quái vật. Nó là điều ai đó đã không nói.')],
  },
  {
    id: 'q_side_overdue', npc: 'n_quill', level: 'B1', main: false,
    title: l('Ten Years Overdue', 'Quá hạn mười năm'),
    hookVi: 'Một cuốn sách thơ mượn mãi chưa trả, người mượn ký tên "W.".',
    requires: ['q_library'],
    steps: [
      { type: 'practice', drills: ['g_b1_15', 'g_b1_16', 'g_b1_21'], words: ['w_explain', 'w_suggest', 'w_promise'], intro: l('Library rules: one explanation for every late book.', 'Luật thư viện: sách trễ thì phải giải trình.') },
      {
        type: 'write', prompt: l('Write a polite notice to the borrower. Use "return" and "would".', 'Viết thông báo lịch sự cho người mượn. Dùng "return" và "would".'),
        mustInclude: ['return', 'would'], minWords: 15,
        frame: ['Dear reader, your book', ['is', '*are', '*has'], 'ten years late. We would be very grateful if you', ['could', '*can to', '*will can'], 'return it soon. The library', ['has kept', '*has keep', '*keeping'], 'a place for it.'],
        sample: 'Dear reader, your book is ten years late. We would be very grateful if you could return it soon. The library has kept a place for it.',
      },
    ],
    reward: { coins: 90, xp: 110, item: 'w_book' },
    outro: [l('I have nowhere to send it. Keep the notice; you may meet her yet.', 'Tôi chẳng biết gửi đâu. Giữ lấy; biết đâu bạn gặp cô ấy.')],
  },
  {
    id: 'q_side_festival', npc: 'n_odile', level: 'B2', main: false,
    title: l('The Lantern Festival', 'Lễ hội đèn lồng'),
    hookVi: 'Lễ hội bị hoãn mười năm. Dân thị trấn còn muốn nó không?',
    requires: ['q_council'],
    steps: [
      {
        type: 'sequence', title: l('Build the argument', 'Dựng lập luận'),
        steps: [
          l('For ten years, the festival has been postponed because of the fog.', 'Mười năm nay lễ hội bị hoãn vì sương.'),
          l('Admittedly, holding it now carries some risk.', 'Phải thừa nhận tổ chức lúc này có rủi ro.'),
          l('Nevertheless, a recent survey shows that most residents want it back.', 'Dù vậy, khảo sát gần đây cho thấy đa số muốn khôi phục.'),
          l('We therefore recommend holding it on a single evening this spring.', 'Do đó chúng tôi đề nghị tổ chức một tối mùa xuân này.'),
        ],
      },
      { type: 'find', instruction: l('Take the first lantern to the town hall and hang it above the doors.', 'Mang chiếc đèn lồng đầu tiên đến toà thị chính và treo trên cửa.'), spot: 'town_hall', carry: 'w_lantern', done: l('The first lantern is up.', 'Chiếc đèn lồng đầu tiên đã được treo.') },
      { type: 'practice', drills: ['g_b2_13', 'g_b2_15'], words: ['w_postpone', 'w_persuade', 'w_budget'], intro: l('Now help me draft the announcement.', 'Giờ giúp tôi thảo thông báo.') },
    ],
    reward: { coins: 130, xp: 170, item: 'w_lantern' },
    outro: [l('I had forgotten how loud happy people can be.', 'Tôi đã quên người ta vui thì ồn thế nào.')],
  },
  {
    id: 'q_side_marlo_secret', npc: 'n_marlo', level: 'C1', main: false,
    title: l('The Ferryman\'s Account', 'Lời khai của người lái phà'),
    hookVi: 'Marlo đã im lặng mười năm về hành khách duy nhất đêm ấy.',
    requires: ['q_keeper'],
    steps: [
      {
        type: 'mystery', title: l('What the captain saw', 'Điều thuyền trưởng thấy'),
        clues: [
          l('"She kept her eyes on the clock tower until we rounded the point."', '"Con bé nhìn tháp đồng hồ mãi cho đến khi phà vòng qua mũi đất."'),
          l('"Twice she asked whether that was a bell. I told her it was the buoy."', '"Hai lần nó hỏi có phải tiếng chuông không. Ta bảo là phao tiêu."'),
          l('"Had I turned back, she would not have objected. I knew it, and I sailed on."', '"Giá ta quay mũi, nó sẽ không phản đối. Ta biết, mà vẫn đi."'),
        ],
        question: l('What does Marlo admit?', 'Marlo thừa nhận điều gì?'),
        options: [
          l('He could have taken her back but chose not to.', 'Ông có thể đưa cô về nhưng đã chọn không làm.'),
          l('She forced him to keep sailing although he wanted to turn back.', 'Cô ép ông đi tiếp dù ông đã muốn quay mũi.'),
          l('He did not realise at the time that she had any doubts at all.', 'Lúc đó ông hoàn toàn không biết là cô còn lưỡng lự.'),
        ],
        answer: 0,
        explainVi: '"I knew it, and I sailed on": ông biết cô muốn quay lại nhưng vẫn đi.',
      },
      { type: 'practice', drills: ['g_c1_08', 'g_c1_10', 'g_c1_16'], words: ['w_candid', 'w_lament', 'w_corroborate'], intro: l('I would rather you did not soften it for me.', 'Ta muốn cháu đừng nói giảm cho ta.') },
    ],
    reward: { coins: 180, xp: 250, item: 'w_rope' },
    outro: [l('When that lamp is lit, I will take the ferry out to meet her.', 'Đèn sáng thì ta sẽ đưa phà ra đón nó.')],
  },
  {
    id: 'q_side_pip_story', npc: 'n_pip', level: 'A2', main: false,
    title: l('Pip\'s Detective Book', 'Sổ thám tử của Pip'),
    hookVi: 'Pip muốn chép lại cả cuộc phiêu lưu, nhưng cần bạn giúp.',
    requires: ['q_harvest'],
    steps: [
      { type: 'practice', drills: ['g_a2_03', 'g_a2_06', 'g_a2_07'], words: ['w_yesterday', 'w_remember'], intro: l('What did we do? I want to write it all down.', 'Mình đã làm những gì? Mình muốn ghi hết.') },
      {
        type: 'write', prompt: l('Write three things you did on the island. Use "I found" and "Then".', 'Viết ba việc bạn đã làm trên đảo. Dùng "I found" và "Then".'),
        mustInclude: ['I found', 'Then'], minWords: 15,
        frame: ['I found a', ['letter', 'key', 'map'], 'in a box. Then I', ['helped', '*help', '*helping'], ['Nana', 'Pip', 'Rosa'], '. After that, I', ['fed', '*feed', '*feeding'], 'the animals.'],
        sample: 'I found a letter in a box. Then I helped Nana. After that, I fed the animals.',
      },
    ],
    reward: { coins: 60, xp: 90, item: 'w_pen' },
    outro: [l('Case file number one: still open!', 'Hồ sơ số một: vẫn chưa khép!')],
  },
  // ───────── Nhiệm vụ phụ cho người chơi lâu (B1–C1) ─────────
  {
    id: 'q_side_fern_trail', npc: 'n_fern', level: 'B1', main: false,
    title: l('The Night Walker', 'Người đi đêm'),
    hookVi: 'Đêm nào cũng có dấu chân mới dẫn ra cây cầu cũ.',
    requires: ['q_bridge'],
    steps: [
      { type: 'find', instruction: l('Take this torch to the old bridge after you have checked the path.', 'Xem lối đi xong thì cầm đuốc này ra cây cầu cũ.'), spot: 'old_bridge', carry: 'w_torch', done: l('Fresh footprints lead onto the bridge.', 'Dấu chân mới dẫn lên cầu.') },
      {
        type: 'mystery', title: l('Who walks at night?', 'Ai đi trong đêm?'),
        clues: [
          l('The prints are large, and they have been made by heavy sea boots.', 'Dấu chân to, do ủng đi biển nặng để lại.'),
          l('A piece of rope that smells of salt was left on the rail.', 'Trên lan can có mẩu dây thừng còn mùi muối.'),
          l('The walker always leaves before the first boat goes out.', 'Người đó luôn đi trước khi chuyến thuyền đầu rời bến.'),
        ],
        question: l('Who has probably been visiting the bridge?', 'Nhiều khả năng ai đã ra cầu?'),
        options: [l('Someone who works on the water', 'Một người làm nghề sông nước'), l('A farmer looking for a lost sheep', 'Một nông dân đi tìm cừu lạc'), l('A librarian collecting old pages', 'Một thủ thư đi nhặt trang sách cũ')],
        answer: 0,
        explainVi: 'Ủng đi biển, dây thừng mùi muối, rời đi trước chuyến thuyền: người làm nghề trên biển.',
      },
      { type: 'practice', drills: ['g_b1_23', 'g_b1_25', 'g_b1_39'], words: ['w_discover', 'w_recognise'], intro: l('Tell me what you have discovered.', 'Kể tôi nghe bạn đã phát hiện gì.') },
    ],
    reward: { coins: 90, xp: 130, item: 'w_rope' },
    outro: [l('So the old captain still walks out here. Leave him be.', 'Vậy là ông thuyền trưởng vẫn ra đây. Cứ để ông yên.')],
  },
  {
    id: 'q_side_quill_index', npc: 'n_quill', level: 'B1', main: false,
    title: l('The Lost Index', 'Bảng mục lục thất lạc'),
    hookVi: 'Sách trở lại có chữ, nhưng chẳng cuốn nào nằm đúng chỗ.',
    requires: ['q_library'],
    steps: [
      {
        type: 'sequence', title: l('How to catalogue a returned book', 'Cách vào sổ một cuốn sách trả lại'),
        steps: [
          l('First, check whether any pages have been torn out.', 'Trước hết, kiểm tra xem có trang nào bị xé không.'),
          l('After that, write the title in the register.', 'Sau đó, ghi tên sách vào sổ.'),
          l('Once it has been recorded, stick a number on the back.', 'Ghi sổ xong thì dán số ra sau.'),
          l('Finally, put it on the shelf that matches the number.', 'Cuối cùng, xếp lên kệ đúng số.'),
        ],
      },
      { type: 'build', prompt: l('Tell Mr. Quill: the books have been put back.', 'Nói với thầy Quill: sách đã được xếp lại.'), answer: 'The books have been put back' },
      { type: 'practice', drills: ['g_b1_29', 'g_b1_31', 'g_b1_33'], words: ['w_borrow', 'w_lend'], intro: l('A short test before I lend you anything.', 'Kiểm tra nhanh trước khi tôi cho bạn mượn.') },
    ],
    reward: { coins: 90, xp: 130, item: 'w_book' },
    outro: [l('Everything in its place. Well, almost everything. "W." is still overdue.', 'Đâu vào đấy. Gần như vậy. "W." vẫn còn quá hạn.')],
  },
  {
    id: 'q_side_bram_gears', npc: 'n_bram', level: 'B2', main: false,
    title: l('A Spring for the Clock', 'Chiếc lò xo cho đồng hồ'),
    hookVi: 'Bram bắt đầu lau lại bánh răng, dù ông bảo mình không định sửa gì.',
    requires: ['q_clock'],
    steps: [
      { type: 'find', instruction: l('Fetch this bucket of oil and water up to the clock tower.', 'Xách cái xô dầu và nước này lên tháp đồng hồ.'), spot: 'clock_tower', carry: 'w_bucket', done: l('Bram takes the bucket without looking at you.', 'Bram cầm lấy cái xô mà không nhìn bạn.') },
      {
        type: 'dialogue',
        lines: [l('I suppose you think I should have started it years ago.', 'Chắc bạn nghĩ lẽ ra tôi phải cho nó chạy từ nhiều năm trước.')],
        choices: [
          l('Obviously. Anyone with any sense would have done it long ago.', 'Đương nhiên. Ai biết nghĩ thì đã làm từ lâu rồi.'),
          l('I wonder whether you were waiting until it felt right.', 'Tôi tự hỏi có phải ông đã đợi đến khi thấy đúng lúc.'),
          l('I have no opinion about clocks, to be perfectly honest.', 'Thật lòng mà nói, đồng hồ thì tôi không có ý kiến.'),
        ],
        answer: 1,
        explainVi: '"I wonder whether..." là cách nói khéo, không trách móc.',
      },
      { type: 'practice', drills: ['g_b2_19', 'g_b2_25', 'g_b2_27'], words: ['w_significant', 'w_acknowledge'], intro: l('Talk while I work. It helps.', 'Cứ nói chuyện trong lúc tôi làm. Đỡ hơn.') },
    ],
    reward: { coins: 130, xp: 180, item: 'w_clock' },
    outro: [l('Tick. ...Do not say a word.', 'Tích. ...Đừng nói gì cả.')],
  },
  {
    id: 'q_side_odile_minutes', npc: 'n_odile', level: 'B2', main: false,
    title: l('Open the Records', 'Công khai hồ sơ'),
    hookVi: 'Thị trưởng phân vân: công bố biên bản niêm phong hải đăng hay không?',
    requires: ['q_council'],
    steps: [
      {
        type: 'mystery', title: l('Residents have their say', 'Ý kiến người dân'),
        clues: [
          l('"Had we been told the truth, we would have helped her."', '"Nếu được biết sự thật, chúng tôi đã giúp cô ấy."'),
          l('"A private sorrow should not be pinned to a noticeboard."', '"Nỗi buồn riêng không nên đem dán lên bảng tin."'),
          l('"Publish the vote, by all means, but leave out her reasons."', '"Cứ công bố kết quả bỏ phiếu, nhưng đừng nêu lý do của cô ấy."'),
        ],
        question: l('Which proposal would respect most of these views?', 'Đề xuất nào tôn trọng được nhiều ý kiến nhất?'),
        options: [l('Publish everything, including the private reasons', 'Công bố tất cả, kể cả lý do riêng'), l('Keep every record sealed for another ten years', 'Niêm phong mọi hồ sơ thêm mười năm'), l('Publish the decision but not the personal details', 'Công bố quyết định, không nêu chuyện riêng')],
        answer: 2,
        explainVi: 'Công bố quyết định đáp ứng quyền được biết mà vẫn giữ chuyện riêng.',
      },
      {
        type: 'write', prompt: l('Draft a short public statement. Use "should have", "however" and "from now on".', 'Soạn thông báo ngắn. Dùng "should have", "however" và "from now on".'),
        mustInclude: ['should have', 'however', 'from now on'], minWords: 25,
        frame: ['The council should have', ['explained', '*explain', '*explaining'], 'why the lighthouse', ['was closed', '*was it closed', '*closed was'], '. The reasons were personal; however, the decision', ['was not', '*did not', '*not was'], '. From now on, every vote', ['will be published', '*will publish by', '*will be publish'], '.'],
        sample: 'The council should have explained why the lighthouse was closed. The reasons were personal; however, the decision was not. From now on, every vote will be published.',
      },
    ],
    reward: { coins: 130, xp: 180, item: 'w_newspaper' },
    outro: [l('It is harder to write than a budget. Far harder.', 'Viết cái này khó hơn lập ngân sách. Khó hơn nhiều.')],
  },
  {
    id: 'q_side_ione_lessons', npc: 'n_ione', level: 'C1', main: false,
    title: l('Weighing Words', 'Cân từng chữ'),
    hookVi: 'Ione muốn học lại cách nói điều khó mà không làm ai đau.',
    requires: ['q_keeper'],
    steps: [
      {
        type: 'dialogue',
        lines: [l('Suppose she says, "You never once came looking for me." What would you have me answer?', 'Giả sử nó bảo: "Chị chưa một lần đi tìm em." Bạn muốn ta đáp sao?')],
        choices: [
          l('"That is hardly fair, considering that you were the one who chose to leave."', '"Nói thế không công bằng, chính em chọn ra đi mà."'),
          l('"You are right, and I am sorry. I let my shame decide for me."', '"Em nói đúng, chị xin lỗi. Chị đã để nỗi hổ thẹn quyết định thay mình."'),
          l('"Let us not dwell on any of that; what would you like for dinner?"', '"Thôi đừng nhắc chuyện đó; em muốn ăn gì tối nay?"'),
        ],
        answer: 1,
        explainVi: 'Lời đáp tốt thừa nhận điều đúng, xin lỗi và nói thật lý do, không đổ lỗi hay lảng tránh.',
      },
      { type: 'practice', drills: ['g_c1_19', 'g_c1_27', 'g_c1_31'], words: ['w_candid', 'w_integrity', 'w_nuance'], intro: l('Again, and with more care this time.', 'Làm lại, lần này cẩn thận hơn.') },
      { type: 'build', prompt: l('Help Ione say: I should never have let you go alone.', 'Giúp Ione nói: lẽ ra chị không bao giờ nên để em đi một mình.'), answer: 'I should never have let you go alone' },
    ],
    reward: { coins: 180, xp: 260, item: 'w_logbook' },
    outro: [l('It is strange. The true sentence was the shortest one.', 'Lạ thật. Câu thật lòng lại là câu ngắn nhất.')],
  },
  {
    id: 'q_side_quill_dictionary', npc: 'n_quill', level: 'C1', main: false,
    title: l('The First Dictionary', 'Cuốn từ điển đầu tiên'),
    hookVi: 'Một trang từ điển cổ ghi chép về màn sương từ trước thời Ione.',
    requires: ['q_keeper'],
    steps: [
      { type: 'find', instruction: l('Take this diary to the stone circle and compare the carvings.', 'Mang cuốn nhật ký này ra vòng đá để đối chiếu chữ khắc.'), spot: 'stone_circle', carry: 'w_diary', done: l('The same phrase appears on the stone and on the page.', 'Cùng một câu xuất hiện trên đá và trên trang giấy.') },
      {
        type: 'mystery', title: l('An entry under S', 'Mục từ vần S'),
        clues: [
          l('"Silence, grey: that which settles where an injury is left unspoken."', '"Im lặng, màu xám: thứ lắng xuống nơi một vết thương không được nói ra."'),
          l('"It has been recorded twice before, and on neither occasion did force avail."', '"Đã hai lần được ghi lại, cả hai lần vũ lực đều vô ích."'),
          l('"It lifted only when each party had been heard."', '"Nó chỉ tan khi mỗi bên đều được lắng nghe."'),
        ],
        question: l('What does the entry imply about the present fog?', 'Mục từ này ngụ ý gì về màn sương hiện tại?'),
        options: [l('A single apology, heard by nobody, would be enough to end it.', 'Chỉ cần một lời xin lỗi, không ai nghe cũng đủ.'), l('It will fade by itself once enough time has gone by.', 'Đủ lâu thì nó tự tan.'), l('Both sisters will need to speak and to be listened to.', 'Cả hai chị em cần được nói và được nghe.')],
        answer: 2,
        explainVi: '"Each party had been heard": mỗi bên đều phải được lắng nghe.',
      },
      { type: 'practice', drills: ['g_c1_21', 'g_c1_23', 'g_c1_37'], words: ['w_infer', 'w_corroborate'], intro: l('Scholarship demands precision.', 'Học thuật đòi hỏi chính xác.') },
    ],
    reward: { coins: 180, xp: 260, item: 'w_palimpsest' },
    outro: [l('Both of them, then. One letter will not be the end of it.', 'Vậy là cả hai người. Một lá thư chưa phải là hết.')],
  },
  {
    id: 'q_side_nana_table', npc: 'n_nana', level: 'C1', main: false,
    title: l('A Table for Two', 'Bàn cho hai người'),
    hookVi: 'Bà Nana muốn chuẩn bị chiếc bàn cũ của hai chị em trước chuyến phà mùa xuân.',
    requires: ['q_keeper'],
    steps: [
      { type: 'find', instruction: l('Set this cake on their old table at the café, just as they used to have it.', 'Đặt chiếc bánh này lên bàn cũ của hai chị em ở quán, y như ngày xưa.'), spot: 'cafe', carry: 'w_cake', done: l('For a moment the whole café smells of honey.', 'Trong thoáng chốc cả quán thơm mùi mật ong.') },
      {
        type: 'write', prompt: l('Write an invitation from Ione. Use "would be", "no matter" and "whenever".', 'Viết lời mời thay Ione. Dùng "would be", "no matter" và "whenever".'),
        mustInclude: ['would be', 'no matter', 'whenever'], minWords: 25,
        frame: ['Nothing would be', ['dearer', '*dearest', '*more dearer'], 'to me than', ['to share', '*share to', '*sharing to'], 'a cake with you again. Come whenever you', ['are', '*will be', '*being'], 'ready; no matter how long it', ['takes,', '*will take,', '*is take,'], 'your chair', ['will be', '*will being', '*is be'], 'waiting.'],
        sample: 'Nothing would be dearer to me than to share a cake with you again. Come whenever you are ready; no matter how long it takes, your chair will be waiting.',
      },
      { type: 'practice', drills: ['g_c1_29', 'g_c1_33', 'g_c1_35'], words: ['w_reconcile', 'w_dwell_on'], intro: l('Humour an old woman, dear, while the cake settles.', 'Chiều bà già này một chút trong lúc chờ bánh nguội.') },
    ],
    reward: { coins: 180, xp: 260, item: 'w_honey' },
    outro: [l('Two chairs. I have waited a long time to set out two.', 'Hai cái ghế. Lâu lắm rồi bà mới lại kê đủ hai.')],
  },
  {
    id: 'q_side_quill_last_entry', npc: 'n_quill', level: 'C2', main: false,
    title: l('The Last Entry', 'Mục từ cuối cùng'),
    hookVi: 'Sương đã tan. Thầy Quill muốn ghi lại nó, để lần sau có người biết phải làm gì.',
    requires: ['q_last_letter'],
    steps: [
      { type: 'find', instruction: l('Would you be so good as to take this diary up to the lamp, where it all began?', 'Phiền bạn mang cuốn nhật ký này lên chỗ ngọn đèn, nơi mọi chuyện bắt đầu, được không?'), spot: 'lighthouse', carry: 'w_diary', done: l('The last pages are no longer blank.', 'Những trang cuối không còn trắng nữa.') },
      {
        type: 'mystery', title: l('Three drafts', 'Ba bản nháp'),
        clues: [
          l('"The fog was vanquished by a heroic stranger, single-handed."', '"Sương đã bị một người lạ anh hùng một mình đánh bại."'),
          l('"The fog lifted of its own accord, as fogs are wont to do."', '"Sương tự tan, như sương vẫn thường thế."'),
          l('"It lifted once two people said, and heard, what had long been withheld."', '"Nó tan khi hai người nói ra, và nghe được, điều giữ kín bấy lâu."'),
        ],
        question: l('Which draft is faithful to what actually happened?', 'Bản nháp nào đúng với chuyện đã xảy ra?'),
        options: [l('The first, which gives all the credit to one person', 'Bản đầu, dồn hết công cho một người'), l('The second, which treats it as ordinary weather', 'Bản hai, coi đó là thời tiết bình thường'), l('The third, which credits both speaking and listening', 'Bản ba, ghi công cả việc nói lẫn việc nghe')],
        answer: 2,
        explainVi: '"Said, and heard": phải có người nói và người nghe.',
      },
      { type: 'practice', drills: ['g_c2_48', 'g_c2_52', 'g_c2_62'], words: ['w_equanimity', 'w_palimpsest'], intro: l('Not so fast. An entry of this consequence must be weighed word by word.', 'Khoan đã. Một mục từ hệ trọng thế này phải cân từng chữ.') },
      {
        type: 'write', prompt: l('Finish the entry. Use "not until", "be that as it may" and "whoever".', 'Viết nốt mục từ. Dùng "not until", "be that as it may" và "whoever".'),
        mustInclude: ['not until', 'be that as it may', 'whoever'], minWords: 30,
        frame: ['The fog did not lift', ['not until', '*no sooner', '*not since'], 'both sisters had spoken. Be that as it may, it', ['may yet return,', '*may yet to return,', '*may yet returned,'], 'and whoever', ['reads', '*read', '*reading'], 'this should not wait ten years', ['to answer.', '*for answer.', '*answering.']],
        sample: 'The fog did not lift, not until both sisters had spoken. Be that as it may, it may yet return, and whoever reads this should not wait ten years to answer.',
      },
    ],
    reward: { coins: 250, xp: 350, item: 'w_palimpsest' },
    outro: [l('I shall leave the next page empty. Not silent: merely waiting.', 'Tôi sẽ để trống trang sau. Không phải câm lặng: chỉ là chờ.')],
  },
];

export const QUESTS: Quest[] = [...MAIN, ...SIDE];
