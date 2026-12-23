# PLAYER 02: người chơi phổ thông (A2–B1). Báo cáo playtest vòng 1

> Đây là AI đóng vai, không phải người thật. "(PĐ)" là phán đoán. Ảnh ghi dạng A/0042 = `A/shots/0042.jpg`, B/0042 = `B/shots/0042.jpg`.

## 1. Nhân vật, đã chơi gì, giới hạn

26 tuổi, dùng điện thoại cả ngày, tiếng Anh A2–B1, muốn vừa giải trí vừa học, mỗi phiên 15–30 phút.

| | Phần A (mới tinh) | Phần B (bản lưu A2) | Tổng |
|---|---|---|---|
| Lệnh | 485 | 1313 | 1798 |
| Play time | 660 giây | 1168 giây | 1828 giây |
| Màn hình | phone, cuối phiên chuyển desk | phone | |
| Ngày trong game | 2 | 2 | |

- Nhiệm vụ đầu tiên (The Last Harvest): xong ở **155 giây play time, 109 lệnh**, gồm cả tạo nhân vật và 12 câu kiểm tra. Ước lượng người thật: 6–8 phút.
- Kẹt 6 lần: tìm Pip (A), bấm chuột vào cầu mà không đi (A), cửa sổ của Đài, gọi người lạc đúng khu mà không ai trả lời, bị Suri chặn đường, Pip chưa cho đoán (B).
- Dùng trợ giúp 7 lần: Gợi ý nhiệm vụ 2, Chỉ đường 5. Ngoài ra mở bản đồ rất nhiều lần để định hướng.
- Bấm nhầm khoảng 6 lần (tự đếm).
- Chơi đủ 20 trò. Cố tình thua hoặc sai: Tháp Sương, Lạc trong Sương, Chợ phiên, Trạm gác, Người đưa lời, Vụ mất đồ, Ghép câu. Thoát giữa chừng: Đua thuyền, Nghe rồi gõ, Tháp Sương, Vụ mất đồ. Có chơi thêm Tai thính, 1 việc làm, Cửa hàng, Hôm nay; Vườn chỉ mở xem.
- Ngày thứ hai của phần B: chơi trọn lại Lạc trong Sương và Nói sao cho phải, xem ván mới của 11 trò khác. "Chơi 5–10 lượt" vì thế phần lớn là phán đoán.

**Giới hạn và điều cần biết về dữ liệu**
- Công cụ gốc có lỗi giọng giả: Edge từ chối gán `voice`, game ném lỗi mỗi lần đọc câu, bài kiểm tra đứng im. Tôi sửa một dòng trên bản sao riêng (`tool-phu/play-p2.mjs`), bỏ phiên hỏng (`A0-tool-loi-giong`) và chơi lại từ đầu. Số liệu trên chỉ tính phiên tốt. Sau khi sửa, hai phiên không ghi nhận lỗi console nào.
- Vài ảnh phần B (B/0312, B/0362, B/0402, B/0465) có chữ bị bôi xanh do tôi bấm Ctrl+A, không phải lỗi game.
- Tôi đọc được dòng HEARD nên phần nghe dễ hơn thực tế. Không đánh giá chất lượng giọng, độ trễ hay độ nóng máy.
- Chưa thử: micro, Sương Chúa, 6 trong 7 việc làm, tưới vườn, cài đặt. Không chơi 20 trò trên desk.

## 2. Ba mươi phút đầu

Mốc là ước lượng thời gian người thật; play time đo được ghi trong ngoặc.

### 0–1 phút (0–10 giây)
- Hiểu game là gì: **có**. Một câu dẫn, một nút Bắt đầu, cảnh đảo đẹp (A/0001). Tạo nhân vật nhanh.
- Biết bắt đầu từ đâu: **có**.

### 1–5 phút (10–75 giây)
- 12 câu kiểm tra có giải thích khi sai ("Sau refuse dùng to + V", A/0016). Kết quả B1, hợp nhân vật.
- Khó chịu: có cả "Chưa nhớ" lẫn "Không biết" cạnh nhau; đã trả lời xong vẫn còn nút "Không biết" (A/0017).
- Một câu nghe lộ đáp án: chỉ đáp án đúng "khách ghé thăm" có hình 🧳 (A/0018).
- Lên đảo gặp ngay bảng "Chuyện cho tới lúc này" kể về Nana, Wren trong khi mình chưa gặp ai. Ô chỉ cách đi lại đè lên chính chữ của bảng (A/0049). Đóng bảng xong thì lời hướng dẫn đi cũng không còn.

