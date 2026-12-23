# Năm người chơi giả lập, 30 phút mỗi người (2026-12-23)

**Đây không phải người thật.** Là năm script bấm giao diện thật (`tests/playtest.mjs`, `tests/playtest-bot.js`), mỗi script đóng một kiểu người học. Việc 10 trong `PLAYTEST_REPORT.md` (5 người mất gốc và 2 người B2 thật) vẫn chưa làm và báo cáo này không thay được nó.

## Cách làm và giới hạn

- Bản được chơi: bản sau commit `4d05566`, cộng hai sửa đổi ghi ở cuối. Edge ẩn, tắt tiếng.
- Mỗi người có: trình độ, tỉ lệ trả lời đúng ở đúng mức của mình (giảm 25 điểm cho mỗi bậc cao hơn), thiết bị, tính cẩn thận hay nóng vội. Script biết đáp án và cố ý sai theo tỉ lệ đó. **Số câu đúng, sai vì vậy là đầu vào, không phải phát hiện.**
- Thời gian là **ước tính**: mỗi thẻ từ 7 giây, câu chọn 6 giây, câu gõ 11 giây, mỗi lời thoại 5 giây; đi bộ tính bằng quãng đường thẳng chia tốc độ nhân vật, nên thấp hơn thật.
- Script không biết chán, không đọc, không lạc đường, không chơi 20 trò hằng ngày, không đấu Sương Chúa, không vào cửa hàng. Mọi câu về cảm giác bên dưới là **suy đoán của tôi (SĐ)** từ diễn biến đo được.
- Mỗi người chạy một lần. Một lần chạy khác hạt giống sẽ ra số khác đôi chút.

## Bảng tóm tắt

| | Lan | Hùng | Mai | Tuấn | Vy |
|---|---|---|---|---|---|
| Kiểu người | mất gốc, điện thoại, cẩn thận | mất gốc, máy tính, nóng vội | học lại, điện thoại | đi làm, máy tính | khá, máy tính |
| Vào game ở mức | Pre-A1 (bỏ bài kiểm) | Pre-A1 (bỏ bài kiểm) | A2 (làm bài kiểm) | B1 (làm bài kiểm) | C2 (làm bài kiểm) |
| Tỉ lệ đúng đặt sẵn | 60% | 45% | 70% | 80% | 90% |
| Nhiệm vụ xong | 7 | 6 | 8 | 10 | 11 |
| Từ đánh thức | 15 | 18 | 12 | 21 | 0 |
| Khu đã mở | 3 | 3 | 4 | 6 | 6 |
| Biển sửa được / lần ghé | 1 / 8 | 1 / 2 | 8 / 13 | 5 / 8 | 9 / 9 |
| Mức hiện trên màn hình lúc cuối | Pre-A1 | Pre-A1 | A2 | B1 | C2 |
| Xu | 457 | 450 | 685 | 1337 | 1817 |
| Thẻ và câu hỏi (phút) | 13,8 | 11,8 | 11,5 | 14,0 | 11,1 |
| Việc trong nhiệm vụ (phút) | 8,0 | 10,5 | 8,8 | 7,2 | 9,0 |
| Đi bộ (phút, ước tính thấp) | 1,3 | 1,4 | 1,8 | 2,0 | 2,3 |

Cả năm lượt: không lỗi trang, không màn nào script không hiểu, không bảng nào cao hơn màn hình điện thoại 360×640. Câu hỏi bật micro hiện đúng một lần với mỗi người.

## Từng người

### Lan: mất gốc, điện thoại, cẩn thận
- **Diễn biến:** nhiệm vụ đầu xong ở 0:55; Làng mở ở 7:35; Nông trại mở ở 23:06. Bảng báo dốc hiện ở 8:07 trước nhiệm vụ A1 đầu tiên, Lan chọn luyện 5 câu trước. Hết 30 phút vẫn ở Pre-A1 với 31 mục trong sổ lỗi.
- **Nhận xét (SĐ):** vào game dễ, một phút đã xong việc đầu. Từ phút 8 trở đi mọi nhiệm vụ chính đều cao hơn mức của Lan một bậc, và với tỉ lệ đúng 60% mức hiển thị không nhúc nhích: Lan học 63 mục mà màn hình vẫn ghi Pre-A1 suốt buổi. Người thật có thể thấy mình không tiến bộ. Lan ghé 8 biển hiệu ở Bến cảng và chỉ sửa được 1; biển sai thì phải quay lại sau, nên với người yếu chúng dễ thành thứ gây nản hơn là phần thưởng.

### Hùng: mất gốc, máy tính, nóng vội
- **Diễn biến:** sai nhiều hơn đúng (39 so với 26) nhưng vẫn xong 6 nhiệm vụ, tới cùng chỗ với Lan, đúng nhịp đó (Làng 8:27, Nông trại 21:42). Riêng các bước sắp xếp thứ tự, Hùng bấm sai 37 lần.
- **Nhận xét (SĐ):** game không chặn người đoán bừa. Bước sắp xếp cho bấm tới khi đúng mà không mất gì, nên trả lời sai 60% vẫn đi nhanh bằng người cẩn thận. Tốt cho người sợ sai, nhưng người nóng vội qua được nhiệm vụ mà không cần hiểu. Hùng bỏ qua lời mời luyện trước và không có gì cho thấy cậu thiệt hơn Lan.

