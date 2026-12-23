# PLAYER 03 — Game thủ và người học nâng cao (B2–C1)

> AI Playtest mô phỏng. Đây không phải phản hồi của người thật. "Quan sát" là cái tôi thấy khi chơi; "(PĐ)" là phán đoán của tôi.
> Số ảnh ghi dạng A/0041 (phiên A) hoặc B/0818 (phiên B), nằm trong `A/shots` và `B/shots`.

## 1. Nhân vật, đã chơi gì, giới hạn

Khoa, 30 tuổi, B2–C1, quen RPG, simulation, adventure, đòi hỏi cao.

| | Phiên A (người mới, desk) | Phiên B (bản lưu B2; desk, cuối phiên chuyển phone) |
|---|---|---|
| Số lệnh | 438 | 1476 |
| Play time đo được | 542 giây (khoảng 9 phút) | 1498 giây (khoảng 25 phút) |
| Lỗi trang ghi trong log | 0 | 0 |

- Nhiệm vụ đầu tiên: xong ở lệnh 185, play time 196 giây (tính cả bài kiểm tra đầu vào). Tính từ lúc đặt chân lên đảo là 157 giây. Ước lượng người thật: 8–12 phút.
- Bấm nhầm: 5. Kẹt: 3 (không biết mình đang cầm ống nhòm; "library" trong Đài Tiếng Vọng; không bắt được Marlo ở cổng cảng). Bấm trợ giúp: 8 lần (3 lần 💡 Gợi ý, 5 lần 💡 Chỉ đường).
- Đã chơi đủ 20 trò: 19 trò ở phiên B, Đua thuyền trọn vẹn ở phiên A và chạy lại trên phone ở phiên B. **Kho của Rosa chỉ chơi 8 câu (2 lượt kho) rồi bỏ ở lượt thứ ba, chưa thấy màn kết.** Ngoài ra: 2 nhiệm vụ cốt truyện, Tai thính 8 câu, ca Giao hàng, Sương Chúa ở Làng, Hôm nay, Cửa hàng. Vườn chỉ mở và xem 1 câu tưới.
- Trên phone chỉ thử: Đua thuyền, Trạm gác (1 chuyến), Momo (chỉ mở xem), Nói sao cho phải. Các trò khác để null.

**Giới hạn về công cụ, cần biết khi đọc:**
- Bản `play.mjs` đầu tiên có lỗi giả giọng đọc, làm game đứng sau mỗi câu trả lời đúng. Tôi bỏ phiên đó (thư mục `A0-hong-do-cong-cu`), **không tính là lỗi game**, và chơi lại từ đầu.
- Tôi dùng một bản chép của công cụ trong thư mục của mình, chỉ vá phần giả giọng. Công cụ chung sau đó cũng được sửa tương đương. Để tìm nguyên nhân tôi có đọc công cụ và log lỗi, trong đó có vài dòng stack trace của game; tôi không đọc mã nguồn game.
- Thời gian game đứng giữa các lệnh, nên các trò cần phản xạ (Đua thuyền) dễ hơn thật. Dòng HEARD cho tôi nghe chính xác tuyệt đối, nên độ khó nghe cũng dễ hơn thật.

## 2. Ba mươi phút đầu

### 0–1 phút (play time 0–38 giây; người thật khoảng 3–4 phút vì có 12 câu kiểm tra)
- **Hiểu game là gì?** Có. Một câu mở đầu là đủ: sương lấy mất lời nói, trả lại bằng tiếng Anh.
- **Bài kiểm tra** rất tốt: lên độ khó nhanh (chicken/road → steadfast → discerning/discreet/discrete → "Heaven forbid"), giải thích ngắn sau mỗi câu. Tôi sai 1/12 và được xếp **C2**. Hơi rộng tay so với B2–C1 của tôi.
- Hai nút "🤷 Chưa nhớ" và "🤷 Không biết" gần như trùng nhau (A0/0011).

### 1–5 phút
- **Biết bắt đầu từ đâu?** Tạm. Ngay khi lên đảo tôi gặp bảng "📖 Chuyện cho tới lúc này" với nút "Tiếp tục điều tra" (A/0041), nhắc Nana và Wren như thể tôi đã chơi mấy chương. Tôi chưa chơi gì.
- HUD có 5 chỉ số không nhãn và 9 nút ngay phút đầu (A/0043). Thẻ "Old Bram cần bạn" bấm vào không dẫn đường.
- Bản đồ đẹp, dịch chuyển nhanh, mở hết cho người C2. Tôi bỏ qua Bram và đi thẳng ra Hải đăng: game cho phép, tốt.

