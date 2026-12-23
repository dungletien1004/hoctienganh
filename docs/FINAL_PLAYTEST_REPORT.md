# Báo cáo cuối: chơi thử và cải thiện trải nghiệm (2026-12-24)

> **Đây là chơi thử mô phỏng.** Mọi người chơi, người đánh giá và điểm số đều do AI đóng vai, chơi thật qua trình duyệt Edge ẩn, tắt âm. Chưa có người học thật, điện thoại thật, micro thật hay giọng đọc thật. Điểm cho biết chỗ nào nên sửa, không chứng minh người thật sẽ thích hay học được.

## Kết luận
- Người mất gốc nay tự xong nhiệm vụ đầu mà không cần ai giúp, ở cả ba vòng sau khi sửa, trên desk và phone giả lập. Trước khi sửa, họ không thấy phải đi đâu.
- Không còn lỗi P0, P1 nào đã biết.
- **Hai mục tiêu chưa đạt:** thân thiện với người mới 9/10 (lần chấm gần nhất: 7 và 7), và "dễ hiểu" từ 8 trở lên với mọi người chơi (người mất gốc vẫn chấm 7 cho Tháp Sương và Người đưa lời).
- Điểm yếu lớn nhất còn lại là chấm câu tự gõ: máy so với danh sách cách nói đúng, nên luôn có thể từ chối một câu đúng chưa ai nghĩ tới.

## Đã làm thế nào
| Vòng | Bản | Người chơi | Việc |
|---|---|---|---|
| 1 | Trước khi sửa | Mất gốc, phổ thông, nâng cao; QA; soát tiếng Anh; nghiên cứu | Chơi 20 trò, không đọc mã |
| 2 | `51fb20f` | Ba người mới | Chơi lại, không biết đã sửa gì |
| 3 | `d828894` | Mất gốc, phổ thông; người đánh giá cuối độc lập | Người đánh giá chấm trước, rồi đối chiếu từng tuyên bố trong tài liệu |
| 4 | `b58aced` | Mất gốc, B1–B2 | Chỉ các trò còn yếu, thử nhiều cách nói đúng |

Sau mỗi vòng đều sửa lỗi và chạy lại toàn bộ kiểm tự động. **Các sửa đổi sau vòng 4 chưa có người chơi nào thử lại.**

## So với mục tiêu
| Mục tiêu | Kết quả |
|---|---|
| Không còn P0, P1 đã biết | **Đạt** trong phạm vi đã thử |
| Người mới tự xong nhiệm vụ đầu | **Đạt** ở mọi lượt sau khi sửa: 87–119 giây game với người mất gốc ở vòng 3 và 4 (vòng 1: 228) |
| Mỗi trò có hướng dẫn dễ hiểu | **Đạt**: mục tiêu, các bước, ví dụ, cách thắng; năm trò có lượt mẫu hoặc tập lái |
| Người mất gốc tham gia được | **Đạt một phần**: chơi được cả 20 trò, nhưng Đèn thời gian, Kho của Rosa, Người đưa lời vẫn quá sức Pre-A1 |
| Thân thiện người mới 9/10 | **Không đạt**: trung bình 5,8 → 7,5 → 8,2 qua ba vòng, rồi 7 ở vòng 4 |
| Không trò nào dưới 8 về dễ hiểu | **Đạt nếu tính trung bình** theo lần chấm gần nhất; **không đạt** với riêng người mất gốc (Tháp Sương 7, Người đưa lời 7) |

## Điểm từng trò, trước và sau
"Trước" là vòng 1, trung bình ba người. "Sau" là lần chấm gần nhất: vòng 4 nếu có (một hoặc hai người), còn lại là vòng 3 (ba người). Hai nhóm người chấm khác nhau, nên đọc chênh lệch như xu hướng. Bảng đầy đủ mười tiêu chí và từng người: [BEFORE_AFTER_COMPARISON.md](BEFORE_AFTER_COMPARISON.md).

| Trò | Dễ hiểu trước | Dễ hiểu sau | 10 tiêu chí trước | 10 tiêu chí sau | Lần chấm |
|---|---|---|---|---|---|
| Khách chuyến phà | 8,0 | 8,0 | 6,9 | 7,6 | Vòng 3 |
| Vụ mất đồ | 6,3 | 8,0 | 5,8 | 7,7 | Vòng 4 |
| Đài Tiếng Vọng | 7,3 | 8,0 | 6,5 | 6,8 | Vòng 4 |
| Chữ bí mật | 7,7 | 8,7 | 6,4 | 7,6 | Vòng 3 |
| Lật cặp | 9,0 | 9,0 | 6,6 | 7,5 | Vòng 3 |
| Ghép câu | 7,3 | 9,0 | 5,3 | 6,2 | Vòng 4 |
| Nghe rồi gõ | 8,7 | 9,0 | 5,5 | 7,4 | Vòng 3 |
| Bốn giỏ | 9,0 | 8,7 | 7,1 | 7,8 | Vòng 3 |
| Chợ phiên | 8,0 | 8,3 | 7,2 | 7,6 | Vòng 3 |
| Bếp Nana | 7,7 | 8,5 | 6,6 | 6,9 | Vòng 4 |
| Một câu cho hôm nay | 7,0 | 8,0 | 5,9 | 5,4 | Vòng 4 |
| Lạc trong Sương | 6,7 | 9,0 | 6,1 | 7,8 | Vòng 4 |
| Đua thuyền | 8,7 | 8,0 | 8,3 | 7,0 | Vòng 4 |
| Tháp Sương | 9,0 | 8,0 | 8,0 | 6,8 | Vòng 4 |
| Kho của Rosa | 6,3 | 8,0 | 5,5 | 7,2 | Vòng 4 |
| Trạm gác bến phà | 8,0 | 9,0 | 7,2 | 8,3 | Vòng 3 |
| Đèn thời gian | 7,3 | 9,0 | 7,4 | 7,7 | Vòng 4 |
| Momo làm theo lời | 7,0 | 8,0 | 6,7 | 7,5 | Vòng 4 |
| Người đưa lời | 7,3 | 8,0 | 6,2 | 6,5 | Vòng 4 |
| Nói sao cho phải | 7,7 | 8,3 | 6,8 | 7,8 | Vòng 3 |