### Mai: học lại, khoảng A2, điện thoại
- **Diễn biến:** bài kiểm xếp A2 trong khoảng 1 phút 17 giây, mở sẵn Làng và Nông trại. Tới 21:37 mức trên màn hình **tụt xuống A1**, rồi 27:05 lên lại A2. Mai sửa được 8 trong 13 biển.
- **Nhận xét (SĐ):** nhịp vừa: nhiệm vụ A1 làm nhanh, tới A2 thì chậm lại, gặp B1 ở phút 29 có báo trước. Chuyện mức trình độ tụt rồi lên trong cùng một buổi là hệ quả của luật tính (khi đã có từ 12 câu ở mức đó mà đúng dưới 50% thì hạ một bậc); với người đúng khoảng 70% nó có thể nhấp nháy. Người thật thấy mình "bị hạ" dễ chạnh lòng; nên báo nhẹ nhàng hơn hoặc để trễ hơn. Biển hiệu hợp với Mai nhất trong năm người: đủ khó, sửa được phần lớn.

### Tuấn: đi làm, khoảng B1, máy tính
- **Diễn biến:** vào ở B1, năm khu mở sẵn. Xong hai nhiệm vụ chính B1 ở phút 10, hai nhiệm vụ B2 ở phút 13 (có một lần báo dốc, Tuấn làm luôn). Sương Chúa xuất hiện ở phút 16. Hải đăng mở ở 19:43. Cuối buổi có 1337 xu.
- **Nhận xét (SĐ):** 13 phút đầu là đoạn tốt nhất của cả năm lượt: truyện chạy liền, đúng mức. Sau đó cốt truyện chính chỉ còn hai chương C1–C2 nên Tuấn chuyển sang việc phụ. Xu dồn nhanh hơn chỗ tiêu (cửa hàng quen giá tổng khoảng 1010, theo báo cáo trước). Người ít thời gian sẽ hỏi "ngày mai còn gì": câu trả lời nằm ở 20 trò hằng ngày, mà lượt này không đo.

### Vy: khá, máy tính
- **Diễn biến:** bài kiểm xếp C2, cả sáu khu mở sẵn. **Phút 8 đã xong chương cuối của cốt truyện.** Phút 19 hết mọi nhiệm vụ từ C1 trở lên (2 chính, 5 phụ). Sau đó bảng chỉ đường đưa Vy về nhiệm vụ Pre-A1 của Marlo. Vy sửa đúng cả 9 biển đã ghé và không đánh thức từ nào.
- **Nhận xét (SĐ):** người giỏi có khoảng 20 phút nội dung đúng mức trong phần nhiệm vụ. Kết truyện ở phút 8, khi chưa quen ai trên đảo, thì cái kết khó có sức nặng. Không có lý do gì để Vy chạm vào vật xám: cả đảo đã mở, từ ở các khu đầu quá dễ. Phần còn lại cho Vy là Tháp Sương, đua thuyền và các trò hằng ngày ở mức cao, lượt này không đo.

## Điều rút ra, theo mức chắc chắn

**Đo được (chắc):**
1. Người vào ở C2 xong cốt truyện chính trong khoảng 8 phút và hết nhiệm vụ đúng mức trong khoảng 19 phút, rồi bị chỉ về nhiệm vụ Pre-A1.
2. Người đoán bừa đi nhanh bằng người làm cẩn thận: không bước nhiệm vụ nào đòi phải đúng mới qua.
3. Người mất gốc đúng 60% thấy mức Pre-A1 suốt 30 phút dù đã gặp hơn 60 mục.
4. Mức hiển thị có thể tụt rồi lên lại trong một buổi (thấy ở Mai).
5. Thẻ và câu hỏi vẫn chiếm 37–47% thời gian ước tính; đi bộ 4–8%. Lượt đánh thức ngoài đảo đổi kiểu hoạt động nhưng, theo cách ước tính này, chưa đổi nhiều tỉ lệ thời gian.
6. Trong 30 phút, người mất gốc không gặp Sương Chúa; Tuấn gặp ở phút 16. Không ai đấu (script không đấu).

**Suy đoán, cần người thật:** mọi câu về nản, chán, chạnh lòng, vui. Đặc biệt: biển hiệu có làm người yếu nản không; người thật có thấy vật xám đang nhún nhảy không; có ai chịu bấm "luyện trước" không.

**Không đo được ở lượt này:** 20 trò hằng ngày, tình bạn, cửa hàng, chơi nhiều ngày, giọng đọc, micro, điện thoại thật.

## Đã sửa ngay sau lượt chạy đầu

- Vy bị đưa nhiệm vụ Pre-A1 của Marlo lên trước nhiệm vụ C1 đang được chỉ tới, vì danh sách của cư dân xếp nhiệm vụ chính lên đầu. Nay nhiệm vụ đang được chỉ tới đứng đầu. Kiểm lại: Vy làm hết việc C1–C2 rồi mới tới việc dễ.
- Lan và Hùng gặp bảng báo dốc ba lần trong 30 phút, lần nào cũng "cao hơn một bậc". Nay dốc một bậc chỉ báo một lần cho mỗi mức; dốc từ hai bậc vẫn báo từng nhiệm vụ. Kiểm lại: mỗi người một lần.