### 5–15 phút: nhiệm vụ đầu "The Keeper's Silence"
- **Hoàn thành được không?** Được, nhưng kẹt ở bước đầu. "Take my spyglass": hoá ra ống nhòm đã nằm trên đầu nhân vật, không ai báo (A/0060–0080). 💡 Gợi ý chỉ là bản dịch tiếng Việt của chính câu đó, bấm 3 lần vẫn vậy (A/0085). Phải tự mở Bản đồ mới thấy ghim đích.
- **Cảm giác đạt được?** Có. Nhật ký hải đăng ("No vessel deserves to be guided away from home") là đoạn suy luận hay nhất tôi gặp trong game học tiếng Anh (PĐ). Chạy tới vòng đáp án trong thế giới 3D thay vì bấm nút là ý tưởng tốt.
- **Hụt ở cao trào:** chọn câu tàn nhẫn, Ione chỉ đáp "Can you say that again?"; chọn câu đúng, Ione đáp "Great, I see." (A/0160–0162).
- **Học được:** remorse, reconcile, deliberately; đảo ngữ "Never have I heard", "Only after… did we"; "It's high time + quá khứ"; "break her silence".

### 15–30 phút
- **Kiếm và tiêu tiền?** Hiểu ngay. 2 nhiệm vụ cho khoảng 425 xu sau 344 giây play time. Mua mũ phù thuỷ 250 xu, thấy ngay trên người và cả trên thuyền đua.
- **Mục tiêu tiếp theo?** Có nhiều: 28 trang sách, 7 biển hiệu mỗi khu, thư của W. 14 ngày, ❗ của 4 người.
- Học thêm: verbose, sanguine, laconic, obstinate, lugubrious.
- **Mai có quay lại không?** Có, 7/10: vì vụ Wren–Ione, thư của W., Trạm gác bến phà và Đua thuyền. Không phải vì xu hay cấp độ.

## 3. Từng trò

"Chán sau 5–10 lượt" đều là (PĐ). Mọi trò đều có màn "Cách chơi" ngắn, có mục tiêu và 3–4 bước. Màn này rõ, không quá dài.

| Trò | Hiểu luật ngay | Phản hồi sai, có nói vì sao | Đoán mò qua được? | Chán sau 5–10 lượt | Đề xuất cơ chế |
|---|---|---|---|---|---|
| Khách chuyến phà | Có | Rất tốt, trong vai: "Oh, that is hot. I'd like something cold." Ghép câu sai thì chỉ báo "chưa đúng thứ tự" | Được: tôi chọn "swim" không cần hỏi | Vừa | Lên câu theo trình độ: khách nói vòng vo, đổi ý, có dị ứng |
| Vụ mất đồ | Có | Nhắc lại đúng manh mối bị phạm | Khó, phải hỏi đủ | Có: hỏi 3 câu giống hệt nhau cho 4 người | Cho một nghi phạm nói dối, người chơi tìm mâu thuẫn |
| Đài Tiếng Vọng | Có | Không rõ khi tới sai chỗ | Khó | Vừa | Phân biệt vật "library" với toà nhà thư viện |
| Chữ bí mật | Có | Màu rõ | Dò nguyên âm bằng "aeioun" được | Ít | Chỉ nhận từ có thật; hiện bàn phím chữ đã loại |
| Lật cặp | Có | Không cần | Được, thuần trí nhớ | Có | Ghép từ với câu ví dụ hoặc từ đồng nghĩa |
| Ghép câu | Có | Không chỉ ra chỗ sai | 2 lần rồi hiện đáp án | Có | Câu dài hơn cho B2+, chấp nhận biến thể |
| Nghe rồi gõ | Có | Chỉ hiện câu đúng, không tô chữ sai (say/says) | Không | Có | Tô khác biệt từng chữ; tốc độ thật, nối âm |
| Bốn giỏ | Có | "Chưa cùng họ", không báo "còn thiếu một" | Khó | Ít | Từ bẫy thuộc hai họ |
| Chợ phiên | Có | Có | Lặp cùng một câu trả giá vẫn được giảm: 28→25→23→22 | Vừa | Mỗi lần lặp thì người bán mất kiên nhẫn |
| Bếp Nana | Có | "Chưa đến việc đó" | Khó | Ít | Giữ kiểu "Before…", "Oh, wait… use tea instead" và khó dần |
| Một câu cho hôm nay | Có | **Sai lệch**, xem lỗi 2 | Gõ bừa sau "I wish I had not" là qua | Ít | Chấm theo ý, chỉ đúng một lỗi ngữ pháp |
| Lạc trong Sương | Có | "Không ai trả lời", còn mạng | Khó | Vừa | Người lạc trả lời câu hỏi của mình |
| Đua thuyền | Có | "Đó là: laconic = kiệm lời" ngay trên đường đua, có danh sách ôn cuối | Buông tay vẫn về đích, xem mục 6 dưới | Ít | Bóng ma kỷ lục của mình |
| Tháp Sương | Có | Tổng kết từ trượt rất tốt | Khó: 3 mạng | Ít | Thêm nhiều món giúp sức, có đánh đổi |
| Kho của Rosa | Có | **Tự mâu thuẫn**, xem lỗi 1 | Vừa | Có: tới câu 9 vẫn rất giống nhau | Rút còn 6 câu, thêm "either / neither / each" |
| Trạm gác bến phà | Có | Xuất sắc: từng người ghi phạm luật mấy | Khó: 2 lần mở | Ít nhất trong các trò tại chỗ | Luật cộng dồn qua các chuyến, có người cãi lý |
| Đèn thời gian | Có | Xuất sắc: gạch câu chưa đúng, giải thích thì | Khó: 2 lần thắp | Ít | Bộ câu chỉ có một thời điểm đúng, thêm "had been …-ing" |
| Momo làm theo lời | Có | Có, trừ câu "I don't understand 'the'" | Không | Vừa | Nhận câu lược và "the blue one" |
| Người đưa lời | Có | Có gợi ý mẫu, nhưng chấm quá hẹp | Không | Vừa | Nhận nhiều đáp án đúng |
| Nói sao cho phải | Có | Xuất sắc: nói vì sao và câu hợp hơn | **Được: 8/8 lượt câu dài nhất là đáp án** | Vừa | Cân độ dài; thêm câu dài mà vô duyên |

