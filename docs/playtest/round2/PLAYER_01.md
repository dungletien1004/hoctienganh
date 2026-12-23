# PLAYER 01 — người mất gốc (Pre-A1). AI playtest mô phỏng, không phải người thật

Ảnh ghi theo dạng `A-desk/0025` = `player1/A-desk/shots/0025.jpg`. **QS** = quan sát được. **PĐ** = phán đoán của người đóng vai.

## 1. Nhân vật, đã chơi gì, giới hạn

Khoảng 40 tuổi, biết chừng 20 từ, chưa chơi game 3D, đọc chậm, ngại bấm nhầm, dễ nản. Cố tình trả lời sai ở hầu hết các trò.

| Phiên | Lệnh | Play time | Nội dung |
|---|---|---|---|
| A-desk | 366 | 832 s | Người mới: xong 2 nhiệm vụ, nửa nhiệm vụ 3, tập đua, mua mũ, Sổ tay, tải lại trang |
| A-phone | 70 | 138 s | Người mới thứ hai: xong nhiệm vụ 1, bắt đầu nhiệm vụ 2 |
| B-desk | 831 | 1043 s | 12 trò, Tai thính, Việc làm (1 khách rưỡi), Vườn (1 cây), Hôm nay, liếc Cửa hàng |
| B-phone | 773 | 915 s | 8 trò còn lại và Đua thuyền thật; chơi lại Chữ bí mật; mở thử 5 trò khác |

- Nhiệm vụ đầu: tìm được sau 39 s (16 lệnh), xong sau **171 s, 73 lệnh** (desk, có cố tình sai); phone **90 s, 40 lệnh** (không cố sai). Ước lượng người thật: 4–6 phút.
- Kẹt: 6 lần (4 ở phần A, 2 ở Lạc trong Sương). Trợ giúp/gợi ý/dịch: 27 lần (13 ở phần A). Bấm nhầm: khoảng 11, đếm tay từ nhật ký, nửa số đó do bảng thẻ Lật cặp nhảy chỗ.
- Giới hạn:
  - Không có tiếng; phần nghe chỉ dựa vào dòng HEARD.
  - Nút 🎙️ nói chưa thử.
  - Khách, Vụ mất đồ, Đài, Ghép câu, Nghe rồi gõ, Bếp chưa chơi trên phone. Bốn giỏ, Đèn, Kho, Chợ chỉ mở ra xem trên phone. Các trò này để điểm mobile là null.
  - Mỗi trò chỉ chơi 1–2 ván, nên nhận xét về "chơi 5–10 lượt" đều là PĐ.
  - Một trò có thể thắng nhờ người đóng vai đoán hơi giỏi hơn nhân vật thật.

## 2. Ba mươi phút đầu (thời gian người thật là ước lượng)

### 0–1 phút (play time 0–20 s)
- Hiểu game là gì? **Khá.** Một câu mở đầu, một nút to. Câu nhắc bật loa chữ xám trên nền cát, gần như không đọc được (`A-desk/0001`), trong khi game sống nhờ âm thanh.
- Biết bắt đầu từ đâu? **Có.** Nút "🌱 Chưa biết gì, mình mới bắt đầu" làm người mất gốc nhẹ cả người (`0004`).
- "Bấm chuột xuống đất, bạn sẽ đi tới đó" (`0006`): không cần biết WASD. Rất đúng cho nhân vật này.

### 1–5 phút (20–171 s)
- Tìm được Marlo nhờ vệt vàng, mũi tên, nút "🚶 Tới đó". Câu hỏi đầu chỉ có Hello/Goodbye, sai thì được giải thích bằng tiếng Việt (`0018`). Tuyệt vời.
- **Vấp ngay sau đó:** chào xong, con vẹt vẫn bảo "Tới rồi! Bấm nút 💬 Nói chuyện với Captain Marlo". Nghe lời, bấm 2 lần, **không có gì xảy ra** (`0023`, `0025`, `0027`). Nhật ký công cụ ghi lỗi JavaScript ở cả hai lần bấm. Người thật ngại bấm nhầm có thể bỏ ở đây.
- Xong nhiệm vụ đầu? **Có.** Cảm giác đạt được? **Có:** thuyền xám lên màu đỏ, bảng tổng kết nêu đúng 2 từ vừa dùng, "+20 🪙", "Đã lưu. Nghỉ lúc nào cũng được" (`0069`).