## Sáu đề xuất: đã làm, và lượt chơi thứ hai

Mọi phần trên là **lượt một**. Sau đó sáu đề xuất được làm, rồi năm người chơi lại (cùng hạt giống, cùng cách ước tính).

| # | Đề xuất | Đã làm gì | Đã kiểm thế nào |
|---|---|---|---|
| 1 | Người giỏi có lý do ở lại | Không ai được bỏ qua các chương từ C1; người vào ở C2 bắt đầu từ chương B2 (bốn chương thay vì hai). Thêm ba nhiệm vụ phụ: một C1 (Bram), hai C2 (Fern, Odile) | Unit (`game.test.ts`); `e2e` chơi hết 34/34 nhiệm vụ; lượt hai của Vy |
| 2 | Hết việc đúng mức thì đừng chỉ về Pre-A1 | Bảng chỉ đường ghi "đã làm hết việc đúng mức", mời Tháp Sương, trò hôm nay, ôn tập; việc dễ vẫn còn dấu trên đầu cư dân | `e2e`. Trong 30 phút của lượt hai chưa ai chạm tới tình huống này |
| 3 | Dấu tiến bộ không phụ thuộc mức | Ô trình độ ghi thêm số từ đã gặp (🎓 Pre-A1 · 📚 30); cứ mỗi 10 từ có một lời báo | `e2e`; lượt hai: mỗi người nhận 2–4 lời báo |
| 4 | Không hạ mức trong cùng buổi | Mức dùng để hiển thị và chọn nội dung chỉ đi lên trong một lần mở game; lần mở sau tính lại từ câu trả lời | `e2e`: 14 câu C2 sai liền, màn hình vẫn ghi C2 |
| 5 | Bước sắp xếp không cho đoán mãi | Cứ sai ba lần thì dừng, chỉ ra bước kế tiếp kèm nghĩa, khoá các lựa chọn khác | Lượt hai: Hùng bấm sai 18 lần thay vì 37 |
| 6 | Đo được các trò hằng ngày | `e2e:games` ghi lại cỡ của từng trò (số câu được ghi, số lần bấm) vào `test-results/games-sizes-*.json` | Chạy ở Pre-A1, B1, B2; bảng bên dưới |

### Lượt hai, 30 phút mỗi người

| | Lan | Hùng | Mai | Tuấn | Vy |
|---|---|---|---|---|---|
| Nhiệm vụ xong | 7 | 8 | 6 | 10 | 13 |
| Từ đánh thức | 15 | 15 | 27 | 21 | 0 |
| Khu đã mở | 3 | 3 | 5 | 6 | 6 |
| Biển sửa được / lần ghé | 4 / 11 | 0 / 2 | 10 / 17 | 3 / 5 | 11 / 12 |
| Mức hiện lúc cuối | Pre-A1 | Pre-A1 | A2 | B1 | C2 |
| Lời báo tiến bộ đã nhận | 3 | 3 | 3 | 4 | 2 |
| Bảng báo dốc | 1 | 1 | 1 | 1 | 0 |

Khác lượt một ở những chỗ đo được:
- **Vy** kết truyện ở phút 10:52 sau bốn chương (lượt một: 8:11 sau hai chương). Hết 30 phút vẫn đang làm việc đúng mức, còn hai nhiệm vụ C2 chưa xong, và không lần nào bị đưa về việc Pre-A1.
- **Mai** không còn bị hạ mức giữa buổi.
- **Hùng** vẫn qua được mọi bước dù đoán, nhưng số lần bấm sai ở bước sắp xếp giảm một nửa.
- **Lan và Hùng** vẫn ở Pre-A1 cuối buổi; nay có ba lời báo "đã gặp 10, 20, 30 từ". Có đỡ nản hay không thì phải hỏi người thật.
- Không đổi: thẻ và câu hỏi vẫn chiếm 36–47% thời gian ước tính, đi bộ 5–7%.

### Cỡ của 20 trò (đề xuất 6)

Đo bằng script của `e2e:games`, là script kiểm lỗi chứ không phải người chơi: nó trả lời đúng gần hết và đôi chỗ cố ý bấm sai để thử. "Câu được ghi" là số câu trả lời đi vào hồ sơ học (`applyAttempt`) trong một lần chơi.

