# Checkpoint (2026-12-23, 10:42) — mở rộng gameplay, làm liên tục

Yêu cầu của chủ dự án: nghiên cứu, đánh giá khắt khe, tự chọn và làm trò mới; hệ sinh thái thống nhất; hệ thống học dùng chung; làm liên tục, chỉ nghỉ khi hạn mức 5 giờ ≥95%; không Extra Usage, không deploy, không lịch tắt máy. Phiên con xong hẳn thì lưu trữ; chạy tối đa hai bộ test một lúc (máy của chủ dự án đang dùng).

## Trạng thái
20 trò trong `src/ui/daily.ts` (`GAMES`), chia về 10 cư dân (`src/game/friends.ts`, `HOST`). Góc trò chơi nêu ba trò mỗi ngày, "Xem tất cả" mở hết. Tình bạn mở 30 chuyện (`src/content/stories.ts`), 💛 trên đầu người có chuyện mới. Lộ trình: `GAMEPLAY_EXPANSION_ROADMAP.md`. Hệ thống học: `LEARNING_SYSTEM.md`.

## Đang chạy
reviewer (`local_26df5cd6…`): viết `docs/PLAYTEST_REPORT.md`. Có báo cáo thì sửa theo thứ tự trong đó trước khi làm trò mới.

## Test
Test trên bản chụp để không dính sửa đổi dở: `git add -A; git write-tree; git reset`, rồi `git archive <tree> | tar -x -C .snap/a` (đã nằm trong `.git/info/exclude`), chạy vite trong đó. `ONLY=<id trò>` và `LEVEL=PreA1|B1` cho `tests/e2e-games.mjs`. Cổng đã dùng tới 5309.