### 5–15 phút (171–612 s)
- **Rối nhất cả buổi:** bấm "Đi tiếp" để gặp Pip thì sự kiện "Captain Marlo đánh rơi đồ" nhảy ra không xin phép. Vừa hiện đã báo "No, that's the small blue box!" dù tôi chưa chọn gì (`0070`). Nhân vật bị dẫn đi chỗ khác, việc Pip biến khỏi bảng, trời tối và mưa (`0071`). Đứng cạnh đống hộp của Pip không ăn thua (`0077`). Trên phone chơi nhanh hơn thì không gặp.
- Nhiệm vụ "Grey Boxes" hay: chạy vào vòng chữ, sai thì nói từ mình chọn nghĩa là gì, vòng sai biến mất (`0087`).
- Tò mò bấm "🎨 Đánh thức": mới thấy *orange* một lần đã phải ghép 6 chữ, lẫn 2 chữ thừa, không báo từ có mấy chữ, nút Kiểm tra mờ không nói vì sao (`0127`). Sai xong bị hỏi lại đúng dạng đó lần 2, lần 3 (`0145`, `0147`). **Đây là chỗ nhân vật ngoài đời dễ bỏ game nhất**; tôi bấm ✕.

### 15–30 phút (612–832 s)
- Biết kiếm và tiêu tiền? **Có.** Làm nhiệm vụ ra tiền; Cửa hàng có mũ 40 xu, mặc thử trước khi mua. Nhưng lúc thử, nhân vật bị biển gỗ và con vẹt che kín (`0293`).
- Tập đua thuyền 3 cổng: vui nhất buổi (`0269`–`0287`).
- Mục tiêu tiếp theo? **Có**, luôn hiện ở góc trái: "Tới gặp Suri".
- Tải lại trang giữa nhiệm vụ: giữ nguyên, chào "Chơi tiếp, Hoa", "Đang làm dở với Suri" (`0318`, `0321`).

**Học được (PĐ là nhớ được sau buổi):** boat, red, blue, green, box, one, two. Thấy nhưng còn lẫn: yellow, small (nhầm short), orange. Mẫu "It is a…", thứ tự "a small box".

**Mai có quay lại không?** Có, khoảng 7/10 (PĐ): được khen đúng lúc, không bị mắng, màu trở lại, muốn biết W. là ai. Nếu gặp cả nút chết lẫn ghép chữ *orange* trong buổi đầu mà không có ai bên cạnh thì còn khoảng 5/10.

### Trên điện thoại (5 phút đầu)
Chạm đất để đi, nút to, đọc được. Hai chỗ đau:
- Thẻ nhiệm vụ che mất đúng nhân vật cần gặp lúc mở màn (`A-phone/0006`).
- Ở câu "The sea is ___" chỉ thấy vòng *yellow* và *red*; **vòng *blue* là đáp án nằm ngoài màn hình**, không có mũi tên hay lời nhắc (`A-phone/0051`, `0053`). Đi lùi rồi sang trái mới thấy (`0057`, `0060`).

## 3. Từng trò

Chung cho cả 20 trò (QS):
- 18 trò có trang luật cùng kiểu: mục tiêu, 3 bước có hình, ví dụ, cách thắng, chọn Dễ/Vừa/Khó. Tháp Sương và Đua thuyền dùng kiểu riêng, Tháp không có ví dụ.
- Thoát bằng ✕ hoặc "Thôi", chơi lại bằng "🔁 Chơi lại". Thua vẫn có xu "vì đã cố gắng" và mục "Nghe lại chỗ đã trượt", trừ Đua thuyền.
- Bấm ✕ giữa ván ở các trò dạng bảng là mất ván, không hỏi lại (thử ở Lật cặp phone). Khách chuyến phà thì giữ được.
- Danh sách ghi "🌶️ Hơi khó với bạn · Hợp từ A2" nhưng vào trong lại ghi "Đúng trình độ của bạn" (Vụ mất đồ, Kho, Đèn, Người đưa lời, Nói sao cho phải).

