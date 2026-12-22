# Dữ liệu lưu

Chưa có cơ sở dữ liệu máy chủ. Toàn bộ tiến trình là một đối tượng `SaveData` (`src/core/save.ts`) trong `localStorage`, khoá `echo-isle-save`, có `v` để nâng cấp (`migrate`), xuất và nhập được bằng file JSON.

Nhóm trường: nhân vật (`name`, `look`, `pos`), học tập (`placed`, `cards`, `evidence`, `errors`), tiến trình (`awakened`, `questsDone`, `quest`, `coins`, `xp`, `owned`, `daily`, `streak`), `settings`.

Hạn chế: thẻ FSRS lưu theo mục, chưa tách theo mục × kỹ năng. Trình duyệt có thể xoá dữ liệu trang lâu không dùng.

Khi cần đồng bộ: một bảng `saves(user_id, v, data jsonb, updated_at)` là đủ cho bản đầu.
