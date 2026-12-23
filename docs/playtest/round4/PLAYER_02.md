# PLAYER 02: báo cáo chơi thử

**Tóm lại:** phần nghe hiểu và suy luận (Vụ mất đồ, Lạc trong Sương, Đèn thời gian, Đài) rất tốt. Phần tự gõ và tự xếp câu chấm chưa đáng tin: **19 câu đúng bị từ chối**, trong khi câu sai ngữ pháp rõ ràng vẫn được ghi nhận. Tệ nhất là "Chỉ đường cho khách" và "Một câu cho hôm nay".

## 1. Nhân vật, phạm vi, giới hạn

Nhân vật: 27 tuổi, B1 gần B2, hay chơi game điện thoại, ghét bị chấm oan. Người chơi là AI đóng vai.

| | Phần A (người mới, desk) | Phần B (bản lưu B2, phone) |
|---|---|---|
| Số lệnh | 191 | 1335 |
| Play time | 314 giây | 1606 giây |
| Lỗi console | 0 | 0 |

- Xong nhiệm vụ đầu: **119 giây play time, lệnh thứ 92** (kể cả bài kiểm tra 12 câu). Xong nhiệm vụ hai: khoảng 282 giây, lệnh 166.
- Bấm nhầm 3, kẹt 2 (tìm cừu ở Đài, tìm bánh mì ở Bếp), dùng trợ giúp 3 (Chỉ đường 2, Gợi ý ở Tháp 1).
- Đã chơi tới màn kết quả: cả 11 trò và ca "Chỉ đường cho khách" (2 ca). "Đặt vào đâu?" chơi hết 4 món, nhưng ca này không có màn kết quả.
- 9 trò ngoài phạm vi: chưa chơi, ghi null.

Giới hạn cần biết khi đọc:
- Tôi không mở ảnh ở mọi bước. Nhiều màn chữ tôi đọc qua dòng TEXT, nên các lỗi chỉ thấy bằng mắt có thể bị sót.
- Play time thấp hơn người thật nhiều: tôi không `wait` đủ thời gian đọc ở mọi màn.
- Có câu tôi cố tình trả lời sai để xem phản hồi. Vì vậy số điểm thắng thua không phải là trình độ thật của nhân vật.
- Lái thuyền bằng công cụ rất thô. Phần lớn cổng trượt ở ván nghiêm túc là do công cụ, nên điểm "điều khiển" của trò này kém chắc chắn.
- Công cụ vài lần báo "driver error: clock.pauseAt". Đó là lỗi công cụ, không tính cho game.
- Ngoài BRIEF, tôi có xem lướt mã của chính công cụ `play.mjs` để biết cách bấm ô chọn. Không đọc mã nguồn game.

## 2. Ba mươi phút đầu (thời gian người thật là ước lượng)

**0–1 phút (đo: khoảng 5 giây).** Hiểu ngay: đảo bị sương lấy mất lời, trả lại bằng tiếng Anh. Một nút Bắt đầu, hai lựa chọn rõ (0001, 0002).

**1–5 phút (đo: tới giây 30).** Bài kiểm tra 12 câu, xếp B2 sau 7 câu đúng, 1 sai, 4 "Không biết". Câu hỏi khó nhanh nhưng hợp lý. Bấm "Không biết" thì nhảy luôn, không cho xem đáp án (0011). Người muốn học sẽ tiếc. Game chỉ rõ cách đi và có nút "Tới đó".

**5–15 phút (đo: tới giây 125).** Nhiệm vụ "What the Bridge Remembers" đúng sức: ba câu khắc trên cầu, phải suy luận Wren mong gì (0046). Chọn sai được giải thích đúng vào chỗ sai (0049). Hai điểm trừ:
- Lỗi "wanted her sister *stopping*" chỉ được giải thích là "chưa hợp với các từ đứng cạnh" (0068), không nói quy tắc want + người + to V.
- Tới lúc trả thưởng mới biết tiền công tính theo số bước đúng ngay: nhận 44/110 xu (0087). Nên nói trước.

