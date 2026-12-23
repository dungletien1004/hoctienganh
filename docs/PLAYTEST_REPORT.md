# Báo cáo chơi thử toàn sản phẩm (2026-12-23)

Người viết: phiên reviewer. Không sửa mã, không commit.

## Đã kiểm thế nào, và giới hạn

- Bản được chấm: `b9e7acd`. Ba commit sau đó (xe hàng đổ, quà bạn thân) **chưa chấm**.
- Server riêng từ `git archive`, Edge không đầu, tắt tiếng, chủ yếu màn 360×640.
- Người chơi là script bấm giao diện thật. Nó luôn biết đáp án, đọc nhanh (1–7 giây mỗi màn), đi thẳng. Người thật chậm hơn và sai nhiều hơn.
- Hai lượt 30 phút vai mất gốc: lượt 1 trên `77f8f1f` chạy đủ; lượt 2 trên `b9e7acd` kẹt ở phút 23 vì script bấm nhầm trò "Bốn giỏ" (lỗi script).
- Bài kiểm mọi trò ở B1: 15 trò đầu chạy không in lỗi nhưng tiến trình chết trước dòng tổng kết (mã 127, chưa rõ vì sao); 5 trò còn lại chạy riêng đều đạt.
- Chưa có: người học thật, điện thoại thật, micro, giọng đọc thật, GPU thật. **Mọi câu "vui/nhàm/bỏ game" là phán đoán của tôi**, đánh dấu (PĐ).

## Việc của lần 12 (đã sửa ở `fe6e285`)

- **Đã xử lý, đã kiểm**: người B1 mở được Phố cổ; gói đánh thức kèm 1 từ đúng mức (đọc mã); lời chào có trò hôm nay và nút chơi (đọc mã).
- **Đã xử lý, mới đọc mã**: quà theo ngày ghé, hàng tuần.
- **Chưa kiểm**: bảng chỉ đường khi hết nhiệm vụ đúng mức, nội dung xoay vòng hết rồi mới lặp (theo tên commit), bài sắp xếp công thức, từ B1 ở Rừng.

**Chưa chơi**: người B2; phần sau phút 23 trên bản mới; chơi nhiều ngày với 20 trò; 8 trò mới mới xem màn đầu (bài tự động ở B1 có chạy qua).

## Kết luận thẳng

Đây là một bộ bài tập tiếng Anh khá đầy, đặt trong một hòn đảo đẹp vừa phải. Nó **chưa phải một game hay** (PĐ): phần lớn thời gian người chơi đọc bảng và chọn đáp án, thế giới 3D chủ yếu là đường đi giữa các bảng. Đua thuyền là chỗ rõ nhất mà thao tác trong 3D và nghe tiếng Anh là một. Số trò đã lên 20, nhưng chiều sâu nội dung không tăng theo.

## Gameplay, nhàm và lặp

- **Thời gian trong bảng**: lượt 1, trong 30 phút: nhiệm vụ và thoại 1003 giây, đánh thức từ 525, đốm sương 134, đi bộ 138 (khoảng 8%). Lượt 2 đến phút 26: đi bộ 6%.
- **Đánh thức từ** là vòng lặp chính và đơn điệu nhất: thẻ → thẻ → hỏi → hỏi → thẻ → hỏi, cùng một khung bảng. Lượt 1 ghi 66 màn loại này. Mở Phố cổ cần 40 từ, Hải đăng 56. (PĐ: chán từ khoảng gói thứ 8–10.)
- **Sương Chúa** (cao trào của mỗi khu) đòi đánh thức 100% từ của khu (11–25 từ). Cả hai lượt 30 phút không lần nào gặp.
- **Nhiệm vụ**: 123 bước, 37 bước `find` dùng thế giới, 86 bước còn lại là bảng. 10/10 bước viết là chọn từ trong danh sách, không có viết tự do.
- **Trò mới nông nội dung**: "Nói sao cho phải" có 8 cảnh, lọc theo trình độ nên mỗi mức chỉ còn vài cảnh, sẽ quay vòng trong vài ngày (suy ra từ `game/tact.ts`, chưa chơi nhiều ngày). "Trạm gác" xoay quanh 3 màu áo × 3 món đồ. Bếp 8 công thức.
- **Đã tốt hơn so với lần 12**: góc trò chơi nêu 3 trò, vừa một màn (620/620 px); lời chào ngày mới có trò hôm nay và nút chơi.

## Động lực khám phá và quay lại

- Lý do quay lại hiện có: lá thư (14 câu, hết sau 14 ngày), 3 trò hôm nay, hàng tuần, quà theo ngày ghé, chuyện bạn bè (30).
- Khám phá yếu (PĐ): bảng chỉ đường và mũi tên luôn nói đi đâu; thứ nhặt được ngoài đường chủ yếu là 28 trang giấy.
- Xu: lượt 1 có 849 xu sau 30 phút, cửa hàng quen giá tổng 1010. Hàng tuần mới thêm chỗ tiêu; chưa chơi đủ lâu để biết có đủ không.

