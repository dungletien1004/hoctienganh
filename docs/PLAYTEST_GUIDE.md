# Hướng dẫn chạy một buổi chơi thử với người thật

Soạn ngày 2026-12-23 cho chủ dự án. Đây là việc 10 trong `PLAYTEST_REPORT.md`; chưa buổi nào được chạy. Các câu hỏi bên dưới lấy từ những điều lượt giả lập (`PLAYTEST_SIMULATED.md`) chỉ đoán được.

## Cần chuẩn bị
- 5 người mất gốc và 2 người khoảng B2. Mỗi người 30 phút chơi và 10 phút hỏi.
- Bản chạy tại chỗ, không cần deploy. Trên máy tính: `npm run build` rồi `npm run preview`. **Trên điện thoại cùng Wi-Fi: `npm run phone`**, rồi mở địa chỉ ở dòng "Network" mà lệnh in ra (dạng `http://192.168.x.x:4173`). Windows có thể hỏi cho phép Node qua tường lửa: chỉ chọn mạng riêng, và tắt lệnh khi xong buổi. Lệnh này chưa được thử với điện thoại thật.
- Mở qua địa chỉ như vậy thì micro và chơi ngoại tuyến **không chạy** (trình duyệt đòi https); phần còn lại chạy bình thường. Muốn thử micro thì chơi ngay trên máy tính.
- Bật tiếng. Người chơi nói ra điều mình nghĩ trong lúc chơi.
- Một người ngồi cạnh chỉ ghi, không chỉ dẫn. Khi họ kẹt, đợi 30 giây rồi mới hỏi "bạn đang định làm gì?".
- Sau buổi, xin file lưu: ⚙️ Cài đặt → xuất file lưu. Trong đó có số từ, số lỗi và mức trình độ.

## Ghi lại trong lúc chơi (mốc thời gian + một dòng)
| Mốc | Ghi gì |
|---|---|
| Phút 0–2 | Họ có biết phải làm gì đầu tiên không? Mất bao lâu để đi được? |
| Lần đầu đánh thức từ ngoài đảo | Họ có thấy vật đang nhún nhảy không? Có hiểu phải đi tới để "gặp" không? Có thấy mất công đi không? |
| Bảng báo "cao hơn mức của bạn" | Họ đọc hay bấm qua? Chọn luyện trước hay làm luôn? |
| Mỗi lần sai | Họ đọc lời giải thích hay bấm tiếp ngay? |
| Bước sắp xếp thứ tự | Họ đọc từng câu hay bấm thử? |
| Biển hiệu | Họ có để ý không? Sửa sai thì có quay lại không? |
| Lần đầu thở dài, nhìn điện thoại, hỏi "còn lâu không" | Phút thứ mấy, đang ở màn nào |
| Câu hỏi bật micro | Họ có đọc không? Bật hay không, vì sao? |
| Lúc dừng | Tự dừng hay hết giờ? Đang làm gì? |

## Hỏi sau khi chơi
1. Kể lại bằng lời của bạn: trò này bắt bạn làm gì?
2. Lúc nào thấy vui nhất? Lúc nào thấy chán nhất?
3. Bạn có thấy mình tiến bộ không? Nhờ đâu mà biết? (Xem họ có nhắc tới số từ 📚 hay mức 🎓 không.)
4. Có lúc nào thấy bị "hạ" hay bị chê không?
5. Nói ba từ tiếng Anh bạn nhớ được từ buổi này. (Ghi lại, hỏi lại sau một ngày nếu được.)
6. Mai bạn có mở lại không? Mở thì sẽ làm gì đầu tiên?
7. Riêng người B2: phần nào quá dễ? Cái kết của câu chuyện có nghĩa gì với bạn không?

## Sau buổi
- Ghi kết quả vào một file mới trong `docs/`, tách rõ: điều quan sát được, lời người chơi nói, và suy diễn của người ghi.
- So với `PLAYTEST_SIMULATED.md`: suy đoán nào đúng, suy đoán nào sai. Sai thì sửa cả script giả lập.