| Trò | Hiểu luật ngay | Sai có nói vì sao | Đoán mò qua được | Học được | Chơi 5–10 lượt (PĐ) | Đề xuất cơ chế |
|---|---|---|---|---|---|---|
| Khách chuyến phà (thua) | Có, nhưng nhiều chữ | Rất rõ: "Oh, that is hot" + nghĩa | Khó | hot/cold, You can… | Đỡ chán nhờ khách khác | Nói "hỏi đủ 2 câu" ngay từ đầu. Game chỉ bảo "ít nhất một câu", làm theo thì bị lắc đầu (`B-desk/0062`) |
| Vụ mất đồ (thắng) | Có; bảng so manh mối rất trực quan (`0141`) | Rất rõ, đặt lời nói cạnh manh mối | Có, 2 lần đoán/3 người | in the garden, a basket | Khá | Marlo đứng ở bến mà nói "I am in the garden": hãy hỏi "lúc đó ở đâu" |
| Đài Tiếng Vọng (xong) | Có | Có, nhưng báo sai lúc | Có, đứng chờ là tự được chỉ đường | corn, fountain | Chán, chủ yếu đi bộ | Cho chọn 1 trong 3 vật đứng gần nhau |
| Chữ bí mật (thắng, thua) | Có, nhờ ví dụ màu | Màu chữ; hết lượt thì cho đáp án + câu | Không | house, key, cup (mặt chữ) | Tốt | Bấm "Nghe từ" được từ lượt 3 |
| Lật cặp (xong) | Có | Có, nhắc nghĩa cả hai thẻ | Có, không thua | fish, have, one | Nhanh chán | Thêm hình; giữ bảng đứng yên |
| Ghép câu (thắng) | Có | Rất tốt: phần đúng tô xanh, chỉ từ sai | Có, 2 lượt | The cat says… | Hơi khô | Câu đúng thì con vật làm theo |
| Nghe rồi gõ (thua 2/5) | Có | Rất tốt: từ mình chọn nghĩa gì + chữ đầu | 1/3 mỗi câu | you, cup, dog, bag | Vừa | Tên trò sai: ở mức này là chọn, không gõ |
| Bốn giỏ (thắng) | Ngay lập tức, có làm mẫu | Chỉ nói "lạc 1 từ", không nói từ nào | **Có, đọc tiếng Việt là xong** | Ít | Nhanh chán | Ẩn nghĩa, chạm mới hiện |
| Chợ phiên (thua 2/3) | Có | Có, nghe lại cả hai số | Có | How much…, số, I will take it | Tốt | Trả giá vô lý vẫn được giảm 7 → 5 (`0461`). Nên có giá phải trả |
| Bếp Nana (xong) | Có | Có, "Nghe từ ngay sau First" | Có | banana, juice, cut/mix/pour | Vừa, đi nhiều | Dạy trước 3 động từ |
| Một câu cho hôm nay (xong) | Có | **Không:** "I have dog." được khen | Có | I have…, I am… | Tốt, nói về mình | Nhắc thiếu "a" |
| Lạc trong Sương (thắng) | Vừa | Có, đặt lời tả cạnh chỗ mình đứng | Khó | tea, cake | Vừa | Xem mục Lỗi 6 |
| Đua thuyền (không đủ xu, 5/12) | Có, tập 3 cổng xuất sắc | Có, "Bạn vào ô pen = cái bút" | 1/2 đến 1/3 | banana, cup, key, shop (hỏi lại từ vừa sai) | **Hay nhất** | Mức dễ: 1 vòng, 2 cổng; thua vẫn có vài xu |
| Tháp Sương (tầng 5) | Tạm: nhiều chữ, không ví dụ | Rõ | Có, câu sai hỏi lại ngay | tomato, tea, her, corn | Tốt nhờ vật phẩm | Tầng đầu cho câu Pre-A1; lúc này toàn A1 |
| Kho của Rosa (thua 5/8) | Có, lượt mẫu xuất sắc | Rất rõ | Khó | **a / the / all the, thật sự hiểu** | Vừa | Cho 2 bối cảnh ngắn hơn |
| Trạm gác (thắng 3/4) | Ngay, toàn hình | Rõ, chỉ đúng người và luật | Khó | hat, blue, ticket, No…, You need… | Tốt | Luật chồng dần |
| Đèn thời gian (thắng 2/3) | Sau lượt mẫu | Rõ | Có, vặn tới khi hình khớp | is going to / is …-ing | Vừa | Xoá lời nhận xét cũ khi vặn |
| Momo làm theo lời (thắng 7/9 sao) | Ngay | **Hay nhất:** Momo làm đúng cái sai, tự thấy | Chậm | in, on, under, behind | Tốt | Cho cảnh ngớ ngẩn vui hơn |
| Người đưa lời (thua 1/3) | Có | Rất rõ, trợ giúp tăng dần | Có | she opens her… | Chán vì đi lại | Đưa đủ 3 lời rồi vẫn báo "hết lượt" và thua, hụt hẫng |
| Nói sao cho phải (thua) | Ngay | Rõ, có câu hợp hơn | **Có, đọc tiếng Việt là biết** | Yes, please | Ít | Sau 1 lần thì ẩn bản dịch |