## Người mất gốc

- Đầu game dễ vào: một nút "mới bắt đầu", việc đầu tiên rõ, 1 phút 10 giây xong nhiệm vụ đầu.
- **Lên độ khó quá nhanh**: lượt 1 xong cả nhiệm vụ cầu (B1, viết với "have found" và "because") trong 30 phút, HUD vẫn ghi Pre-A1. Nhiệm vụ chỉ khoá theo khu và nhiệm vụ trước, không theo năng lực (`questState`). Người thật sẽ chậm hơn nhưng vẫn gặp bức tường này (PĐ).
- **Trò chơi lấy từ A1 trước Pre-A1** cho người chưa học gì: `pickWords` xếp từ chưa gặp theo mức cao nhất được phép, mức trần tối thiểu là A1. Đo trên `77f8f1f`, mã còn y ở bản mới: 12/12 từ đầu là A1.
- Trên điện thoại chỉ thấy 📒, 🗺️, ☰. Bảy nút còn lại (có 🎲, 📅) nằm trong ☰, trong khi thông báo bảo "bấm 🎲".

## Người giỏi (B1–C2)

- Bài đầu vào xếp đúng: đúng hết thì ra C2, mở cả 6 khu.
- **Người C2 bị chỉ tới nhiệm vụ A2 của Rosa** ngay phút đầu (đo trên bản mới). `storyFrom` chặn trần ở A2.
- Nội dung chính đúng mức: C1 có 2 chương chính từ mức mình trở lên, C2 có 1. Từ vựng B2 37, C1 47, C2 36; nhật ký C1 5 câu, C2 4.
- Người B1 nay mở được Phố cổ và mỗi gói đánh thức kèm 1 từ đúng mức: hai lỗi lần 12 đã sửa.
- (PĐ) B2–C2 có thử thách trong khoảng 1–2 buổi, sau đó chỉ còn trò hằng ngày với vài cảnh mỗi mức.

## Phương pháp học còn thiếu

| Có | Thiếu hoặc yếu |
|---|---|
| Lặp lại ngắt quãng, nhớ lại và tự gõ, nghe, điền ngữ pháp, sắp xếp, tình huống | **Nói**: micro tắt mặc định, loại câu `speak` không xuất hiện nếu không vào Cài đặt bật |
| Âm gần nhau (Tai thính) | Phát âm có phản hồi; ghép âm cho người mất gốc |
| Đọc ngắn (28 trang, mỗi trang vài câu) | Đọc dài, nghe dài có ngữ cảnh |
| Khung chọn từ | Viết tự do có phản hồi |
| Giải thích khi sai | Dạy mẫu câu trước khi hỏi ở mức thấp (PĐ: chưa soát từng nhiệm vụ) |

Chưa có bằng chứng nào cho thấy người chơi nhớ lâu hơn: chưa có người học thật.

## Thế giới 3D

- Dùng tốt: đua thuyền, đi tìm đồ theo chỉ dẫn, trả màu cho vật (86 từ có mô hình).
- Chưa dùng: 481/567 từ không có vật trên đảo; 48 biển hiệu "sai ngữ pháp" không nằm trên đảo mà là một danh sách trong 💼; kể lại cho Momo cũng vậy.
- (PĐ, từ ảnh chụp) Rừng trên điện thoại tối và đục, khó nhận ra vật.

## Dở dang hoặc khó tới

- 🗣️ Kể lại cho Momo (10 bài) và 🪧 Sửa biển hiệu (48 biển): hai mục cuối trong "Việc làm thêm", sau ☰. (PĐ: phần lớn người chơi không bao giờ thấy.)
- Sương Chúa: điều kiện 100% quá xa.
- Luyện nói: có mã, mặc định tắt.
- Đua thuyền và Tháp Sương (`anytime`) đã có giao diện và chạy được.

## Sáu khu

| Khu | Cư dân | Từ có vật | Nhiệm vụ chính / phụ | Điểm `find` | Trang | Chỗ "Lạc trong Sương" / việc làm |
|---|---|---|---|---|---|---|
| Bến cảng | 3 | 11 | 3 / 4 | 6 | 4 | 2 / 2 |
| Làng | 1 | 17 | 2 / 2 | 11 | 3 | 3 / 3 |
| Nông trại | 1 | 25 | 2 / **1** | **3** | 4 | 2 / 2 |
| Rừng | 1 | 15 | 2 / 2 | 7 | 4 | 2 / 2 |
| Phố cổ | 3 | 11 | 3 / 7 | **3** | 6 | 2 / 2 |
| Hải đăng | 1 | **7** | 2 / **1** | 5 | 7 | **1 / 1** |

Mỗi khu có thêm một Sương Chúa. Làng là trung tâm thật. Trống nhất: Nông trại (đông vật, ít việc) và Hải đăng (một người, ít vật) (PĐ). Phố cổ nhiều nhiệm vụ nhưng ít việc phải đi.

## Vì sao người chơi bỏ (PĐ, dựa trên diễn biến đo được)

