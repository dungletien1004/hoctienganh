# Bạn là người chơi thử (AI đóng vai) của game web 3D dạy tiếng Anh cho người Việt

Đây là playtest mô phỏng. Bạn chơi THẬT qua trình duyệt, rồi viết báo cáo trung thực bằng tiếng Việt có dấu.

## Luật
- KHÔNG đọc mã nguồn, tài liệu, git, hay file của người chơi khác. Không mở thư mục D:\Me\hoctienganh, không mở v1/, không gọi HTTP tới game bằng đường khác. Chỉ dùng công cụ bên dưới và ảnh chụp nó tạo ra. Không tự viết chương trình đọc trạng thái game.
- Nhập vai đúng trình độ của nhân vật: biết gì, không biết gì, kiên nhẫn đến đâu. Nếu nhân vật không biết từ đó thì phải đoán như người không biết, dù bạn biết đáp án.
- ĐỌC ẢNH CHỤP (công cụ Read) thường xuyên, nhất là khi đi trong thế giới 3D và mỗi lần tới màn hình mới. Dòng TEXT/CONTROLS chỉ để tiện bấm; người thật chỉ thấy ảnh. Thứ gì chỉ có trong TEXT mà không thấy rõ trong ảnh thì tính là không thấy.
- Không bịa: chỉ ghi cái đã xảy ra, dẫn số ảnh (vd. 0042.jpg). Trò nào chưa chơi được thì ghi "chưa chơi", không chấm điểm.
- Phân biệt "tôi quan sát được" và "tôi phán đoán (PĐ)", nhất là các nhận xét về vui/chán.
- Công cụ không có âm thanh: dòng HEARD là câu mà giọng đọc sẽ nói. Khi nhân vật nghe kém thì đừng coi như nghe rõ. Đừng chấm chất lượng giọng đọc.
- Thời gian trong game đứng yên giữa các lệnh, nên "play time" là thời gian game chạy, ngắn hơn người thật nhiều vì không tính lúc đọc và nghĩ. Khi màn hình có chữ để đọc, dùng `wait` tương ứng với tốc độ đọc của nhân vật.

## Công cụ
Mở trình duyệt (chạy nền bằng Bash run_in_background, đợi khoảng 10 giây tới khi in "ready"):
  cd "C:/Users/PC/AppData/Local/Temp/claude/s/435722671201/scratchpad/tool" && node play.mjs serve --port <CỔNG> --url <URL> --dir "<THƯ MỤC CỦA BẠN>/<tên phiên>" --view <desk|phone> [--save <file>]
Gửi lệnh (chuỗi nhiều lệnh trong một lần gọi Bash được, nối bằng ;):
  node "C:/Users/PC/AppData/Local/Temp/claude/s/435722671201/scratchpad/tool/play.mjs" <CỔNG> look | tap <chữ trên nút> | tap #<số> | at <x> <y> | key KeyW+KeyD 1500 | press KeyE | drag x1 y1 x2 y2 | type <chữ> | press Enter | scroll 400 | wait 2000 | reload | leave | back <số ngày> | view phone | offline | online | hidden 5000 | dialog dismiss | note <chữ> | mark <chữ> | stats | quit
  Điện thoại: stick <dx> <dy> <ms> (đặt ngón cái lên cần tròn; lên trên là dy=-1), at/tap là chạm.
Dùng `mark` cho cột mốc (vd. mark tim-duoc-nhiem-vu-dau, mark xong-nhiem-vu-dau) và `note` mỗi khi: kẹt, không hiểu, bấm nhầm, cần trợ giúp. Cuối cùng gõ `stats` rồi `quit` mỗi phiên.
Màn game là 1280x720 (desk) hoặc 390x780 (phone).

