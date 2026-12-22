# Báo cáo qua đêm (bắt đầu 2026-12-22, khoảng 21:40)

*Cập nhật lần cuối: khoảng 21:55 ngày 22/12.*

## Chạy bản mới nhất
```powershell
npm install
npm run dev
```
Mở http://localhost:5173.

## Đã hoàn thành trong đêm
- **Việc làm thêm** (nút 💼): phục vụ quán (câu gọi món khó dần theo trình độ) và giao hàng (nghe địa chỉ, tự tìm đường). 3 ca đầu mỗi ngày trả lương đủ.
- **Sương Chúa**: đánh thức hết từ một khu thì xuất hiện thử thách 10 câu, đúng từ 7 trở lên để giải phóng khu.
- **Thành tựu**: tab mới trong Sổ tay.
- Người kiểm tra đầu vào ở trình độ cao nhận được ngay nhiệm vụ đúng cấp.

- **Đồ họa:** mô hình low-poly cho các từ có trong thế giới, bướm, chim, cá, đom đóm, mây; mỗi từ một mesh.
- **Lời thoại nền:** NPC nói khi bạn đi ngang, đổi theo ngày, đêm, mưa.
- **24 trang sách thất lạc:** bài đọc ngắn kèm câu hỏi, rải ở các khu.
- **Giáo trình đợt 2:** thêm từ và câu ngữ pháp (số liệu trong `docs/ENGLISH_CURRICULUM.md`).

## Kiểm thử thực tế
- `npm test` đạt. `npm run e2e` (Edge ẩn, tắt âm): 23/23 nhiệm vụ, ca phục vụ, giao hàng, trận Sương Chúa; nhặt trang sách; không lỗi trang; 336 draw call ở làng.
- Bot biết đáp án: chỉ chứng minh luồng chạy, không chứng minh độ hay hoặc hiệu quả học.

## Đang làm
- `curriculum` và `art3d` đã xong và đã tích hợp.
- Sub-session `reviewer`: đánh giá độc lập, ghi `docs/REVIEW.md`.

## Hạn mức và tự tiếp tục
- Lúc 21:51: hạn mức 5 giờ 41% (reset 23:10), tuần 12% (reset 16:00 ngày 23/12). Extra Usage đang tắt.
- Đã đặt lịch trong phiên, chạy mỗi 30 phút (phút 13 và 43). Cách làm ghi ở `docs/OVERNIGHT.md`.
- Giới hạn: app Claude phải mở và máy không ngủ. Lịch mất khi đóng phiên.
- Số lần tạm dừng rồi resume: 0.

## Dependency đã cài
`three`, `ts-fsrs`; khi phát triển: `vite`, `typescript`, `vitest`, `@types/three`, `playwright-core` (dùng Edge có sẵn, không tải trình duyệt).

## Git
Branch `main`, đã push lên `origin`. Danh sách commit: `git log --oneline`.

## Còn tồn tại
Xem `docs/KNOWN_ISSUES.md`. Chính: chưa thử điện thoại thật, chưa có người chơi thật, chưa giáo viên nào duyệt nội dung.