**Thoát và chơi lại:** Chữ bí mật giữ đúng tiến độ khi thoát ra vào lại (B/0413). Kho của Rosa mở lại thấy màn giới thiệu, tôi không vào tiếp nên không biết có giữ tiến độ. Trò chơi xong thì khoá tới hôm sau, trừ Tháp Sương và Đua thuyền.

**Thử spam và thử thua**
1. Nhiệm vụ Ione: trả lời sai gần hết vẫn nhận **+200 xu, +280 XP**; phần thưởng "đúng ngay" chỉ là vài xu. Câu sai được hỏi lại một lần, nhưng "She finally broke her ___" sai hai lần liền vẫn cho qua.
2. Bài Viết: sai một ô là hiện luôn bài mẫu, chỉ việc chép (A/0269).
3. Chợ phiên mua hụt món vẫn 🎉 và đủ 15 xu.
4. Vụ mất đồ đoán sai hết được 5 xu, nút vẫn ghi "Tuyệt". Đèn thời gian 1/5 được 5 xu.
5. Boss Sương Chúa khu Làng: 10 câu từ A1 như tea, bread, cake khi tôi ở B2, 40 giây, **+120 xu**. Không có thanh máu, không có trận đấu.
6. Đua thuyền trên phone: gần như không lái, đúng 3/11 cổng, về đích 1:48,9 (mốc là 2:20), đủ 15 xu.

**Kinh tế:** phiên B từ 120 lên 742 xu trong 25 phút play time dù không làm nhiệm vụ cốt truyện nào. Món đắt nhất tôi thấy là 300 xu và đồ chỉ để trang trí. Tôi dự đoán hết thứ muốn mua sau 2–3 buổi (PĐ). Trò đòi hỏi nhất cho 15 xu, boss A1 cho 120 xu: thưởng không theo độ khó.

**Độ khó có theo kịp không?** Không đều.
- Theo kịp: Đua thuyền, Tháp Sương, Trạm gác, Bốn giỏ, Đèn thời gian, Nói sao cho phải, Người đưa lời, Giao hàng, nhiệm vụ cốt truyện.
- Không theo: Khách chuyến phà, Vụ mất đồ, Chợ phiên ("one apple" kèm hình), Lật cặp, một phần Nghe rồi gõ ("The frog says ribbit"), Đốm Sương ("bird"), Sương Chúa, Tai thính.