**15–30 phút (đo: tới giây 314).** Xong "The Blank Pages": 4 từ, chạy tới đáp án trên mặt đất, rồi xếp lại đêm Wren mất tích. Sửa một biển, giúp Mayor Odile, mua mũ rơm 80 xu.

Trả lời thẳng:
- Hiểu game là gì, biết bắt đầu từ đâu: có.
- Tìm và xong nhiệm vụ đầu: có, không kẹt.
- Cảm giác đạt được: có ở nhiệm vụ hai (câu chuyện nối lại được). Nhiệm vụ đầu bị hụt vì tiền công 44/110.
- Kiếm và tiêu tiền: rõ. Được mặc thử trước khi mua (0177).
- Học được: evidence, witness, rumour, "used to", "had already left", câu hỏi gián tiếp không đảo ("Ask inside where the key is").
- Mục tiêu tiếp theo: có, "Tới gặp Old Bram".
- Mai có quay lại không (PĐ): có, vì chuyện của Wren và lá thư ký tên "W.". Điều kéo xuống là đồ vật dạy *frog*, *bird* cho người vừa được xếp B2 (0098).

## 3. Từng trò

### Chấm oan và cho qua: toàn bộ câu đã thử

| Trò | Câu tôi đưa | Game nói | Ảnh | Nhận xét |
|---|---|---|---|---|
| Tháp Sương | the ship's **log** | Sai, "logbook" | 0093 | Oan. "Ship's log" là cách nói chuẩn |
| Người đưa lời | Suri said you ought to have told her about the storm. | Sai | 0173 | Oan |
| Người đưa lời | Pip was wondering where you hid the biscuits | Sai | 0206 | Oan |
| Người đưa lời | Pip **asked me** where you hid the biscuits | Sai, hết lượt | 0211 | Oan |
| Người đưa lời | Nana Bo wants you to try her new recipe | Sai | 0227 | Oan nhẹ (đổi sắc thái) |
| Người đưa lời | Suri says it wasn't her who took your kite | Sai | 0246 | Oan nhẹ |
| Người đưa lời | Suri **says** she didn't take your kite | Sai, tô đỏ "says" | 0251 | Oan rõ |
| Người đưa lời | He wants to know if you are still angry with him | Sai | 0272 | Oan rõ |
| Ghép câu | he threw a flat stone on the water and it jumped | Sai | 0316 | Oan |
| Ghép câu | the candle glows inside a paper lantern | Sai | 0350 | Oan, đề không kèm nghĩa |
| Ghép câu | you cannot withhold the evidence from court | Sai | 0376 | Oan nhẹ |
| Một câu | Coffee. I used to hate it, but now I drink it every day. | Từ chối | 0447 | Oan |
| Một câu | Last year I saved a dog that was drowning in the river. | Từ chối | 0467 | Oan nặng |
| Chỉ đường | Go to the library in the old town. | "Chưa phải chỗ đó" | 1240 | Oan nặng |
| Chỉ đường | You can get warm at the campfire. | "Chưa phải chỗ đó" | 1247 | Oan nặng |
| Chỉ đường | It's the pier in the harbour. | "Chưa phải chỗ đó" | 1254 | Oan (pier = dock) |
| Chỉ đường | It's the barn, next to the windmill. | "Chưa phải chỗ đó" | 1261 | Oan nặng |
| Chỉ đường | That's the campfire | "Chưa phải chỗ đó" | 1277 | Oan nặng |
| Chỉ đường | It's the lighthouse, on the hill. | "Chưa phải chỗ đó" | 1298 | Oan nặng |

Câu **sai** được cho qua:

| Trò | Câu | Ảnh |
|---|---|---|
| Một câu | If I can unsay one thing, it will be the bad word I say with my mother yesterday. | 0440 |
| Một câu | By this time next year I **will finished** my english course and I **very like** it. | 0459 |
| Chỉ đường | It is cafe (thiếu "the") | 1291 |

Ngoài ra, "I was brave when I am save a dog in the river, he can not to swim." bị chặn vì lý do lạc đề (đòi từ nối, dù câu đã có "when"), rồi vẫn ghi được bằng nút "Vẫn ghi câu này" (0479, 0483).

