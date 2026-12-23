# Checkpoint (2026-12-23, 09:56) — làm liên tục tới 16:00

Yêu cầu hiện tại của chủ dự án: chơi thử, cải tiến liên tục, thêm trò chơi hằng ngày có chiều sâu, bản đồ đẹp và chuẩn, dùng sub-session, không dừng khi còn hạn mức. Không còn lịch tắt máy. 15:40 chốt ca, 16:00 xoá lịch gọi lại (CronDelete 42e62f41).

## Đã push
- Góc trò chơi 🎲 (`src/ui/daily.ts`, 11 trò): Khách chuyến phà, Vụ mất đồ, Đài Tiếng Vọng, Bếp Nana, Chợ phiên, Một câu cho hôm nay, chữ bí mật, lật cặp, ghép câu, nghe gõ, bốn giỏ. Trò đi trên đảo dùng `src/ui/activity.ts`; quầy thật ở quảng trường.
- Bản đồ vẽ mới `src/ui/map.ts` (dời địa danh thì sửa bảng `MARKS`).
- Đánh giá 8 (trừ mục 8), 9, 10, 11 và `docs/LEARNING_AUDIT.md` mục 1–7 đã sửa.

## Phiên con đang làm
- reviewer: chơi thử lần 12 (người B1; người chơi ngày thứ 7)
- research: trò Lạc trong Sương (`*/lost.ts`)
- curriculum: bớt chuỗi thẻ trong nhiệm vụ (`src/content/quests.ts`)
- art3d: camera khi phà cập bến, hiệu năng (`src/world/world.ts`, `docs/PERFORMANCE.md`)

## Test
Server mới sau mỗi lần sửa: `NO_HMR=1 node node_modules/vite/bin/vite.js --port 52xx --strictPort --bypass-lock` (nền; đã dùng tới 5298). Đặt `E2E_URL` rồi chạy `node tests/e2e.mjs` (31 nhiệm vụ) và `node tests/e2e-games.mjs` (mọi trò), sau đó TaskStop.

## Chưa kiểm
Điện thoại thật, micro thật, iOS/Firefox, FPS trên GPU thật, người học thật.