| Trò | Câu được ghi (Pre-A1 / B1 / B2) | Lần bấm (Pre-A1 / B1 / B2) |
|---|---|---|
| Chữ bí mật | 1 / 1 / 1 | 11 / 11 / 11 |
| Lật cặp | 0 / 0 / 0 | 29 / 29 / 29 |
| Ghép câu | 5 / 5 / 5 | 50 / 50 / 53 |
| Nghe rồi gõ | 5 / 5 / 5 | 17 / 17 / 17 |
| Bốn giỏ | 0 / 0 / 0 | 23 / 23 / 23 |
| Chợ phiên | 6 / 4 / 4 | 29 / 34 / 34 |
| Đài Tiếng Vọng | 0 / 1 / 1 | 10 / 17 / 17 |
| Vụ mất đồ | 0 / 0 / 0 | 23 / 31 / 31 |
| Khách chuyến phà | 6 / 6 / 6 | 44 / 62 / 62 |
| Bếp Nana | 2 / 4 / 4 | 20 / 23 / 23 |
| Một câu cho hôm nay | 1 / 1 / 1 | 16 / 14 / 14 |
| Lạc trong Sương | 0 / 0 / 0 | 17 / 17 / 17 |
| Đua thuyền | 11 / 8 / 11 | 9 / 9 / 9 |
| Kho của Rosa | 2 / 3 / 3 | 36 / 52 / 52 |
| Trạm gác bến phà | 4 / 4 / 4 | 26 / 25 / 23 |
| Đèn thời gian | 5 / 5 / 5 | 20 / 20 / 20 |
| Momo làm theo lời | 3 / 3 / 3 | 12 / 11 / 11 |
| Người đưa lời | 3 / 3 / 3 | 32 / 19 / 19 |
| Nói sao cho phải | 4 / 4 / 4 | 17 / 17 / 17 |
| Tháp Sương | 13 / 12 / 14 | 49 / 49 / 50 |

Đọc được gì:
- **Bốn trò không để lại câu nào trong hồ sơ học**: Lật cặp, Bốn giỏ, Vụ mất đồ, Lạc trong Sương (Đài Tiếng Vọng cũng vậy ở Pre-A1). Người chỉ chơi các trò này sẽ không được ôn đúng từ, và trình độ không đổi. `LEARNING_SYSTEM.md` đã ghi hai trong số đó; hai trò còn lại là mới thấy.
- Kho của Rosa bấm 36–52 lần mà chỉ ghi 2–3 câu; Tháp Sương và Đua thuyền ghi nhiều câu nhất trên mỗi lần bấm.
- Bảng này chưa nói được trò nào vui, và chưa đo người sai nhiều thì trò phản ứng ra sao: script người chơi giả lập vẫn chưa tự chơi 20 trò.

## Năm việc còn lại sau lượt hai: đã làm gì, và lượt ba

| # | Việc | Đã làm gì | Kết quả |
|---|---|---|---|
| 1 | Người thật chơi | **Chưa làm được: tôi không tìm được người.** Đã soạn `docs/PLAYTEST_GUIDE.md` để chủ dự án tự chạy buổi thử | Chưa có |
| 2 | Bốn trò không ghi câu nào | Cả bốn nay ghi qua `applyAttempt`, mỗi trò theo mức tin được của nó (bảng dưới) | `e2e:games`: Lật cặp 6 câu, Bốn giỏ 15 (Pre-A1) và 1 (B1), Vụ mất đồ 1–2, Lạc trong Sương 2 |
| 3 | Người giả lập tự chơi trò | Sau 30 phút, mỗi người chơi sáu trò với tỉ lệ sai của riêng mình: Nói sao cho phải, Trạm gác, Đèn thời gian, Ghép câu, Nghe rồi gõ, Chữ bí mật | Bảng dưới. 14 trò còn lại vẫn chỉ có script kiểm lỗi |
| 4 | Đoán bừa vẫn qua | Vẫn qua, nhưng nhiệm vụ nay trả thêm 6 xu cho mỗi bước làm đúng ngay lần đầu và nói rõ "đúng ngay n/m bước" khi xong | Kiểm bằng `e2e` (34/34 nhiệm vụ chạy hết); chưa đo được người thật có vì thế mà đọc kỹ hơn không |
| 5 | Thẻ và câu hỏi chiếm gần nửa thời gian | Lượt đánh thức ngoài đảo bỏ hẳn bảng thẻ: người chơi tự đi tới từng vật để "gặp" (vật nói tên, hiện nghĩa và câu ví dụ), rồi mới nghe gọi tên | Thời gian xem thẻ giảm 0,4–0,9 phút mỗi người có lượt ngoài đảo; **tổng thẻ và câu hỏi vẫn 36–44%** |

### Bốn trò ghi gì (việc 2)

| Trò | Ghi gì | Vì sao ghi như vậy |
|---|---|---|
| Lật cặp | Mỗi cặp tìm được: một lần ôn của từ đó, không tính vào trình độ | Tìm cặp phần lớn là nhớ vị trí thẻ |
| Bốn giỏ | Xếp đúng một giỏ: bốn từ đúng. Xếp sai: từ lạc họ bị ghi sai. Đã hiện nghĩa tiếng Việt thì tính là có gợi ý | Chọn 4 trong 16 không đoán bừa được |
| Vụ mất đồ | Lần tố đầu tiên (trúng thì tính có gợi ý, trượt thì tính đủ); mỗi câu hỏi tự ghép, lần đầu | Vài nghi phạm thì đoán được, nên trúng không nói lên nhiều |
| Lạc trong Sương | Tìm đúng chỗ được tả ở lần gọi đầu; hiểu đúng nơi họ muốn tới ở lần chọn đầu | Hai chỗ duy nhất phải hiểu tiếng Anh mới làm đúng |

