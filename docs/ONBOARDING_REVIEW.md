# Trải nghiệm người mới: trước và sau

Người chơi thử là AI đóng vai (`docs/playtest/`). Số giây là thời gian game chạy, không tính lúc đọc và nghĩ, nên người thật lâu hơn nhiều.

## Trước khi sửa: người mất gốc bỏ cuộc ở đâu
| Phút | Chuyện xảy ra | Vì sao |
|---|---|---|
| 0–1 | Hai bảng (nhân vật, trình độ) trước khi được cử động | Thứ tự màn hình |
| 1–5 | "Đến chỗ dấu ❗" mà không thấy dấu nào | Marlo đứng sau camera; không có mũi tên ở mép màn hình; lời dẫn tự mất sau 6 giây |
| 1–5 | Đi theo đường mòn thì gặp biển "Please closes the door" và bị hỏi ngữ pháp | Biển hiệu hiện từ giây đầu |
| 5–15 | Đứng trên con thuyền đỏ mà game không nhận là "boat" | Từ gắn với một mô hình xám đặt chỗ khác |
| 5–15 | Vừa xong nhiệm vụ đầu đã thấy "Đúng ngay 0/1 bước… Đọc chậm lại" | Bốn thông báo dồn dập, có một câu chê |
| 15–30 | Bảng am/is/are cho bảy đại từ, không dịch | Thẻ mẫu câu dùng chung cho mọi câu |

## Đã làm
| Việc | Cách làm | File |
|---|---|---|
| Vào đảo ngay | Chỉ một câu hỏi: mới bắt đầu hay biết một ít. Tên và ngoại hình dời xuống sau nhiệm vụ đầu, khi Marlo hỏi "What is your name?" | `ui/intro.ts`, `main.ts` |
| Thấy đích ngay | Camera quay về người cần gặp | `World.face` |
| Momo nhắc từng việc | Chạm đất để đi → theo vệt vàng → bấm nút nào. Mỗi lúc một câu, nút cần bấm phát sáng, tắt được, xem lại được trong Cài đặt | `ui/guide.ts` |
| Luôn biết đường | Mũi tên ở mép màn hình kèm số mét, vệt vàng trên đất (bốn nhiệm vụ đầu), nút **🚶 Tới đó** | `ui/guide.ts`, `world/path.ts` |
| Tự nhận ra người lạc | Không tới gần hơn trong 25 giây (60 giây từ B1) thì mũi tên tự bật | `game/nudge.ts` |
| Ít thứ trên màn hình | Menu mở dần: Sổ tay, Bản đồ (1 nhiệm vụ) → Trò chơi, Cửa hàng (2) → còn lại (3). Biển hiệu hiện sau 2, Đốm Sương sau 3. Người vào từ A2 được mở đủ sau nhiệm vụ đầu | `main.ts` |
| Vật thật là vật thật | Thuyền, hộp màu xám, học xong từ thì lên màu ngay trước mắt | `REAL` trong `world.ts` |
| Kết thúc có thành tựu | Một màn: từ vừa dùng được (có loa), phần thưởng, thứ vừa mở, việc kế tiếp với nút Đi tiếp | `ui/questdone.ts` |
| Sai không đáng sợ | Nói bạn đã chọn gì, nghĩa là gì, vì sao; từ sai quay lại sau | `ui/challenge.ts`, `ui/outing.ts` |

## Cơ sở
Nguồn và mức tin cậy ở `docs/playtest/round1/RESEARCH.md`. Hai điều ảnh hưởng nhiều nhất: dạy bằng việc làm thay vì trang chữ, và chỉ nhắc người đang kẹt.

## Kiểm tự động
`npm run e2e:first`: người mới bằng chuột và bằng ngón tay (giả lập) đi từ màn đầu tới người thứ hai, kể cả một lần trả lời sai. Từ vòng 3, bài này đòi thấy đủ ba vòng đáp án trên màn hình rồi chạm đất để trả lời; những bước còn lại có chỗ bấm nút bằng lệnh trong trang, nên không chứng minh ngón tay thật bấm trúng.
