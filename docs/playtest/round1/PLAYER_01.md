# PLAYER 01: người Việt mất gốc tiếng Anh (Pre-A1, khoảng 40 tuổi)

> Playtest mô phỏng: AI đóng vai, không phải phản hồi của người dùng thật.
> "PĐ" là phán đoán. Phần còn lại là điều tôi quan sát được, kèm số ảnh.
> Ảnh nằm trong `<phiên>/shots/`. Ví dụ `a-desk 0010` là `a-desk/shots/0010.jpg`.

## 1. Nhân vật, đã chơi gì, giới hạn

"Hoa" chỉ chắc khoảng 20 từ tiếng Anh, chưa từng chơi game 3D, không biết WASD hay ý nghĩa dấu ❗. Hoa đọc chậm và ngại bấm nhầm.

| Phiên | Nội dung | Số lệnh | Play time |
|---|---|---|---|
| a-desk | Người mới tinh, máy tính | 374 | 802 giây |
| a-phone | Người mới thứ hai, điện thoại | 53 | 114 giây |
| b-desk | Bản lưu Pre-A1, máy tính | 969 | 1382 giây |
| b-phone | Bản lưu Pre-A1, điện thoại | 510 | 665 giây |

Số liệu phần A trên máy tính:

| Chỉ số | Giá trị |
|---|---|
| Xong nhiệm vụ đầu | 228 giây play time, 99 lệnh (người thật ước lượng 8–12 phút) |
| Số lần kẹt | 4: tìm ❗, tìm thuyền, thuyền thật không được nhận, hộp thật không được nhận |
| Số lần nhờ trợ giúp | 15: Bản đồ 2, Gợi ý 3, Chữ 5, Bảng 2, Chưa nhớ 2, Dịch 1. Có 6 lần trước khi xong nhiệm vụ đầu |
| Số lần bấm nhầm | 3: chọn lá thư thay vì thuyền, vào nhầm Đua thuyền, chạy tới cái hộp treo |
| Nhiệm vụ đầu trên điện thoại | 105 giây, 47 lệnh, nhưng tôi đã biết đường nên **không** phải số liệu người mới |

Giới hạn:
- Phiên máy tính đầu tiên hỏng do lỗi công cụ và đã bỏ (`a-desk-hong`). Tôi đã thấy trước vài màn đầu, nên lần chơi này không còn hoàn toàn là "lần đầu".
- Không có âm thanh thật, nên tôi không nhận xét chất lượng giọng đọc.
- Cả 20 trò đều đã chơi tới màn kết thúc. Chợ phiên chơi trọn ở a-desk và b-phone, không chơi ở b-desk. Đua thuyền, Lạc trong Sương, Đài Tiếng Vọng, Người đưa lời chỉ chơi trọn trên điện thoại.
- Trên điện thoại, 6 trò tôi chỉ mở và xem bố cục hoặc bấm qua: Ghép câu, Nghe rồi gõ, Kho của Rosa, Trạm gác, Đèn thời gian, Một câu cho hôm nay. Lật cặp chỉ mở. Khách chuyến phà chỉ chơi tới lúc gặp khách. Bếp Nana và Vụ mất đồ chưa chơi trên điện thoại. Các trò này để `null` ở cột mobile.
- Ở Ghép câu, từ câu 2 tôi phải dùng hiểu biết của mình để qua. Hoa sẽ không làm được các câu đó.
- "Chơi lại" bằng `leave` rồi `back 1` chỉ thử với Trạm gác (chuyến 1). Tai thính chơi 1 câu, Việc làm chơi 1 khách. Vườn, Hôm nay, Sổ tay chỉ mở xem. Tôi chưa bấm nút ❔ trong trò.

## 2. 30 phút đầu (mốc là ước lượng thời gian người thật)

### 0–1 phút (play time khoảng 0–20 giây)
- **Hiểu game là gì?** Một phần: "Sương lấy mất lời nói, trả lại bằng tiếng Anh". Dòng "Bật loa để nghe" gần như chìm vào nền (a-desk 0001).
- **Biết bắt đầu từ đâu?** Có. Mỗi màn chỉ có một nút cam lớn, và có lựa chọn "Mình mới bắt đầu".

