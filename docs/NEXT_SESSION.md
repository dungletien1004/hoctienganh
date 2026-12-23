# Checkpoint (2026-12-23, 08:36) — làm liên tục tới 16:00

Yêu cầu hiện tại của chủ dự án: tiếp tục làm, chơi thử, cải tiến; thêm nhiều trò chơi hằng ngày có chiều sâu; bản đồ phải đẹp và chuẩn; dùng sub-session; không dừng khi còn hạn mức. Không còn lịch tắt máy.

## Đã có (đã push)
Góc trò chơi 🎲 (`src/ui/daily.ts`): Vụ mất đồ, Đài Tiếng Vọng, chữ bí mật, lật cặp, ghép câu, nghe gõ, bốn giỏ. Trò đi trong thế giới dùng `src/ui/activity.ts`. Bản đồ vẽ mới `src/ui/map.ts` (dời địa danh thì sửa bảng `MARKS`). Đánh giá 8 mục 1–6 đã sửa.

## Đang làm ở phiên con
curriculum: Khách chuyến phà (`*/guest.ts`); research: Chợ phiên (`*/market.ts`); art3d: quầy trò chơi ở quảng trường; reviewer: chơi thử lần 9.

## Còn lại
Đánh giá 8 mục 7–8 (màu trở lại sau từng từ; bớt chuỗi thẻ). `docs/IDEAS.md` D5–D10, T1–T9 chưa làm. E2E chưa phủ Góc trò chơi.

## Test
Server mới sau mỗi lần sửa: `NO_HMR=1 node node_modules/vite/bin/vite.js --port 52xx --strictPort --bypass-lock` (nền; đã dùng tới 5292), `E2E_URL=... node tests/e2e.mjs`, rồi TaskStop.