### 5–15 phút (75–250 giây)
- Tìm được nhiệm vụ đầu: **có**, nhờ bản đồ có ghim đích và nút "Đến Nông trại" (A/0057). Mũi tên trong cảnh thì không giúp được vì khuất.
- Hoàn thành: **có**. Nghe đơn hàng, xếp khay. Đếm thiếu khoai thì khách lắc đầu, hiện nguyên câu và bản dịch, khay vẫn giữ (A/0073): rất tốt.
- Cảm giác đạt được: **một nửa**. Có pháo giấy (A/0102) nhưng không thấy ghi thưởng bao nhiêu; xu nhảy từ 0 lên 107 trong khi nhiệm vụ ghi 80. Nhiệm vụ thứ hai thì có ghi rõ "+90 🪙" (A/0460).
- Rosa đáp "Great, I see." khi mình hỏi "What did she do in the forest?" (A/0100), nghe lạc quẻ.

### 15–30 phút (250–660 giây)
- Kiếm và tiêu tiền: **biết**. Nhiệm vụ, trò, sửa biển (+3), giúp Nana nhặt đồ (+5). Mua lông hồng cho Momo 100 xu, Momo đổi màu ngay (A/0307): món đáng tiền nhất.
- Học được: refuse to + V, might have + V3, which thay mệnh đề, rubbish, opportunity, footprint, torch, owl, go → went, see → saw, "I'd love to, but…", "looking forward to".
- Kẹt lớn nhất: Vụ mất đồ bắt tìm Pip. Đích nằm trên bản đồ nhưng mất khoảng 1 phút play time đi vòng vòng trong đêm, vướng sau chân cần cẩu (A/0164–0233).
- Từ mình sai trong Đua thuyền (rubbish) quay lại khi gặp Đốm Sương (A/0327): nối trò với học rất hay.
- Nhiệm vụ "Vào rừng xám" có 6 chặng chạy qua chạy lại cùng một khu: hơi lê thê (PĐ). Chặng đầu dặn "Do not go left" trong khi ghim đích nằm bên trái mình (A/0349).
- Trên máy tính: thoáng, dễ nhìn, menu hiện đủ (A/0406). Trên điện thoại chật hơn hẳn.

### Hôm sau quay lại
Màn chào có tên mình, 5 từ cần ôn, 3 trò hôm nay, lá thư có thêm chữ (A/0388). Chuỗi ngày "không cần liên tục" nên không áp lực. Mục tiêu tiếp theo: **có**. **Mai có quay lại không: có**, vì Đua thuyền, Tháp Sương và lá thư của W. Lý do có thể bỏ sau khoảng một tuần (PĐ): nhiều trò chỉ thay chữ vào khuôn cũ.

## 3. Từng trò

Chung cho hầu hết các trò:
- Màn "Cách chơi" lần đầu ngắn, dễ hiểu, có nút ❔ xem lại. Nhưng nút ❔ gần như vô hình, xám nhạt trên nền kem (B/0014, B/0154).
- Các trò chơi tại chỗ có tiêu đề chung "Góc trò chơi hôm nay", không có tên trò.
- Thoát bằng ✕ hoặc "Thôi", không cảnh báo mất tiến trình.
- 18/20 trò chỉ chơi một ván mỗi ngày. Chỉ Đua thuyền và Tháp Sương chơi lại ngay được.
- Mọi trò trả 15 xu dù 1 phút hay 10 phút, thắng hay gần thắng; chỉ thấy thua hẳn là 5 xu.