**Chơi lâu dài:** còn cốt truyện, 28 trang sách, thư 14 ngày, kỷ lục Tháp và Đua thuyền. Thiếu mục tiêu cho người giỏi: không có chế độ khó, không có thứ gì đắt đáng để dành.

## 4. Lỗi

Không gặp P0 hay P1 nào. Bản đồ chắc chắn: đi sát mép nước và ép vào nhà, đá, hàng rào đều không rơi, không kẹt.

| # | Mức | Lỗi | Tái hiện | Mong đợi | Thực tế | Ảnh |
|---|---|---|---|---|---|---|
| 1 | P2 | Kho Rosa chấm sai câu đúng | "Bring me another bucket" → đưa red bucket | Đúng, vì cái nào cũng được | "Chưa đúng ý Rosa", rồi giải thích "trong số còn lại cái nào cũng được" | B/0818 |
| 2 | P2 | Nhật ký từ chối câu đúng, khen câu vô nghĩa | Hỏi "If you could unsay one thing…"; gõ "It would be the joke I made about my brother's job." Sau đó gõ "I wish I had not banana the of went" | Nhận câu đầu, sửa câu sau | Câu đầu bị từ chối dù ghi "không có đáp án sai"; câu sau được ghi vào nhật ký kèm 🎉 +15 xu | B/1169, B/1176 |
| 3 | P2 | Người đưa lời chấm quá hẹp | "He suggested that we should repair the roof together" | Nhận | "Nghe chưa ổn". "here" cũng phải đổi thành "there" dù cả ba đang ở đúng bến cảng | B/1069, B/1140 |
| 4 | P2 | Tháp: hai đáp án cùng đúng | "nevertheless" có cả "tuy nhiên" và "dù vậy" | Chỉ một đáp án đúng | Chỉ "dù vậy" được tính. Tôi thấy lỗi này khi bấm Chưa nhớ | B/0300, B/0303 |
| 5 | P2 | Tháp: chỗ trống mở | "They found an ___ boat", gõ "empty" | Có nghĩa hoặc chữ đầu, hoặc nhận từ hợp lý | Mất một mạng | B/0266 |
| 6 | P2 | Đốm Sương chen ngang khi đang chơi trò khác | Đi bộ trong Vụ mất đồ, Bếp Nana, Lạc trong Sương, Người đưa lời | Không xuất hiện khi đang có trò | Bật bảng 4 lần trong phiên B, có lần nuốt mất lệnh đang bấm | B/0120, B/0733, B/0788, B/1087 |
| 7 | P2 | Vật cản che nhân vật, NPC, mục tiêu | Đứng dưới cổng cảng, sau tháp đồng hồ, sau hải đăng | Vật cản mờ đi như cây | Che kín cả tôi lẫn NPC; đồ "xe đổ" rơi khuất sau hải đăng | A/0166, A/0172, A/0211, B/1053 |
| 8 | P2 | Nút tiếp tục nằm khuất dưới bảng ở 1280x720 | Làm xong bài Viết; xong Phá án; hết lượt Tháp | Thấy nút hoặc có dấu hiệu cuộn | Tưởng game treo | A/0281, A/0099, B/0311 |
| 9 | P2 | Đài: "go to the library" | Tới vật có nhãn to "library" | Được tính, hoặc nhãn khác tên | Không tính; phải tới toà nhà không có nhãn | B/0365, B/0374 |
| 10 | P2 | Người mới thấy tóm tắt truyện chưa chơi | Tài khoản mới, kiểm tra ra C2 | Mở đầu câu chuyện | "Chuyện cho tới lúc này", "Tiếp tục điều tra" | A/0041 |
| 11 | P2 | Gợi ý nhiệm vụ không gợi ý | Bấm 💡 3 lần | Chỉ hướng hoặc bước tiếp | Lặp bản dịch, xếp chồng hai thông báo giống nhau | A/0085 |
| 12 | P2 | Tải lại trang mất trò đang chơi trên đảo | Nhận Khách chuyến phà, tải lại, Chơi tiếp | Còn trò | HUD quay về "Fern cần bạn" | B/1435, B/1438 |
| 13 | P3 | Thẻ trò che vật cần tìm | Bếp Nana, tìm apple ở cảng | Vật không bị che | Thẻ cao 280px nằm đúng trên quả táo, bấm không đi được | B/0740 |
| 14 | P3 | Khách chuyến phà không gỡ được từ đã chọn | Bấm nhầm một từ | Bấm lại để gỡ như trò Ghép câu | Phải xếp nốt cho sai rồi làm lại | B/0034 |
| 15 | P3 | Momo báo lỗi vô nghĩa | "put the red ball in the well and the blue ball behind the bench"; trả lời "the blue one" sau khi Momo hỏi "Which ball?" | Hiểu, hoặc nói đúng chỗ không hiểu | "Sorry, I don't understand 'the'" | B/0979, B/0984 |
| 16 | P3 | Trạm gác: hai luật vô hiệu nhau, gợi ý sai luật | Chuyến có luật "shirt is not green" và "Hats… with a green shirt" | Luật có nghĩa; gợi ý đúng luật bị phạm | Tôi phạm luật 1, gợi ý bảo đọc lại luật 2 | B/0873 |
| 17 | P3 | Hình cửa hàng dạy sai | "a leaf-green vest" | Áo xanh lá | Áo phản quang màu cam; "a chef's hat" vẽ cả người đầu bếp | A/0293 |
| 18 | P3 | Câu ghép mẫu gượng | Giao hàng tới cây cầu | Câu tự nhiên | "dropping this key off at the way across the water" | B/1236 |
| 19 | P3 | Sổ vụ án đếm dư | Hỏi 1 nhân chứng | (1) | (2) trong khi sổ có 1 manh mối | B/0133, B/0137 |
| 20 | P3 | Đáp án mơ hồ trong Đua thuyền | "The horn gave a long, ___ moan" | Một đáp án | "lugubrious" và "sonorous" đều hợp | A/0357 |
| 21 | P3 | Tháp từ chối "log book" viết rời | Tự viết "sổ nhật trình" | Nhận hoặc cho sửa | Mất một mạng | B/0284 |
| 22 | P3 | Bàn phím PC | Ghép chữ; bấm Escape | Gõ được, Escape đóng bảng | Không có tác dụng | A/0072, B/0424 |
| 23 | P3 | Đâm đá thì thuyền biến mất khi nhấp nháy | Đua thuyền, đâm đá | Cả hai cùng nhấp nháy | Nhân vật đứng lơ lửng | A/0317, A/0332 |
| 24 | P3 | Trình độ đổi mà không báo | Phiên B, sang hôm sau | Có một dòng giải thích | B2 thành B1 lặng lẽ. Tôi có cố ý sai nhiều câu nên việc hạ có thể hợp lý | B/1338 |
| 25 | P3 | Sổ tay ghi thiếu | Sau nhiều câu từ vựng và một bài Viết | Có tiến độ | Từ vựng 0/8, Viết 0/8 | A/0366 |