Điều chưa ổn: ở B1, Bốn giỏ chỉ ghi được 1 câu vì 15 trong 16 từ của đề không nằm trong danh sách từ của đảo. Trước đây ba trò này **cố ý** không ghi (`LEARNING_AUDIT.md`, mục 6 và 7) để không thổi phồng trình độ; cách ghi mới giữ ý đó bằng "có gợi ý" và "không tính trình độ", nhưng chưa có dữ liệu người thật để biết có thổi phồng hay không.

### Lượt ba: 30 phút trên đảo, rồi sáu trò

| | Lan | Hùng | Mai | Tuấn | Vy |
|---|---|---|---|---|---|
| Nhiệm vụ xong | 7 | 7 | 6 | 10 | 13 |
| Từ đánh thức | 15 | 18 | 27 | 20 | 0 |
| Thẻ đã xem | 35 | 33 | 26 | 36 | 24 |
| Vật "gặp" ngoài đảo thay cho thẻ | 6 | 8 | 12 | 8 | 0 |
| Thẻ và câu hỏi (phút) | 13,3 | 12,7 | 12,6 | 12,9 | 10,8 |
| Đi bộ (phút, ước tính thấp) | 1,6 | 1,4 | 1,9 | 2,3 | 2,2 |

Sáu trò, số lượt đúng ngay lần đầu trên tổng số lượt:

| Trò | Lan | Hùng | Mai | Tuấn | Vy | Phút ước tính |
|---|---|---|---|---|---|---|
| Nói sao cho phải | 2/4 | 0/4 | 4/4 | 3/4 | 4/4 | 0,7 |
| Trạm gác bến phà | 4/4 | 1/4 | 3/4 | 4/4 | 3/4 | 1,5–2,6 |
| Đèn thời gian | 3/5 | 1/5 | 4/5 | 3/5 | 4/5 | 2,2–3,3 |
| Ghép câu | 2/5 | 2/5 | 3/5 | 5/5 | 3/5 | 1,8 |
| Nghe rồi gõ | 4/5 | 2/5 | 5/5 | 5/5 | 5/5 | 1,8 |
| Chữ bí mật (số lần đoán) | 5 | 6 | 3 | 3 | 2 | 0,7–2,2 |

Đọc được gì (số đúng sai là do tỉ lệ đặt sẵn sinh ra, nên chỉ đọc phần cấu trúc):
- Cả sáu trò chơi được tới hết với mọi kiểu người, không lỗi trang, mỗi trò ghi đúng 1–5 câu vào hồ sơ học.
- Sáu trò mất khoảng 9–12 phút ước tính. "Ba trò hôm nay" vì vậy là khoảng 5 phút: vừa cho một lần ghé ngắn.
- **Đèn thời gian chấm rộng tay**: Lan và Tuấn chỉ đúng ngay 3/5 lượt nhưng trò báo "đèn sáng đúng lúc 5/5", vì lần thắp thứ hai cũng được tính. Hùng (đúng ngay 1/5) vẫn được 2/5. Lời khen cuối trò vì thế dễ quá tay.
- Nói sao cho phải phân biệt rõ nhất: Hùng 0/4 thì nhận kết cục buồn, Mai và Vy 4/4 thì nhận kết cục vui.
- Kết quả của Chữ bí mật ở đây chỉ là giả định của script (người yếu đoán nhiều lần hơn), không phải phát hiện.

## Năm việc còn lại sau lượt ba: đã làm gì, và lượt bốn

| # | Việc | Đã làm gì | Kết quả |
|---|---|---|---|
| 1 | Người thật chơi | **Vẫn chưa làm được.** Tờ hướng dẫn: `docs/PLAYTEST_GUIDE.md` | Chưa có |
| 2 | Thẻ và câu hỏi chiếm 36–44% | Trong nhiệm vụ, 2–4 từ mới của một bước nay hiện chung một màn thay vì mỗi từ một thẻ; từng từ vẫn được hỏi riêng | Số thẻ đơn giảm mạnh (Lan 35 → 21, Vy 24 → 3). **Tổng thẻ và câu hỏi vẫn 35–44%**: phần còn lại là câu hỏi, khoảng 8–9 phút mỗi người |
| 3 | Đèn thời gian khen quá tay | Lời tổng kết tách "đèn sáng n/5 lần" với "trong đó m lần đúng ngay"; lời khen tính theo số lần đúng ngay | Lượt bốn: Hùng nhận "4/5 lần, trong đó 1 lần đúng ngay" kèm lời nhắc, không còn lời khen |
| 4 | Bốn giỏ ở B1 gần như không ghi gì | Từ không có trong danh sách của đảo cũng được ghi, dưới mã riêng và mức của câu đố | 16 câu mỗi lần chơi ở mọi mức (trước: 1 câu ở B1) |
| 5 | 14 trò chưa có người giả lập | Thêm năm trò: Lật cặp, Bốn giỏ, Kho của Rosa, Momo làm theo lời, Một câu cho hôm nay. Tổng 11/20 | Bảng dưới. Còn 9 trò: Chợ phiên, Đài Tiếng Vọng, Vụ mất đồ, Khách chuyến phà, Bếp Nana, Lạc trong Sương, Đua thuyền, Người đưa lời, Tháp Sương |

### Lượt bốn: thời gian trên đảo