| Trò | Hiểu luật / thắng | Phản hồi, có nói vì sao sai? | Học được | Đoán mò? | Chơi 5–10 lượt (PĐ) | Đề xuất |
|---|---|---|---|---|---|---|
| Khách chuyến phà | Rõ, 3 bước có thanh tiến độ | Có, bằng lời khách: "Oh, that is hot. I'd like something cold" | would you like, can + V | Được: "Gợi ý luôn" rồi thử hết, không mất gì | Lượt 4–5 chán vì khuôn câu "you can…" | Khách đổi ý hoặc hai ý mâu thuẫn; giới hạn số lần mời sai |
| Vụ mất đồ | Luật rõ, đường đi rối | "Không phải Ione. Nhớ nhé: The thief was in the library": tốt | Quá khứ tiếp diễn, đặt câu hỏi | Khó đoán mò | Suy luận vui, đi lại mệt | Ghim người chưa hỏi lên bản đồ; cho tố sớm lấy thưởng cao |
| Đài Tiếng Vọng | Rõ | Đúng thì báo; tôi chưa làm sai | Nghe lời đính chính "No, sorry, not…" | Khó | Hai ngày cùng một khuôn, chỗ đính chính đều ở việc 1 | Đổi vị trí và kiểu bẫy (before, unless, chỉ khi) |
| Chữ bí mật | Rõ với ai biết Wordle | Màu ô rõ; nhận cả "xyz" và trừ lượt | Chính tả 1 từ | Còn 3 lượt là cho nghĩa | Được 5 lượt | Bàn phím có tô màu chữ đã thử; từ không có thật thì không trừ lượt |
| Lật cặp | Ngay lập tức | Đúng/sai rõ | Nhắc lại 6 từ dễ | Được, chỉ cần trí nhớ | Chán ở lượt 3–4 | Cặp từ + câu có chỗ trống, hoặc cặp trái nghĩa |
| Ghép câu | Ngay | **Không nói sai chỗ nào**, xoá sạch bài đã xếp | Trật tự từ | Khó | Chán ở lượt 3 | Giữ các từ đúng đầu câu, tô đoạn sai |
| Nghe rồi gõ | Ngay; có 🐢 Từng từ | Chỉ đưa câu đúng, không tô chỗ sai, một lần thử | Nghe chi tiết, mạo từ | Không | Mỏi tay trên điện thoại | Tô màu từng từ, cho sửa một lần |
| Bốn giỏ | Có ví dụ tốt | Không cho biết đã đúng 3/4 | Nhóm từ; bẫy "fly" hay | Còn 2 nhóm là dễ | Ổn nếu bộ từ đủ nhiều | Báo "gần đúng, lệch một từ" |
| Chợ phiên | Rõ, có danh sách và túi tiền | Sai giá thì nghe lại; hết tiền là do mình | Số đếm, mặc cả | Đoán số được 1/3 | Vui lâu vì có quyết định | Thưởng theo tiền còn lại; người bán có tính cách |
| Bếp Nana | Rõ; Chỉ đường đưa luôn đáp án | "Chưa đến việc đó. Nghe lại nhé" | first/then/instead, cut/mix/pour | Bước nấu thử được | Bẫy "We have no… use two… instead" lặp ở cả hai ngày | Nhiều loại đổi công thức; dạy động từ nấu bằng hình động |
| Một câu cho hôm nay | Rõ | Câu "I has…" bị từ chối mà chỉ bảo "mở đầu câu như câu mẫu" | Viết câu thật về mình | Chép câu mẫu được | Một câu mỗi ngày là vừa | Chỉ đúng từ sai; người đảo nhắc lại câu mình viết hôm trước |
| Lạc trong Sương | Rõ | Thua thì không nói đáp án đúng | Nghe tả cảnh, suy ra nơi | 4 chọn 1 | **Hai ngày y hệt lời tả**, chỉ đổi tên | Nhiều lời tả mỗi nơi; báo gần/xa |
| Đua thuyền | Rất rõ, có hình | Hiện ngay "Đó là: rubbish = rác", cuối ván liệt kê từ trượt, từ trượt quay lại | Nghe từ, nghĩa | 1/2–1/3 | Vui nhất, chơi lại ngay | Đua với bóng ma kỷ lục của mình |
| Tháp Sương | Rõ | Giải thích từng câu, cuối ván tổng kết | Từ, ngữ pháp | 1/3–1/4 nhưng có mạng | Chơi lại nhiều nhất | Thêm món giúp sức và sự kiện tầng; phông nền đổi theo độ cao |
| Kho của Rosa | Đọc 2 đoạn chữ | Có nói vì sao, nhưng có câu chấm oan | a / the / another | Học thuộc khuôn sau 3 câu | **Chán ngay trong ván đầu** | Kho đồ thật, kéo đồ vào xe theo lời Rosa |
| Trạm gác bến phà | Rõ, hình người đẹp | Trích đúng câu luật bị vi phạm: mẫu mực | must, don't have to, can't, except | 2 lần mở cổng, khó mò | Vui, nên tăng độ khó | Luật chồng dần trong ca, người khách cãi lại |
| Đèn thời gian | Rõ sau câu đầu | Gạch mờ câu sai + quy tắc thì | is doing / did / is going to | Kéo thử được nhưng phải bấm Thắp | Vui 5–6 lượt | Hình nhân vật động thay emoji nhỏ |
| Momo làm theo lời | Rõ, có mẫu câu | Momo hỏi lại "Which ball?", rất tự nhiên | Giới từ, tự viết câu | Không | Vui, buồn cười khi nói sai | Hiểu câu trả lời ngắn "The red one" |
| Người đưa lời | Có ví dụ | "Nghe chưa ổn" mà không chỉ chỗ; đúng thì giải thích rất hay | Câu tường thuật | Khó | Xếp lại 11 ô mỗi lần sai, mệt | Giữ phần đúng, tô "to not" |
| Nói sao cho phải | Rõ | Nói vì sao và câu hợp hơn: rất tốt | Từ chối, nhờ vả lịch sự | **Có: 8/8 lượt câu dài nhất là câu đúng** | Hết thử thách khi nhận ra mẹo | Câu dài mà vô duyên, câu ngắn mà hợp |