Cách nói khác **được nhận**: "Suri suggested that you check the engine", "Suri said that you should've told her about the storm", "Nana Bo said you really had to try her new recipe", "Suri told me she didn't take your kite", "He asked if you are still angry with him", "on its head a male deer grows antlers", "My opinion about running has changed, because now I really enjoy it."

### Tháp Sương
Luật rõ ngay, có ví dụ, có dừng sớm. Thua hết 3 tim ở tầng 4, lần sau dừng ở tầng 7. Phản hồi sai cho biết nghĩa của từ mình vừa chọn (0023). Sau khi thua có "Luyện 3 câu vừa trượt". Khiên ở tầng 5 làm nó giống game thật. Đoán mò: khó đi xa vì có câu tự gõ. 5–10 lượt (PĐ): còn vui, nhưng *council* gặp 4 lần trong 3 lượt leo và phần luyện. Bấm ✕ mất lượt leo mà không báo. Đề xuất: mỗi 5 tầng một cửa trùm ghép ba từ đã sai.

### Người đưa lời
Hướng dẫn tốt nhất về mặt chữ: một ví dụ là hiểu (0115). Phản hồi đúng chỗ: gõ "should told" thì được nhắc "should have giữ nguyên; me → her" (0168). "asked where did you hide" bị bắt đúng (0201). Nhưng động từ tường thuật thì hiện tại (says, wants to know) bị từ chối. Ván hai, câu cuối của tôi đều được nhận mà kết quả là **0/3** (0280), vì chỉ tính lần đầu. Giới hạn 3 lần thử không báo trước. Thoát giữa chừng và tải lại trang đều giữ đúng lượt; chỉ phải nghe lại lời nhắn. 5–10 lượt (PĐ): chán vì đi bộ. Đề xuất: câu nằm ngoài danh sách thì nói "Mình chưa chắc, bạn chọn: giữ câu này hay sửa?" và không trừ điểm.

### Kho của Rosa
Lượt mẫu dạy được *a* và *the* không cần giải thích (0492, 0496). Màn đổi vai có hậu quả vui: Pip làm đúng lời sai của mình (0537). Đưa một cái cụ thể khi Rosa cần "another" vẫn đúng, rất công bằng. Quá dễ với B2: có lượt chỉ có đúng một cuộn dây. 5–10 lượt (PĐ): chán. Đề xuất: mức B2 trở lên cho hai câu nối nhau và không hiện nhãn tên.

### Đèn thời gian
Trò dạy ngữ pháp tốt nhất. Kéo thời gian rồi nhìn cảnh đổi là hiểu "has been -ing". Sai thì gạch đúng câu sai và nói vì sao (0585). Không đoán mò được vì chỉ có 2 lần thắp. Điểm trừ: cả 5 buổi đều có "for over half an hour", 5–10 lượt sẽ thành công thức (PĐ). Đề xuất: thêm since, by the time, until; và một buổi tự viết câu cho cảnh.

### Đua thuyền
| Ván | Cổng đúng | Thời gian | Sao |
|---|---|---|---|
| Nghiêm túc | 7/11 | 1:35,8 | 2 |
| Gần như không lái, một lần turbo | 2/11 | 1:53,6 | 1 |

Lái bừa không ăn được, tốt. Từ sai được hỏi lại ngay trong ván. Đẹp nhất trong 11 trò. Vấn đề là câu hỏi: người B2 gặp "Dad drinks ___: coffee / courage / come", "The ___ can sing: bird / bed / build". Ở câu "Từ nào ở chỗ trống?", giọng đọc đọc luôn cả câu có đáp án (0709), nên không cần hiểu gì. Đề xuất: hỏi ý của câu, và hai cổng nghe gần giống nhau.

### Đài Tiếng Vọng
Bài nghe rất thật: "go to the clock tower. No, sorry, not the clock tower: go to the place where people get water from under the ground". Tự nghe ra 3/4 việc. Tải lại trang giữ đúng việc 2/4. Hai chỗ khó chịu: đứng cạnh con cừu sống không được tính, phải tìm tượng cừu (0845); "say hello to Ione" xong thì Ione không đáp gì. Đề xuất: người và vật được gọi tên phải phản ứng.