### 1–5 phút (play time khoảng 20–80 giây)
- **Biết đi đâu?** Không. Game bảo "Đến chỗ dấu ❗ nhé!" nhưng trong cảnh không có dấu ❗ hay mũi tên nào (a-desk 0010). Captain Marlo đứng **sau lưng**, ngoài khung hình. Dòng chỉ dẫn tự biến mất (0011).
- Đường mòn dẫn mắt đi thẳng, đúng vào tấm biển "Please closes the door." với ba câu toàn tiếng Anh. Khi sai, game giải thích "Câu yêu cầu dùng động từ nguyên mẫu": thuật ngữ, không có nghĩa của câu (0017).
- **Điểm bỏ cuộc số 1:** chưa gặp ai đã bị hỏi ngữ pháp và không biết đi đâu. Hoa ngoài đời rất dễ tắt ở đây (PĐ).

### 5–15 phút (play time khoảng 80–320 giây)
- **Hoàn thành nhiệm vụ đầu?** Có, nhờ Bản đồ và nút "Bảng".
- Phần hội thoại Hello/Goodbye rất vừa sức. Chọn sai được giải thích ngay (0035).
- "Go to the boat": không thấy thuyền, bấm Gợi ý hai lần chỉ nhận lại y nguyên câu đã có (0042, 0044).
- **Điểm bỏ cuộc số 2:** "Nghe rồi tới đúng vật: boat". Tôi đứng **trên con thuyền đỏ thật** mà game không nhận, chỉ mời "Đua thuyền" (0060). Vật được tính là tượng thuyền xám ở tận bãi cát xa (a-phone 0033).
- **Có cảm giác đạt được không?** Có: pháo giấy, 22 xu, "Cháu là Người Giữ Chữ". Nhưng ngay lúc đó hiện "Đúng ngay 0/1 bước · +0 🪙. Đọc chậm lại một chút…" và một việc mới "Get the big box" với từ chưa học (0089). Vui vừa tới đã bị chê và bị giục.

### 15–30 phút (play time khoảng 320–802 giây)
- **Học được gì?** hello, goodbye, boat, red, blue, yellow, green, box, apple, banana; mẫu "The sea is blue". Nhớ lờ mờ: orange, cake, bread, seven, ten.
- **Học được từ lỗi sai?** Có. boat và green sai lần đầu, được hỏi lại, lần sau đúng (0082, 0159).
- **Điểm bỏ cuộc số 3:** sau 6 từ là bảng am/is/are cho 7 đại từ, ví dụ không có nghĩa tiếng Việt (0169).
- **Kiếm và tiêu tiền?** Biết cả hai. Mua mũ xanh 40 xu và thấy đội ngay (0292).
- **Có mục tiêu tiếp theo?** Có: "Suri cần bạn" và Làng cần thêm từ.
- **Mai có quay lại?** 6/10. Có nếu vượt qua 5 phút đầu, vì phần thưởng nhỏ và ôn 5 từ khá dễ chịu. Không nếu lại gặp cảnh "bảo đi mà không thấy đích".

## 3. Từng trò

Luật chung:
- Thẻ "Cách chơi" trước lần đầu (🎯 rồi 3 bước) ngắn và rõ ở hầu hết các trò.
- Đa số trò chỉ chơi một lần mỗi ngày. Màn kết thúc chỉ có "Trò khác". Chỉ Đua thuyền và Tháp Sương có nút chơi lại.
- Thua vẫn hiện 🎉 và phần lớn vẫn được +15 xu, kể cả "🎉 Đúng 0/5 câu" (Nghe rồi gõ).
- Bấm ✕ thoát ngay, không hỏi lại.

