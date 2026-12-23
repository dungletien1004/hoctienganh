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

## Còn lại sau lượt hai

1. Cho người thật chơi: mọi câu về cảm giác ở trên vẫn là suy đoán.
2. Bốn trò không ghi câu nào: cho chúng ghi qua `applyAttempt`, hoặc nói rõ đó là trò giải trí.
3. Người chơi giả lập tự chơi 20 trò với tỉ lệ sai của riêng mình (hiện mới có script kiểm lỗi đo cỡ).
4. Người đoán bừa vẫn qua mọi bước; mới chỉ chậm lại ở bước sắp xếp.
5. Thẻ và câu hỏi vẫn chiếm gần nửa thời gian.
