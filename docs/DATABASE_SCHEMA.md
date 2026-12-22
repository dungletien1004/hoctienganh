# Dữ liệu lưu

Chưa có cơ sở dữ liệu máy chủ. Toàn bộ tiến trình là một đối tượng `SaveData` (`src/core/save.ts`) trong `localStorage`, khoá `echo-isle-save`, có `v` để nâng cấp (`migrate`), xuất và nhập được bằng file JSON.

Nhóm trường: nhân vật (`name`, `look`, `pos`), học tập (`placed`, `cards`, `evidence`, `errors`), tiến trình (`awakened`, `questsDone`, `quest`, `coins`, `xp`, `owned`, `daily`, `streak`), `settings`.

Thêm: `pages` (trang sách đã đọc), `yard` (đồ trang trí), `passed` (dạng câu đã làm đúng của mỗi từ), `badges`, `shifts`.

Hạn chế: lịch FSRS vẫn theo mục; `passed` chỉ dùng để chọn dạng câu. Trình duyệt có thể xoá dữ liệu trang lâu không dùng.

Khi cần đồng bộ: một bảng `saves(user_id, v, data jsonb, updated_at)` là đủ cho bản đầu.
