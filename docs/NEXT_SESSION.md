# Cho phiên tiếp theo (cập nhật 2026-12-22, khoảng 22:10)

Trạng thái: `main` đã push tới `af7ed89` trở đi. `npm test` 34/34, `npm run e2e` đạt 23/23. Đang chạy chế độ qua đêm: đọc `docs/OVERNIGHT.md` (lịch CronCreate id 54ea94a8, hạn mức, tắt âm).

Sub-session (đều đã rảnh, có thể giao tiếp việc qua SendMessage): research local_f95dc6cd-826b-4fec-9e28-ebf79d22eabe · curriculum local_238e4766-5f29-4beb-9a79-1ec003e30095 (sở hữu `src/content`) · art3d local_465a6e53-3f1f-4946-98d0-b4e9bcd92454 (`src/world/{models,life,characters}.ts`) · reviewer local_26df5cd6-0916-40e7-9706-431425713805 (`docs/REVIEW.md`).

## Chạy test khi có phiên khác đang sửa file
`NO_HMR=1 node node_modules/vite/bin/vite.js --port <cổng trống> --strictPort --bypass-lock` bằng tác vụ nền của công cụ (run_in_background), rồi `E2E_URL=http://localhost:<cổng>/ node tests/e2e.mjs`. Xong thì TaskStop. Không chạy bằng `&` trong shell: `kill $!` không tắt được server.

## Việc tiếp theo
1. `TASK_BACKLOG.md` từ trên xuống. Đề nghị giao song song: curriculum rà nội dung đợt 2 + thư của Wren theo ngày; phiên chính làm đánh thức đa dạng và HUD điện thoại.
2. Sau một đợt lớn, nhờ reviewer chấm lại điểm.
3. Cập nhật `OVERNIGHT_REPORT.md`.
