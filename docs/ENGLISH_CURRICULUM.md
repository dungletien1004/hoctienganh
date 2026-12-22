# Echo Isle: chương trình tiếng Anh

## Lộ trình CEFR

| Cấp | Khu vực | Người học làm được gì (mục tiêu) | Ngữ pháp trọng tâm | Từ | Câu ngữ pháp | Nhiệm vụ chính / phụ |
|---|---|---|---|---|---|---|
| PreA1 | Harbor | Chào hỏi, đếm, gọi tên màu và đồ vật, theo chỉ dẫn một bước | be, a/an, số nhiều, my/your, in/on/under | 72 | 22 | 3 / 1 |
| A1 | Village, Farm | Gọi món, nói về gia đình và thói quen | hiện tại đơn và tiếp diễn, there is/are, can, some/any | 90 | 28 | 3 / 2 |
| A2 | Farm, Forest | Kể việc đã qua, hỏi đường, so sánh | quá khứ đơn và tiếp diễn, so sánh, going to/will, must/should | 70 | 25 | 2 / 2 |
| B1 | Forest, Town | Sắp xếp sự việc, viết báo cáo ngắn, suy đoán | hiện tại hoàn thành, quá khứ hoàn thành, bị động, mệnh đề quan hệ | 54 | 22 | 2 / 2 |
| B2 | Town | Lập luận, đề xuất, nói về điều đã không xảy ra | điều kiện loại 3 và hỗn hợp, wish, causative | 37 | 18 | 2 / 1 |
| C1 | Lighthouse | Đọc ẩn ý, phản hồi khéo léo | đảo ngữ, câu chẻ, giả định cách, mệnh đề phân từ | 27 | 16 | 1 / 1 |
| C2 | Lighthouse | Nắm sắc thái, văn phong, thành ngữ | đảo ngữ nhấn mạnh, fronting, ellipsis, register | 16 | 12 | 1 / 0 |

Tổng: 366 từ và cụm từ (86 từ gắn với vật thể trong thế giới 3D), 143 câu ngữ pháp, 10 nhân vật, 23 nhiệm vụ.

## Phương pháp

- **Học theo ngữ cảnh:** từ mới gắn với vật, người và nhiệm vụ. Khôi phục màu là phản hồi trực quan khi dùng đúng tiếng Anh.
- **Đầu vào dễ hiểu:** tiếng Việt đi kèm lời thoại. Khi lên cấp nên giảm dần (ẩn bản dịch, bấm mới hiện).
- **Phản hồi ngay:** mỗi câu ngữ pháp có giải thích tiếng Việt và tiếng Anh (dành cho B2 trở lên).
- **Làm theo nhiệm vụ:** bán hàng, tìm chỗ, xếp thứ tự, phá án, viết. Người học dùng tiếng Anh để đạt một mục đích.
- **Ôn ngắt quãng:** `id` của từ cố định để lưu lịch ôn (dự án có thư viện `ts-fsrs`). Việc lên lịch thuộc phần engine, không thuộc nội dung.

## Độ phủ thật và giới hạn

Đây là một bản lát cắt chạy xuyên từ PreA1 đến C2, **chưa phải giáo trình đủ để đạt bất kỳ cấp nào**.

- **Từ vựng rất mỏng so với CEFR.** 366 mục chỉ là phần nhỏ. Các ước lượng thường gặp cho C2 lên tới nhiều nghìn họ từ.
- **Cấp độ gán theo đánh giá của người soạn**, chưa đối chiếu với English Vocabulary Profile hay English Grammar Profile.
- **Ngữ pháp:** đa số điểm chỉ có 1 đến 3 câu, đủ để giới thiệu, chưa đủ để thành thạo.
- **Nhiệm vụ ở cấp cao rất ít:** C1 có 2, C2 có 1.
- **Nghe và nói:** phụ thuộc engine (đọc thành tiếng, nhận giọng). Nội dung chưa có bài kiểm tra phát âm hay file ghi âm.
- **Viết:** chỉ kiểm tra cụm bắt buộc và số từ, không chấm ngữ pháp hay ý nghĩa. Không nên hiện "đúng" như thể đã được chấm.
- **Đọc:** văn bản ngắn (vài câu), chưa có đọc dài.
- **Chưa thử với người học thật**, kể cả mục tiêu hoàn thành `q_arrival` trong 2 phút.

## Hướng mở rộng

1. Thêm từ và câu ngữ pháp, ưu tiên A1 đến B1; mỗi điểm ngữ pháp ít nhất 6 câu.
2. Đối chiếu cấp độ với hai hồ sơ CEFR nêu trên.
3. Thêm nhiệm vụ B2 đến C2 với bài đọc dài hơn.

Kiểm tra tính nhất quán của nội dung: `npx vitest run tests/content.test.ts`.
