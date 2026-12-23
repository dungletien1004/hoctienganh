# Dữ liệu lưu

Chưa có cơ sở dữ liệu máy chủ. Toàn bộ tiến trình là một đối tượng `SaveData` (`src/core/save.ts`) trong `localStorage`, khoá `echo-isle-save`, có `v` để nâng cấp (`migrate`), xuất và nhập được bằng file JSON.

Nhóm trường: nhân vật (`name`, `look`, `pos`), học tập (`placed`, `cards`, `evidence`, `errors`), tiến trình (`awakened`, `questsDone`, `quest`, `coins`, `xp`, `owned`, `daily`, `streak`), `settings`.

Thêm: `pages` (trang sách đã đọc), `yard` (đồ trang trí), `passed` (dạng câu đã làm đúng của mỗi từ), `badges`, `shifts`, `letter` và `afterLetter`/`afterDay` (hai lá thư), `recall` (tối đa 500 lần trả lời cách lần trước ≥1 ngày, cho sổ Trí nhớ), `fogDay` (ngày đã đánh tan Sương quay lại).

Thêm ngày 2026-12-23: `signs` (id các biển hiệu trên đảo đã sửa) và `settings.micAsked` (đã hỏi người chơi về micro một lần). File lưu cũ thiếu hai trường này được điền mặc định khi nạp.

Bản ghi âm ở "Kể lại cho Momo" không nằm trong file lưu: chỉ ở trong bộ nhớ và bị xoá khi đóng bảng.

Hạn chế: lịch FSRS vẫn theo mục; `passed` chỉ dùng để chọn dạng câu. Trình duyệt có thể xoá dữ liệu trang lâu không dùng.

Khi cần đồng bộ: một bảng `saves(user_id, v, data jsonb, updated_at)` là đủ cho bản đầu.
