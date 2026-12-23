import type { Level, Page, ZoneId } from './types';

// "Trang sách thất lạc": đọc ngắn, hé lộ dần chuyện Ione/Wren. Chỉ thêm trang mới vào CUỐI danh sách.
type T = [string, string]; // [en, vi]
const line = ([en, vi]: T) => ({ en, vi });

interface Draft { level: Level; zone: ZoneId; title: T; lines: T[]; q: T; options: [T, T, T]; answer: number; why: string; }

const DRAFTS: Draft[] = [
  // ── PreA1 ──
  {
    level: 'PreA1', zone: 'harbor', title: ['Two Girls', 'Hai cô bé'],
    lines: [['I see two girls.', 'Tôi thấy hai cô bé.'], ['One is big. One is small.', 'Một lớn. Một nhỏ.'], ['They are on a boat.', 'Họ ở trên thuyền.'], ['The boat is red.', 'Thuyền màu đỏ.']],
    q: ['What colour is the boat?', 'Thuyền màu gì?'], options: [['Blue', 'Xanh dương'], ['Red', 'Đỏ'], ['White', 'Trắng']], answer: 1,
    why: '"The boat is red" = thuyền màu đỏ.',
  },
  {
    level: 'PreA1', zone: 'harbor', title: ['My Hat', 'Mũ của em'],
    lines: [['This is my hat.', 'Đây là mũ của em.'], ['It is yellow.', 'Nó màu vàng.'], ['My name is W.', 'Tên em là W.'], ['I like the sea.', 'Em thích biển.']],
    q: ['What does W like?', 'W thích gì?'], options: [['The sea', 'Biển'], ['The cat', 'Con mèo'], ['The tea', 'Trà']], answer: 0,
    why: '"I like the sea" = em thích biển.',
  },
  {
    level: 'PreA1', zone: 'harbor', title: ['The Big Lamp', 'Ngọn đèn to'],
    lines: [['Look! A big lamp.', 'Nhìn! Ngọn đèn to.'], ['My sister is at the lamp.', 'Chị em ở chỗ ngọn đèn.'], ['I am in the boat.', 'Em ở trên thuyền.'], ['Hello, sister!', 'Chào chị!']],
    q: ['Who is at the lamp?', 'Ai ở chỗ ngọn đèn?'], options: [['The little dog', 'Con chó con'], ['The sister', 'Người chị'], ['A big cat', 'Con mèo to']], answer: 1,
    why: '"My sister is at the lamp" = chị em ở chỗ đèn.',
  },
  {
    level: 'PreA1', zone: 'harbor', title: ['One Cake, Two Cups', 'Một bánh, hai tách'],
    lines: [['I have one cake.', 'Em có một cái bánh.'], ['I have two cups.', 'Em có hai cái tách.'], ['One cup is for you.', 'Một tách cho chị.'], ['Come, please.', 'Chị lại đây nhé.']],
    q: ['How many cups?', 'Mấy cái tách?'], options: [['One', 'Một'], ['Three', 'Ba'], ['Two', 'Hai']], answer: 2,
    why: '"Two cups" = hai cái tách.',
  },
  // ── A1 ──
  {
    level: 'A1', zone: 'village', title: ['Sunday at the Café', 'Chủ nhật ở quán'],
    lines: [['Every Sunday we go to the café.', 'Chủ nhật nào chúng tôi cũng ra quán.'], ['My sister drinks coffee.', 'Chị tôi uống cà phê.'], ['I always have honey cake.', 'Tôi luôn ăn bánh mật ong.'], ['Nana says I am her best customer.', 'Bà Nana bảo tôi là khách ruột.'], ['My sister pays. She is kind.', 'Chị trả tiền. Chị tốt lắm.']],
    q: ['Who pays for the cake?', 'Ai trả tiền bánh?'], options: [['Nana', 'Bà Nana'], ['The sister', 'Người chị'], ['The writer', 'Người viết']], answer: 1,
    why: '"My sister pays" = chị trả tiền.',
  },
  {
    level: 'A1', zone: 'village', title: ['A Present', 'Món quà'],
    lines: [['Today is my birthday.', 'Hôm nay là sinh nhật tôi.'], ['I am nineteen.', 'Tôi mười chín tuổi.'], ['My sister has a present for me.', 'Chị có quà cho tôi.'], ['It is a little silver bell.', 'Đó là một cái chuông bạc nhỏ.'], ['"Ring it when you need me," she says.', '"Cần chị thì rung nhé," chị nói.']],
    q: ['What is the present?', 'Quà là gì?'], options: [['A school book', 'Quyển sách giáo khoa'], ['A bell', 'Cái chuông'], ['A yellow hat', 'Cái mũ màu vàng']], answer: 1,
    why: '"A little silver bell" = chuông bạc nhỏ.',
  },
  {
    level: 'A1', zone: 'village', title: ['Too Busy', 'Bận quá'],
    lines: [['My sister is the new lamp keeper.', 'Chị tôi là người giữ đèn mới.'], ['She works at night and sleeps in the morning.', 'Chị làm đêm, ngủ sáng.'], ['She does not come to the café now.', 'Giờ chị không ra quán nữa.'], ['I sit at our table alone.', 'Tôi ngồi một mình ở bàn của hai chị em.']],
    q: ['Why does the sister not come?', 'Sao người chị không đến?'], options: [['She works at night.', 'Chị làm ca đêm.'], ['She does not like cake.', 'Chị không thích bánh.'], ['She lives in the forest.', 'Chị sống trong rừng.']], answer: 0,
    why: 'Chị làm ban đêm và ngủ buổi sáng.',
  },
  {
    level: 'A1', zone: 'farm', title: ['Apples for Two', 'Táo cho hai người'],
    lines: [['We are under the apple tree.', 'Chúng tôi ở dưới cây táo.'], ['My sister can climb. I cannot.', 'Chị biết trèo. Tôi thì không.'], ['She gives me the red apples.', 'Chị đưa tôi mấy quả đỏ.'], ['She eats the small green one.', 'Chị ăn quả nhỏ màu xanh lá.'], ['I want to be like her.', 'Tôi muốn được như chị.']],
    q: ['Which apple does the sister eat?', 'Người chị ăn quả nào?'], options: [['A big red one', 'Quả đỏ to'], ['A yellow one', 'Quả vàng'], ['A small green one', 'Quả nhỏ màu xanh lá']], answer: 2,
    why: '"She eats the small green one": chị nhường quả ngon.',
  },
  {
    level: 'A1', zone: 'farm', title: ['The Plan', 'Kế hoạch'],
    lines: [['I want to see big cities.', 'Tôi muốn thấy những thành phố lớn.'], ['There is a music school across the sea.', 'Bên kia biển có một trường nhạc.'], ['I have a letter from the school.', 'Tôi có thư của trường.'], ['My sister does not know.', 'Chị chưa biết.'], ['I am happy, but I am afraid.', 'Tôi vui, nhưng tôi sợ.']],
    q: ['What does the sister not know about?', 'Người chị chưa biết chuyện gì?'], options: [['The apple tree behind the barn', 'Cây táo sau nhà kho'], ['The letter from the school', 'Lá thư của trường'], ['The new table at the café', 'Cái bàn mới ở quán cà phê']], answer: 1,
    why: 'Người viết có thư của trường nhạc và chị chưa biết.',
  },
  // ── A2 ──
  {
    level: 'A2', zone: 'farm', title: ['She Found the Letter', 'Chị thấy lá thư'],
    lines: [['Yesterday my sister cleaned our room.', 'Hôm qua chị dọn phòng.'], ['She found the letter under my bed.', 'Chị thấy lá thư dưới gầm giường.'], ['She read it and said nothing.', 'Chị đọc rồi không nói gì.'], ['At dinner she did not look at me.', 'Bữa tối chị không nhìn tôi.'], ['I wanted to explain, but I was afraid.', 'Tôi muốn giải thích nhưng tôi sợ.']],
    q: ['How did the sister learn about the school?', 'Người chị biết chuyện bằng cách nào?'], options: [['Nana told her.', 'Bà Nana kể.'], ['She found the letter herself.', 'Chị tự thấy lá thư.'], ['The writer told her at dinner.', 'Người viết kể lúc ăn tối.']], answer: 1,
    why: '"She found the letter under my bed."',
  },
  {
    level: 'A2', zone: 'farm', title: ['A Night in the Barn', 'Đêm trong nhà kho'],
    lines: [['I slept in the barn last night.', 'Đêm qua tôi ngủ trong kho.'], ['The horse was warmer than my house.', 'Bên con ngựa ấm hơn ở nhà.'], ['Rosa brought me milk and bread.', 'Rosa mang cho tôi sữa và bánh.'], ['"Sisters fight," she said. "Go home."', '"Chị em cãi nhau là thường," cô bảo. "Về đi."'], ['I did not go home.', 'Tôi không về.']],
    q: ['What did Rosa want the writer to do?', 'Rosa muốn người viết làm gì?'], options: [['Go home', 'Về nhà'], ['Feed the horse', 'Cho ngựa ăn'], ['Leave the island', 'Rời đảo']], answer: 0,
    why: '"Go home," she said.',
  },
  {
    level: 'A2', zone: 'forest', title: ['The Ferry Ticket', 'Vé phà'],
    lines: [['This morning I bought a ticket for the night ferry.', 'Sáng nay tôi mua vé chuyến phà đêm.'], ['The captain asked, "Are you sure?"', 'Thuyền trưởng hỏi: "Cháu chắc chứ?"'], ['I said yes too quickly.', 'Tôi nói vâng nhanh quá.'], ['I will leave tonight at a quarter past nine.', 'Tối nay chín giờ mười lăm tôi đi.'], ['I have not told anyone.', 'Tôi chưa nói với ai.']],
    q: ['When does the ferry leave?', 'Phà rời lúc nào?'], options: [['At 8:45', '8 giờ 45'], ['At 9:45', '9 giờ 45'], ['At 9:15', '9 giờ 15']], answer: 2,
    why: '"A quarter past nine" = 9 giờ 15.',
  },
  {
    level: 'A2', zone: 'forest', title: ['Waiting', 'Chờ đợi'],
    lines: [['I am sitting on the old bridge.', 'Tôi đang ngồi trên cây cầu cũ.'], ['We always met here when we were small.', 'Hồi bé hai chị em luôn gặp nhau ở đây.'], ['If she remembers, she will come.', 'Nếu chị còn nhớ, chị sẽ đến.'], ['I heard steps near the pond.', 'Tôi nghe tiếng chân gần ao.'], ['Then the steps went away.', 'Rồi tiếng chân xa dần.']],
    q: ['Why did she choose the bridge?', 'Sao cô chọn cây cầu?'], options: [['It is very close to the night ferry.', 'Vì nó rất gần bến phà đêm.'], ['It was their meeting place.', 'Vì đó là chỗ hẹn cũ của hai người.'], ['It is the warmest place in winter.', 'Vì mùa đông ở đó ấm nhất.']], answer: 1,
    why: '"We always met here when we were small."',
  },
  {
    level: 'A2', zone: 'forest', title: ['The Ranger\'s Note', 'Ghi chép của người gác rừng'],
    lines: [['I saw a tall woman near the pond at dusk.', 'Chạng vạng tôi thấy một phụ nữ cao gần ao.'], ['She was crying.', 'Cô ấy đang khóc.'], ['She walked towards the bridge, then stopped.', 'Cô đi về phía cầu rồi dừng lại.'], ['"Why should I go first?" she said.', '"Sao tôi phải là người đi trước?" cô nói.'], ['Then she turned back.', 'Rồi cô quay lại.']],
    q: ['What stopped the woman?', 'Điều gì ngăn người phụ nữ?'], options: [['The bridge was broken.', 'Cầu gãy.'], ['It was raining hard.', 'Mưa to.'], ['Her pride', 'Lòng tự ái']], answer: 2,
    why: '"Why should I go first?" cho thấy cô không muốn xuống nước trước.',
  },
  // ── B1 ──
  {
    level: 'B1', zone: 'forest', title: ['What I Should Have Said', 'Điều lẽ ra tôi nên nói'],
    lines: [['My sister said I only cared about myself.', 'Chị bảo tôi chỉ nghĩ cho mình.'], ['I said she cared more about her lamp than about me.', 'Tôi bảo chị quý ngọn đèn hơn tôi.'], ['That was not true, and I knew it.', 'Điều đó không đúng, và tôi biết.'], ['She had given up a lot to look after me.', 'Chị đã hy sinh nhiều để nuôi tôi.'], ['I have never been so angry, or so sorry.', 'Tôi chưa bao giờ giận đến thế, hối hận đến thế.']],
    q: ['What does the writer admit?', 'Người viết thừa nhận điều gì?'], options: [['Her own words were unfair too.', 'Lời của chính cô cũng bất công.'], ['Her sister had never once been kind.', 'Chị cô chưa từng một lần tốt với cô.'], ['She could not remember the argument.', 'Cô không còn nhớ gì về cuộc cãi.']], answer: 0,
    why: '"That was not true, and I knew it."',
  },
  {
    level: 'B1', zone: 'town', title: ['Harbour Notice', 'Thông báo bến cảng'],
    lines: [['The night ferry left on time with one passenger.', 'Phà đêm rời đúng giờ với một hành khách.'], ['Shortly afterwards, the lighthouse lamp was put out.', 'Ít lâu sau, đèn hải đăng bị tắt.'], ['No fault has been found in the lamp.', 'Không tìm thấy hỏng hóc nào ở đèn.'], ['The keeper has refused to answer any questions.', 'Người giữ đèn từ chối trả lời mọi câu hỏi.']],
    q: ['What does the notice suggest about the lamp?', 'Thông báo ngụ ý gì về ngọn đèn?'], options: [['It broke in a storm.', 'Nó hỏng vì bão.'], ['Somebody put it out; it did not fail.', 'Có người tắt nó, không phải nó hỏng.'], ['It ran out of oil.', 'Nó hết dầu.']], answer: 1,
    why: 'Đèn "was put out" và không có hỏng hóc.',
  },
  {
    level: 'B1', zone: 'town', title: ['The First Grey Morning', 'Buổi sáng xám đầu tiên'],
    lines: [['When I woke up, the roses outside the library had turned grey.', 'Lúc tôi dậy, hoa hồng trước thư viện đã hoá xám.'], ['By noon, a child could not remember the word "red".', 'Đến trưa, một đứa trẻ không nhớ nổi từ "red".'], ['People thought it would pass.', 'Người ta tưởng rồi sẽ qua.'], ['However, more words disappeared every week.', 'Tuy vậy, tuần nào chữ cũng mất thêm.']],
    q: ['What disappeared first in this account?', 'Trong đoạn này, cái gì mất trước?'], options: [['People', 'Người'], ['Colour', 'Màu sắc'], ['Books', 'Sách']], answer: 1,
    why: 'Sáng hoa hồng hoá xám trước, trưa mới mất chữ.',
  },
  {
    level: 'B1', zone: 'town', title: ['A Card from the Mainland', 'Tấm thiếp từ đất liền'],
    lines: [['Dear sister, I have arrived safely.', 'Chị thân yêu, em đến nơi an toàn rồi.'], ['The city is loud, and nobody knows my name.', 'Thành phố ồn ào, chẳng ai biết tên em.'], ['I am not sure whether you want to hear from me.', 'Em không chắc chị có muốn nghe tin em không.'], ['I will keep writing until you tell me to stop.', 'Em sẽ viết mãi đến khi chị bảo dừng.']],
    q: ['What will the writer do?', 'Người viết sẽ làm gì?'], options: [['Come back at once', 'Quay về ngay'], ['Stop writing', 'Ngừng viết'], ['Continue to write', 'Tiếp tục viết']], answer: 2,
    why: '"I will keep writing until you tell me to stop."',
  },
  // ── B2 ──
  {
    level: 'B2', zone: 'town', title: ['The Clockmaker\'s Ledger', 'Sổ của người thợ đồng hồ'],
    lines: [['I have stopped the tower clock, and I do not intend to start it again.', 'Tôi đã dừng đồng hồ tháp, và không định cho chạy lại.'], ['She asked for one minute, and I gave her a lecture about duty.', 'Cô ấy xin một phút, còn tôi giảng cho cô một bài về bổn phận.'], ['Had I simply handed her the bell rope, the girl might have heard it.', 'Giá tôi cứ đưa cô ấy dây chuông, con bé có thể đã nghe thấy.'], ['It is easier to blame a clock than to blame oneself.', 'Trách cái đồng hồ dễ hơn trách chính mình.']],
    q: ['Why did the clockmaker stop the clock?', 'Vì sao người thợ dừng đồng hồ?'], options: [['It had been keeping the wrong time for years.', 'Nhiều năm nay nó cứ chạy sai giờ.'], ['It reminds him of the moment he failed to help.', 'Nó nhắc ông về lúc ông đã không giúp.'], ['The council ordered him to stop it that night.', 'Hội đồng ra lệnh cho ông dừng nó đêm đó.']], answer: 1,
    why: 'Ông tiếc đã không đưa dây chuông và tự trách mình.',
  },
  {
    level: 'B2', zone: 'town', title: ['Minutes of the Council', 'Biên bản hội đồng'],
    lines: [['The keeper requested that the lighthouse be sealed.', 'Người giữ đèn yêu cầu niêm phong hải đăng.'], ['She stated that she could no longer be trusted with a light.', 'Cô nói không còn đáng được giao một ngọn đèn.'], ['Several members objected, arguing that ships would be at risk.', 'Vài uỷ viên phản đối vì tàu thuyền sẽ gặp nguy.'], ['Nevertheless, the request was approved by one vote.', 'Dù vậy, yêu cầu được thông qua với cách biệt đúng một phiếu.'], ['It was agreed that the reason should not be made public.', 'Hội đồng nhất trí không công bố lý do.']],
    q: ['Who wanted the lighthouse sealed?', 'Ai muốn niêm phong hải đăng?'], options: [['The keeper herself', 'Chính người giữ đèn'], ['The ship owners', 'Chủ tàu'], ['The whole town', 'Cả thị trấn']], answer: 0,
    why: '"The keeper requested that the lighthouse be sealed."',
  },
  {
    level: 'B2', zone: 'town', title: ['Returned to Sender', 'Trả lại người gửi'],
    lines: [['The post office reports that letters for the lighthouse arrive every month.', 'Bưu điện báo thư gửi hải đăng tháng nào cũng đến.'], ['By the time they are delivered, the pages are blank.', 'Khi phát tới nơi thì trang đã trắng.'], ['The keeper assumes that her sister is sending empty paper on purpose.', 'Người giữ đèn cho rằng em mình cố ý gửi giấy trắng.'], ['Nobody has had the courage to tell her otherwise.', 'Chưa ai đủ can đảm nói khác với cô.']],
    q: ['What misunderstanding is described?', 'Đoạn này tả hiểu lầm gì?'], options: [['The keeper thinks her sister never left.', 'Cô tưởng em chưa hề đi.'], ['The post office thinks the letters are for Bram.', 'Bưu điện tưởng thư gửi Bram.'], ['The keeper thinks the blank pages are deliberate.', 'Cô tưởng em cố ý gửi trang trắng.']], answer: 2,
    why: 'Cô "assumes" em cố ý, trong khi chính Sương xoá chữ.',
  },
  // ── C1 ──
  {
    level: 'C1', zone: 'lighthouse', title: ['Unsent, Year Three', 'Thư chưa gửi, năm thứ ba'],
    lines: [['I have drafted this forty times and burnt thirty-nine.', 'Tôi đã nháp bốn mươi lần, đốt ba mươi chín.'], ['Every version either excuses me or punishes me, and neither is of any use to you.', 'Bản nào cũng hoặc bào chữa, hoặc tự trừng phạt, và cả hai đều vô ích với em.'], ['Your pages arrive empty; I take it you have nothing left to say to me.', 'Trang của em đến trắng trơn; chị hiểu là em chẳng còn gì để nói với chị.'], ['It is precisely what I asked for, so I can hardly complain.', 'Đúng điều chị đã đòi, nên chị khó mà than.']],
    q: ['How does the writer interpret the empty pages?', 'Người viết hiểu trang trắng ra sao?'], options: [['As a sign that the island post has become unreliable', 'Dấu hiệu bưu điện trên đảo làm ăn ngày càng kém'], ['As her own cruel wish coming true', 'Lời ước tàn nhẫn của mình đã thành sự thật'], ['As a polite invitation to cross the sea and visit', 'Lời mời lịch sự rằng hãy vượt biển sang thăm']], answer: 1,
    why: '"It is precisely what I asked for": đúng điều cô từng nói ra.',
  },
  {
    level: 'C1', zone: 'lighthouse', title: ['A Margin Note', 'Ghi chú bên lề'],
    lines: [['It occurs to me that she may not have meant to send nothing.', 'Tôi chợt nghĩ có lẽ em không định gửi giấy trắng.'], ['The envelopes are thick, carefully sealed, and addressed in a steady hand.', 'Phong bì dày, dán cẩn thận, đề địa chỉ nắn nót.'], ['Would anyone take such pains over silence?', 'Có ai bỏ công đến thế cho sự im lặng?'], ['Yet to hope is to risk being wrong a second time.', 'Nhưng hy vọng là liều sai thêm lần nữa.']],
    q: ['What holds the writer back?', 'Điều gì giữ chân người viết?'], options: [['Fear that hope may prove mistaken', 'Sợ hy vọng rồi lại sai'], ['Certainty that the sister is dead', 'Chắc rằng em đã mất'], ['A lack of envelopes', 'Thiếu phong bì']], answer: 0,
    why: '"To hope is to risk being wrong a second time."',
  },
  // ── C2 ──
  {
    level: 'C2', zone: 'lighthouse', title: ['The Last Blank Page', 'Trang trắng cuối cùng'],
    lines: [['Whoever reads this has done what I could not: coaxed the ink back.', 'Ai đọc được dòng này đã làm điều tôi không làm nổi: dỗ mực quay về.'], ['I had supposed silence to be the one thing that could wound no one.', 'Tôi từng tưởng im lặng là thứ duy nhất không làm ai đau.'], ['How specious that was: it has been wounding her, patiently, for ten years.', 'Sai mà nghe có lý làm sao: nó làm em đau, bền bỉ, suốt mười năm.'], ['Let the record show, then, that the keeper has run out of reasons not to answer.', 'Vậy xin ghi vào sổ: người giữ đèn đã hết lý do để không trả lời.']],
    q: ['What has the writer come to realise?', 'Người viết đã nhận ra điều gì?'], options: [['Her silence has protected her sister all along.', 'Bấy lâu nay sự im lặng của mình đã che chở em.'], ['Her silence has itself caused harm.', 'Chính sự im lặng của mình gây tổn thương.'], ['The ink on the pages was never really gone.', 'Mực trên những trang giấy chưa từng thật sự mất.']], answer: 1,
    why: '"Specious" = nghe có lý mà sai: im lặng vẫn làm đau.',
  },
  {
    level: 'C1', zone: 'lighthouse', title: ['A Draft Reply', 'Bản nháp trả lời'],
    lines: [['I shall not ask you to forget what I said, for I have not managed it myself.', 'Chị sẽ không bảo em quên lời chị nói, vì chính chị cũng không quên nổi.'], ['Nor will I plead that I was tired, although I was.', 'Chị cũng không viện cớ mình mệt, dù đúng là mệt.'], ['An excuse would only ask you to do the forgiving for both of us.', 'Một lời bào chữa chỉ là bắt em tha thứ thay cho cả hai.']],
    q: ['Why does the writer refuse to make excuses?', 'Vì sao người viết không bào chữa?'], options: [['She cannot remember being tired that night.', 'Chị không nhớ là đêm ấy mình mệt.'], ['It would leave her sister to do all the work.', 'Như thế là để em gánh hết phần khó.'], ['Her sister has already forgiven her.', 'Em đã tha thứ cho chị rồi.']], answer: 1,
    why: '"An excuse would only ask you to do the forgiving": bào chữa là đẩy gánh sang em.',
  },
  {
    level: 'C1', zone: 'lighthouse', title: ['The Buoy', 'Chiếc phao tiêu'],
    lines: [['The ferryman maintains that what she heard was only the buoy.', 'Người lái phà khăng khăng rằng thứ em nghe chỉ là phao tiêu.'], ['He has repeated this so often that he nearly believes it.', 'Ông nhắc đi nhắc lại đến mức suýt tự tin là thật.'], ['Yet every spring he takes the long way round, out of earshot.', 'Vậy mà xuân nào ông cũng đi đường vòng, ngoài tầm nghe.']],
    q: ['What does the last sentence suggest?', 'Câu cuối ngụ ý điều gì?'], options: [['He still doubts his own account.', 'Ông vẫn ngờ lời kể của chính mình.'], ['The buoy has been moved since then.', 'Phao tiêu đã được dời đi từ đó.'], ['The long way saves him fuel.', 'Đi đường vòng giúp ông đỡ tốn dầu.']], answer: 0,
    why: 'Ông tránh nghe lại tiếng ấy, tức là chưa tin hẳn đó chỉ là phao tiêu.',
  },
  {
    level: 'C2', zone: 'lighthouse', title: ['On Apology', 'Bàn về lời xin lỗi'],
    lines: [['An apology that is rehearsed for ten years risks becoming a performance.', 'Lời xin lỗi tập suốt mười năm dễ thành một màn diễn.'], ['Far better a clumsy one, delivered before it has been polished into insincerity.', 'Thà một câu vụng về, nói ra trước khi bị gọt giũa đến mất chân thành.'], ['The sea, after all, is not moved by elegance.', 'Xét cho cùng, biển đâu động lòng vì văn hay.']],
    q: ['What does the writer recommend?', 'Người viết khuyên điều gì?'], options: [['Waiting until the wording is flawless', 'Đợi đến khi câu chữ hoàn hảo'], ['Saying it now, however awkwardly', 'Nói ngay, dù vụng về'], ['Writing to the sea instead', 'Viết gửi cho biển']], answer: 1,
    why: '"Far better a clumsy one": thà vụng mà thật.',
  },
  {
    level: 'C2', zone: 'lighthouse', title: ['The Margin of the Dictionary', 'Lề cuốn từ điển'],
    lines: [['We are wont to say that words fail us, as though the fault were theirs.', 'Ta quen nói rằng lời lẽ phụ ta, như thể lỗi ở chúng.'], ['More often than not, it is we who fail to summon them.', 'Thường thì chính ta không chịu gọi chúng ra.'], ['The word was there all along; what was lacking was the nerve.', 'Từ ngữ vẫn ở đó; cái thiếu là gan.']],
    q: ['What is the writer\'s point?', 'Ý của người viết là gì?'], options: [['Some feelings have no words at all.', 'Có những cảm xúc không lời nào tả được.'], ['Dictionaries are often incomplete.', 'Từ điển thường thiếu sót.'], ['Silence is usually a lack of courage.', 'Im lặng thường là vì thiếu can đảm.']], answer: 2,
    why: '"What was lacking was the nerve": thiếu can đảm chứ không thiếu từ.',
  },
];

export const PAGES: Page[] = DRAFTS.map((d, i) => ({
  id: `p_${String(i + 1).padStart(2, '0')}`,
  level: d.level,
  zone: d.zone,
  title: line(d.title),
  lines: d.lines.map(line),
  question: line(d.q),
  options: d.options.map(line),
  answer: d.answer,
  explainVi: d.why,
}));
