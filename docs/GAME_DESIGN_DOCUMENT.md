# Thiết kế game

## Vòng chơi một phiên
1. Tưới Vườn từ (ôn mục đến hạn, tối đa 10).
2. Nhận nhiệm vụ ở NPC, làm các bước bằng tiếng Anh.
3. Đánh thức bong bóng từ trên đảo, khu vực lấy lại màu và mở khu mới.
4. Đốm Sương bất ngờ chặn đường: nhớ lại nhanh 4 mục.
5. Nhận mục tiêu ngày, mua đồ ở cửa hàng.

## Loại bước nhiệm vụ
dialogue (chọn lời đáp) · practice (luyện từ, ngữ pháp) · find (nghe rồi tự đi tới) · serve (nghe gọi món) · sequence (xếp thứ tự) · build (ghép câu) · mystery (đọc manh mối) · write (viết, chỉ kiểm cụm bắt buộc và số từ).

## Tiến trình
| Đại lượng | Đến từ | Dùng để |
|---|---|---|
| Cấp nhân vật (XP) | mọi hoạt động | cảm giác phát triển |
| Trình độ tiếng Anh | chỉ câu trả lời và bài đầu vào | chọn nội dung, giảm tiếng Việt |
| Từ đã đánh thức | bong bóng từ | mở khu vực, màu sắc |
| Xu | trả lời, nhiệm vụ | trang phục, lông của Momo |

Khu vực mở khi đủ số từ (`src/world/layout.ts`) hoặc khi bài đầu vào đạt cấp tương ứng.

## Nguyên tắc
Sai thì giải thích và cho làm lại · mic luôn là tuỳ chọn · không đồng hồ đếm ngược khi trả lời câu hỏi (riêng Đua thuyền có giờ vì là trò đua, trả lời sai không bị trừ giờ mà chỉ chậm lại).

## Chưa làm
Nhà ở và trang trí, chiến đấu boss, sự kiện, bảng xếp hạng, nhiều người chơi, tài khoản và đồng bộ.