- **Sau 5 phút**: đã thấy vòng "bấm vào người → đọc thoại → chọn đáp án". Ai chờ một game sẽ thấy đây là bài tập. Đo: tới phút 5 có 3 nhiệm vụ, Làng mở phút 6–7.
- **Sau 15 phút**: đánh thức từ lặp; chỉ đường thành "thêm N từ"; 20 trò nhưng nút nằm trong ☰.
- **Sau 30 phút**: người mất gốc đụng nội dung A2–B1; người giỏi nhận ra cốt truyện vẫn bắt làm A2; chưa ai gặp Sương Chúa.

## 10 việc, theo tác động/công sức

| # | Việc | Tác động | Công |
|---|---|---|---|
| 1 | Người mới: từ chưa gặp trong trò lấy Pre-A1 trước (`pickWords`) | Cao | Rất nhỏ |
| 2 | Người B2 trở lên: nâng trần `storyFrom`, chỉ tới nhiệm vụ đúng mức (kể cả nhiệm vụ phụ) | Cao | Nhỏ |
| 3 | Đưa 🎲 ra khỏi ☰ trên điện thoại, hoặc thông báo chỉ đúng đường | Cao | Nhỏ |
| 4 | Sương Chúa ở khoảng 60–70% từ của khu, báo tiến độ trên bảng chỉ đường | Cao | Nhỏ |
| 5 | Chặn dốc cho người mất gốc: trước nhiệm vụ cao hơn năng lực một bậc, báo rõ và gợi ý luyện; bước viết có câu mẫu | Cao | Vừa |
| 6 | Đổi nhịp đánh thức từ: xen kiểu trong thế giới (nghe rồi chạy tới vật, mang vật về) thay vì bảng liên tiếp | Rất cao | Vừa–lớn |
| 7 | Tăng nội dung trò mới trước khi thêm trò: ít nhất 14 lượt không trùng ở mỗi mức (tact trước) | Cao | Vừa |
| 8 | Đặt 48 biển hiệu lên đảo, sửa tại chỗ thì khu sáng lên; gắn "Kể lại cho Momo" vào chính Momo | Vừa | Vừa |
| 9 | Hỏi bật micro đúng lúc (lần đầu gặp việc nói được), giải thích quyền riêng tư; thử micro thật | Vừa | Nhỏ–vừa |
| 10 | Cho 5 người Việt mất gốc và 2 người B2 chơi 30 phút, ghi chỗ họ dừng. Mọi phán đoán trên cần việc này | Rất cao | Vừa (cần người thật) |

Nên **ngừng thêm trò mới** cho tới khi xong 1–7 (PĐ).

## Đã làm sau báo cáo (2026-12-23, phiên phát triển viết, không phải reviewer)

"Đã kiểm" ở đây là bài tự động trên Edge ẩn, tắt tiếng. Chưa việc nào được người thật thử, nên tác động thật vẫn là giả định.

| # | Đã làm gì | Đã kiểm thế nào |
|---|---|---|
| 1–4 | Như commit `39a9dde` | `e2e` (31/31 nhiệm vụ) và `e2e:games` (PreA1, B1) đạt |
| 5 | Bảng báo trước nhiệm vụ cao hơn mức, mời luyện 5 câu; bảng chỉ đường ưu tiên việc cách không quá một bậc; bước viết có câu mẫu | Unit `ramp.test.ts`; `e2e`: bảng báo hiện với `q_cafe` ở Pre-A1, câu mẫu hiện ở bước viết |
| 6 | Hai trong ba lượt đánh thức: xem ba thẻ, rồi nghe tên và tự đi tới vật | `e2e`: chọn sai không đánh thức gì, chọn đúng ba lần thì ba từ trở lại |
| 7 | Nói sao cho phải 8 → 35 cảnh; Người đưa lời 24 → 56 lời; Bếp 8 → 14 công thức; Trạm gác thêm màu, đồ và 5 kiểu luật | Unit: mỗi mức 14 ngày liền không trùng cảnh; bảng chân trị cho luật mới; `e2e:games` đạt |
| 8 | 48 biển đứng trên đảo, sửa tại chỗ; Momo mời kể chuyện khi đứng yên | Unit `signposts.test.ts`; `e2e`: sai thì biển vẫn hỏng, đúng thì biển đổi và được lưu; Momo chỉ mời một lần mỗi ngày |
| 9 | Hỏi bật micro một lần, nói rõ trình duyệt có thể gửi âm thanh tới máy chủ của hãng | `e2e:games`: câu hỏi hiện đúng một lần, từ chối được ghi nhớ. **Chưa thử micro thật** |

Chưa làm trong các mục trên: kiểu "mang vật về" ở mục 6 (mới có "nghe rồi chạy tới vật"); ở mục 7, Đèn thời gian, Kho của Rosa, Khách chuyến phà và Vụ mất đồ chưa thêm nội dung; ở mục 8, biển sửa xong chưa làm đổi màu khu (chỉ có pháo giấy khi sửa hết một khu).
