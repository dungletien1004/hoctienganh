/** The conversations of tact.ts and tact-more.ts in Vietnamese, keeping how warm or how rude each line is. */
/** [what they say, good reply, its answer, flat reply, its answer, bad reply, its answer] */
export type TurnVi = readonly [string, string, string, string, string, string, string];
export interface SceneVi { turns: readonly TurnVi[]; good: string; bad: string }

export const TACT_VI: Readonly<Record<string, SceneVi>> = {
  late: {
    turns: [
      ['Cháu tới trễ.', 'Cháu xin lỗi bác nhiều lắm, thưa thuyền trưởng.', 'Hừm. Thôi được.', 'Vâng, cháu trễ. Đồng hồ phòng cháu chạy chậm.', 'Thế thì mua đồng hồ mới đi.', 'Thì sao?', 'Thì cả chuyến phà phải chờ cháu đấy!'],
      ['Có chuyện gì vậy?', 'Cháu bị lạc, nhưng cháu đã chạy suốt cả quãng đường.', 'Cháu chạy à? Thế thì ngồi xuống đi.', 'Cháu không biết.', 'Cháu không biết à?', 'Không phải việc của bác. Cháu chẳng cần phải kể.', 'Đây là phà của bác.'],
      ['Ta phải đi ngay. Cháu giúp được không?', 'Tất nhiên ạ. Cháu làm gì được ạ?', 'Cầm lấy sợi dây kia. Cảm ơn cháu.', 'Được. Nhưng chỉ một phút thôi, vì cháu mệt.', 'Một phút thì một phút. Sợi dây kìa.', 'Bác tự làm đi.', 'Bác bảy mươi tuổi rồi đấy!'],
      ['Lần sau nhớ đúng giờ.', 'Vâng ạ. Cảm ơn bác đã chờ cháu.', 'Không có gì, cháu ạ.', 'Có thể.', 'Không “có thể” gì cả.', 'Thôi đừng nói nữa. Bác có phải bố cháu đâu.', 'Vậy bác dừng phà lại luôn.'],
    ],
    good: 'Lại đây đứng cạnh bác. Chỗ này nhìn đẹp hơn.',
    bad: 'Ra phía sau ngồi đi.',
  },
  gift: {
    turns: [
      ['Bà làm bánh cá cho con đây!', 'Thơm quá bà ơi!', 'Bà làm từ sáu giờ đấy.', 'Ồ. Cá. Ở đây con thấy nhiều cá ghê.', 'Ừ, cá đấy con.', 'Con ghét cá.', 'Ồ… bà hiểu rồi.'],
      ['Ăn một miếng to nhé!', 'Con cảm ơn bà, nhưng tiếc là con không ăn được cá.', 'Ôi! Sao con không nói bà biết.', 'Thôi ạ, con cảm ơn.', 'Không à? Một chút xíu cũng không?', 'Không. Con không muốn.', 'Con không cần phải to tiếng.'],
      ['Vậy bà lấy gì cho con được?', 'Cho con xin chút trà được không ạ?', 'Được chứ!', 'Trà.', 'Trà… “làm ơn” nữa chứ?', 'Con muốn món gì ngon hơn bánh cá.', 'Ngon hơn bánh của bà à?'],
      ['Hay bà đem bánh cho Marlo nhé?', 'Ý hay quá! Bác ấy sẽ thích lắm.', 'Ừ, nhỉ?', 'Tuỳ bà.', 'Chắc vậy.', 'Vâng, đưa gì bác ấy chẳng ăn.', 'Khẩu vị ông ấy tốt lắm đấy!'],
    ],
    good: 'Mai lại đến nhé. Bà sẽ làm món có táo!',
    bad: 'Bà… cất cái này đi vậy.',
  },
  complain: {
    turns: [
      ['Chào buổi sáng! Quay lại sớm thế?', 'Chào chị Suri. Em có chút chuyện nhỏ, nếu chị rảnh một phút.', 'Cho em hả? Hai phút.', 'Con cá có vấn đề.', 'Vấn đề gì?', 'Chị bán cho tôi đồ bỏ.', 'Cái gì cơ?!'],
      ['Nó bị sao?', 'Hình như hôm qua cá không được tươi lắm.', 'Thật à? Để chị xem.', 'Nó bốc mùi, giờ cả bếp em cũng hôi.', 'Bếp nào mà chẳng có mùi.', 'Chị nên thấy xấu hổ.', 'Tôi dậy từ bốn giờ sáng để làm việc này đấy!'],
      ['Hôm qua nóng lắm. Em có để nó ngoài nắng không?', 'Em nghĩ là không, nhưng cũng có thể. Mình tìm cách nào được không?', 'Ừ, em nói thế là công bằng.', 'Không, em không để.', 'Em chắc không?', 'Đừng đổ cho tôi. Tôi biết cách giữ cá.', 'Tôi chỉ hỏi thôi mà!'],
      ['Chị đổi cho em con khác nhé.', 'Thế thì tốt quá. Em cảm ơn chị nhiều.', 'Thêm quả chanh nữa, bù cho em.', 'Được. Con đằng kia trông tươi hơn chút.', 'Đây.', 'Đó là điều tối thiểu chị phải làm.', 'Tối thiểu? Hừ.'],
    ],
    good: 'Em biết cách phàn nàn đấy. Giá mà ai cũng thế!',
    bad: 'Người tiếp theo!',
  },
  no: {
    turns: [
      ['Bạn nói với bà Nana là con mèo ăn bánh được không?', 'Mình không muốn làm vậy, Pip à. Thật ra có chuyện gì?', 'Ờm. Không phải con mèo.', 'Không.', 'Sao lại không?', 'Cậu nói dối, mà tôi không nói chuyện với kẻ nói dối.', 'Tớ không phải! Ờ thì…'],
      ['Là tớ ăn. Bà sẽ giận lắm!', 'Mình hiểu cảm giác đó. Mình cũng từng vậy rồi.', 'Thật á? Bạn á?', 'Chắc vậy. Tuần trước bà cũng giận mình.', 'Nói thế chẳng giúp gì cả.', 'Đáng đời cậu.', 'Tớ tưởng bạn là bạn tớ.'],
      ['Tớ nên làm gì?', 'Sao bạn không kể với bà trước khi bà phát hiện?', 'Trước khi… khôn thật.', 'Xin lỗi đi.', 'Chỉ “xin lỗi” thôi à?', 'Cậu phải đến gặp bà và thú nhận ngay lập tức.', 'Bạn nói y như Thị trưởng.'],
      ['Bạn đi cùng tớ nhé?', 'Được chứ. Mình sẽ ở ngay cạnh bạn.', 'Vậy tớ không sợ nữa. Không sợ lắm.', 'Nếu mình rảnh. Hôm nay mình còn nhiều việc lắm.', 'Bạn không muốn đi.', 'Cậu có phải em bé đâu.', 'Thế thôi vậy.'],
    ],
    good: 'Bà cười! Bà bảo cái bánh vốn để cho tớ mà!',
    bad: 'Thôi tớ nhờ con mèo vậy.',
  },
  disagree: {
    turns: [
      ['Thư viện này lập năm 1890, ai cũng biết thế.', 'Hay quá ạ. Có thể em nhầm, nhưng chẳng phải tấm bia ghi 1880 sao?', 'Tấm bia? Thế à?', 'Là năm 1880.', 'Em nói gì cơ?', 'Thật ra thầy sai rồi. Trên tấm bia ngoài kia ghi 1880.', 'Tôi làm thủ thư bốn mươi năm rồi đấy!'],
      ['Tôi vẫn luôn dạy là 1890.', 'Cái này dễ nhầm lắm ạ; khu nhà mới xây năm 1890 mà.', 'Khu nhà mới! Tất nhiên rồi.', 'Thế thì e là năm nào thầy cũng dạy sai.', 'Nói vậy hơi thẳng quá.', 'Vậy là bốn mươi năm dạy sai.', 'Tôi nghĩ em nên về đi.'],
      ['Ngượng quá. Mọi người sẽ nghĩ gì đây?', 'Em nghĩ họ sẽ nể thầy vì đã sửa lại.', 'Em thật sự nghĩ vậy à?', 'Họ chẳng để ý đâu. Có mấy ai đọc trang đó.', 'Nghe chẳng an ủi chút nào.', 'Họ sẽ cười, hiển nhiên rồi.', 'Hiển nhiên.'],
      ['Có lẽ tôi nên viết một thông báo nhỏ.', 'Em rất sẵn lòng giúp, nếu thầy cần.', 'Có ích lắm chứ.', 'Có lẽ vậy.', 'Hừm.', 'Giờ mới chịu làm. Đáng ra phải làm từ bốn mươi năm trước.', 'Tôi sẽ tự viết một mình.'],
    ],
    good: 'Em có một tài hiếm: được em sửa lỗi mà thấy vui.',
    bad: 'Chào em. Coi chừng cánh cửa.',
  },
  budget: {
    turns: [
      ['Tôi e là năm nay không còn tiền.', 'Tôi hiểu là đang eo hẹp. Cho tôi giải thích vì sao việc này không chờ được nhé?', 'Ngắn thôi, được.', 'Nhưng cây cầu bị hỏng.', 'Nhiều thứ cũng hỏng.', 'Lúc nào bà cũng nói thế, rồi lại có tiền làm lễ hội.', 'Vì lúc nào nó cũng đúng.'],
      ['Nói tiếp đi.', 'Nếu một tấm ván gãy, tiền sửa sẽ tốn hơn nhiều so với tiền ván.', 'Khoảng bao nhiêu?', 'Nguy hiểm lắm. Thật sự rất nguy hiểm cho ai đi qua.', 'Việc gì người ta cũng nói thế.', 'Sẽ có người chết và đó là lỗi của bà.', 'Tôi không để ai đe doạ.'],
      ['Giả sử tôi tìm được một nửa số tiền thì sao?', 'Thế là một khởi đầu thật sự. Phần còn lại chúng tôi có thể tự góp.', 'Các bạn sẽ làm vậy à?', 'Một nửa thì không đủ.', 'Có thế thôi.', 'Một nửa? Bà đùa à? Bà tiêu gấp đôi từng ấy cho mấy lá cờ mới.', 'Tôi không đùa về tiền bạc.'],
      ['Tôi cần có văn bản.', 'Sáng mai sẽ có trên bàn bà.', 'Tôi thích người nói chuyện có kèm giờ giấc.', 'Được, lúc nào rảnh chắc tôi sẽ viết gì đó.', 'Gì đó?', 'Bà không tin tôi à?', 'Tôi tin giấy tờ.'],
    ],
    good: 'Một nửa từ thị trấn, một nửa từ các bạn. Mang văn bản đến cho tôi.',
    bad: 'Năm phút của tôi hết rồi.',
  },
  grief: {
    turns: [
      ['Sáng nào bà ấy cũng lên dây chiếc đồng hồ này. Tôi không đành lòng chạm vào nó.', 'Cụ không cần phải làm đâu. Nó có thể chờ bao lâu cũng được.', 'Chưa ai nói với tôi như thế.', 'Cháu xin chia buồn. Cháu luôn nghĩ đến cụ.', 'Cảm ơn. Người ta vẫn nói thế.', 'Cụ thật sự nên bước tiếp đi thôi.', 'Nên cơ đấy.'],
      ['Người ta không nhắc tên bà ấy nữa.', 'Cháu rất muốn nghe về bà, nếu cụ muốn kể.', 'Bà hay hát khi làm việc. Hát dở lắm.', 'Có lẽ họ sợ nhắc tới sẽ làm cụ buồn.', 'Có lẽ thế.', 'Dù sao cũng bao nhiêu năm rồi.', 'Sáu năm. Và bốn tháng.'],
      ['Chắc tôi là một ông già lẩm cẩm.', 'Không hề đâu ạ. Nghe như cụ thật may mắn.', 'Chúng tôi may mắn. Đúng là may mắn.', 'Không, không.', 'Cháu tử tế nên mới nói thế.', 'Ờ, có lẽ một chút. Rốt cuộc nó cũng chỉ là cái đồng hồ.', 'Tôi hiểu rồi.'],
      ['Cháu… cầm đèn giúp tôi trong lúc tôi mở vỏ được không?', 'Rất sẵn lòng ạ. Cụ cứ thong thả.', 'Từ từ nào. Đấy.', 'Được, cháu đứng đâu, chiếu đèn hướng nào?', 'Đó. Bên trái.', 'Cuối cùng cũng chịu!', 'Nghĩ lại thì thôi để đó.'],
    ],
    good: 'Nghe này. Bà ấy lại đang giữ nhịp thời gian.',
    bad: 'Để hôm khác vậy. Chúc ngủ ngon.',
  },
  credit: {
    turns: [
      ['Mọi người ơi, đây là người đã cứu ngọn đèn bến cảng!', 'Chị rộng lượng quá, nhưng em khó mà nhận công này.', 'Ồ? Vậy công của ai?', 'Em cảm ơn. Đêm đó dài thật, may mà thành công.', 'Em khiêm tốn quá.', 'Vâng, tất cả là do em.', 'Thế à? Thú vị nhỉ.'],
      ['Em không định bảo tôi đó là may mắn đấy chứ.', 'Fern phát hiện chỗ hỏng; em chỉ vác cái thang thôi.', 'Fern chẳng hề nói gì về chuyện đó.', 'Một phần thôi.', 'Còn phần kia?', 'Fern chỉ giúp chút xíu, cầm đồ với đưa dụng cụ.', 'Cô ấy kể khác cơ.'],
      ['Sao không ai nói cho tôi sớm hơn?', 'Em đoán cô ấy không muốn tỏ ra khoe khoang.', 'Nghe đúng là tính cô ấy.', 'Có ai hỏi đâu.', 'Giờ tôi hỏi đây.', 'Chị cũng đâu có dễ để người ta nói chuyện.', 'Em nói gì cơ?'],
      ['Vậy là tôi cảm ơn nhầm người.', 'Không nhầm, chỉ là chưa đủ. Mình đi tìm cô ấy nhé?', 'Chưa đủ. Tôi sẽ mượn từ đó.', 'Không sao. Chuyện thường, chẳng ai để bụng.', 'Không hẳn là không sao.', 'Chị hay vậy lắm.', 'Thế à.'],
    ],
    good: 'Phải tự tin mới dám nhường lời khen. Tốt lắm.',
    bad: 'Buổi tối hơi lạnh rồi.',
  },
  greet: {
    turns: [
      ['Chào buổi sáng.', 'Chào buổi sáng, thưa thuyền trưởng!', 'Lễ phép đấy. Tốt.', 'Chào.', 'Hừm. Chào.', 'Gì? Bác nói với cháu à?', 'Bác nói chào buổi sáng.'],
      ['Hôm nay cháu thế nào?', 'Cháu khoẻ, cảm ơn bác. Còn bác ạ?', 'Cũng được, cũng được.', 'Khoẻ.', 'Khoẻ. Tốt.', 'Cháu không muốn nói chuyện. Bác đi đi.', 'Vậy bác không nói nữa.'],
      ['Đây là phà của bác. Cháu thích không?', 'Có ạ. Nó đẹp lắm.', 'Nó ba mươi tuổi rồi đấy.', 'Cũng được. Cháu thích tàu to hơn.', 'Tàu to! Hừm.', 'Không. Nó cũ rồi.', 'Cũ mới tốt!'],
      ['Giờ bác phải làm việc.', 'Vâng. Chào bác ạ. Hẹn sớm gặp lại bác!', 'Hẹn gặp lại cháu.', 'Chào.', 'Chào.', 'Thì đi đi.', 'Hừm!'],
    ],
    good: 'Mai quay lại nhé. Bác có chuyện kể cho cháu.',
    bad: 'Hừm. Chào.',
  },
  shop: {
    turns: [
      ['Chào buổi sáng! Em muốn mua gì?', 'Chào chị! Cho em hai con cá ạ.', 'Hai con cá, có ngay!', 'Hai con cá.', 'Hai con cá… “làm ơn” chứ?', 'Đưa hai con cá đây. Nhanh lên, tôi đói.', 'Này, tôi có phải chị cậu đâu!'],
      ['Con to hay con nhỏ?', 'Con to ạ. Trông ngon quá!', 'Ngon thật mà!', 'To. Con to kia, cạnh cái hộp đỏ.', 'To. Được.', 'Sao cũng mặc.', 'Ồ. Thôi được.'],
      ['Của em đây. Bốn xu.', 'Em gửi chị. Em cảm ơn!', 'Cảm ơn em nhé!', 'Đây.', 'Được.', 'Bốn á? Hai con cá bé mà đắt thế!', 'Giá thế là tốt rồi!'],
      ['Chúc em một ngày vui!', 'Chị cũng vậy nhé, chị Suri! Chào chị!', 'Chào em! Lại ghé nhé!', 'Ừ.', 'Ừ…', 'Tôi bận. Tôi không đứng đây cả ngày được.', 'Ơ, xin lỗi vậy!'],
    ],
    good: 'Này, thêm một con cá nhỏ. Chị tặng!',
    bad: 'Người tiếp theo!',
  },
  bump: {
    turns: [
      ['Ối! Bút màu của tớ!', 'Ôi! Mình xin lỗi, Pip!', 'Không sao. Lỡ mà.', 'Ối.', 'Ối á? Văng khắp nơi rồi!', 'Coi chừng chứ Pip! Cậu toàn cản đường tôi!', 'Tớ á? Bạn đâm vào tớ mà!'],
      ['Rơi hết xuống đất rồi.', 'Để mình giúp bạn.', 'Cảm ơn! Nhặt cây đỏ đi!', 'Ừ nhỉ. Nhiều thật đấy.', 'Vậy… bạn giúp được không?', 'Đó là chuyện của cậu.', 'Thế là không tốt đâu!'],
      ['Ôi không. Cây xanh dương gãy rồi.', 'Mình thật sự xin lỗi. Mình mua cây mới được mà.', 'Thật à? Bạn tốt quá.', 'Ồ. Tệ nhỉ.', 'Ừ. Tệ lắm.', 'Có mỗi cây bút thôi. Trong hộp còn mười cây nữa mà.', 'Cây tớ thích nhất đấy!'],
      ['Bạn muốn xem tranh tớ vẽ không?', 'Có chứ! Oa, đẹp quá!', 'Là bạn và tớ đấy!', 'Ừ. Muốn thì cho xem.', 'Đây. Xem đi.', 'Không. Tôi không có thời gian.', 'Ồ. Thôi vậy.'],
    ],
    good: 'Giờ bạn là bạn tớ. Này, bức tranh này tặng bạn!',
    bad: 'Tớ đi vẽ một mình đây.',
  },
  door: {
    turns: [
      ['Chào con! Vào đi, vào đi!', 'Con cảm ơn bà Nana. Quán của bà đẹp quá.', 'Ôi, con ngoan quá.', 'Vâng.', 'Ngồi xuống đi con.', 'Nhỏ thế. Nhà con to hơn quán này nhiều.', 'Nhỏ, nhưng ấm, con ạ.'],
      ['Con uống trà nhé?', 'Vâng, con xin ạ.', 'Tốt! Một phút nhé.', 'Uống.', '“Con xin ạ” chứ con?', 'Con muốn nước ép. Trà là cho người già.', 'Ồ. Bà chỉ có trà thôi.'],
      ['Có cả bánh nữa. Bà mới làm sáng nay.', 'Con cảm ơn bà! Ngon lắm ạ.', 'Ăn thêm cái nữa đi!', 'Cảm ơn. Sáng nay ở nhà con ăn bánh rồi.', 'Không có gì con.', 'Con không thích món này.', 'Ôi trời.'],
      ['Con ở đảo có vui không?', 'Có ạ. Ai cũng tốt bụng.', 'Mọi người cũng quý con.', 'Cũng được.', 'Chỉ “cũng được” à?', 'Không. Chán lắm, chẳng có cửa hàng nào.', 'Chán à? Ồ.'],
    ],
    good: 'Mai lại tới nhé con. Tách trà đầu tiên miễn phí!',
    bad: 'Thôi. Chào con.',
  },
  askway: {
    turns: [
      ['Gì thế? Cô đang bận.', 'Cháu xin lỗi. Cô giúp cháu được không ạ?', 'Được rồi. Chuyện gì?', 'Cháu có câu hỏi.', 'Vậy nhanh lên.', 'Này, cô kia! Ngừng tay nghe tôi nói đây!', '“Này” thì tôi không dừng đâu.'],
      ['Cháu cần gì?', 'Làng ở đâu ạ?', 'Đi thẳng đường này.', 'Cháu đang tìm làng. Chẳng thấy đâu cả.', 'Đằng kia.', 'Chỉ đường tới làng cho tôi.', 'Nói “làm ơn” trước đã.'],
      ['Đi thẳng rồi rẽ trái ở cái cây to.', 'Xin lỗi, cô nói lại được không ạ?', 'Đi thẳng. Rẽ trái ở cái cây.', 'Gì cơ?', 'Tôi bảo: rẽ trái ở cái cây.', 'Cô nói nhanh quá. Chẳng ai hiểu nổi.', 'Còn cậu thì nghe chậm quá.'],
      ['Giờ hiểu chưa?', 'Dạ hiểu rồi. Cháu cảm ơn cô nhiều!', 'Không có gì. Coi chừng mấy con gà!', 'Rồi.', 'Tốt.', 'Mãi mới hiểu.', 'Hừ.'],
    ],
    good: 'Khoan. Cầm quả táo đi đường này.',
    bad: 'Tốt. Giờ cô còn việc phải làm.',
  },
  borrow: {
    turns: [
      ['Trời sắp tối rồi.', 'Vâng. Tôi hỏi bạn một chuyện được không?', 'Hỏi đi.', 'Tôi biết. Ở đây ngày nào cũng tối sớm.', 'Ừm.', 'Đưa đèn của bạn đây.', 'Không.'],
      ['Bạn cần gì?', 'Cho tôi mượn cái đèn được không?', 'Đèn này à? Có thể.', 'Tôi cần một cái đèn.', 'Nhiều người cần đèn lắm.', 'Tôi muốn cái đèn của bạn. Nó tốt hơn mọi cái của tôi.', 'Tôi không bán.'],
      ['Tôi chỉ có mỗi cái này.', 'Tôi hiểu. Mai tôi mang trả được mà.', 'Sáng mai nhé?', 'Chỉ một đêm thôi mà.', 'Một đêm dài lắm.', 'Mắt bạn tinh mà. Ở trong rừng bạn đâu cần.', 'Tôi cần nó hơn bạn nghĩ.'],
      ['Được rồi. Giữ cẩn thận nhé.', 'Vâng. Cảm ơn Fern nhiều lắm!', 'Đi cẩn thận.', 'Ừ.', 'Hừm.', 'Chỉ là cái đèn thôi. Ra làng mua cái mới là được.', 'Vậy trả lại đây.'],
    ],
    good: 'Cứ giữ đèn tuần này đi. Đêm dài lắm.',
    bad: 'Chắc tối nay tôi cần cái đèn của mình.',
  },
  repeat: {
    turns: [
      ['Chào em. Trong thư viện xin giữ yên lặng.', 'Vâng ạ. Em xin lỗi!', 'Cảm ơn em.', 'Được.', 'Tốt.', 'Sao phải thế? Có ai ở đây đâu mà nghe thấy em.', 'Có tôi đây.'],
      ['Em đang tìm cuốn sách “particular” nào à?', 'Em xin lỗi, em không hiểu “particular”.', 'À. Nghĩa là “một cái riêng, cụ thể”.', 'Gì cơ?', 'Một cuốn riêng. Một cuốn cụ thể.', 'Nói tiếng Anh dễ thôi! Em đâu biết hết mấy từ đó!', 'Tôi đang nói tiếng Anh đấy.'],
      ['Em muốn sách về động vật hay về biển?', 'Cho em sách về động vật ạ.', 'Chọn rất hay.', 'Động vật.', 'Động vật. Được.', 'Gì cũng được. Sách chán lắm, nhưng trời đang mưa.', 'Chán! Trong thư viện của tôi!'],
      ['Em giữ được hai tuần.', 'Tuyệt quá. Cảm ơn thầy đã giúp em!', 'Rất hân hạnh.', 'Hai tuần. Được. Chắc là đủ cho em.', 'Ừ. Hai tuần.', 'Có hai tuần thôi à?', 'Quy định là vậy.'],
    ],
    good: 'Em hỏi hay lắm. Quay lại hỏi thêm nhé.',
    bad: 'Suỵt. Người khác đang đọc.',
  },
  invite: {
    turns: [
      ['Bốn giờ tớ sẽ thả con diều mới. Bạn đến được không?', 'Mình muốn lắm, nhưng bốn giờ mình phải làm việc.', 'Ồ. Buồn thật.', 'Mình không đến được.', 'Sao không?', 'Diều là trò con nít, tôi còn việc quan trọng.', 'Tớ không phải con nít!'],
      ['Nhưng con diều to lắm cơ!', 'Nghe hay quá. Mai mình xem được không?', 'Mai á? Được!', 'Để hôm khác. Tuần này mình nhiều việc lắm.', 'Hôm nào?', 'Tôi bảo không rồi.', 'Ừ, ừ.'],
      ['Mai mấy giờ?', 'Ba giờ, sau bữa trưa, được không?', 'Ba giờ! Tớ sẽ sẵn sàng từ hai giờ.', 'Mình chưa biết.', 'Thế tớ chờ kiểu gì?', 'Lúc nào chẳng được. Chiều xem có hứng không đã.', 'Bạn sẽ không đến đâu.'],
      ['Bạn hứa nhé?', 'Mình hứa. Mình mong tới lúc đó lắm!', 'Tớ cũng vậy!', 'Ừ.', 'Vậy được.', 'Đừng hỏi nhiều thế. Cứ như công an ấy.', 'Thám tử thì phải hỏi chứ!'],
    ],
    good: 'Tớ sẽ vẽ tên bạn lên con diều!',
    bad: 'Tớ thả diều với con mèo vậy.',
  },
  fence: {
    turns: [
      ['Ai để cổng mở thế này? Gà của tôi chạy khắp nơi!', 'Là cháu ạ. Cháu thật sự xin lỗi cô Rosa.', 'Thôi. Ít ra cháu cũng nhận.', 'Có lẽ là cháu.', 'Có lẽ?', 'Không phải cháu. Trách gió ấy, hoặc ai đó trong làng.', 'Gió không biết mở cổng.'],
      ['Tôi mất cả buổi sáng để đếm chúng đấy!', 'Cháu giúp cô bắt lại ngay bây giờ.', 'Tốt. Bắt đầu từ con nâu.', 'Tiếc nhỉ. Đếm chắc lâu lắm.', 'Tiếc. Ừ.', 'Có mấy con gà thôi mà.', 'Mấy con gà thôi à! Ra khỏi trại của tôi!'],
      ['Có một con trên mái nhà. Cháu leo được không?', 'Để cháu thử. Cô giữ thang giúp cháu được không ạ?', 'Cô giữ đây. Lên đi.', 'Cháu leo không giỏi.', 'Vậy ai giỏi?', 'Không đời nào. Đó là việc của cô, mái nhà trông nguy hiểm lắm.', 'Còn đóng cổng là việc của cháu!'],
      ['Đủ cả rồi. Lần sau nhớ cái cổng nhé.', 'Vâng. Cháu sẽ không quên nữa.', 'Cô tin cháu.', 'Được.', 'Hừm.', 'Cô nói rồi mà. Đâu cần nói hai lần.', 'Tôi còn nói nữa đấy!'],
    ],
    good: 'Cháu làm được việc lắm. Ở lại ăn trưa nhé: trứng, dĩ nhiên rồi.',
    bad: 'Tôi sẽ lắp ổ khoá vào cái cổng đó.',
  },
  help: {
    turns: [
      ['Ôi chao. Mỗi năm cầu thang này lại dài thêm.', 'Chào cụ Bram. Cụ có muốn cháu giúp một tay không ạ?', 'Ừm… chắc một chút thôi.', 'Cụ cần giúp không?', 'Cần à? Không, không.', 'Cụ già quá rồi, bê sao nổi. Cụ nên ở nhà nằm nghỉ.', 'Già quá! Tôi tám mươi mốt, chứ đâu phải một trăm!'],
      ['Nặng lắm. Toàn phụ tùng đồng hồ.', 'Cháu khiêng một bên nhé?', 'Ừ. Bên trái.', 'Cháu bê được. Hôm qua cháu bê cái còn to hơn.', 'Thùng của tôi đấy nhé.', 'Đưa đây. Cụ chậm quá.', 'Chậm là cẩn thận!'],
      ['Cẩn thận! Mấy món đó còn già hơn cháu.', 'Cụ đừng lo, cháu sẽ rất cẩn thận.', 'Tay khéo đấy. Tốt.', 'Cháu biết.', 'Cháu không biết đâu. Nhìn này.', 'Toàn sắt cũ thôi mà. Giờ ai cần mấy thứ này nữa.', 'Sắt cũ thôi à! Đặt xuống.'],
      ['Đó. Cảm ơn cháu. Tôi không còn khoẻ như xưa.', 'Cụ làm gần hết mà. Cháu chỉ giúp chút xíu.', 'Ha! Cháu tử tế với ông già này quá.', 'Không có gì. Dù sao cháu cũng chẳng bận gì.', 'Ừm.', 'Vâng, cháu thấy rồi.', 'Hừ.'],
    ],
    good: 'Vào đây. Tôi cho cháu xem đồng hồ nó nghĩ thế nào.',
    bad: 'Phần còn lại tôi tự làm được. Chào cháu.',
  },
  present: {
    turns: [
      ['Tôi làm cái này cho bạn. Con chim. Bằng gỗ.', 'Ồ, cảm ơn bạn! Bạn tự làm à?', 'Ba buổi tối đấy.', 'Cảm ơn.', 'Hừm.', 'Chim á? Chắc không? Trông như củ khoai có chân.', 'Là con chim.'],
      ['Tôi làm mặt không khéo lắm.', 'Tôi thích mà. Trông nó thân thiện.', 'Thân thiện. Ừ, có lẽ.', 'Cũng được.', 'Chỉ được thôi.', 'Ừ, cái mặt kỳ thật. Mắt đặt sai chỗ rồi.', 'Vậy trả lại đây.'],
      ['Bạn sẽ để nó ở đâu?', 'Cạnh giường tôi, để sáng nào cũng thấy nó.', 'Chỗ đó hay đấy.', 'Đâu đó. Phải tìm chỗ đã.', 'Đâu đó.', 'Chắc cất vào hộp.', 'Vào hộp. Tôi hiểu.'],
      ['Có gì đặc biệt đâu.', 'Với tôi thì đặc biệt. Cảm ơn bạn lần nữa.', 'Vậy tôi mừng.', 'Đúng thế.', 'Hừm.', 'Lần sau mua đồ ở cửa hàng đàng hoàng đi.', 'Sẽ không có lần sau.'],
    ],
    good: 'Tuần sau tôi làm cho nó một người bạn. Chắc là con cáo.',
    bad: 'Tôi phải về rừng đây.',
  },
  queue: {
    turns: [
      ['Người tiếp theo! Vâng, bạn ở cuối hàng?', 'Chị Suri ơi, em nghĩ là tới lượt em.', 'Ôi! Thế à? Xin lỗi em nhé.', 'Tôi đây. Tôi đứng đây hai mươi phút rồi.', 'Ừ, tôi thấy bạn rồi.', 'Này! Chị mù à?', 'Mù? Tôi đang bận!'],
      ['Xin lỗi, hôm nay đông quá. Em lấy gì nào?', 'Không sao ạ. Cho em một cân tôm được không ạ?', 'Một cân. Tuyệt.', 'Một cân tôm.', 'Được.', 'Nhanh lên chút đi. Tôm. Tôi không muốn chờ thêm tiếng nữa.', 'Tôi có hai tay thôi nhé.'],
      ['Ôi, chị chỉ còn nửa cân thôi.', 'Không sao đâu ạ. Còn bao nhiêu em lấy bấy nhiêu.', 'Em dễ tính ghê. Chị thích thế.', 'Nửa cân? Hừm. Được.', 'Nửa cân ngon đấy.', 'Chị chẳng bao giờ có gì. Chẳng hiểu sao tôi lại tới đây.', 'Vậy đến sớm hơn đi!'],
      ['Gì nữa không em?', 'Dạ đủ rồi, cảm ơn chị. Chúc chị bán hàng suôn sẻ!', 'Ha! Chị cần lắm đấy.', 'Không.', 'Được. Sáu xu.', 'Ở sạp này thì không.', 'Tôi cũng chẳng cần!'],
    ],
    good: 'Bảy giờ mai đến nhé. Chị để dành tôm ngon nhất cho em.',
    bad: 'Sáu xu. Người tiếp theo!',
  },
  opinion: {
    turns: [
      ['Sao? Cô tự sơn chuồng đấy. Cháu thấy thế nào?', 'Trông tươi vui thật ạ! Cô sơn mất bao lâu?', 'Hai ngày. Tay cô vẫn còn đau.', 'Hồng quá nhỉ.', 'Cô biết nó màu gì.', 'Nói thật nhé? Kinh khủng. Từ bến cảng đã thấy rồi.', 'Có ai hỏi cháu đâu. À thì, cô có hỏi.'],
      ['Nói thật đi. Có chói quá không?', 'Với cháu thì hơi chói, nhưng vài tuần nữa chắc sẽ dịu hơn.', 'Nắng sẽ làm nó phai. Đúng.', 'Vâng, chói quá. Đáng ra cô nên hỏi ai đó trước khi mua sơn.', 'Được. Cảm ơn.', 'Nhìn nhức cả mắt.', 'Vậy nhắm mắt lại.'],
      ['Mấy con bò không chịu lại gần.', 'Có khi chúng chỉ cần thời gian để quen thôi ạ.', 'Bò ghét thay đổi thật.', 'Đó là một vấn đề.', 'Tôi biết đó là vấn đề.', 'Đến bò còn có gu hơn người chọn màu hồng đó.', 'Để yên cho bò của tôi.'],
      ['Cô có nên sơn lại không?', 'Nếu là cô, cháu sẽ đợi một tháng rồi mới quyết.', 'Một tháng. Hợp lý.', 'Tuỳ cô. Chuồng của cô, cô thích sao thì làm.', 'Nói thế chẳng giúp gì.', 'Hiển nhiên rồi.', 'Hiển nhiên! Vậy cầm chổi sơn đi.'],
    ],
    good: 'Cháu thật lòng mà không phũ. Hiếm lắm.',
    bad: 'Lần sau cô hỏi mấy con bò.',
  },
  cancel: {
    turns: [
      ['Con đây rồi! Súp cho tối nay sắp xong rồi.', 'Bà ơi, con e là có tin không vui về tối nay.', 'Ồ? Ngồi xuống kể bà nghe.', 'Tối nay con không đến được.', 'Ồ. Thế thôi à?', 'À chuyện đó. Quên tối nay đi, con có kế hoạch khác rồi.', 'Quên đi à?'],
      ['Có chuyện gì thế?', 'Bác Marlo cần người giúp phà, con không từ chối được.', 'Lại cái thuyền cũ đó.', 'Có việc đột xuất. Giờ hơi khó giải thích.', 'Có việc?', 'Con có việc hay hơn để làm.', 'Hay hơn súp của bà. Bà hiểu.'],
      ['Nhưng bà nấu từ trưa tới giờ.', 'Con biết, con áy náy lắm. Mình chuyển sang ngày mai được không bà?', 'Ngày mai… thật ra súp để hôm sau còn ngon hơn.', 'Con xin lỗi nhé.', 'Ừm.', 'Có ai bảo bà nấu nhiều thế đâu. Bà hỏi con trước là được mà.', 'Con bảo con sẽ đến mà!'],
      ['Thôi được, ngày mai. Bảy giờ nhé?', 'Bảy giờ là đẹp ạ. Con sẽ mang bánh mì.', 'Mang cả cái bụng đói nữa con nhé.', 'Con sẽ cố.', 'Cố à?', 'Nếu không có việc gì khác. Con không hứa trước được.', 'Vậy bà ăn một mình.'],
    ],
    good: 'Đi giúp Marlo đi. Mang cho ông ấy ít súp nữa!',
    bad: 'Vậy bà cất súp đi.',
  },
  damaged: {
    turns: [
      ['À, trả cuốn “Birds of the Coast” rồi à?', 'Vâng, nhưng em cần nói với thầy một chuyện trước.', 'Nghe nghiêm trọng đấy.', 'Vâng. Đây ạ. Tối qua em đọc xong.', 'Cảm ơn. Khoan. Sao nó ướt?', 'Vâng. Thầy đừng mở ra.', 'Em nói gì cơ?'],
      ['Nói tiếp đi.', 'Em bị mắc mưa, mấy trang sách bị ướt. Em rất xin lỗi thầy.', 'Hừm. Để tôi xem.', 'Trời mưa.', 'Rồi sao?', 'Sách của thầy không chống nước, đâu phải lỗi của em?', 'Chúng cũng đâu phải cái ô.'],
      ['Mấy trang này không phẳng lại được nữa.', 'Em muốn đền phần hư hại, nếu được ạ.', 'Em thật tử tế.', 'Có tệ không? Em thấy trông vẫn tạm ổn mà.', 'Không hay đâu.', 'Vẫn đọc được mà, phải không?', 'Vấn đề đâu phải ở đó.'],
      ['Em có thể giúp tôi hong khô chúng. Mất một tiếng.', 'Em rất sẵn lòng. Thầy cứ chỉ em cách làm.', 'Vậy lấy giấy thấm. Theo tôi.', 'Một tiếng á? Thôi được. Chắc em cũng dành ra được nếu phải thế.', 'Nghe hào hứng nhỉ.', 'Em thà trả tiền còn hơn.', 'Tuỳ em.'],
    ],
    good: 'Đa số người ta giấu sách ướt ra sau kệ. Cảm ơn em đã không làm thế.',
    bad: 'Đưa thẻ của em đây. Tôi sẽ ghi chú lại.',
  },
  interrupt: {
    turns: [
      ['Như tôi đang nói, ngân sách lễ hội…', 'Xin lỗi Thị trưởng. Tôi xin phép ngắt lời.', 'Vâng? Chuyện gì?', 'Thị trưởng, tôi cần nói với bà một chuyện ngay bây giờ.', 'Tôi đang họp.', 'Dừng lại! Chuyện này quan trọng hơn.', 'Ở đây tôi quyết định cái gì quan trọng.'],
      ['Chờ mười phút được không?', 'Tôi e là không được. Phà đang gặp sự cố.', 'Sự cố gì?', 'Không.', 'Không à?', 'Nếu chờ được mười phút thì tôi đứng đây làm gì?', 'Để ý giọng điệu nhé.'],
      ['Vậy nói nhanh đi.', 'Bác Marlo nói máy phà bị tắt, và trên phà đang có người.', 'Bao nhiêu người?', 'Phà hỏng rồi.', 'Hỏng thế nào?', 'Phức tạp lắm. Cứ đi với tôi rồi bà sẽ tự thấy.', 'Tôi không “cứ đi” như thế.'],
      ['Được. Tôi đến ngay.', 'Cảm ơn bà. Xin lỗi lần nữa vì đã cắt ngang cuộc họp.', 'Bạn làm đúng mà.', 'Tốt.', 'Hừm.', 'Mãi mới chịu.', 'Bạn nói gì cơ?'],
    ],
    good: 'Lần sau cứ ngắt lời tôi sớm hơn.',
    bad: 'Lát nữa ta sẽ nói về cách cư xử của bạn.',
  },
  favour: {
    turns: [
      ['Phà nghỉ rồi, hết ngày rồi.', 'Cháu biết ạ. Không biết cháu nhờ bác một việc được không?', 'Nhờ một việc. Hừm. Nói đi.', 'Tối nay cháu cần phà. Có việc khá quan trọng.', 'Cháu cần. Bác hiểu rồi.', 'Trời còn chưa tối mà.', 'Bác bảo tối là tối.'],
      ['Việc gì?', 'Tối nay mình qua vịnh được không ạ? Để lấy thuốc cho bà Nana.', 'Cho Nana à? Sao không nói sớm?', 'Chở cháu qua vịnh.', 'Đó là ra lệnh, không phải nhờ.', 'Đó là việc của bác mà? Người ta trả tiền để bác chở còn gì?', 'Việc của bác hết từ sáu giờ.'],
      ['Bác không thích vịnh ban đêm.', 'Cháu hiểu. Nếu không quan trọng cháu đã không nhờ.', 'Ừ. Chắc là vậy.', 'Có hai mươi phút thôi mà.', 'Hai mươi phút dài lắm.', 'Bác sợ à? Cháu tưởng dân đi biển không sợ tối.', 'Ăn nói cẩn thận, cháu.'],
      ['Thôi được. Nhưng đi chậm thôi.', 'Bác muốn chậm bao nhiêu cũng được. Cháu thật sự biết ơn bác.', 'Hừm. Lấy cái đèn đi.', 'Được.', 'Được.', 'Chậm á? Đi kiểu bác thì nửa đêm mới tới.', 'Vậy cháu bơi đi.'],
    ],
    good: 'Thuốc của Nana. Tất nhiên rồi. Bám chắc nhé.',
    bad: 'Ngày mai. Chuyến đầu tiên. Ngủ ngon.',
  },
  draft: {
    turns: [
      ['Bạn đọc rồi à? Đừng khách sáo. Tôi muốn nghe thật.', 'Có nhiều chỗ tôi thích lắm. Tôi góp ý từng phần một có tiện không?', 'Được. Tôi cũng nghĩ theo cách đó.', 'Ổn. Có vài vấn đề, nhưng sửa một hai cuối tuần là xong.', 'Vấn đề nào?', 'Bạn hỏi thì tôi nói: nó là một mớ hỗn độn.', 'Hỗn độn. Ba mùa đông làm việc đấy.'],
      ['Còn chương về dấu chân thì sao?', 'Hình vẽ tuyệt vời. Tôi có hơi lạc ở mấy đoạn văn dài.', 'Lạc. Chính xác là ở đâu?', 'Mấy đoạn văn dài quá.', 'Chúng kỹ lưỡng.', 'Chẳng ai đọc quá trang đầu, tôi đọc chỉ vì bạn nhờ.', 'Bạn đọc đấy thôi.'],
      ['Tôi muốn đưa vào mọi thứ mình biết.', 'Kiến thức đó chính là sức mạnh của nó. Có lẽ một phần nên để vào phụ lục?', 'Phụ lục. Vậy là không phải bỏ gì.', 'Không thể đưa vào mọi thứ được.', 'Sao lại không?', 'Đó chính là vấn đề. Bạn nhét mọi thứ vào nên chẳng còn gì nổi bật.', 'Giờ kiến thức lại là vấn đề à?'],
      ['Bản sau bạn xem giúp nữa nhé?', 'Tôi rất vinh dự. Hai tuần nữa nhé?', 'Hai tuần. Tôi sẽ sẵn sàng.', 'Nếu tôi có thời gian. Dạo này hơi bận.', 'Tôi hiểu.', 'Chỉ khi nó ngắn hơn.', 'Vậy chắc thôi.'],
    ],
    good: 'Bạn đọc như người dò dấu: nhận ra chỗ người ta lạc đường.',
    bad: 'Tôi sẽ cất nó trong ngăn kéo thêm một thời gian.',
  },
  ownup: {
    turns: [
      ['Cảm ơn đã trông sạp giúp! Mọi việc ổn chứ?', 'Hầu hết ổn, nhưng có chuyện em nên nói trước khi chị đếm tiền.', 'Ối. Nói đi.', 'Cũng tạm.', 'Tạm là sao?', 'Vâng, hoàn hảo. Chị tự làm chắc cũng không hơn được.', 'Vậy sao tiền trong hộp lại thiếu?'],
      ['Có chuyện gì?', 'Em tính thiếu tiền cua cho khách sạn. Hoàn toàn là lỗi của em.', 'Khách sạn! Thiếu bao nhiêu?', 'Đơn của khách sạn có chút nhầm lẫn, đại loại vậy.', 'Nhầm lẫn. Ai nhầm?', 'Bảng giá của chị không tài nào đọc nổi.', 'Ai cũng đọc được cả.'],
      ['Thế là mất đứt hai mươi xu.', 'Em biết ạ. Em muốn tự bù phần thiếu.', 'Em không cần phải làm thế.', 'Cũng đâu có nhiều lắm, phải không?', 'Bằng cả buổi sáng làm việc đấy.', 'Khách sạn thiếu gì tiền; chị nên lấy giá cao hơn.', 'Đừng dạy tôi cách bán hàng.'],
      ['Thôi, ít ra em cũng nói với chị.', 'Đó là điều ít nhất em nên làm. Em đã ghi lại chỗ sai để không lặp lại nữa.', 'Cái đó thì chị thích.', 'Tất nhiên.', 'Ừm.', 'Vậy là ổn rồi nhỉ? Tốt, vì em cũng đang định nhờ chị một việc.', 'Để xem đã.'],
    ],
    good: 'Giữ tiền của em đi. Giúp thật thà đáng giá hơn hai mươi xu.',
    bad: 'Từ giờ chắc chị tự trông sạp.',
  },
  chimes: {
    turns: [
      ['Nghe không? Chiếc đồng hồ trong xưởng tôi bốn mươi năm chưa lỡ giờ nào.', 'Chiếc đồng hồ thật đáng nể. Thật ra cháu muốn nói với cụ một phần về chuyện đó.', 'Ồ? Có chuyện gì sao?', 'Cháu có nghe. Mỗi giờ một lần, suốt cả ngày lẫn đêm.', 'Tuyệt vời, phải không?', 'Vâng, giá mà nó lỡ đi.', 'Cháu nói gì cơ!'],
      ['Cháu cứ nói thẳng.', 'Cháu ngủ rất tỉnh, nên tiếng chuông ban đêm hơi khó với cháu.', 'Trời ơi. Tôi chưa từng nghĩ tới.', 'Tiếng chuông làm cháu không ngủ được.', 'Chuông là để nghe mà.', 'Đồng hồ của cụ làm cháu phát điên, chắc cả phố cũng vậy.', 'Nó ở đây trước cháu lâu lắm rồi.'],
      ['Đêm nào nó cũng điểm chuông.', 'Cháu không muốn thay đổi nó. Cháu chỉ tự hỏi có cách nào cho nó êm hơn sau nửa đêm không ạ.', 'Thật ra có một cái cần gạt ban đêm.', 'Cụ tắt nó đi không được à?', 'Tắt? Không ai tắt nó cả.', 'Vậy đã tới lúc nó nên ngừng.', 'Chào cháu.'],
      ['Tôi có thể cho nó im từ nửa đêm tới sáu giờ. Vậy được không?', 'Thế là khác hẳn rồi ạ. Cháu biết ơn cụ lắm.', 'Có gì đâu.', 'Chắc cũng được.', 'Chắc.', 'Bảy giờ thì tốt hơn. Thời nay có ai dậy lúc sáu giờ đâu.', 'Sáu. Nhận hay không thì tuỳ.'],
    ],
    good: 'Tối nay ngủ ngon nhé. Nó với tôi sẽ thì thầm thôi.',
    bad: 'Nó sẽ điểm chuông như xưa nay vẫn thế.',
  },
  sunday: {
    turns: [
      ['Chủ nhật cháu rảnh chứ? Cỏ khô không chờ được.', 'Bình thường cháu sẽ nhận lời, nhưng lần này cháu đành phải từ chối.', 'Không à? Không giống cháu chút nào.', 'E là không phải chủ nhật này. Tuần sau có thể rảnh, có thể không.', 'Sao không?', 'Trông cháu giống nhân công của cô à?', 'Trông cháu giống người từng giúp tôi.'],
      ['Có một buổi sáng thôi mà.', 'Cháu biết, và cháu ngại làm cô thất vọng. Cháu đã tự hứa cho mình một ngày nghỉ hẳn hoi.', 'Hừm. Cháu làm ba chủ nhật rồi thật.', 'Có bao giờ chỉ một buổi sáng đâu.', 'Cũng đúng.', 'Lần trước cô cũng nói y vậy.', 'Và lần trước cháu đã đến.'],
      ['Vậy ai giúp tôi đây?', 'Cô thử hỏi Pip chưa? Em ấy đang muốn kiếm ít tiền tiêu vặt.', 'Pip. Nó bé, nhưng hăng hái.', 'Cháu không biết.', 'Tôi cũng không.', 'Đâu phải việc của cháu? Chuyện cỏ khô cô biết từ mấy tuần rồi.', 'Ừ. Là việc của tôi. Như mọi khi.'],
      ['Còn chủ nhật sau?', 'Thứ sáu cô hỏi lại cháu nhé. Được thì cháu vui lòng đến.', 'Thứ sáu vậy. Công bằng.', 'Để xem đã. Xa thế khó nói chắc.', 'Tức là không.', 'Cô đừng được đà lấn tới.', 'Được. Tôi không nhờ nữa.'],
    ],
    good: 'Nghỉ đi cháu. Cháu xứng đáng, đáng ra cô phải nói sớm hơn.',
    bad: 'Tôi sẽ xoay xở. Lúc nào chẳng thế.',
  },
  remind: {
    turns: [
      ['Chiều đẹp trời. Cháu xuống đây làm gì?', 'Cháu tình cờ đi ngang, tiện thể hỏi xem chiếc thuyền nhỏ tới đâu rồi ạ.', 'Chiếc thuyền nhỏ… à.', 'Bác nói sẽ sửa thuyền cho cháu. Bác bảo chỉ mất vài ngày.', 'Bác nói thế à?', 'Thuyền của cháu. Ba tuần rồi đấy, thuyền trưởng.', 'Bác biết đếm.'],
      ['Bác chưa động tới. Cái phà chiếm hết thời gian.', 'Cháu hiểu mà; bác nhiều việc quá. Cháu làm gì cho nhanh hơn được không ạ?', 'Cháu có thể chà nhám thân thuyền.', 'Cháu hiểu rồi.', 'Hừm.', 'Vậy là bác quên. Ít ra bác cũng nên nói, chứ để cháu chờ suốt.', 'Bác không quên. Bác bận.'],
      ['Bác đã hứa với cháu rồi.', 'Và cháu chưa thấy bác thất hứa bao giờ. Cháu cũng không vội lắm đâu ạ.', 'Không. Bác không thất hứa.', 'Vâng, bác hứa rồi. Mình đã bắt tay nhau ở cầu tàu đằng kia.', 'Bác biết.', 'Lời hứa đó đáng giá bao nhiêu.', 'Đáng giá lắm đấy.'],
      ['Thứ bảy. Thứ bảy bác làm.', 'Thứ bảy thì tuyệt quá. Cháu sẽ mang giấy nhám và cà phê.', 'Cà phê đậm nhé.', 'Được. Thứ bảy.', 'Thứ bảy.', 'Thấy mới tin. Trước bác cũng nói kiểu đó rồi.', 'Vậy cháu tự mà xem.'],
    ],
    good: 'Bảy giờ thứ bảy. Nó sẽ nổi còn tốt hơn lúc mới.',
    bad: 'Lúc nào làm được thì bác làm.',
  },
  apology: {
    turns: [
      ['Tôi nợ bạn một lời xin lỗi. Ở buổi họp hội đồng tôi đã hơi vội vàng.', 'Tôi trân trọng việc bà nói ra. Chắc không dễ dàng gì.', 'Không dễ. Cảm ơn bạn đã nhận ra.', 'Không sao. Bà đừng bận tâm. Thật ra tôi gần quên rồi.', 'Tôi có bận tâm chứ.', 'Hơi vội vàng? Cũng là một cách nói.', 'Tôi đang cố xin lỗi đấy.'],
      ['Đáng ra tôi phải kiểm tra sự thật trước khi nói.', 'Ai cũng có lúc nói vội. Điều quan trọng với tôi là bà đã sửa lại.', 'Tôi cũng định sửa lại trước mọi người.', 'Vâng, đáng ra là vậy.', 'Đúng thế.', 'Thị trưởng thì càng phải biết điều đó. Tưởng đó là một phần công việc chứ.', 'Tôi biết chức vụ của mình.'],
      ['Tôi sẽ đính chính ở buổi họp tới.', 'Thế là hơn cả điều tôi dám mong. Cảm ơn bà.', 'Bạn xứng đáng được như vậy.', 'Tốt.', 'Vâng.', 'Mong là vậy. Cả thị trấn đã nghe điều bà nói về tôi.', 'Tôi thấy bạn không muốn làm chuyện này dễ hơn.'],
      ['Tôi mong chuyện này không chen vào giữa chúng ta.', 'Với tôi, chuyện đó qua rồi. Tôi muốn nhìn về phía trước hơn.', 'Vậy là ta hiểu nhau.', 'Để xem sao đã. Mấy chuyện này cần thời gian, chắc bà cũng biết.', 'Tôi cho thế là công bằng.', 'Cái đó còn tuỳ vào bà.', 'Vậy sao.'],
    ],
    good: 'Bạn rộng lượng khi mình đúng. Hội đồng nên học điều đó.',
    bad: 'Tôi đã nói điều cần nói. Chào bạn.',
  },
  critique: {
    turns: [
      ['Tôi đọc bài của em rồi. Tôi e là nó không chặt chẽ.', 'Nghe cũng buồn, nhưng em thà biết. Nó bắt đầu lỏng từ chỗ nào ạ?', 'Trang hai. Ngồi xuống đi.', 'Ồ. Em tưởng cũng ổn. Ít ra bạn em có vẻ thích.', 'Không ổn.', 'Xin phép thầy, em ngờ là thầy đọc chưa kỹ.', 'Tôi đọc hai lần. Đáng tiếc.'],
      ['Phần hai của em mâu thuẫn với phần một.', 'Em chưa thấy điều đó. Thầy cho em xem hai đoạn cạnh nhau được không ạ?', 'Đây. Và đây.', 'Thế ạ?', 'Hoàn toàn.', 'Cái đó tuỳ cách hiểu. Người đọc kỹ sẽ thấy ý em.', 'Đó là vấn đề lô-gích.'],
      ['Còn kết luận thì chỉ là khẳng định suông.', 'Em xin nhận ý đó. Chắc em hết dẫn chứng và mong không ai để ý.', 'Ha. Lúc nào cũng có người để ý. Nhưng ít ai thừa nhận.', 'Em sẽ viết lại.', 'Viết đi.', 'Thầy khắt khe không cần thiết.', 'Tôi đang chính xác.'],
      ['Tôi công nhận, có một ý hay bị vùi trong đó.', 'Vậy cũng đáng công viết dở để tìm ra nó. Theo thầy em nên phát triển ý nào?', 'Hồ sơ bến cảng. Bắt đầu từ đó.', 'Có một thôi ạ? Em mong được hai ba ý, vì em viết mất mấy tuần.', 'Một là hơn nhiều người rồi.', 'Đáng ra thầy nên mở đầu bằng câu đó.', 'Khen trước là để dỗ trẻ con.'],
    ],
    good: 'Mang bản sau cho tôi. Tôi đang mong được tranh luận với nó.',
    bad: 'Em lấy bài ở trên bàn.',
  },
  gossip: {
    turns: [
      ['Em không đoán nổi chị nghe được gì về Fern đâu.', 'Chị biết em mà, em dở mấy chuyện đồn đại lắm. Hôm nay sạp thế nào chị?', 'Ôi, em chán ghê. Bận, em hỏi thì chị nói.', 'Chị nghe được gì?', 'Này! Lại gần đây.', 'Lại buôn chuyện à Suri? Tưởng chị bận với đống cá chứ.', 'Đó gọi là quan tâm!'],
      ['Người ta bảo cô ấy bán gỗ không phải của mình.', 'Nghe không giống Fern mà em biết. Em muốn nghe từ chính cô ấy.', 'Ờ… chỉ là người ta nói thôi.', 'Thế ạ? Em không rõ. Mùa này em ít lên rừng lắm.', 'Có ai rõ đâu. Thế mới vui.', '“Người ta” là ai thì cũng ngu ngốc.', 'Một trong số đó là em họ chị đấy.'],
      ['Nhưng em không thấy lạ à?', 'Em nghĩ chắc có lời giải thích rất bình thường. Thường là thế.', 'Giải thích bình thường thì chẳng bán được cá.', 'Chắc cũng hơi lạ.', 'Thấy chưa? Em cũng nghĩ thế.', 'Thật lòng thì em thấy lạ hơn là chị thích mấy chuyện này đến thế.', 'Vâng, xin lỗi vì đã mở miệng.'],
      ['Em không kể với cô ấy là chị nói đấy chứ?', 'Tất nhiên là không. Nhưng nếu chị áy náy, chắc cô ấy thích được hỏi hơn là bị bàn tán.', 'Hừm. Hỏi. Chắc chị hỏi được.', 'Không.', 'Tốt.', 'Có thể. Cô ấy có quyền biết ai đang nói về mình.', 'Biết ngay là không nên kể với em.'],
    ],
    good: 'Em nói đúng. Chị sẽ mang cá sang rồi hỏi thẳng.',
    bad: 'Coi như chị chưa nói gì. Khách tiếp theo!',
  },
  tree: {
    turns: [
      ['Mặt cháu ỉu xìu thế kia. Nói đi.', 'Là về cây táo già ạ, cháu tiếc là tin không vui.', 'Nói tiếp đi. Cô nghe đây.', 'Sáng nay Fern xem cây táo, rồi nhờ cháu tới gặp cô.', 'Rồi sao? Cô ấy nói gì?', 'Cây sắp chết. Phải chặt thôi.', 'Nói toẹt ra thế à?'],
      ['Nặng tới mức nào?', 'Fern nói phần mục đã lan tới thân. Cô ấy nghĩ không cứu được nữa.', 'Tới thân. Cô sợ đúng điều đó.', 'Khá nặng. Cháu không rành, nhưng trông cô ấy không vui chút nào.', '“Khá nặng” là nặng cỡ nào?', 'Về cơ bản thì thành củi rồi.', 'Cái cây đó nuôi ba thế hệ đấy.'],
      ['Bà của cô trồng nó vào năm bà lấy chồng.', 'Cháu biết nó quý với cô thế nào. Hôm nay không cần vội quyết gì đâu ạ.', 'Ừ. Không phải hôm nay.', 'Nó sống thọ rồi mà.', 'Đúng. Nhưng nói thế cũng chẳng đỡ.', 'Thì có gì tồn tại mãi đâu. Cây cũng như người, đến rồi đi.', 'Tôi đâu có hỏi triết lý.'],
      ['Nó có lây sang mấy cây non không?', 'Có thể ạ, nên Fern không muốn để lâu. Cô ấy đề nghị giâm cành trước, để một phần của nó còn sống tiếp.', 'Giâm cành. Bà chắc sẽ thích.', 'Có, nên cô phải làm ngay.', 'Tôi biết mình phải làm gì.', 'Hiển nhiên. Vì thế mới phải chặt ngay.', 'Đừng “hiển nhiên” với tôi trên đất của tôi.'],
    ],
    good: 'Mình cùng giâm cành nhé. Cháu trồng cây đầu tiên.',
    bad: 'Bảo Fern là cô sẽ nghĩ. Một mình.',
  },
  sides: {
    turns: [
      ['Cháu nghe rồi đấy. Gọi phà của bác là cái bồn tắm nổi! Nói xem có quá đáng không.', 'Cháu thấy câu đó làm bác đau. Bác chăm chiếc phà ấy ba mươi năm rồi.', 'Ba mươi mốt.', 'Chắc cô ấy không cố ý. Lúc mệt người ta nói đủ thứ.', 'Từng chữ đều cố ý.', 'Thì nó cũng hơi rò nước thật.', 'Đến cháu cũng thế!'],
      ['Vậy cháu đồng ý là cô ta sai.', 'Cháu không muốn đứng về phe nào; cháu quý cả hai. Nhưng cháu nghĩ lúc đó cả hai đều chưa cư xử hay lắm.', 'Hừm. Cả hai.', 'Cháu không để ý nghe lắm.', 'Cháu đứng ngay đó mà.', 'Nói thật, bác cũng tệ như cô ấy.', 'Cháu là bạn của ai đấy?'],
      ['Cô ta gây sự trước. Bảo bác giao thùng hàng muộn.', 'Cháu hỏi cho biết thôi, hàng có muộn không ạ?', 'Một tiếng. Chắc hai.', 'Ai gây trước không quan trọng. Cả hai đều lớn tuổi rồi.', 'Với bác thì quan trọng.', 'Thế có muộn không? Bác hay muộn lắm.', 'Hay muộn!'],
      ['Bác công nhận, hai tiếng với cá là lâu.', 'Chắc bác nên nói với cô ấy đúng câu đó. Cháu đoán cô ấy sẽ nhượng bộ một nửa.', 'Một nửa. Hừm. Còn cái bồn tắm?', 'Vậy là cả hai đều sai.', 'Bác không nói thế.', 'Đấy nhé. Lỗi của bác từ đầu, giờ bác tự nói ra rồi.', 'Bác không hề nói thế.'],
    ],
    good: 'Mai bác sẽ giao hàng của cô ấy trước. Và cho cô ấy đặt tên phà nghe tử tế hơn.',
    bad: 'Bác tự giải quyết. Không cần khuyên.',
  },
};
