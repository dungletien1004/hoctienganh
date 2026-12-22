# Chế độ phát triển qua đêm (bắt đầu 2026-12-22, khoảng 21:40)

## Quyền và giới hạn (theo chủ dự án)
- Tự quyết kỹ thuật, commit, push. Không deploy công khai, không tốn tiền, không Extra Usage, không bấm "Reset for free".
- Hạn mức 5 giờ: <85% làm bình thường; 85–92% giảm song song; 92–95% test, commit, ghi tiến độ; ≥95% dừng mọi sub-session/agent, đợi reset + 2–5 phút rồi làm tiếp.
- Hạn mức tuần: **không có ngưỡng dừng** (quy định 82% đã bị huỷ). Hết thì ghi checkpoint và đợi reset.
- Ưu tiên chia việc bằng sub-session. Test tắt âm hoàn toàn.

## Cơ chế tự tiếp tục
- `CronCreate` lặp ở phút 13 và 43. Chỉ sống trong phiên này: app Claude phải mở, máy không ngủ. Tắt: `CronDelete`, hoặc đóng phiên.
- Khi tạm dừng vì hạn mức: chạy thêm một lệnh `sleep` nền đến sau giờ reset, để máy không ngủ và phiên được gọi lại.
- `request_keep_awake(session_idle)` tối đa 12 giờ, không chống được gập máy.

## Mỗi chu kỳ
1. `get_usage`. 2. Xem `docs/NEXT_SESSION.md`, `docs/REVIEW.md`, `TASK_BACKLOG.md`. 3. Làm, test (`npm test`, `npm run build`, `npm run e2e`), commit, push. 4. Cập nhật `OVERNIGHT_REPORT.md`.

## Push
`git push` thường là đủ (đã chạy được).