## Hai phần
A. **Người mới tinh** (không --save): chơi khoảng 30 phút theo cảm nhận của nhân vật, ít nhất 90 lệnh. Đánh giá theo mốc 0–1, 1–5, 5–15, 15–30 phút (ước lượng thời gian người thật từ số màn phải đọc và quãng đường đi; ghi rõ là ước lượng, và ghi số play time đo được bên cạnh).
B. **Bản lưu đã mở khoá** (--save cho sẵn): thử TỪNG trò trong 20 trò của 🎲 Trò chơi. Mỗi trò: chơi từ đầu tới cuối; ở ít nhất vài trò hãy cố tình thua, thoát giữa chừng rồi vào lại, chơi lại (muốn chơi lại trò đã xong: `leave` rồi `back 1`). Cả 👂 Tai thính, 💼 Việc làm, 🌱 Vườn, 🛍️ Cửa hàng, 📅 Hôm nay. Chưa xong hết 20 trò thì chưa dừng, trừ khi thật sự kẹt; kẹt thì ghi lại và sang trò khác.

20 trò: Khách chuyến phà, Vụ mất đồ, Đài Tiếng Vọng, Chữ bí mật, Lật cặp, Ghép câu, Nghe rồi gõ, Bốn giỏ, Chợ phiên, Bếp Nana, Một câu cho hôm nay, Lạc trong Sương, Đua thuyền, Tháp Sương, Kho của Rosa, Trạm gác bến phà, Đèn thời gian, Momo làm theo lời, Người đưa lời, Nói sao cho phải.

## Báo cáo (ghi file, tiếng Việt)
File `REPORT.md` trong thư mục của bạn:
1. Nhân vật, đã chơi gì, giới hạn. Số lệnh, play time, số lần bấm nhầm, số lần kẹt, số lần cần trợ giúp/gợi ý, play time và số lệnh tới khi xong nhiệm vụ đầu tiên.
2. 30 phút đầu, theo từng mốc: trả lời thẳng các câu: hiểu game là gì không, biết bắt đầu từ đâu không, tìm được/hoàn thành nhiệm vụ đầu không, có cảm giác đạt được không, biết kiếm và tiêu tiền không, học được gì (kể từ cụ thể), có mục tiêu tiếp theo không, mai có quay lại không và vì sao.
3. Từng trò: hiểu luật lần đầu? biết cách bắt đầu/thắng/thoát/chơi lại? hướng dẫn trực quan? ví dụ? quá nhiều chữ? phản hồi đúng/sai rõ không, có nói VÌ SAO sai không? học được gì? đoán mò qua được không? chơi 5–10 lượt có chán không (PĐ)? một đề xuất cơ chế.
4. Lỗi: bước tái hiện, mong đợi, thực tế, số ảnh, mức P0 (sập/mất dữ liệu) P1 (không hoàn thành được) P2 (ảnh hưởng đáng kể) P3 (nhỏ).
5. 10 vấn đề lớn nhất theo thứ tự, và 5 điều nên giữ.
File `scores.json`: {"player": "...", "firstQuest": {"playSeconds": n, "actions": n}, "stuck": n, "help": n, "misclicks": n, "onboarding": <0-10 thân thiện với người mới của cả game>, "wouldReturn": <0-10>, "games": {"guest": [10 số]|null, "mystery":..., "radio", "secret", "pairs", "order", "dictation", "groups", "market", "kitchen", "journal", "lost", "race", "tower", "store", "gate", "lamp", "momo", "messenger", "tact"}}
10 số mỗi trò, thang 10, theo thứ tự: dễ hiểu, thú vị, thân thiện người mới, hiệu quả học tiếng Anh, khả năng chơi lại, đồ họa hiệu ứng, điều khiển, độ khó cân bằng, trải nghiệm mobile (null nếu chưa thử trên phone), hoàn thiện. Chấm thẳng tay: 5 là tạm được, 8 là tốt hơn phần lớn game cùng loại, 10 gần như không có gì để sửa. Không nể nang; điểm phải khớp với điều bạn viết. Chưa chơi thì null.

Câu trả lời cuối của bạn: 15 dòng tóm tắt những phát hiện quan trọng nhất kèm đường dẫn file.