**Hoạt động phụ**
- 👂 Tai thính: rất đáng giữ. Cặp shine/sign, bear/pear kèm cách đặt môi (B/0516 trở đi).
- 💼 "Đặt vào đâu?": ôm hộp chạy tới vòng trước, sau, trái, phải (B/0552). Vui hơn nhiều trò chính. Thiếu số thứ tự (x/y) và hiện sẵn chữ của câu cần nghe.
- 🛍️ Cửa hàng: hình không khớp từ: "a leaf-green vest" hiện áo cam (A/0300), "a purple shirt" hiện áo hồng, "a yellow jacket" hiện áo be (A/0301). Không xem thử trước khi mua, chạm là mua luôn.
- 📅 Hôm nay: lá thư mỗi ngày một câu là móc kéo quay lại tốt.
- 📒 Lỗi hay gặp: hữu ích, nhưng nhiều mục chỉ ghi "Nhiệm vụ" (A/0464).

## 4. Lỗi

Không gặp P0 hay P1.

| # | Mức | Bước tái hiện | Mong đợi | Thực tế | Ảnh |
|---|---|---|---|---|---|
| 1 | P2 | Xe Nana Bo đang đổ, mở 💼 Việc làm, nhận "Đặt vào đâu?" | Một việc một lúc | Đọc câu của việc làm ("Put the box behind the campfire") nhưng bảng, nút Nghe lại, Chữ là của xe Nana. Chỉ khi nhặt xong bóng mới thấy việc làm | B/0542–0548 |
| 2 | P2 | Phone, bật Đài hoặc Bếp Nana | Bảng nhỏ gọn | Bảng cao khoảng 215 px, cả HUD chiếm gần 38% chiều cao, che mũi tên vàng, tên nhân vật, vật cần tìm | B/0711, B/0756, B/0733 |
| 3 | P2 | Đang chơi trò đi bộ, đứng gần Đốm Sương | Không bị cắt ngang | Bảng Đốm Sương bật giữa Khách chuyến phà, Bếp Nana, Lạc trong Sương, Vụ mất đồ, che nút đang định bấm | B/0697, B/0760, B/0825, B/1111 |
| 4 | P2 | Kho của Rosa: "I need another bucket", đưa xô đỏ | Đúng, vì cái nào cũng được | "Chưa đúng ý Rosa", rồi giải thích "cái nào cũng được" | B/0320 |
| 5 | P2 | Ghép câu: "we cut a face into a pumpkin at Halloween" | Chấp nhận | Báo sai thứ tự, chỉ nhận "At Halloween we…" | B/0118 |
| 6 | P2 | Lạc trong Sương, chơi hai ngày liền | Lời tả mới | Lời tả giống từng chữ, chỉ đổi Nam thành Ruby | B/0813, B/1194 |
| 7 | P2 | Vụ mất đồ: hỏi 3 nghi phạm, 2/3 nhân chứng, về gặp Pip | Cho đoán, hoặc chỉ ra ai còn thiếu | Không cho đoán, liệt kê cả người đã hỏi | B/1158 |
| 8 | P3 | Lạc trong Sương: dùng bản đồ tới Hải đăng, bấm Gọi | Có người trả lời hoặc báo gần/xa | Mất một tim, "Không ai trả lời" | B/0821 |
| 9 | P3 | Lạc trong Sương: đã gặp Nam, chọn sai nơi đến ở tim cuối | Nói đáp án đúng | "Nam tự mò ra the lighthouse rồi về", nút "Tuyệt" sau khi thua | B/0831–0835 |
| 10 | P3 | Momo: đặt nhầm táo đỏ dưới cây rồi làm đúng phần còn lại | Chưa giống tranh | "Giống hệt tranh!" dù còn dư táo đỏ | B/0504 |
| 11 | P3 | Ghép câu: xếp sai lần một | Giữ bài để sửa | Bài bị xoá nhưng chữ bảo "Chạm một từ để gỡ ra" | B/0089 |
| 12 | P3 | Nghe rồi gõ: thoát ở câu 5/5 rồi vào lại | Cảnh báo hoặc chơi tiếp | Về câu 1, cùng 5 câu cũ | B/0175–0181 |
| 13 | P3 | So 📆 trên HUD với "Số ngày đã ghé" trong Góc trò chơi | Cùng số | 4 và 1 (hôm sau 5 và 2) | B/0581, B/1264 |
| 14 | P3 | Đài: đứng cạnh cửa sổ | Hoàn thành hoặc nút nói rõ | Phải bấm nút "Ôn window", không nói liên quan tới Đài | B/0738–0739 |
| 15 | P3 | Chữ bí mật: bấm Gửi rồi gõ tiếp | Con trỏ vẫn ở ô chữ | Mất con trỏ, chữ gõ không vào | B/0016–0018 |
| 16 | P3 | Chữ bí mật: gõ "xyz" | Báo không phải từ | Trừ một lượt | B/0022 |
| 17 | P3 | Lên đảo lần đầu | Đọc được tóm tắt | Ô hướng dẫn đi đè lên chữ | A/0049 |
| 18 | P3 | Bài kiểm tra, câu nghe "visitor" | Đáp án trông như nhau | Chỉ đáp án đúng có hình | A/0018 |
| 19 | P3 | Desk: bấm chuột vào cầu | Đi tới | Đứng yên hai lần; lúc đó nhân vật đứng sát cột đèn | A/0410–0415 |
| 20 | P3 | Sổ tay, tab Năng lực | Thanh khớp số | 4/8 mà thanh dài khoảng 75%; Từ vựng 0/8 dù đã gặp 11 từ | A/0462 |
| 21 | P3 | Đang chơi Bếp Nana, mở Đài | Hỏi trước khi bỏ | Bếp Nana mất, không báo | B/1289–1295 |
| 22 | P3 | Đi thẳng qua NPC Suri | Lách được | Bị Suri và nhà kho kẹp, đi mãi không qua | B/0897–0900 |

