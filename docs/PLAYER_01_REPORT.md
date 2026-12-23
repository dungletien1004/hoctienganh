# Player 01: người mất gốc (Pre-A1, khoảng 40 tuổi)
> **AI đóng vai, không phải người thật.** Mỗi vòng là một phiên mới, chơi qua trình duyệt Edge ẩn, tắt âm, không đọc mã nguồn và không biết đã sửa gì. "Giây game" không tính lúc đọc và nghĩ. Số lần kẹt và gợi ý phụ thuộc phiên chơi dài ngắn, nên không so thẳng giữa các vòng.

Báo cáo gốc: [vòng 1](playtest/round1/PLAYER_01.md) · [vòng 2](playtest/round2/PLAYER_01.md) · [vòng 3](playtest/round3/PLAYER_01.md)

## Số đo
| | Vòng 1 | Vòng 2 | Vòng 3 |
|---|---|---|---|
| Xong nhiệm vụ đầu (giây game / số lệnh) | 228 / 99 | 171 / 73 | 119 / 49 |
| Số lần kẹt | 4 | 6 | 4 |
| Số lần cần gợi ý | 15 | 27 | 23 |
| Bấm nhầm | 3 | 11 | 4 |
| Thân thiện người mới /10 | 5 | 7 | 8,5 |
| Muốn quay lại /10 | 6 | 7 | 7 |

Vòng 3 có thêm lượt trên phone: 87 giây game, 44 lệnh.

## Ba mươi phút đầu
| Phút | Vòng 1 | Vòng 3 |
|---|---|---|
| 0–1 | Không thấy dấu ❗ hay mũi tên nào, người giao việc đứng sau lưng | Một nút, một câu của Momo, thấy ngay đích |
| 1–5 | Bị hỏi ngữ pháp trên biển hiệu trước khi gặp ai | Tự xong nhiệm vụ đầu cả hai lần; trả lời sai được giải thích |
| 5–15 | Đứng trên thuyền đỏ mà game không nhận là "boat" | Thuyền xám hoá đỏ, có bảng "Những từ bạn vừa dùng được" |
| 15–30 | Bảng am/is/are cho bảy đại từ, không dịch | Mua mũ, tập đua thuyền; vẫn mệt vì nhiều chữ và nhiều nút |

**Học được (vòng 3):** boat, red, blue, yellow, green, box, small, orange, apple, banana; mẫu "It is a small box".

## Điểm từng trò
| Trò | Dễ hiểu V1 | Dễ hiểu V2 | Dễ hiểu V3 | Trung bình 10 tiêu chí V1 | Trung bình 10 tiêu chí V2 | Trung bình 10 tiêu chí V3 |
|---|---|---|---|---|---|---|
| Khách chuyến phà | 8 | 7 | 8 | 7,7 | 6,9 | 7,7 |
| Vụ mất đồ | 4 | 8 | 8 | 4,9 | 7,4 | 7,2 |
| Đài Tiếng Vọng | 8 | 8 | 8 | 6,5 | 6,7 | 6,8 |
| Chữ bí mật | 7 | 8 | 8 | 6,6 | 7,3 | 7,1 |
| Lật cặp | 9 | 8 | 9 | 7,1 | 6,6 | 7,6 |
| Ghép câu | 6 | 9 | 9 | 4,1 | 7,3 | 8,0 |
| Nghe rồi gõ | 8 | 9 | 9 | 4,6 | 7,4 | 7,9 |
| Bốn giỏ | 9 | 9 | 9 | 7,3 | 7,2 | 7,6 |
| Chợ phiên | 7 | 8 | 9 | 7,5 | 7,6 | 7,8 |
| Bếp Nana | 8 | 8 | 8 | 6,6 | 7,4 | 7,2 |
| Một câu cho hôm nay | 8 | 9 | 8 | 6,8 | 6,9 | 6,8 |
| Lạc trong Sương | 5 | 6 | 8 | 5,4 | 6,2 | 8,0 |
| Đua thuyền | 8 | 9 | 8 | 8,4 | 7,5 | 7,4 |
| Tháp Sương | 9 | 6 | 7 | 8,1 | 6,9 | 6,7 |
| Kho của Rosa | 6 | 8 | 6 | 5,8 | 7,4 | 6,4 |
| Trạm gác bến phà | 8 | 9 | 9 | 6,1 | 8,2 | 8,0 |
| Đèn thời gian | 6 | 7 | 7 | 6,4 | 6,8 | 7,0 |
| Momo làm theo lời | 5 | 9 | 9 | 6,4 | 8,2 | 8,2 |
| Người đưa lời | 7 | 7 | 7 | 6,1 | 6,7 | 7,0 |
| Nói sao cho phải | 5 | 9 | 8 | 6,0 | 7,4 | 7,2 |

## Còn vướng ở vòng 3
- Ca "Đặt vào đâu?" phải bỏ cuộc; vòng đáp án bị Momo che trên phone; nút Tháp Sương bị cắt; số 11 và 12 không phân biệt được. **Đã sửa sau vòng 3**, xem `BUG_REPORT.md`.
- Kho của Rosa, Đèn thời gian, Người đưa lời quá sức với Pre-A1. Game có nhãn "Hơi khó với bạn" nhưng vẫn cho vào.
- "It đi với is" xuất hiện sớm, ở khoảng phút thứ 10–12.
- Vài trò qua được mà ít cần đọc tiếng Anh: Bốn giỏ (có nghĩa ở mọi thẻ), Khách chuyến phà (dấu ✓).

## Vòng 4 (người chơi mới, toàn bộ trên phone)
[Báo cáo gốc](playtest/round4/PLAYER_01.md). Nhiệm vụ đầu 90 giây game, 44 lệnh · kẹt 4 · gợi ý 25 · bấm nhầm 7 · thân thiện 7/10 · muốn quay lại 6/10. Chơi 10 trò còn yếu, hai việc làm và Tai thính.

- **Tốt:** xong nhiệm vụ đầu nhanh nhất trong bốn vòng. Khen Lạc trong Sương, Momo, Kho của Rosa, Đua thuyền.
- **Bỏ cuộc hai lần** ở "Đánh thức", bước bắt buộc để mở Làng: game không chỉ đường tới ba vật, và vật đứng cạnh cư dân thì không có nút để gặp. Vì vậy điểm thân thiện giảm từ 8,5 xuống 7. **Đã sửa sau vòng này**, script đi hết ba vật ở 3/3 lượt; chưa có người chơi nào thử lại.
- **Còn vướng:** nhiều chỗ hiện sẵn tiếng Việt hoặc mũi tên nên không cần hiểu tiếng Anh; bảng việc che tên vòng đáp án trên phone.