**Ba trò có điểm thấp hơn trước:** Một câu cho hôm nay (5,9 → 5,4), Đua thuyền (8,3 → 7,0), Tháp Sương (8,0 → 6,8). Lý do người chơi nêu: Tháp Sương giống bài trắc nghiệm, Đua thuyền hỏi câu quá dễ ở B2, Một câu cho hôm nay từ chối câu đúng.

## Thay đổi chính
1. **Năm phút đầu:** thấy ngay người cần gặp, Momo nhắc từng việc, nút 🚶 Tới đó, menu mở dần, vật thật trên đảo được tính là từ cần học.
2. **Mỗi trò:** trang luật có ví dụ, ba mức khó, chơi lại không giới hạn, thua được nói thật và chỉ lý do.
3. **Khi sai:** nói bạn đã chọn gì, nghĩa là gì, vì sao chưa đúng; từ sai quay lại sau.
4. **Chấm bài:** nhận thêm nhiều cách nói đúng ở Ghép câu, Người đưa lời, Kho của Rosa, nhật ký, chỉ đường.
5. **Lưu:** hai tab không ghi đè nhau, file hỏng có bản sao, trò đi bộ chơi tiếp chỗ đang dở.

## Lỗi đã sửa
Danh sách đầy đủ, cách tái hiện và mức kiểm lại của từng lỗi: [BUG_REPORT.md](BUG_REPORT.md). Nặng nhất:

| Lỗi | Trước | Sau |
|---|---|---|
| Mở hai tab thì mất tiến trình | Tab cũ ghi đè | Tab cũ dừng và báo |
| File lưu hỏng bị xoá lặng lẽ | Mất | Giữ bản sao, tải về được |
| Đứng trên thuyền mà không được nhận là "boat" | Không qua được bước | Được nhận, thuyền lên màu |
| Vòng đáp án ngoài màn hình phone | Đủ ba vòng ở 82/101 chỗ | 101/101 |
| "Tới đó" dừng trước khi tới cư dân | Hụt 14/63 chuyến | 0/65 |
| Vật cần đánh thức đứng cạnh cư dân thì không có nút gặp | Kẹt | Gặp đủ ba vật, 3/3 lượt |

## Ảnh
| Trước | Sau |
|---|---|
| ![Không thấy đích](PLAYTEST_SCREENSHOTS/before/01-first-view-no-target.jpg) | ![Thấy ngay người cần gặp](PLAYTEST_SCREENSHOTS/after/01-first-view-target.jpg) |
| ![Thuyền không được nhận](PLAYTEST_SCREENSHOTS/before/02-real-boat-not-accepted.jpg) | ![Thuyền được nhận](PLAYTEST_SCREENSHOTS/after/02-real-boat-accepted.jpg) |
| ![Khung việc che màn hình](PLAYTEST_SCREENSHOTS/before/05-phone-radio-panel.jpg) | ![Khung việc gọn](PLAYTEST_SCREENSHOTS/after/05-phone-radio-panel.jpg) |

## Kiểm tự động
| Lệnh | Kết quả trên bản cuối |
|---|---|
| `npm test` | 252/252 |
| `npm run build` | Đạt |
| `npm run e2e` | 34/34 nhiệm vụ, không lỗi trang |
| `npm run e2e:games` | Pre-A1 510/510, B1 525/525, B2 523/523 |
| `npm run e2e:first` | Đạt trên desk và phone giả lập |
| `npm run e2e:touch` | Đạt |

Bài tự động biết sẵn đáp án: chỉ chứng minh game chạy đúng.

## Còn hạn chế
- Câu tự gõ: câu đúng chưa có trong danh sách vẫn có thể bị từ chối; nhật ký chỉ bắt được lỗi đã có luật.
- Nhiều chỗ làm đúng được mà không cần hiểu tiếng Anh: mũi tên, nghĩa hiện sẵn, trắc nghiệm.
- Trò đi bộ còn nhiều đoạn đi không có tiếng Anh.
- Trên phone, bảng việc vẫn có lúc che tên vòng đáp án hoặc tên cư dân.
- Xu chỉ mua đồ trang trí, nên về lâu dài có thể thiếu mục tiêu.
- Một lần Người đưa lời tụt từ 2/3 về 1/3 sau khi tải lại trang; bốn lần thử sau không lặp lại, chưa rõ nguyên nhân.
- Chưa đo FPS trên điện thoại; nội dung tiếng Anh chưa có giáo viên duyệt.

## Việc nên làm tiếp
1. **Cho người thật chơi**, ít nhất năm người mất gốc trên điện thoại của họ. Đây là việc duy nhất trả lời được liệu game có dễ hiểu và đáng quay lại không. Có sẵn [PLAYTEST_GUIDE.md](PLAYTEST_GUIDE.md).
2. Ở câu tự gõ, khi máy không chắc thì hỏi lại người chơi thay vì chấm sai.
3. Cho Tháp Sương thêm hành động thay vì chỉ trắc nghiệm.
