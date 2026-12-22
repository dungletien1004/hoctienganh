# Báo cáo qua đêm (bắt đầu 2026-12-22, khoảng 21:40)

*Cập nhật lần cuối: 02:35 ngày 23/12, chốt ca.*

## Chạy bản mới nhất
```powershell
npm install
npm run dev
```
Mở http://localhost:5173.

## Đã hoàn thành trong đêm
- **Việc làm thêm** (nút 💼): phục vụ quán (câu gọi món khó dần theo trình độ) và giao hàng (nghe địa chỉ, tự tìm đường). 3 ca đầu mỗi ngày trả lương đủ.
- **Săn tiếng vọng** (trong 💼): nghe tên rồi tìm đúng vật trên đảo, chữ bị ẩn; lần chọn đầu của mỗi lượt được ghi vào kỹ năng Nghe.
- **Điện thoại:** menu gập gọn, màn ngang chật hơn, phản hồi tự cuộn vào tầm nhìn.
- **Lá thư của Wren** (📅 Hôm nay): mỗi ngày ghé đảo đọc được thêm một câu, 14 câu.
- **Ghép chữ** có nút "Kiểm tra", bấm nhầm ô cuối còn sửa được.
- **Phản hồi:** nhân vật đáp lại câu đúng và sai; pháo sắc màu khi mở khu mới.
- **Người mới viết bài** bằng cách chọn từ vào khung câu; **người vào từ B1** được tóm tắt truyện.
- **Đồ họa đợt 2:** mỗi khu có công trình mốc, đường và bờ biển mới, trời và ánh sáng theo giờ. Số tam giác tăng gấp đôi, chưa thử máy thật.
- **Vật cầm theo**, **chuỗi đánh thức**, ôn ưu tiên dạng câu chưa làm đúng.
- **Trang trí sân:** mua vật đã đánh thức bằng xu, bày ở bến cảng kèm tên tiếng Anh.
- **Chạm hoặc bấm xuống đất để đi**, chào mừng khi quay lại, âm thanh theo khu.
- **Học:** tự gõ trước khi xem lựa chọn, nút "Chưa nhớ", sổ Trí nhớ (đúng sau 1 ngày, 1 tuần), Tai thính nhiều giọng ưu tiên âm hay sai, lá thư có một chỗ nghe rồi điền.
- **Việc làm mới:** tính tiền (-teen/-ty), sửa biển hiệu (lỗi người Việt), đặt đồ theo giới từ, chỉ đường cho khách, kể lại cho Momo.
- **Sau kết truyện:** tiệc đèn trời và pháo hoa, mục tiêu "Đảo rực rỡ", Sương quay lại mỗi ngày, thư Wren mỗi ngày một câu.
- **Đánh giá độc lập lần 3 và 4** đã xử lý; điểm lần 4: vui 6,5, dễ tiếp cận 7, học 6, nhớ lâu 6, quay lại 6, đồ hoạ 7, điện thoại 7 (xem `docs/REVIEW.md`).
- **Đánh giá lần 5 và 6** đã xử lý: tự chấm sai ở "Đặt vào đâu?", bàn phím, nhập file lưu không có tác dụng, ngoại tuyến sau lần vào đầu, micro không tắt, săn tiếng vọng bằng câu.
- **Stop hook bị từ chối:** chế độ tự động không cho tạo hook chặn dừng, nên việc tự tiếp tục chỉ dựa vào lịch 20 phút một lần.
- **Lịch tắt máy 03:00** đã đặt (`EchoIsle-TatMay-0300`, xem `docs/OVERNIGHT.md`); lịch tự tiếp tục mỗi 20 phút.
- **Sương Chúa**: đánh thức hết từ một khu thì xuất hiện thử thách 10 câu, đúng từ 7 trở lên để giải phóng khu.
- **Thành tựu**: tab mới trong Sổ tay.
- Người kiểm tra đầu vào ở trình độ cao nhận được ngay nhiệm vụ đúng cấp.

- **Đồ họa:** mô hình low-poly cho các từ có trong thế giới, bướm, chim, cá, đom đóm, mây; mỗi từ một mesh.
- **Lời thoại nền:** NPC nói khi bạn đi ngang, đổi theo ngày, đêm, mưa.
- **24 trang sách thất lạc:** bài đọc ngắn kèm câu hỏi, rải ở các khu.
- **Giáo trình đợt 2:** thêm từ và câu ngữ pháp (số liệu trong `docs/ENGLISH_CURRICULUM.md`).

## Lỗi đã sửa (từ đánh giá độc lập, `docs/REVIEW.md`)
- Đóng bảng "Đánh thức từ" làm kẹt cả game.
- Câu ghép "Báo lại cho Rosa" không đoán được; người mới đụng tường 5 từ mà không được chỉ.
- Số liệu học bị thổi phồng: đi bộ tới nơi, đúng ngay sau thẻ học, nghe gọi món mà chữ hiện sẵn, bằng chứng ghi sai cấp, bài viết vô nghĩa.
- Thêm nút "Không biết" ở bài đầu vào; mẫu câu trước ngữ pháp mới; xáo đáp án.
- "Chơi mới" không đặt lại màu đảo; chính tả Mỹ bị chấm sai; vài lỗi nội dung.

Người đánh giá chấm bản trước khi sửa: vui 4,5 · dễ tiếp cận 4 · học được 4 · nhớ lâu 4,5 · quay lại 4 · đồ họa 5 · điện thoại 5 (trên 10). Chấm lại ở bản `c689607`: vui 5,5 · dễ tiếp cận 6 · học được 5 · nhớ lâu 5,5 · quay lại 5 · đồ họa 5 · điện thoại 6. Sau đó đã sửa: bằng chứng ngữ pháp, thẻ mẫu lộ đáp án, lá thư lệch truyện, xu săn từ không trần, máy không có giọng đọc, xếp cấp quá cao, vài chỗ chồng giao diện; chưa chấm lại lần ba.

## Kiểm thử thực tế
- `npm test` đạt. `npm run e2e` (Edge ẩn, tắt âm): 23/23 nhiệm vụ, ca phục vụ, giao hàng, trận Sương Chúa; nhặt trang sách; không lỗi trang; 249 draw call ở làng. Đóng bảng đánh thức giữa chừng không còn kẹt.
- Bot biết đáp án: chỉ chứng minh luồng chạy, không chứng minh độ hay hoặc hiệu quả học.

## Đang làm
- `curriculum` và `art3d` đã xong và đã tích hợp.
- `reviewer` đã xong. Việc còn lại nằm ở `docs/TASK_BACKLOG.md`.

## Hạn mức và tự tiếp tục
- Lúc 21:51: hạn mức 5 giờ 41% (reset 23:10), tuần 12% (reset 16:00 ngày 23/12). Extra Usage đang tắt.
- Đã đặt lịch trong phiên, chạy mỗi 30 phút (phút 13 và 43). Cách làm ghi ở `docs/OVERNIGHT.md`.
- Giới hạn: app Claude phải mở và máy không ngủ. Lịch mất khi đóng phiên.
- Số lần tạm dừng rồi resume: 0.

## Dependency đã cài
`three`, `ts-fsrs`; khi phát triển: `vite`, `typescript`, `vitest`, `@types/three`, `playwright-core` (dùng Edge có sẵn, không tải trình duyệt).

## Git
Branch `main`, đã push lên `origin`. Danh sách commit: `git log --oneline`.

## Còn tồn tại
Xem `docs/KNOWN_ISSUES.md`. Chính: chưa thử điện thoại thật, chưa có người chơi thật, chưa giáo viên nào duyệt nội dung.
