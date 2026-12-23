# Checkpoint (2026-12-23, chiều) — PLAYTEST_REPORT mục 1–9 đã làm; còn mục 10 (người thật chơi thử) của chủ dự án

Yêu cầu của chủ dự án: làm liên tục, tự quyết; không Extra Usage, không deploy, không lịch tắt máy. Chia việc bằng sub-session, **phiên con dùng model Opus 5.6**; xong thì lưu trữ.

## Vừa làm (theo `PLAYTEST_REPORT.md`)
- **1–4** (commit `39a9dde`): đã chạy lại `e2e` và `e2e:games`, đạt.
- **5. Chặn dốc**: nhận nhiệm vụ cao hơn mức đang luyện thì hiện bảng báo rõ, mời luyện 5 câu trước (`src/game/ramp.ts`, `offerQuest` trong `main.ts`); bảng chỉ đường ưu tiên việc cách không quá một bậc; bước viết có câu mẫu (`frameTask` trong `ui/steps.ts`).
- **6. Đổi nhịp đánh thức từ**: hai trong ba lượt, sau ba thẻ thì ra đảo: nghe tên rồi tự đi tới vật xám đang nhún nhảy (`src/ui/wake.ts`, `wakeOutside` trong `main.ts`). Lượt thứ ba vẫn hỏi trong bảng, để còn ghép chữ và tự gõ.
- **7. Nội dung**: "Nói sao cho phải" 35 cảnh (mỗi mức có 14 cảnh xoay vòng), "Người đưa lời" 56 lời (14 mỗi mức A1–B2), Bếp Nana 14 công thức, Trạm gác thêm áo vàng, cái giỏ và mỗi mức một kiểu luật.
- **8. Biển hiệu**: 48 biển đứng trên đảo theo mức của từng khu (`src/world/signs.ts`, `src/game/signposts.ts`); sửa tại chỗ thì biển đổi sang câu đúng; sửa hết một khu thì khu ăn mừng. Đứng yên vài giây thì Momo mời "kể chuyện" (một lần mỗi ngày).
- **9. Micro**: hỏi một lần ở việc nói được đầu tiên (thẻ từ thứ năm trở đi, hoặc đầu "Nói sao cho phải"), nói rõ giọng đi đâu (`micOffer` trong `ui/challenge.ts`).

## Lượt chơi giả lập (không phải người thật)
`docs/PLAYTEST_SIMULATED.md`: năm script đóng năm kiểu người học, 30 phút ước tính mỗi người (`node tests/playtest.mjs`, `ONLY=<tên>`, `MINUTES=<n>`). Đã sửa hai chỗ nó chỉ ra (thứ tự nhiệm vụ ở cư dân, báo dốc lặp lại). Sáu đề xuất còn lại ở cuối file đó chưa làm; đáng làm nhất: người C2 hết nhiệm vụ đúng mức sau khoảng 19 phút rồi bị chỉ về việc Pre-A1.

## Việc kế tiếp
1. Việc 10: cho người thật chơi (5 người mất gốc, 2 người B2). Mọi phán đoán trong báo cáo cần việc này.
2. Chưa kiểm bằng người hay máy thật: micro thật, điện thoại thật, iOS/Firefox. Lượt đánh thức ngoài đảo mới chỉ có script chơi; chưa biết người thật thấy vui hay thấy mất công đi.
3. Còn trong lộ trình: đưa Trạm gác và Momo làm theo lời ra cảnh 3D; trò ngữ pháp chọn đề theo điểm yếu (`errors[].point`). Báo cáo khuyên chưa thêm trò mới.
4. Nội dung còn mỏng: Đèn thời gian và Kho của Rosa sinh đề bằng máy từ ít khung câu; Khách chuyến phà, Vụ mất đồ chưa soát số lượt mỗi mức.

## Test
- Server mới sau mỗi lần sửa: `NO_HMR=1 node node_modules/vite/bin/vite.js --port <cổng> --strictPort --bypass-lock`, cổng đã dùng tới 5328. `ONLY=<id>` và `LEVEL=PreA1|B1|B2` cho `tests/e2e-games.mjs`. Không dùng `timeout` của Git Bash cho Node. Mỗi lúc tối đa hai trình duyệt.
- **Chạy `npx vitest run` bằng PowerShell.** Qua Git Bash, có lúc mọi file cùng báo `Cannot read properties of undefined (reading 'config')` dù mã không đổi; cùng lúc đó PowerShell chạy đạt. Chưa rõ nguyên nhân.
- Dừng server test bằng cổng: tìm tiến trình đang nghe cổng đó rồi tắt đúng nó. Máy còn phiên khác đang chạy Node, đừng tắt nhầm.