## 5. Mười vấn đề lớn nhất

1. **Trên điện thoại, bảng việc che mất thứ cần tìm.** Mũi tên, tên người, vật thường nằm đúng sau bảng.
2. **Chỉ một phần nội dung trò mới mỗi ngày.** Lạc trong Sương lặp nguyên văn; Đài, Bếp, Kho của Rosa lặp khuôn và lặp chỗ gài bẫy.
3. **Đốm Sương cắt ngang trò đang chơi.** 4 lần trong 20 trò.
4. **Chấm oan câu đúng** (Ghép câu, Kho của Rosa). Người A2–B1 sẽ tin mình sai và học sai.
5. **Sai mà không biết sai ở đâu**: Ghép câu, Nghe rồi gõ, Người đưa lời, Một câu cho hôm nay. Phải làm lại từ đầu.
6. **Thưởng không tương xứng.** Vụ mất đồ khoảng 110 giây play time và 10 lần dịch chuyển được 15 xu, bằng Chữ bí mật khoảng 10 giây.
7. **Trò hay không cho chơi lại.** Chợ phiên, Trạm gác, Đèn thời gian, Momo đang vui thì "mai lại có".
8. **Tìm người trong khu còn khó.** Bản đồ đưa tới khu, đoạn cuối phải mò, nhất là ban đêm.
9. **Nói sao cho phải đoán được bằng độ dài**: 8/8 lượt câu dài nhất là đúng.
10. **Việc làm và sự kiện xe Nana chồng lên nhau** (lỗi 1).

## Năm điều nên giữ

1. **Đua thuyền**: đẹp, điều khiển một ngón mượt, học ngay trong lúc chơi, từ trượt quay lại.
2. **Tháp Sương**: ba mạng, chọn cửa liều hay an toàn, chỗ nghỉ chọn món, tổng kết chỗ sai.
3. **Phản hồi có lý do** ở Trạm gác, Đèn thời gian, Nói sao cho phải, Tai thính. Nên lấy làm chuẩn cho các trò còn lại.
4. **Từ sai ở trò này quay lại ở chỗ khác**, và màn chào ngày hôm sau với lá thư của W.
5. **Thế giới sống**: màu trở lại khi học từ, sửa biển sai ngữ pháp, Nana làm đổ xe, Momo đổi màu lông.
