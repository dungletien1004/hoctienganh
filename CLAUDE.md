# Echo Isle

Web game 3D dạy tiếng Anh cho người Việt. Bắt đầu đọc `docs/NEXT_SESSION.md`.

## Lệnh
- `npm run dev` (cổng 5173) · `npm test` · `npm run build` · `npm run e2e` · `npm run e2e:first` (cần dev server đang chạy; `E2E_GPU=1` chạy nhanh hơn nhiều)

## Quy ước
- Chia việc bằng **sub-session**, không dùng sub-agent (yêu cầu của chủ dự án).
- Test phải **tắt âm hoàn toàn**, kể cả giọng đọc (`tests/e2e.mjs` đã làm; giữ nguyên).
- Nội dung ở `src/content`; `tests/content.test.ts` phải đạt. Không đổi id đã phát hành (file lưu dùng chúng).
- Mọi câu trả lời đi qua `applyAttempt`. Trình độ tiếng Anh không tính từ XP.
- Không asset bên thứ ba nếu chưa ghi vào `docs/ASSET_LICENSES.md`.
- Không deploy công khai, không phát sinh chi phí khi chưa được phép.
- Tài liệu chỉ ghi cái đã có thật; phân biệt đã kiểm chứng và giả định.