| | Lan | Hùng | Mai | Tuấn | Vy |
|---|---|---|---|---|---|
| Thẻ đơn đã xem | 21 | 19 | 10 | 16 | 3 |
| Màn gộp từ mới (số từ) | 6 (13) | 7 (14) | 7 (16) | 8 (21) | 9 (24) |
| Thẻ (phút) | 4,0 | 4,0 | 3,4 | 4,2 | 2,4 |
| Câu hỏi (phút) | 9,3 | 8,7 | 8,9 | 8,8 | 8,2 |
| Thẻ và câu hỏi trên 30 phút | 44% | 42% | 41% | 43% | 35% |

So với lượt hai, thời gian xem thẻ giảm khoảng 0,4–1,4 phút mỗi người; thời gian trả lời câu hỏi không đổi. Muốn giảm tỉ lệ này hơn nữa thì phải đổi chính các câu hỏi (ví dụ hỏi bằng việc làm trong thế giới), không phải thẻ.

### Lượt bốn: 11 trò, số lượt đúng ngay trên tổng số lượt

| Trò | Lan | Hùng | Mai | Tuấn | Vy | Câu được ghi | Phút |
|---|---|---|---|---|---|---|---|
| Nói sao cho phải | 0/4 | 0/4 | 4/4 | 4/4 | 3/4 | 4 | 0,7 |
| Trạm gác bến phà | 3/4 | 1/4 | 3/4 | kẹt | 4/4 | 4 | 1,5–2,6 |
| Đèn thời gian | 3/5 | 1/5 | 4/5 | 4/5 | 3/5 | 5 | 2,2–3,3 |
| Ghép câu | 4/5 | 2/5 | 1/5 | 5/5 | 4/5 | 5 | 1,8 |
| Nghe rồi gõ | 4/5 | 1/5 | 4/5 | 5/5 | 5/5 | 5 | 1,8 |
| Chữ bí mật | đoán ra | đoán ra | đoán ra | đoán ra | đoán ra | 1 | 0,7–2,2 |
| Lật cặp (số lượt lật) | 11 | 10 | 10 | 10 | 9 | 6 | 0,9–1,1 |
| Bốn giỏ | 4/7 | 0/4 | 4/5 | 4/5 | 4/5 | 16 (Hùng: 1) | 1,5–2,6 |
| Kho của Rosa | 6/11 | 1/11 | 7/10 | 11/15 | 15/15 | 2–3 | 1,7–2,5 |
| Momo làm theo lời | 0/3 | 1/3 | 3/3 | 2/3 | 3/3 | 3 | 1,1–2,2 |
| Một câu cho hôm nay | 1/1 | 0/1 | 1/1 | 1/1 | 1/1 | 1 | 0,6–1,1 |

Đọc được gì (phần cấu trúc; số đúng sai vẫn do tỉ lệ đặt sẵn sinh ra):
- Mười một trò chơi được tới hết với cả năm kiểu người, không lỗi trang. Mười một trò mất khoảng 16–21 phút ước tính.
- **Trạm gác kẹt một lần** (Tuấn, sau một chuyến sai): script không tìm thấy nút nào để bấm. Chạy lại ba lần không lặp lại, nên chưa biết là lỗi của game hay của script.
- **Kho của Rosa ghi rất ít so với công bỏ ra**: 10–15 câu trả lời mà chỉ 2–3 câu vào hồ sơ, vì mỗi từ hạn định chỉ được ghi một lần mỗi ngày.
- **Momo làm theo lời không phân biệt người yếu**: Lan đúng ngay 0/3 câu vẫn nhận 9/9 sao và lời khen. Lý do là câu sai của script thuộc loại "Momo không hiểu", loại này cố ý không bị trừ. Người thật sai kiểu khác thì kết quả có thể khác; chưa biết.
- Bốn giỏ với Hùng: sai bốn lần là hết lượt, chỉ một từ được ghi. Người yếu vì thế gần như không học được gì từ trò này trong một lần chơi.
- Đèn thời gian nay nói thật: Mai "5/5, trong đó 4 lần đúng ngay", Hùng "4/5, trong đó 1 lần đúng ngay".

## Sáu việc còn lại sau lượt bốn: đã làm gì, và lượt năm

| # | Việc | Đã làm gì | Kết quả |
|---|---|---|---|
| 1 | Người thật chơi | **Vẫn chưa làm được** (`docs/PLAYTEST_GUIDE.md`) | Chưa có |
| 2 | Câu hỏi chiếm 8–9 phút | Một nửa số lần Đốm Sương chặn đường nay không mở bảng câu hỏi: nó giấu tên ba vật quanh đó, người chơi nghe rồi tự đi tìm (ưu tiên từ đến hạn ôn) | Kiểm bằng `e2e`. **Lượt năm không đo được tác dụng**: script nhảy tới nơi nên trong 30 phút không gặp Đốm Sương lần nào; câu hỏi vẫn 7,8–8,7 phút |
| 3 | Trạm gác kẹt | Đọc lại mã: không có trạng thái nào thiếu cả nút "Mở cổng" lẫn "Tiếp tục". Chơi thêm 8 lần với năm kiểu người | Không lặp lại. Nhiều khả năng là lỗi của script, nhưng chưa chứng minh được |
| 4 | Kho của Rosa ghi quá ít | Mỗi lời nhờ là một tình huống riêng nên đều được ghi (như từng buổi chiều của Đèn thời gian) | 8–12 câu mỗi lần chơi (trước: 2–3) |
| 5 | Momo và Bốn giỏ với người yếu | Momo: hai câu Momo không hiểu trong một việc thì việc đó tối đa hai sao, và lời tổng kết nêu số câu chưa hiểu thay cho lời khen. Bốn giỏ: tới A2, sai hai lần thì cho biết tên các giỏ còn lại; câu trả lời sau đó tính là có gợi ý | Cả hai có kiểm tra `e2e:games`. Lượt năm chưa cho thấy khác biệt: script chỉ sai một câu mỗi việc của Momo, và không đọc gợi ý của Bốn giỏ |
| 6 | Chín trò chưa có người giả lập | Thêm bốn: Tháp Sương, Người đưa lời, Lạc trong Sương, Vụ mất đồ. Tổng 15/20 | Bảng dưới. Còn 5: Chợ phiên, Đài Tiếng Vọng, Khách chuyến phà, Bếp Nana, Đua thuyền |