### Bếp Nana
Bẫy nghe hay: "one fish is not enough. Make it two fish", "Get an apple, not the oranges". Lấy sai thì nhắc lại đúng câu của Nana (0917). Thoát bằng "Thôi" rồi vào lại vẫn giữ 1/4. Tìm bánh mì trên màn hẹp mệt, tôi phải bấm Chỉ đường. Khâu nấu quá dễ (nút tiếng Việt, từ wash/fry/cut). "Lấy thêm một nữa" lộ luôn phần nghe số lượng. Đề xuất: cho lấy món không theo thứ tự khi câu không yêu cầu.

### Ghép câu (Khó)
Thắng 5/5 vì được sửa lại sau lần đầu. Nhưng 3/5 câu tôi xếp đúng theo cách khác thì bị báo sai. Khi sai, lời giải thích là quy tắc chung không liên quan (0316, 0350). Nghĩa tiếng Việt bị giấu sau nút "Dịch", nên người chơi không biết game muốn "a candle" hay "the candle". Mức Khó vẫn có câu "Check the map to find the way". Đề xuất: hiện nghĩa hoặc cảnh trước, và nhận mọi thứ tự đúng ngữ pháp.

### Một câu cho hôm nay
Chơi 4 lần. Ý tưởng hay, câu hỏi hay. Màn hình có nói thật là máy chỉ kiểm mở đầu câu. Nhưng kết quả thực tế là ngược: câu chuẩn bị từ chối vì không mở đầu giống câu mẫu, câu "will finished ... very like" được ghi vào nhật ký và được đọc to lên. Lời từ chối còn nói "Chỉ Yes hay No thì chưa đủ" với một câu 12 từ (0467). Đề xuất: không chặn theo mở đầu; bắt các lỗi hay gặp (will + V-ed, very like, thì hiện tại đi với yesterday).

### Lạc trong Sương
Lời tả như câu đố: "My own voice came back to me from under the ground" (cái giếng). Gọi sai được so sánh "Ruby nói / Còn bạn", gợi ý gần hay xa, lần đầu gần đúng không mất lượt (1008). Muốn chơi tiếp. Điểm trừ: chỉ một người mỗi ván. Đề xuất: người thứ hai lạc xa hơn, chỉ trả lời câu hỏi của mình.

### Vụ mất đồ
Trò tôi thích nhất. Lời khai phải suy ra: "I was trying to work out which way was north" là có bản đồ. Sổ vụ án rất rõ (1159). Đoán sai thì chỉ ra đúng hai câu mâu thuẫn (1182). Điểm trừ: đi bộ nhiều (vừa vào đã 122 m), và chỉ ở người đầu tiên mới phải tự xếp câu hỏi. Đề xuất: cho chọn tên nghi phạm rồi đi thẳng tới đó.

### Việc làm: Đặt vào đâu?
Đặt sai được nói bằng tiếng Anh mình vừa đặt ở đâu: "That is to the left of the apple tree" (1209). Nhưng là trình độ A1. Bảng nhiệm vụ che gần một phần ba màn phone (1196). Khung nhìn xoay theo người nên "trái, phải theo màn hình" dễ rối. Hết ca không có màn kết quả, chỉ cộng xu (1229).

### Việc làm: Chỉ đường cho khách
Ca đầu 0/4, +0 xu, dù cả bốn câu đều chỉ đúng chỗ. Ca sau 2/4: "the library" và "It is cafe" được nhận. Chỉ có một lần trả lời, không được sửa. Câu hỏi là "where is…?" mà đáp án duy nhất là "It is the library", nên câu chỉ đường thật lại bị phạt.

## 4. Lỗi