| Trò | Hiểu luật lần đầu | Đúng/sai, có nói VÌ SAO | Đoán mò qua được? | 5–10 lượt (PĐ) | Đề xuất cơ chế |
|---|---|---|---|---|---|
| **Khách chuyến phà** | Có, song ngữ cả câu hỏi lẫn đáp án (b-desk 0656) | Rất tốt: khách tự nói lý do "I can't drink that now. I am hungry." | Được, vì có tiếng Việt đầy đủ | Ổn nếu đổi khách | Giấu tiếng Việt của đáp án, chỉ hiện khi chọn sai |
| **Vụ mất đồ** | Một phần; 6 cái tên lạ, không ai nói họ ở đâu | Sai có nhắc manh mối, nhưng manh mối toàn tiếng Anh | Khó, đi lại nhiều | Mệt | Ghi khu vực cạnh tên; manh mối có nút Dịch |
| **Đài Tiếng Vọng** | Có | Ít phản hồi, chỉ "Đúng rồi" | Được | Tạm, chỉ 2 việc | Cho một việc sai thứ tự để người chơi tự sửa |
| **Chữ bí mật** | Có, có chú giải màu | Tô màu tốt; 3 lượt cuối cho nghĩa | Khó | Ổn | Bảng chữ cái đã loại; không trừ lượt khi gõ chuỗi vô nghĩa như "xyz" |
| **Lật cặp** | Có ngay | Rõ | Có, nhờ trí nhớ | Chán dần | Cuối ván cho nghe lại 6 cặp; giữ thẻ sai lâu hơn |
| **Ghép câu** | Có | Kém: "Chưa đúng thứ tự", xoá hết, không chỉ sai chỗ nào | Không | Bỏ | Khoá các từ đã đúng chỗ; xếp câu ngắn trước |
| **Nghe rồi gõ** | Có | Hiện câu đúng và nghĩa, không chỉ chữ nào sai, chỉ một lần thử | Không | Bỏ | Mức Pre-A1: nghe và điền một từ còn thiếu |
| **Bốn giỏ** | Có, có ví dụ cat/dog | Rất tốt: sai 1 hiện nghĩa, sai 2 hiện tên nhóm | Dễ sau lần sai đầu | Ổn | Cho xem tranh khi giữ lâu |
| **Chợ phiên** | Có | Chọn nhầm món: "Đó là bread (bánh mì)" (a-desk 0236). Nghe nhầm giá: chỉ "Nghe lại nhé", không nói số vừa chọn đọc thế nào | Giá có 3 nút, bấm tới khi đúng | Vui nhất trong nhóm ngồi tại chỗ | Sai giá thì đọc "nine = 9, seven = 7"; dịch các nút |
| **Bếp Nana** | Có, có nút Chữ | Vừa: "Chưa đến việc đó" | Phần nấu có thể thử lần lượt | Tạm | Bấm bước nào đọc động từ tiếng Anh của bước đó |
| **Một câu cho hôm nay** | Có | Tốt, đưa câu mẫu | Có | Ngày một lần là vừa | Đọc lại câu hôm qua trước khi viết câu mới |
| **Lạc trong Sương** | Có, nhưng lời tả khó | "Không ai trả lời", không nói gần hay xa | Có 3 mạng | Tạm | Báo "gần hơn / xa hơn" |
| **Đua thuyền** | Có | Xuất sắc: "Đó là: 🐝 bee = con ong", hỏi lại từ sai, cuối ván nghe lại từ trượt | Có: gần như không lái vẫn đúng 6/12 cổng | Không chán | Cổng sai làm chậm rõ hơn, để đoán mò không lãi |
| **Tháp Sương** | Có | Xuất sắc: "Câu vừa sai, thử lại", cuối ván liệt kê từ sai kèm loa | Khó | Ổn | Cho nhân vật leo thật trong cảnh 3D |
| **Kho của Rosa** | Một phần | Có lời giải, nhưng chấm sai một câu hợp lý (lỗi 3) | Một phần | Chán, 3 khuôn câu lặp | Khi "a", món nào đúng loại cũng nhận |
| **Trạm gác bến phà** | Có | Rất tốt: đánh dấu ai bị luật nào giữ lại | Không cần | **Rất chán:** 4 chuyến cùng một luật (lỗi 4) | Mỗi chuyến một luật mới, chuyến cuối ghép 2 luật |
| **Đèn thời gian** | Khó lúc đầu, bấm vài lần thì hiểu | Tốt, gạch mờ câu sai và nói lý do | Có thể dò từng nấc | Ổn | Câu đầu làm mẫu với một câu duy nhất |
| **Momo làm theo lời** | Khó: 15 từ, không có câu mẫu cho tới khi sai | Rất tốt: Momo làm đúng điều sai nên thấy hậu quả (b-desk 0191) | Khó | Ổn | Câu mẫu có sẵn ở việc 1; vẽ giếng đúng là giếng |
| **Người đưa lời** | Thẻ luật gây sợ ("Tom said he was tired"), vào chơi lại vừa sức | Rất tốt: "I want → he wants" | Khó | Mệt vì đi lại | Người gửi và người nhận đứng gần nhau ở mức này |
| **Nói sao cho phải** | Hiểu luật, không hiểu câu | Lời giải tiếng Việt rất hay | Có: tôi chọn câu lịch sự, đủ ý nhất và đúng 4/4 (b-phone 0473) | Tạm | Có nút Dịch từng câu |