## 5. Mười vấn đề lớn nhất

1. **Chấm sai câu đúng** ở các trò tự viết và Kho Rosa (lỗi 1, 2, 3, 5, 15, 21). Với người học khá, đây là thứ làm mất lòng tin nhanh nhất.
2. **Nhật ký nhận câu vô nghĩa** và khen (lỗi 2).
3. **Độ khó không đều:** nhiều trò vẫn A1 khi tôi B2, nhất là boss.
4. **Đốm Sương chen ngang** khi đang chơi trò khác.
5. **Vật cản che màn hình** ở cổng cảng, tháp đồng hồ, hải đăng.
6. **"Nói sao cho phải" bị phá bởi mẹo chọn câu dài nhất**, trong khi đây là một trong các trò hay nhất.
7. **Sai cũng như đúng:** 200 xu khi spam, 15 xu và 🎉 khi thua, về đích khi buông tay.
8. **Xu không có chỗ tiêu** đáng kể và không theo độ khó.
9. **Dẫn đường yếu:** Gợi ý chỉ dịch, thẻ nhiệm vụ không bấm được, đích ngoài màn hình không có mũi tên.
10. **Phản ứng NPC chung chung** ở đoạn cao trào ("Great, I see.") và mở đầu bằng tóm tắt truyện chưa chơi.

## Năm điều nên giữ

1. Cốt truyện Ione–Wren, viết bằng tiếng Anh thật, có suy luận thật.
2. Trạm gác bến phà, Đèn thời gian, Nói sao cho phải: ngữ pháp và ngữ dụng chính là luật chơi, sai thì nói rõ vì sao.
3. Đua thuyền: cảm giác lái, làn sáng theo vị trí, từ C1–C2, danh sách từ trượt cuối cuộc.
4. Đảo sống động: ngày đêm, mưa, biển sửa xong sáng lên, vật có màu lại khi học từ.
5. Bài nghe có tự sửa lời ("No, sorry, not the café", "Use some tea instead"), và Sổ tay thẳng thắn về trình độ.
