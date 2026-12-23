# Sổ lỗi vòng 1 (2026-12-23)

Nguồn: QA bằng trình duyệt thật (`docs/playtest/round1/QA.md`), ba lượt chơi thử mô phỏng, soát nội dung (`ENGLISH_REVIEW.md`). Bước tái hiện đầy đủ nằm trong các file đó; ở đây ghi mã, nguyên nhân, cách sửa và kiểm lại.

**Không gặp P0** khi chơi bình thường.

## P1
| Mã | Tái hiện | Mong đợi → thực tế | Nguyên nhân | Cách sửa | Kiểm lại |
|---|---|---|---|---|---|
| B01 | Mở game ở hai tab, chơi ở tab mới, đóng tab cũ | Tiến trình còn nguyên → quay về bản của tab cũ | Tab nào cũng ghi thẳng file lưu | Mỗi lúc một tab được ghi; tab cũ dừng và báo (`claim` trong `core/save.ts`) | `e2e:first` đạt |
| B02 | File lưu bị cắt cụt hoặc của bản mới hơn | Giữ lại, báo → coi như người mới, bấm Bắt đầu là mất | Lỗi đọc bị nuốt | Giữ bản sao `echo-isle-save-backup`, báo ở màn đầu, tải về được; thẻ hỏng bị bỏ riêng thay vì bỏ cả file | `e2e:first` đạt (hai kiểu file) |
| B03 | Bước ghép câu của nhiệm vụ | Đọc được mảnh từ → "SHOULD" còn "SH" | `.tile` của Chữ bí mật đè luật chung | Giới hạn luật đó vào `.guess` | Vòng 2 |
| C1–C9 | Xem `ENGLISH_REVIEW.md` mục P1 | Câu đúng được nhận → bị chấm sai | So với một đáp án duy nhất | `learning/orders.ts` (`otherOrders`, `sameSentence`), sửa câu đề | Test đơn vị |
| P01-1 | Người mới vào đảo | Thấy người giao việc → Marlo sau lưng, không mũi tên | Điểm xuất phát và hướng camera | Camera hướng về đích, mũi tên ở mép màn hình kèm khoảng cách, vệt đường, nút Tới đó, Momo nhắc từng việc | `e2e:first` đạt ở máy tính và điện thoại giả lập |
| P01-2 | Nhiệm vụ 1, đứng trên con thuyền đỏ | Được nhận là "boat" → chỉ mời đua thuyền | Từ gắn với một mô hình nhỏ đặt chỗ khác | Từ có vật thật trên đảo thì gắn vào vật thật (`REAL` trong `world.ts`): thuyền, hộp, đài phun nước, nhà kho, thư viện… | `e2e:first` đạt; đi tới được mọi vật |

## P2
| Mã | Lỗi | Cách sửa | Kiểm lại |
|---|---|---|---|
| B04 | Esc không đóng bảng sau khi bấm nút bên trong | Nghe phím ở cả trang, đóng bảng trên cùng | Vòng 2 |
| B05 | Nhận việc làm khi đang có trò: hai việc chồng nhau | Nhận việc thì cất trò đang chơi | Vòng 2 |
| B06 | Biển `s_a2_10` nằm trong nhà kho | Tìm chỗ khắp khu | Script: cả 48 biển đều tới được |
| B07 | Nhà, cổng cảng che kín nhân vật | Khoét phần vật cản nằm giữa camera và nhân vật | Ảnh chụp 5 chỗ |
| B08 | Lấy xu không giới hạn ở bước phục vụ | Trả một lần khi xong bước | Chơi thật phần trả xu |
| B09 | Tải lại trang trong lời kết: mất thưởng, mất đoạn kết truyện | Trả trước lời kết; nhớ `endingSeen` và chiếu lại | Đọc mã, chưa tái hiện lại |
| P02-1 | Khung việc che đích trên điện thoại | Rút còn hai dòng, có nút thu gọn | Ảnh 390x780: khoảng 110px |
| P02-3 | Đốm Sương cắt ngang trò đang chơi | Không xuất hiện khi đang có việc | Vòng 2 |
| P02-4, P03-1, P01-3 | Kho của Rosa chấm sai "a", "another" | Nhận mọi món hợp lệ | Test, e2e |
| P02-6 | Lạc trong Sương lặp lời tả hai ngày liền | Ít nhất ba lời tả mỗi nơi | Xem báo cáo trò đi bộ |
| P03-2 | Nhật ký từ chối câu đúng, nhận câu vô nghĩa | Kiểm khung và chuỗi từ rời; nói thật máy kiểm được gì | Test |
| P01-4 | Trạm gác một luật cho cả bốn chuyến | Mỗi chuyến một bộ luật | Test |
| P01-5 | Ghép câu, Nghe rồi gõ quá khó cho Pre-A1 | Câu 3–5 từ; chọn từ thiếu trước khi gõ | Test, chơi thử |
| P01-6, P01-11, P03-11 | Gợi ý và Chỉ đường không giúp gì | 💡 Chỉ đường bật mũi tên thật; tự bật khi đi lạc | `guide.test.ts`; vòng 2 |
| P01-9, P03-8 | Nút đi tiếp khuất dưới mép | Dính đáy bảng, tự cuộn tới | Đo ở hai cỡ màn hình |
| P01-10 | Thiếu tiếng Việt ở câu bắt buộc phải hiểu | Có nghĩa, hoặc nút Dịch nếu nghĩa làm lộ đáp án | Vòng 2 |
| P03-10 | Người mới đạt C2 thấy "Chuyện cho tới lúc này" | Viết lại thành lời kể của dân đảo cho người vừa tới | Vòng 2 |
