# Luật chung cho các phiên sửa sau vòng 1

Đọc trước: `CLAUDE.md`, `docs/playtest/round1/` (ba báo cáo người chơi thử, QA, ENGLISH_REVIEW, RESEARCH).

- Cùng một cây làm việc `D:\Me\hoctienganh`, nhiều phiên sửa cùng lúc. **Chỉ sửa file trong danh sách của mình.** Cần sửa file khác thì ghi vào báo cáo cuối, đừng sửa. Không commit, không stash, không checkout, không format lại file, không tạo sub-agent.
- `src/style.css`: mỗi phiên chỉ thêm luật mới vào CUỐI file dưới tiêu đề của mình; tên lớp mới, không đổi luật cũ.
- Phong cách mã: như xung quanh (hàm nhỏ, comment tiếng Anh chỉ nói lý do). Chữ người chơi thấy: tiếng Việt ngắn, dễ hiểu, không thuật ngữ ngữ pháp với mức PreA1–A1.
- Không đổi id đã phát hành. Mọi câu trả lời đi qua `applyAttempt`. Không thêm asset ngoài.
- Tiếng Việt: `viMode(c)` trong `ui/context.ts` là 'show' tới A1, 'tap' A2–B1, 'english' từ B2, và 'show' khi người chơi đặt "Luôn hiện". Dùng `lineEl`. Câu nào bản dịch làm lộ đáp án thì để sau nút Dịch và tính là có gợi ý (`hinted`).
- Sai thì nói ba điều: bạn chọn gì (nghĩa là gì), đúng là gì, vì sao. Đừng chỉ ghi "Chưa đúng".
- `ui/activity.ts` đã có sẵn: `Activity.help?()` (nơi cần đến tiếp theo; `main.ts` tự bật mũi tên khi người chơi lạc khoảng 25 giây, và nút 💡 Chỉ đường của trò vẫn dùng `marker/arrow` như cũ) và `Host.end(line, won?, missed?)` với `Missed { en, vi, why? }`.
- Trò có người chơi mức B2+ phải thử thách họ; trò có PreA1 phải làm được mà không biết trước tiếng Anh.
- Kiểm: `npx tsc --noEmit` (lỗi ở file phiên khác đang sửa dở thì bỏ qua), test liên quan bằng PowerShell `npx vitest run tests/<file>`, thêm test cho luật mới. Rồi chơi thật bằng trình duyệt: server riêng `NO_HMR=1 node node_modules/vite/bin/vite.js --port <cổng của bạn> --strictPort --bypass-lock` và `tests/play-driver.mjs` (xem đầu file; `--save` với file do `tests/play-saves.mjs` tạo) hoặc `ONLY=<id> LEVEL=PreA1|B1|B2 E2E_URL=... node tests/e2e-games.mjs`. Xem ảnh ở cả 1280x720 và 390x780. Luôn tắt âm. Mỗi phiên một trình duyệt. Chỉ tắt tiến trình do mình mở, và tắt hết khi xong.
- Đổi hành vi làm `tests/e2e-games.mjs` hoặc `tests/playtest-bot.js` hỏng thì sửa đúng đoạn của trò mình trong đó, sửa nhỏ.
- Báo cáo cuối: bảng "vấn đề (nguồn) → đã sửa thế nào → đã kiểm bằng gì", việc chưa làm và lý do. Không ghi "đã kiểm" cho thứ chỉ đọc mã.
