# Checkpoint (2026-12-24): xong giai đoạn chơi thử bốn vòng với người chơi AI đóng vai

Đọc theo thứ tự: `FINAL_PLAYTEST_REPORT.md` (kết quả, mục tiêu chưa đạt) → `BUG_REPORT.md` (lỗi còn lại) → `KNOWN_ISSUES.md`.

**Việc kế tiếp**
1. Cho người thật chơi trên điện thoại của họ (`PLAYTEST_GUIDE.md`). Cần chủ dự án mời người.
2. Các sửa đổi sau vòng 4 chưa ai chơi lại: đánh thức ba vật, Chỉ đường cho khách, nhật ký.
3. Câu tự gõ: khi máy không chắc thì hỏi lại, đừng chấm sai.
4. Tháp Sương, Đua thuyền, Một câu cho hôm nay có điểm thấp hơn vòng 1.

**Công cụ mới**
- `tests/play-driver.mjs`: trình duyệt điều khiển bằng dòng lệnh cho người chơi thử, luật chơi ở `docs/playtest/BRIEF.md`. `tests/play-saves.mjs` tạo bản lưu theo trình độ.
- `npm run e2e:first`: năm phút đầu bằng chuột và bằng ngón tay giả lập. `E2E_GPU=1` chạy nhanh hơn nhiều.
- `tests/reported.test.ts`: mỗi lỗi chấm bài người chơi nêu thành một test. Câu mới bị chấm sai thì thêm vào đây.

Phần dưới là checkpoint cũ, còn đúng về cách code được tổ chức.

---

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
`docs/PLAYTEST_SIMULATED.md`: năm script đóng năm kiểu người học, 30 phút ước tính mỗi người (`node tests/playtest.mjs`, `ONLY=<tên>`, `MINUTES=<n>`). Sáu đề xuất của lượt một đã làm và đã chơi lại (bảng trong file đó): người vào ở C2 đi bốn chương thay vì hai và có thêm ba nhiệm vụ phụ C1–C2 (tổng 34 nhiệm vụ); hết việc đúng mức thì bảng chỉ đường mời Tháp Sương và trò hôm nay; ô trình độ có số từ đã gặp; mức không hạ trong cùng một lần mở game (`level` trong `ui/context.ts`); bước sắp xếp dừng lại giải thích sau ba lần sai; `e2e:games` ghi cỡ từng trò. Sau lượt hai đã làm tiếp: bốn trò trước đây không ghi gì nay ghi vào hồ sơ học; nhiệm vụ trả 6 xu cho mỗi bước đúng ngay (`save.quest.clean`, `graded`); lượt đánh thức ngoài đảo bỏ bảng thẻ, thay bằng đi tới "gặp" từng vật; người giả lập tự chơi sáu trò (`GAMES=0` để bỏ phần này). Sau lượt ba: từ mới của một bước hiện chung một màn; Đèn thời gian tách "đúng ngay" với "đúng ở lần hai"; Bốn giỏ ghi cả từ ngoài danh sách; người giả lập chơi 11/20 trò. Bài test đọc mức từ game (`__game.level()`), đừng tự tính bằng `workingLevel`. Sau lượt bốn: Đốm Sương giấu tên vật ở một nửa số lần gặp (`encounter` trong `main.ts`), Kho của Rosa ghi từng lời nhờ, Momo trừ sao khi hai câu không hiểu, Bốn giỏ cho tên giỏ sau hai lần sai (tới A2), người giả lập chơi 15/20 trò. Sau lượt năm: luyện tập của nhiệm vụ ra ngoài đảo (`src/ui/outing.ts`), Tháp Sương nhẹ hơn tới A1, vật không đứng sát cư dân nữa, người giả lập đi bộ thật và chơi đủ 20 trò. Sau lượt sáu: từ trừu tượng ra mặt đất, Khách chuyến phà nhẹ hơn tới A1, bài cảm ứng `npm run e2e:touch`, và hai chỗ người chơi thật góp ý (`docs/PLAYTEST_REAL.md`: Bếp Nana, Tai thính). Việc còn lại ở cuối file đó. Tờ hướng dẫn cho buổi chơi thử với người thật: `docs/PLAYTEST_GUIDE.md`.

## Cách chơi (2026-12-23)
Người chơi thật nói nhiều trò khó hiểu. Đã làm: bảng "Cách chơi" ba bước (`src/ui/howto.ts`) hiện ở lần đầu mở trò (`save.games.known`), xem lại bằng nút ❔; trò đã có lời giới thiệu riêng thì không hiện thêm. Khách chuyến phà đi từng nhu cầu một: hỏi hai câu rồi chọn, bỏ giới hạn năm câu hỏi. Chưa có người thật thử lại.

## Việc kế tiếp
1. Việc 10: cho người thật chơi (5 người mất gốc, 2 người B2). Mọi phán đoán trong báo cáo cần việc này.
2. Chưa kiểm bằng người hay máy thật: micro thật, điện thoại thật, iOS/Firefox. Lượt đánh thức ngoài đảo mới chỉ có script chơi; chưa biết người thật thấy vui hay thấy mất công đi.
3. Còn trong lộ trình: đưa Trạm gác và Momo làm theo lời ra cảnh 3D; trò ngữ pháp chọn đề theo điểm yếu (`errors[].point`). Báo cáo khuyên chưa thêm trò mới.
4. Nội dung còn mỏng: Đèn thời gian và Kho của Rosa sinh đề bằng máy từ ít khung câu; Khách chuyến phà, Vụ mất đồ chưa soát số lượt mỗi mức.

## Test
- Server mới sau mỗi lần sửa: `NO_HMR=1 node node_modules/vite/bin/vite.js --port <cổng> --strictPort --bypass-lock`, cổng đã dùng tới 5341. `ONLY=<id>` và `LEVEL=PreA1|B1|B2` cho `tests/e2e-games.mjs`. Không dùng `timeout` của Git Bash cho Node. Mỗi lúc tối đa hai trình duyệt.
- **Chạy `npx vitest run` bằng PowerShell.** Qua Git Bash, có lúc mọi file cùng báo `Cannot read properties of undefined (reading 'config')` dù mã không đổi; cùng lúc đó PowerShell chạy đạt. Chưa rõ nguyên nhân.
- Dừng server test bằng cổng: tìm tiến trình đang nghe cổng đó rồi tắt đúng nó. Máy còn phiên khác đang chạy Node, đừng tắt nhầm.