### Lượt năm: thời gian trên đảo

| | Lan | Hùng | Mai | Tuấn | Vy |
|---|---|---|---|---|---|
| Thẻ (phút) | 4,3 | 4,0 | 3,4 | 4,2 | 2,4 |
| Câu hỏi (phút) | 7,8 | 8,7 | 8,5 | 8,2 | 8,2 |
| Thẻ và câu hỏi trên 30 phút | 40% | 42% | 40% | 41% | 35% |

### Lượt năm: bốn trò mới thêm vào script

| Trò | Lan | Hùng | Mai | Tuấn | Vy | Câu được ghi | Phút |
|---|---|---|---|---|---|---|---|
| Tháp Sương (tầng cao nhất) | 1 | 0 | 12 | 13 | 3 | bằng số câu đã trả lời | 0,5–3,1 |
| Người đưa lời | 0/3 | 1/3 | 2/3 | 2/3 | 3/3 | 3 | 1,9–2,2 |
| Lạc trong Sương | 1/2 | 0/2 | 2/2 | 2/2 | 2/2 | 2 | 0,7–0,9 |
| Vụ mất đồ | 0/1 | 0/1 | 3/3 | 3/5 | 3/3 | 1–2 | 1,6–6,5 |

Mười một trò còn lại cho kết quả cùng kiểu với lượt bốn; khác biệt đo được là Kho của Rosa ghi 8–12 câu.

Đọc được gì:
- **75 lần chơi (5 người × 15 trò) đều tới hết, không lỗi trang, không lần nào kẹt.** Mười lăm trò mất khoảng 23–29 phút ước tính.
- Tháp Sương kết thúc rất nhanh với người yếu: Hùng trả lời ba câu, sai cả ba, hết mạng ở tầng 0 sau nửa phút. Trò "chơi lại không giới hạn" này vì thế gần như không có gì cho người mất gốc.
- Vy chỉ lên tầng 3 ở lượt này là do xui (ba mạng, sai ba trong năm câu); một lần chạy riêng cô lên tầng 78. Một lần chơi không nói được gì về độ khó của tháp.
- Vụ mất đồ dài ngắn rất khác nhau (1,6 tới 6,5 phút): người ở A2 trở lên phải tự ghép câu hỏi cho từng nghi phạm, người dưới mức đó thì không.
- Số đúng sai vẫn do tỉ lệ đặt sẵn sinh ra.

## Năm việc còn lại sau lượt năm: đã làm gì, và lượt sáu

| # | Việc | Đã làm gì | Kết quả |
|---|---|---|---|
| 1 | Người thật chơi | **Vẫn chưa làm được** (`docs/PLAYTEST_GUIDE.md`) | Chưa có |
| 2 | Câu hỏi trong nhiệm vụ | Bước luyện tập nay làm ngoài đảo khi có thể (`src/ui/outing.ts`): cư dân đọc tên, người chơi tới đúng vật; câu ngữ pháp có đáp án ngắn thì các đáp án nằm trên mặt đất, chạy tới đứng vào. Có nút "📋 Bảng" để làm trong bảng như cũ | Thời gian thẻ và câu hỏi **trong bảng** còn 21–31% (lượt năm: 35–42%). Tính cả câu hỏi ngoài đảo thì vẫn 30–42% |
| 3 | Tháp Sương với người mất gốc | Tới A1: năm mạng thay vì ba, năm tầng đầu hỏi từ đã gặp, câu vừa sai được hỏi lại một lần sau lời giải thích | 400 lượt mô phỏng, người đúng 45%: trung vị từ tầng 2 lên tầng 4, từ 5 lên 9 câu. Lượt sáu: Lan tầng 3, Hùng tầng 1 |
| 4 | Năm trò chưa có người giả lập | Thêm Chợ phiên, Đài Tiếng Vọng, Khách chuyến phà, Bếp Nana, Đua thuyền. **Đủ 20/20** | Cả 20 trò tới hết với cả năm người (sau khi sửa lỗi bên dưới) |
| 5 | Script biết đi bộ thật | Script chạy từng bước đi của game, gặp vật cản và Đốm Sương; lúc đứng đọc thì thế giới vẫn chạy | Đi bộ 2,1–2,6 phút (lượt năm: 1,5–2,4). Gặp Đốm Sương 1–4 lần trong 30 phút |

