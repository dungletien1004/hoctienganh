# Checkpoint (2026-12-23, 00:42) — chế độ liên tục tới 03:00

Đọc `docs/OVERNIGHT.md` (mốc: 02:40 ngừng tính năng lớn, 02:45 ngừng giao việc, 02:50 commit + báo cáo, 02:55 dừng phiên/server + CronDelete ac0f771c; 03:00 tắt máy). `main` đã push.

## Trạng thái
58 unit test, E2E 31/31 đạt lúc 01:25 (đã gồm đêm nhiều lớp màu và cây chắn tầm nhìn thu thấp); ngoại tuyến sau một lần vào đạt trên bản build. Đánh giá lần 3–7 đã xử lý (lần 7: phần "15 phút đầu" mới làm một phần).

## Phiên con đang làm (xong trước 02:00)
Đã xong hết; không phiên nào đang chạy. Việc đáng làm tiếp: 5 mục cuối `docs/REVIEW.md`.

## Test
Server mới sau mỗi lần sửa: `NO_HMR=1 node node_modules/vite/bin/vite.js --port 52xx --strictPort --bypass-lock` (tác vụ nền; đã dùng tới 5281), `E2E_URL=http://localhost:52xx/ node tests/e2e.mjs`, rồi TaskStop.

## Còn lại
Cây ngang tầm người chơi còn che một phần; đèn đêm chưa đo FPS trên máy thật; `docs/IDEAS.md` #10; micro và điện thoại thật chưa thử. Cuối ca cập nhật `OVERNIGHT_REPORT.md`, `TEST_REPORT.md`.
