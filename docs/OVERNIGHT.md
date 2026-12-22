# Chế độ phát triển liên tục tới 03:00 ngày 23/12/2026 (GMT+7)

## Yêu cầu của chủ dự án
- Làm liên tục tới 03:00; không kết thúc chỉ vì xong việc hay hết backlog. Hết việc thì nghiên cứu, playtest, đánh giá rồi làm tiếp. Không tạo việc vô nghĩa. Không hỏi, không chờ.
- Được: commit, push, branch, worktree, dependency đáng tin cậy, đổi kiến trúc, sub-session.
- Không: deploy công khai, chi phí, Extra Usage, "Reset for free", đụng dữ liệu cá nhân hay dự án khác, đổi cấu hình bảo mật.
- Hạn mức 5 giờ ≥95%: checkpoint, đợi reset rồi làm tiếp. Không có ngưỡng hạn mức tuần.
- Test tắt âm hoàn toàn.

## Mốc giờ
- 02:40 ngừng bắt đầu tính năng lớn. 02:45 ngừng giao sub-session, tích hợp, build, test.
- 02:50 commit, push, cập nhật `OVERNIGHT_REPORT.md` và `docs/NEXT_SESSION.md`.
- 02:55 dừng sub-session, server; `CronDelete` lịch tự tiếp tục; kiểm tra git.
- 03:00 máy tắt.

## Tắt máy
Tác vụ một lần của Windows `EchoIsle-TatMay-0300` (Task Scheduler), chạy `shutdown /s /t 0`, không ép đóng ứng dụng, hết hạn 03:10. Độc lập với Claude.
Hủy:
```powershell
Unregister-ScheduledTask -TaskName EchoIsle-TatMay-0300 -Confirm:$false
```

## Tự tiếp tục
- `CronCreate` id `ac0f771c`, phút 7/27/47, chỉ sống trong phiên này (app phải mở).
- `request_keep_awake(session_idle)` đang bật; máy đặt không tự ngủ.
- Hook Stop bị chế độ quyền tự động từ chối, không dùng.

## Chạy test
`NO_HMR=1 node node_modules/vite/bin/vite.js --port <trống> --strictPort --bypass-lock` bằng tác vụ nền, `E2E_URL=http://localhost:<cổng>/ node tests/e2e.mjs`, rồi TaskStop.