Thắng, thua, thoát, vào lại:
- Thua cố ý: Bốn giỏ (4 lần sai), Chữ bí mật, Tháp Sương (hết 5 mạng), Nghe rồi gõ 0/5, Chợ phiên 1/3 món. Tất cả đều nhẹ nhàng, có đáp án.
- Thoát giữa chừng: Đèn thời gian ở câu 3/5, vào lại phải chơi từ câu 1 y hệt.

Tính năng khác:
- 👂 **Tai thính** rất hợp Hoa: nghe chậm, nghe mẫu, giải thích "Đừng bỏ âm cuối" (b-desk 0900).
- 💼 **Việc làm**, phục vụ quán: rất dễ hiểu. Đưa sai món thì khách lắc đầu và game nói họ muốn gì.
- 🌱 **Vườn**: "58 cây khát nước" trên 69 cây gây nản (PĐ).
- 🛍️ **Cửa hàng**: mua và mặc ngay, nhưng tên món không có tiếng Việt.
- 📅 **Hôm nay**: lá thư W. mở dần từng dòng tạo tò mò, có nút Dịch.

## 4. Lỗi

| # | Mức | Lỗi | Tái hiện, mong đợi, thực tế | Ảnh |
|---|---|---|---|---|
| 1 | P2 (gần P1 với người mới) | Người mới không thấy đích đầu tiên | Tạo nhân vật → vào đảo. Mong: thấy ❗ hoặc mũi tên. Thực tế: Marlo sau lưng, không có gì chỉ hướng; dòng chỉ dẫn biến mất | a-desk 0010, 0011, 0027; a-phone 0007 |
| 2 | P2 (gần P1 với người mới) | Vật thật không được nhận | Nhiệm vụ 1 "boat": đứng trên thuyền đỏ → chỉ có nút "Đua thuyền". Nhiệm vụ 2 "box": đứng sát đống hộp → không có nút nào | a-desk 0060, 0136 |
| 3 | P2 | Kho của Rosa chấm sai câu trả lời hợp lý | "I need a ladder" → đưa thang đỏ → "Chưa đúng ý Rosa", lời giải lại là "cái nào cũng được" | b-desk 0075 |
| 4 | P2 | Trạm gác: cả 4 chuyến cùng luật "No hats, please." | Giới thiệu nói "mỗi chuyến có luật riêng". Hôm sau chuyến 1 vẫn luật đó | b-desk 0114, 0130, 0137, 0144, 0944 |
| 5 | P2 | Nội dung quá khó cho Pre-A1 | Ghép câu: "Water shoots up from the fountain in the square", "The miller grinds wheat into flour". Nghe rồi gõ câu 1: "A long orange carrot grows under the ground" | b-desk 0456, 0540; b-phone 0282 |
| 6 | P2 | "Theo mũi tên" / "Chỉ đường" mà không thấy mũi tên khi đích ngoài khung | Bếp Nana, Đài Tiếng Vọng: bấm Chỉ đường → nút biến mất, màn hình không có gì chỉ hướng | b-desk 0739; b-phone 0107 |
| 7 | P2 | Bảng nhiệm vụ che đích | Góc trái che Nana, quả táo, dấu ❗. Bấm vào bảng thì không đi. Trên điện thoại bảng che gần hết phần trước mặt nhân vật | b-desk 0742, 0754; b-phone 0076, 0138 |
| 8 | P2 | Chữ tràn khỏi ô trong Ghép câu của nhiệm vụ Grey Boxes | "SMALL" đè lên ô bên cạnh, "BOX" chỉ còn "BO" | a-desk 0182, 0184 |
| 9 | P2 | Nút đi tiếp nằm dưới mép | Phá án "The grey letter" ở 1280x720, bấm Dịch rồi trả lời đúng → không thấy "Hoàn thành", phải cuộn | a-desk 0211, 0214 |
| 10 | P2 | Thiếu tiếng Việt ở câu bắt buộc phải hiểu | Vụ mất đồ ("The thief has a map."), Nói sao cho phải, các nút Chợ phiên. Đặt "Hỗ trợ tiếng Việt: Luôn hiện" thì Nói sao cho phải **vẫn** không có tiếng Việt | b-desk 0575, 0820, 0843; b-phone 0454, 0461 |
| 11 | P2 | Gợi ý vô dụng | "Go to the boat": bấm Gợi ý → lặp y nguyên bản dịch đã hiện | a-desk 0042, 0044 |
| 12 | P2 | Chạy vào vòng sai không có lời báo | Vòng "yellow", "black": vòng biến mất, chỗ đổi, không có chữ. Bấm "Chưa nhớ" cũng chỉ mất nút. Câu ngữ pháp "It ___ a boat" thì lại có giải thích | a-desk 0110, 0117, 0118; có giải thích: 0174 |
| 13 | P2 | Đốm Sương chen ngang giữa trò | Bếp Nana 2 lần, Người đưa lời 2 lần, đúng lúc đang phải nhớ câu | b-desk 0746, 0757; b-phone 0174, 0200 |
| 14 | P3 | Số từ 📚 tăng khi trả lời sai hoặc bấm "Chưa nhớ" | 2→3, rồi 3→4 | a-desk 0110, 0117 |
| 15 | P3 | Vật trang trí che nhân vật và NPC | Con cá gỗ và xà cổng che Marlo; hộp treo che đầu nhân vật; nhà che mất nhân vật | a-phone 0012, 0018; a-desk 0134; b-phone 0161 |
| 16 | P3 | Nhân vật kẹt sau cột khi chạm để đi | Chạm tới Pip, bị cột chặn, đứng yên | b-phone 0208, 0212 |
| 17 | P3 | Mũi tên vàng lệch chỗ NPC đang đứng | Mũi tên ở bên trái, Marlo đứng bên phải | b-phone 0194 |
| 18 | P3 | Bốn giỏ: từ dính nghĩa ("bluemàu xanh dương"); "desk" không có nghĩa | Chọn sai một lần | b-desk 0022; b-phone 0351 |
| 19 | P3 | Ghép câu bảo "Chạm một từ để gỡ ra" khi các từ đã bị xoá hết | Xếp sai lần 1 | b-desk 0416 |
| 20 | P3 | "a leaf-green vest" có hình áo cam | Mở Cửa hàng | a-desk 0288 |
| 21 | P3 | "Số ngày đã ghé" lệch nhau | Góc trò chơi ghi 0, thanh trên ghi 4 | b-desk 0004, 0650 |
| 22 | P3 | Giếng ("well") vẽ bằng cái xô | Momo làm theo lời | b-desk 0158 |

