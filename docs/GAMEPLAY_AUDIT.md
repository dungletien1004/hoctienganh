# Kiểm kê gameplay (2026-12-23, bản `a9b6081`, trước khi sửa)

Nguồn: đọc mã, chạy bản build trong Edge, ba lượt chơi thử mô phỏng và một phiên QA (`docs/playtest/round1/`). Đây là **AI đóng vai**, không phải người thật.

## Có gì trong game
| Phần | Hiện có |
|---|---|
| Khu | 6: Bến cảng (mở sẵn), Làng (5 từ), Nông trại (14), Rừng (26), Phố cổ (40), Hải đăng (56). Người thi đầu vào cao được mở sẵn khu đúng mức |
| Cư dân | 10 người; mỗi người có trò và chuyện riêng, mức thân |
| Nhiệm vụ | 34 (14 chính, 20 phụ), từ Pre-A1 tới C2 |
| Trò chơi | 20, liệt kê dưới đây |
| Hoạt động khác | Đánh thức từ, 48 biển hiệu, 28 trang sách, Đốm Sương, Sương Chúa, Việc làm, Tai thính, Vườn từ, xe hàng đổ, Kể lại cho Momo |
| Học | Lịch ôn giãn cách (FSRS), 6 kỹ năng, bài kiểm tra đầu vào 12 câu, mức tự điều chỉnh theo câu trả lời, sổ lỗi |
| Điều khiển | Chạm/bấm xuống đất để đi, WASD/mũi tên, cần tròn trên điện thoại, kéo để xoay camera, E để tương tác |
| Phần thưởng | Xu, XP, thành tựu, quà theo ngày ghé, quà của bạn thân, đồ mặc, đồ trang trí |
| Hướng dẫn | Thẻ "Cách chơi" cho từng trò; thông báo 6 giây về cách đi |
| Lưu | localStorage, xuất/nhập file, chơi ngoại tuyến |

## 20 trò và kết quả kiểm
Cả ba người chơi thử đều chơi tới màn kết của các trò, trừ Kho của Rosa mà người chơi 03 bỏ giữa chừng. Bộ `tests/e2e-games.mjs` đạt 790/790 trên bản này. Vậy "hoàn thành được" không phải vấn đề; vấn đề là dễ hiểu, đúng mức và công bằng.

| Trò | Kiểu | Thắng | Thua | Chơi lại trong ngày | Vấn đề nặng nhất |
|---|---|---|---|---|---|
| Khách chuyến phà | đi bộ | đủ 3 gợi ý | không có | không | thử hết là qua |
| Vụ mất đồ | đi bộ | đoán đúng | sai 2 lần | không | lời khai không có tiếng Việt; không biết ai còn thiếu |
| Đài Tiếng Vọng | đi bộ | làm đủ việc | không có | không | sai không nói vì sao; khung che đích |
| Chữ bí mật | tại chỗ | đoán ra | hết 6 lượt | không | trừ lượt cho chuỗi vô nghĩa |
| Lật cặp | tại chỗ | đủ 6 cặp | không có | không | chỉ cần trí nhớ |
| Ghép câu | tại chỗ | hết 5 câu | không có | không | chấm sai trật tự đúng khác; câu quá khó cho Pre-A1 |
| Nghe rồi gõ | tại chỗ | hết 5 câu | không có | không | không chỉ chữ sai; quá khó cho Pre-A1 |
| Bốn giỏ | tại chỗ | đủ 4 giỏ | sai 4 lần | không | chữ dính nghĩa |
| Chợ phiên | tại chỗ | mua đủ | hết tiền | không | mua hụt vẫn 🎉; dễ với B2 |
| Bếp Nana | đi bộ | nấu xong | không có | không | bấm Chỉ đường mà không thấy mũi tên |
| Một câu cho hôm nay | tại chỗ | viết một câu | không có | không | từ chối câu đúng, nhận câu vô nghĩa |
| Lạc trong Sương | đi bộ | dẫn tới nơi | hết tim | không | hai ngày liền cùng lời tả |
| Đua thuyền | 3D riêng | về đích | hết giờ | có | buông tay vẫn đủ thưởng |
| Tháp Sương | tại chỗ | leo cao | hết mạng | có | câu có hai đáp án đúng |
| Kho của Rosa | tại chỗ | hết 10–15 câu | không có | không | chấm sai "another", "a"; dài và lặp |
| Trạm gác bến phà | tại chỗ | hết 4 chuyến | không có | không | Pre-A1 gặp một luật cả 4 chuyến |
| Đèn thời gian | tại chỗ | hết 5 buổi | không có | không | thoát là mất câu đang làm |
| Momo làm theo lời | tại chỗ | giống tranh | không có | không | 15 mảnh từ một lúc; không hiểu câu lược |
| Người đưa lời | đi bộ | 3 lời nhắn | không có | không | chấm quá hẹp |
| Nói sao cho phải | tại chỗ | hết cảnh | không có | không | câu dài nhất luôn đúng; không có tiếng Việt |

## Thứ chưa có hoặc chưa hoàn thiện trước khi sửa
- Không có hướng dẫn từng bước cho người mới; người giao nhiệm vụ đầu tiên đứng sau lưng, ngoài khung hình.
- Không có mũi tên khi đích ngoài màn hình, không có khoảng cách, không có cách tự đi tới.
- 18/20 trò không chơi lại được trong ngày; không có chọn độ khó.
- Tải lại trang làm mất trò đi bộ đang chơi dở.
- Chưa kiểm: điện thoại thật, iOS Safari, Firefox, micro và giọng đọc thật.
