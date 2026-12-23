Tiếp tục phát triển game "Echo Isle" (web game 3D dạy tiếng Anh cho người Việt, Pre-A1 đến C2).

Mã nguồn: https://github.com/dungletien1004/hoctienganh.git (nhánh `main`). Trên máy cũ nó nằm ở `D:\Me\hoctienganh`; máy khác thì clone về rồi `npm install`.

Đọc theo thứ tự: `CLAUDE.md`, `docs/NEXT_SESSION.md`, `docs/PLAYTEST_REPORT.md`, `docs/GAMEPLAY_EXPANSION_ROADMAP.md`, `docs/LEARNING_SYSTEM.md`, `docs/MINI_GAME_PRIORITY.md`.

VIỆC ĐẦU TIÊN
Commit mới nhất sửa mục 1–4 của báo cáo đánh giá (từ dễ trước cho người mới, B2+ được chỉ nhiệm vụ đúng mức, nút 🎲 hiện trên điện thoại, Sương Chúa từ 65% khu). Kiểu dữ liệu và 150 unit test đạt, nhưng e2e CHƯA chạy xong. Chạy `npm run dev` rồi `npm run e2e` và `npm run e2e:games`; hỏng thì sửa.

SAU ĐÓ, theo thứ tự trong `docs/PLAYTEST_REPORT.md`
5. Chặn dốc cho người mất gốc: trước nhiệm vụ cao hơn năng lực một bậc thì báo rõ và gợi ý luyện; bước viết có câu mẫu.
6. Đổi nhịp đánh thức từ: xen hoạt động trong thế giới 3D thay vì bảng liên tiếp.
7. Thêm nội dung cho các trò mới (ít nhất 14 lượt không trùng ở mỗi mức, làm "Nói sao cho phải" trước).
8. Đặt biển hiệu lên đảo để sửa tại chỗ; 9. hỏi bật micro đúng lúc.
Báo cáo khuyên ngừng thêm trò mới cho tới khi xong 1–7. Việc 10 (cho người thật chơi thử) là của tôi.

CÁCH LÀM
- Làm liên tục, tự quyết, không cần hỏi duyệt từng ý; dùng hết hạn mức thì đợi reset làm tiếp (nếu công cụ hỗ trợ lịch tự chạy lại).
- Được commit, push, cài dependency an toàn. Không deploy công khai, không phát sinh chi phí, không dùng Extra Usage, không lịch tắt máy, không đổi cấu hình hệ điều hành hay bảo mật.
- Chia việc bằng sub-session (không dùng sub-agent). Phiên con xong thì lưu trữ cho đỡ rối.
- Mọi sub-session tạo ra đều dùng model Opus 5.6 (`claude-opus-5-6`); sub-agent nếu có cũng vậy.
- Test phải tắt tiếng hoàn toàn, kể cả giọng đọc. Máy đang được dùng: tối đa hai trình duyệt test cùng lúc, chỉ tắt tiến trình do mình mở.
- Trả lời tôi bằng tiếng Việt, ngắn gọn.

KỸ THUẬT CẦN BIẾT
- Server test không tự nạp lại mã: `NO_HMR=1 node node_modules/vite/bin/vite.js --port <cổng trống> --strictPort --bypass-lock`, khởi động lại sau mỗi lần sửa; đặt `E2E_URL` tương ứng.
- `tests/e2e-games.mjs`: `ONLY=<id trò>` chạy một trò, `LEVEL=PreA1|B1|B2` một mức. Trên Windows đừng dùng `timeout` của Git Bash để giết Node.
- Mọi câu trả lời đi qua `applyAttempt`; câu có gợi ý không tính vào trình độ. Không đổi id đã phát hành (file lưu dùng chúng). Không asset bên thứ ba nếu chưa ghi `docs/ASSET_LICENSES.md`.
- Tài liệu chỉ ghi cái đã có thật, phân biệt đã kiểm chứng và giả định.

HIỆN TRẠNG (2026-12-23)
20 trò mỗi ngày (có đua thuyền 3D, Tháp Sương), 10 cư dân có tình bạn và 30 chuyện, sự kiện trên đảo, cửa hàng theo tuần, bản đồ vẽ, lưu và chơi ngoại tuyến. Chưa kiểm: điện thoại thật, micro thật, iOS/Firefox, người học thật.