Không gặp P0. Không gặp P1 theo nghĩa không thể hoàn thành: chỗ nào cũng có đường vòng, nhưng người mới khó tự tìm ra.

## 5. Mười vấn đề lớn nhất
1. Phút đầu tiên không thấy đích: NPC đầu tiên đứng sau lưng, không có mũi tên (lỗi 1).
2. Thuyền thật, hộp thật không được tính. Game dạy đúng từ rồi phủ nhận điều người học thấy (lỗi 2).
3. Tấm biển ngữ pháp chặn ngay trên đường đi, trước cả lời chào.
4. Ghép câu và Nghe rồi gõ lấy câu quá khó cho Pre-A1 (lỗi 5).
5. Thiếu tiếng Việt ở chỗ bắt buộc phải hiểu, và cài đặt "Luôn hiện" không có tác dụng ở Nói sao cho phải (lỗi 10).
6. "Chỉ đường" và "Gợi ý" không giúp được gì đúng lúc cần nhất (lỗi 6, 11).
7. Bảng nhiệm vụ che đích, nặng nhất trên điện thoại (lỗi 7).
8. Bảng am/is/are cho 7 đại từ sau 6 từ vựng, ví dụ không dịch.
9. Vừa xong việc đã bị dồn: chê "0/1 bước", thêm việc mới, thêm Đốm Sương.
10. Trạm gác lặp một luật 4 lần; Kho của Rosa chấm sai câu hợp lý (lỗi 3, 4).

Ba trò gợi ý hôm đầu cho người Pre-A1 là Người đưa lời, Chợ phiên, Đua thuyền. Thẻ luật của Người đưa lời dùng ví dụ "Tom said he was tired" làm Hoa đóng luôn (a-desk 0227).

## 6. Năm điều nên giữ
1. Lỗi sai được hỏi lại ngay sau đó, và nói rõ nghĩa: nhiệm vụ, Tháp Sương, Đua thuyền.
2. Màn kết thúc của Đua thuyền và Tháp Sương: danh sách từ đã trượt kèm loa và nút chơi lại.
3. Hậu quả nhìn thấy được thay cho chữ "sai": Momo đặt nhầm chỗ, khách Carlos từ chối kèm lý do, khách ở quán lắc đầu.
4. Trợ giúp tăng dần khi sai: Bốn giỏ, Chữ bí mật; nút "Bảng" luôn là lối thoát.
5. Mặc cả ở Chợ phiên, và bản đồ bấm để tới thẳng một khu.
