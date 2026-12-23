# Báo cáo kiểm thử (2026-12-23)

## Đã kiểm chứng
- `npm test`: 59/59 đạt (luật học, lưu trữ, săn tiếng vọng, các việc làm, sau kết truyện, toàn vẹn nội dung).
- `npm run build`: đạt.
- `npm run e2e` (Edge ẩn, render phần mềm, tắt âm): 31/31 nhiệm vụ qua UI; phục vụ và tính tiền, giao hàng, đặt đồ theo giới từ, chỉ đường, sửa biển, kể lại (không micro), Sương Chúa, trang sách, săn tiếng vọng, chạm để đi và né đài phun nước, lá thư sau kết truyện, mua đồ trang trí, đóng bảng giữa chừng, khung điện thoại và màn ngang; không lỗi trang; nhập file lưu rồi tải lại vẫn giữ. Ngoại tuyến sau một lần vào: kiểm riêng trên bản build.
- Bot biết đáp án: chỉ chứng minh luồng chạy, không chứng minh độ khó, độ hay hay hiệu quả học.

## Đánh giá
Điểm do một phiên đánh giá độc lập chấm nằm trong `docs/REVIEW.md`. Vẫn là đánh giá của máy; chưa có người học thật.

## Cập nhật 2026-12-23, 09:54
- `npm test`: 89/89. `npm run e2e`: 31/31 nhiệm vụ, không lỗi trang.
- `npm run e2e:games`: 309/309 kiểm tra, chơi hết 11 trò ở 360×640, mức Pre-A1 và B1, tắt tiếng.
- Cả hai chạy bằng Edge ẩn với SwiftShader. Đáp án lấy từ dữ liệu game, nên kết quả này chứng minh trò chơi chạy đúng, không chứng minh độ khó hay độ vui.

## Cập nhật 2026-12-23, 10:48
- `npm test`: 136/136. `npm run e2e`: 31/31 nhiệm vụ, không lỗi trang.
- `npm run e2e:games`, 18 trò: B1 304/304. Pre-A1 lượt đầu hỏng 2 kiểm tra ở Momo làm theo lời; đã sửa và chạy lại riêng trò đó (18/18) cùng Tháp Sương (39/39), chưa chạy lại cả bộ Pre-A1.
- Test bắt được một lỗi có từ trước: bấm Enter ở ô gõ thì bấm luôn nút Tiếp tục, người chơi không kịp thấy kết quả. Đã sửa ở mọi ô gõ.

## Cập nhật 2026-12-23, 11:01
- `npm run e2e`: 31/31. `e2e:games` cả bộ: Pre-A1 308/308; B1 307/309, hai lỗi đều do kịch bản Người đưa lời chưa biết gõ khi trình độ lên B2, đã sửa và chạy riêng lại ở B1, B2.
- Nói sao cho phải chạy riêng: 16/16 ở Pre-A1 và B1. Phần nói bằng micro mới kiểm bằng unit test so câu, chưa thử với giọng thật.

## Giai đoạn chơi thử, 2026-12-24
Chạy trên bản cuối của giai đoạn (sau vòng 4), Edge ẩn, GPU thật (`E2E_GPU=1`), tắt âm hoàn toàn.

| Lệnh | Kết quả trên bản cuối |
|---|---|
| `npm test` | 252/252 |
| `npm run build` | Đạt |
| `npm run e2e` | 34/34 nhiệm vụ, không lỗi trang |
| `npm run e2e:games` | Pre-A1 510/510, B1 525/525, B2 523/523 |
| `npm run e2e:first` | Đạt trên desk và phone giả lập |
| `npm run e2e:touch` | Đạt |

Bài tự động biết sẵn đáp án, nên chỉ chứng minh game chạy đúng. Dễ hiểu, vui hay học được gì thì xem `FINAL_PLAYTEST_REPORT.md`, cũng do AI đóng vai.