### Lỗi thật mà lượt này tìm ra
**Vật xám đứng sát cư dân giành mất nút "Nói chuyện".** Củ cà rốt cạnh Rosa làm Mai kẹt ở Đài Tiếng Vọng. Dòng "không nói chuyện được… `w_carrot`" đã có trong nhật ký của mọi lượt trước mà không được để ý. Nay không vật nào đứng gần cư dân dưới 5 đơn vị, và `e2e` kiểm điều đó. Một số vật vì thế đổi chỗ trên đảo; file lưu không bị ảnh hưởng.

### Lượt sáu: 30 phút trên đảo

Lan, Hùng, Tuấn, Vy chơi trước khi sửa lỗi trên; Mai chơi lại sau khi sửa.

| | Lan | Hùng | Mai | Tuấn | Vy |
|---|---|---|---|---|---|
| Nhiệm vụ xong | 8 | 8 | 8 | 10 | 11 |
| Từ đánh thức | 22 | 21 | 29 | 17 | 6 |
| Thẻ và câu hỏi trong bảng (phút) | 7,3 | 7,4 | 6,4 | 9,4 | 8,0 |
| Câu hỏi ngoài đảo (phút) | 2,8 | 3,1 | 2,7 | 3,2 | 4,2 |
| Đi bộ (phút) | 2,3 | 2,1 | 2,6 | 2,5 | 2,6 |
| Gặp Đốm Sương | 1 | 2 | 2 | 1 | 4 |
| Tháp Sương (tầng) | 3 | 1 | 4 | 9 | 26 |

Đọc được gì:
- **Số câu hỏi không giảm, chúng đổi chỗ.** Phần "làm bài trong bảng" giảm khoảng một phần tư tới gần một nửa. Người thật có thấy đỡ giống làm bài tập hay không thì chưa biết.
- So với lượt năm có hai thứ đổi cùng lúc: game và cách đi của script. Vì vậy chênh lệch nhỏ giữa hai lượt không nên đọc kỹ.
- Từ B1 trở lên, từ trong nhiệm vụ gần như đều trừu tượng nên chỉ phần ngữ pháp ra ngoài được.
- Đốm Sương giấu tên vật mới thấy ở lượt của Vy (tìm đúng 3/3); với người mới, lần gặp đầu thường chưa đủ sáu vật đã đánh thức nên vẫn là bảng câu hỏi.
- Trên màn 360×640, đáp án luôn nằm trong màn hình (162/162 lần đo), 2 lần nằm dưới bảng nhỏ. Bảng nhỏ cũng liệt kê các đáp án.
- Khách chuyến phà khó với người mất gốc: Lan 0/6, Hùng 2/6 lượt đúng ngay. Một phần do script đặt trò này ở mức A1–A2, cao hơn mức của họ.

## Bốn việc còn lại sau lượt sáu: đã làm gì

| # | Việc | Đã làm gì | Kết quả |
|---|---|---|---|
| 1 | Người thật chơi | Chủ dự án tự chơi thử (23/12) và gửi hai nhận xét: xem `docs/PLAYTEST_REAL.md`. Nhóm người học thật thì chưa | Hai lỗi thiết kế mà bảy lượt giả lập không thấy, đã sửa |
| 2 | Điện thoại thật | Chưa thử máy thật. Thêm `npm run e2e:touch`: điện thoại giả lập, chạm thật vào cần điều khiển và mặt đất. Sửa hướng dẫn mở trên điện thoại (`npm run phone`) | Tìm ra đáp án nằm sau hàng rào hoặc dưới bảng nhỏ; sau khi sửa: 12/12 lần tới được đáp án |
| 3 | Từ trừu tượng từ B1 | Từ không có vật trên đảo được trả lại vào câu ví dụ: câu có chỗ trống, ba từ nằm trên mặt đất, xen kẽ với ngữ pháp. Từ đã khá quen thì vẫn gõ trong bảng | `e2e`: 135–141 câu ngoài đảo khi chơi hết 34 nhiệm vụ (trước: 74) |
| 4 | Khách chuyến phà với người mất gốc | Tới A1: điều khách đã nói luôn hiện, thẻ sai biến mất, ghép sai thì cho câu mẫu | `e2e:games` kiểm cả ba. Script không đọc gợi ý nên số đúng ngay của nó không đổi được |

Chọn đáp án trên mặt đất nay đòi phải đứng yên: trước đó máy chậm có thể tính nhầm khi chỉ chạy ngang qua.

Lượt bảy chưa trọn: Lan, Mai, Tuấn, Vy chơi hết; lần chạy của Hùng treo tới hết giờ khi máy đang rất bận, chạy lại (phần trên đảo và cả 20 trò) thì bình thường, chưa rõ vì sao treo. Script nay tự dừng và ghi lại trạng thái nếu đứng im.

## Còn lại

1. Nhóm người học thật (`docs/PLAYTEST_GUIDE.md`).
2. Điện thoại thật.
3. Rà các trò khác xem có chỗ "không biết đi đâu" như Bếp Nana không: script luôn biết đáp án ở đâu nên không bao giờ thấy loại lỗi này.