Khu khác: **👂 Tai thính** rất tốt, giải thích /p/ và /b/ bằng "để tay trước miệng thấy gió" (`0740`). **💼 Phục vụ quán**: "Two bananas", đưa thiếu thì nói đang có mấy quả; hay hơn vài trò chính. **🌱 Vườn** dễ hiểu. **📅 Hôm nay**: lá thư của W. thêm mỗi ngày một câu là lý do quay lại tốt nhất. **📒 Sổ tay** mở ra ở trang "Năng lực" đầy "CEFR", "XP", "cần thêm dữ liệu" (`A-desk/0298`), người mất gốc không hiểu; nên mở ở "Từ của tôi".

## 4. Lỗi

Không gặp P0. Không gặp P1 theo định nghĩa: luôn còn đường khác để đi tiếp.

1. **P2, nên sửa đầu tiên — Vẹt chỉ vào nút chết.** Chơi mới → chào Marlo, trả lời xong → bấm Tiếp → vẹt vẫn bảo bấm "Nói chuyện với Captain Marlo" → bấm. *Mong đợi:* vẹt đổi sang "đi tới con thuyền", hoặc nút mở được hội thoại. *Thực tế:* không có gì, 2/2 lần. Nhật ký: `TypeError: Cannot read properties of undefined (reading 'level')`. `A-desk/0023–0027`. Lời nhắc cũ cũng còn trên phone (`A-phone/0015`), ở đó tôi không bấm nút.
2. **P2 — Sự kiện rơi đồ chen ngang.** Xong nhiệm vụ 1 → "Đi tiếp". *Mong đợi:* đi gặp Pip. *Thực tế:* sự kiện bật lên, tính ngay một lần sai khi chưa chọn gì, che việc chính. `A-desk/0070–0077`. Cũng bật ngay khi đóng bảng (`A-desk/0245`, `B-desk/0732`). Gặp trên desk, không gặp ở phone lần đầu.
3. **P2 — Phone: vòng đáp án nằm ngoài màn hình.** `A-phone/0051`, `0053`. Cần mũi tên ở mép hoặc đặt vòng trong tầm nhìn.
4. **P2 — "Đánh thức" bắt ghép chữ quá sớm** và lặp đúng dạng đó; không báo số chữ cái. `A-desk/0118–0147`.
5. **P2 — Nhật ký khen câu sai.** "I have dog." được ghi, đọc to, thưởng xu, không cảnh báo (`B-phone/0020`). "I am con meo." thì có cảnh báo chung nhưng vẫn ghi (`0028`).
6. **P2 — Lạc trong Sương, chỗ đúng mập mờ.** Lời tả "tea and cake". Đứng giữa vật *cake* và *soup*, cạnh nhà mái cam có biển "Have a café near here": bị báo sai, mất tim (`B-phone/0059`, `0063`). Đúng là chỗ Nana Bo (`0079`).
7. **P2 — "Chọn vật này" không nói vật nào.** Đứng sát quả táo, bấm, game tính là *box* và báo đúng (`A-desk/0162`, `0165`). Nên ghi tên hoặc viền sáng vật sắp chọn.
8. **P2 — Biển gỗ tiếng Anh sai khắp đảo** ("We sell five egg.", "The sea blue.") chỉ có dấu ⚠ rất nhỏ. Người mất gốc sẽ tưởng là đúng (PĐ). `A-desk/0239`, `0248`.
9. **P2 — Lời vẹt bám nhầm nút khác:** cần bấm Tiếp tục thì vẹt bảo "Chạm nút 🎨 Đánh thức". `A-phone/0031`.
10. **P3 — Sổ lỗi sai:** ghi "Nhặt đồ giúp Nana" khi chưa gặp Nana, ghép câu trả lời của vòng *yellow box* với đáp án vòng *big box*. `A-desk/0302`.
11. **P3 — Mặc thử bị che** bởi biển gỗ và con vẹt. `A-desk/0293`.
12. **P3 — Lật cặp: bảng thẻ nhảy lên xuống 30–70 px** mỗi khi hiện lời nhắn, bấm nhầm hàng. `B-desk/0224–0253`. Chợ phiên cũng dịch chỗ sau khi báo sai.
13. **P3 — Đài:** vừa "Đúng rồi!" đã hiện "Đây là the apple tree, chưa phải chỗ đài bảo" khi chưa bước đi. `B-desk/0160`.
14. **P3 — Đèn thời gian:** lời "Lúc 15:00…" còn nguyên khi đã vặn sang giờ khác. `B-desk/0670` và các ảnh sau đó.
15. **P3 — Thông báo sự kiện hiện đè lên màn hình mở đầu,** trước khi bấm Chơi tiếp. `B-phone/0754`.
16. **P3 — Trang bắt đầu:** dòng "Bật loa" không đọc được. `A-desk/0001`, `B-phone/0754`.
17. **P3 — Suri chào "Good morning!" giữa đêm;** ngày đêm đổi rất nhanh, nhiệm vụ thứ hai đã tối om. `A-desk/0309`.
18. **P3 — Nhiệm vụ Grey Boxes có câu hỏi không kèm nghĩa:** "It ___ a boat." không có bản dịch cho tới khi sai. `A-desk/0195`.

