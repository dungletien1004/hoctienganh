# Kiến trúc

Vite + TypeScript + Three.js, giao diện DOM thuần, không framework, không backend. Phụ thuộc chạy: `three`, `ts-fsrs` (đều MIT).

```
src/content/   dữ liệu thuần (từ, câu ngữ pháp, NPC, nhiệm vụ, cặp âm) + types.ts
src/learning/  srs (FSRS), challenge, proficiency, placement
src/game/      luật game, hàm thuần trên SaveData
src/core/      lưu trữ, tiện ích
src/world/     đảo 3D dựng bằng code
src/ui/        các màn hình
src/audio/     âm tổng hợp, giọng đọc, nhận giọng
src/main.ts    điều phối
```

Quy tắc: `content`, `learning`, `game` không đụng DOM nên test được bằng Vitest. Mọi câu trả lời đi qua `applyAttempt` (`src/game/rules.ts`). Thêm nội dung chỉ cần sửa `src/content`, `tests/content.test.ts` kiểm tra tham chiếu.

## Kiểm thử
- `npm test`: đơn vị và toàn vẹn nội dung.
- `npm run dev` rồi `npm run e2e`: trình duyệt ẩn (Edge) chơi mọi nhiệm vụ qua UI, tắt toàn bộ âm thanh.

## Chi phí vận hành
Site tĩnh, host miễn phí được. Chưa triển khai ở đâu.