| Mức | Lỗi | Tái hiện | Mong đợi / thực tế | Ảnh |
|---|---|---|---|---|
| P2 | Chỉ đường cho khách từ chối câu đúng | Việc làm > Chỉ đường, gõ "It's the barn, next to the windmill." | Đúng / "Chưa phải chỗ đó", mất lượt | 1261, 1240 |
| P2 | Một câu từ chối câu chuẩn, nhận câu sai | Xem bảng ở mục 3 | Ngược lại | 0467, 0459 |
| P2 | Người đưa lời từ chối says / wants to know / asked me | Xem bảng | Nhận | 0251, 0272, 0211 |
| P2 | Ghép câu chỉ nhận một cách với a/the và vị trí cụm nơi chốn | Xem bảng | Nhận | 0316, 0350 |
| P2 | Đua thuyền đọc luôn đáp án của câu điền từ | Vào cổng "Từ nào ở chỗ trống?" | Chừa trống / đọc cả câu | 0709 |
| P3 | Tháp không nhận "log" | Câu "ship's ___" | Nhận | 0093 |
| P3 | Con cừu sống không được tính | Đài, "find the sheep", đứng cạnh con cừu ngoài ruộng | Tính, hoặc nói rõ phải tìm tượng | 0845 |
| P3 | Bấm ✕ ở Tháp mất lượt leo, không cảnh báo | Leo 2 tầng, bấm ✕, vào lại | Hỏi hoặc giữ / bắt đầu lại | 0055, 0062 |
| P3 | Tháp báo "Kỷ lục mới: tầng 5" nhưng vẫn ghi "Kỷ lục 4" | Vượt kỷ lục giữa ván | Cập nhật | 0085, 0106 |
| P3 | Thưởng "Đúng ngay lần đầu" dù đã sai một câu | Nhiệm vụ 2, chọn "has stopped" trước | Không thưởng, hoặc nói rõ thưởng cho bước nào | 0127, 0159 |
| P3 | Thông báo đè lên lời Momo | Nhận nhiệm vụ đầu từ Fern | Không đè | 0044 |
| P3 | Mái nhà che vòng đáp án "clue" | Nhiệm vụ 2, câu 4 | Vòng nhìn thấy được | 0132 |
| P3 | Chạm vào Ione thì đi vượt qua, đứng trên đá | Hải đăng, chạm Ione từ xa | Dừng cạnh Ione | 0880 |
| P3 | Biển "CÂU SAI, SỬA GIÚP" không phản hồi trước khi xong nhiệm vụ đầu | Người mới, chạm biển | Mở, hoặc nói khi nào mở | 0038 |
| P3 | "Đặt vào đâu?" không có màn kết quả | Đặt xong món 4/4 | Có tổng kết | 1229 |

Không gặp P0, P1.

## 5. Mười vấn đề lớn nhất
1. Chỉ đường cho khách: chỉ đúng chỗ mà vẫn bị báo "Chưa phải chỗ đó".
2. Một câu cho hôm nay: từ chối câu chuẩn, ghi lại và đọc to câu sai.
3. Người đưa lời: thiếu nhiều cách tường thuật thông dụng, lại chỉ tính lần gõ đầu.
4. Ghép câu: nhiều thứ tự đúng bị coi là sai, giải thích không liên quan.
5. Câu hỏi quá dễ lẫn vào mức B2 (Đua thuyền, Kho của Rosa, Đặt vào đâu, frog/bird).
6. Đua thuyền: giọng đọc nói luôn đáp án.
7. Đi bộ và tìm đồ trên màn phone hẹp (Bếp, Vụ mất đồ, Người đưa lời).
8. Bảng nhiệm vụ che nhiều màn hình phone.
9. Vài lời giải thích chung chung (Ghép câu, "stopping" ở nhiệm vụ đầu).
10. Luật tiền công theo bước đúng ngay chỉ nói sau khi đã bị trừ.

**Năm điều nên giữ**
1. Phản hồi khi sai của Vụ mất đồ, Lạc trong Sương, Đèn thời gian: chỉ đúng chỗ mâu thuẫn.
2. Lượt mẫu và khung Ví dụ trước mỗi trò.
3. Lời thoại tiếng Anh phải suy luận, có đính chính giữa chừng.
4. Giữ ván khi thoát hoặc tải lại trang, có hỏi "Chơi ván đó".
5. Chuyện của Wren và lá thư "W.".