Chưa rõ nguyên nhân: trong phiên B-desk, 📆 đổi từ 3 thành 4 giữa buổi mà tôi không chuyển ngày (`0094` so với `0161`).

## 5. Mười vấn đề lớn nhất

1. Vẹt chỉ vào nút chết ở phút thứ 2 (Lỗi 1, kèm Lỗi 9).
2. Sự kiện chen ngang và tính sai oan ngay sau nhiệm vụ đầu.
3. "Đánh thức" bắt ghép chữ *orange* rồi hỏi lặp y hệt.
4. Phone: đáp án nằm ngoài màn hình.
5. Biển tiếng Anh sai đầy đảo với người chưa biết đúng sai.
6. "I have dog." được khen và lưu lại.
7. Lạc trong Sương phạt chỗ nghe có vẻ đúng.
8. Nút hành động không ghi tên vật.
9. Nhãn độ khó mâu thuẫn (ngoài "Hơi khó, A2", trong "Đúng trình độ của bạn"); Tháp cho câu A1 ở mức Vừa sức.
10. Quá nhiều ký hiệu không giải thích: ⭐ 📚 🪙 📆 🎨 💧 và tới 9 nút bên phải. Vài trò (Bốn giỏ, Nói sao cho phải) đọc tiếng Việt là thắng.

## Năm điều nên giữ

1. Phản hồi khi sai: luôn nói mình đã chọn gì, nghĩa là gì, vì sao chưa đúng, không mắng.
2. Đi bằng cách chạm đất, vệt vàng, nút "🚶 Tới đó".
3. Trang luật có ví dụ, và lượt mẫu không tính điểm (Kho, Đèn, Trạm gác, Momo, đua thuyền).
4. Màu trở lại và bảng "Những từ bạn vừa dùng được", kèm "Nghỉ lúc nào cũng được".
5. Momo làm theo lời, Trạm gác, Đua thuyền có hỏi lại từ vừa sai, và lá thư của W.
