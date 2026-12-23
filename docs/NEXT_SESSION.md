# Checkpoint (2026-12-23, 11:40) — chủ dự án dừng, chuyển tài khoản; xem CONTINUE_PROMPT.md. PLAYTEST_REPORT mục 1–4 đã sửa, e2e chưa chạy xong

Yêu cầu của chủ dự án: tự nghiên cứu, đánh giá khắt khe, tự chọn và làm trò mới theo ý mình; làm liên tục, chỉ nghỉ khi hạn mức 5 giờ ≥95% (reset 12:50) rồi làm tiếp; không Extra Usage, không deploy, không lịch tắt máy. Phiên con xong hẳn thì lưu trữ.

## Trạng thái (đã push `177327c`)
20 trò (`GAMES` trong `src/ui/daily.ts`), chia về 10 cư dân (`HOST` trong `src/game/friends.ts`); 30 chuyện riêng và 10 kỷ vật; sự kiện xe đổ đồ (`src/ui/spill.ts`); hàng theo tuần và quà ghé đảo (`src/game/shelf.ts`); bộ chọn từ chung (`src/learning/pick.ts`). Lộ trình: `GAMEPLAY_EXPANSION_ROADMAP.md`.

## Việc kế tiếp
1. reviewer (`local_26df5cd6…`) đang viết `docs/PLAYTEST_REPORT.md`: có thì sửa theo thứ tự trong đó, rồi lưu trữ phiên.
2. Đưa Trạm gác và Momo làm theo lời ra cảnh 3D thật.
3. Từ B1 trở lên đặt trong Rừng (cần mô hình 3D); trò ngữ pháp chọn đề theo điểm yếu (`errors[].point`).

## Test
Server mới sau mỗi lần sửa, cổng đã dùng tới 5318. `ONLY=<id>` và `LEVEL=PreA1|B1|B2` cho `tests/e2e-games.mjs`; kịch bản tự dừng khi treo. Không dùng `timeout` của Git Bash cho Node (không giết được tiến trình con trên Windows). Mỗi lúc tối đa hai trình duyệt, tính cả của phiên con: máy này đang được dùng.
