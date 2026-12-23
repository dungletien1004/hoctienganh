# Báo cáo Player 02: người chơi phổ thông (A2–B1, dùng điện thoại)

Đây là playtest mô phỏng do AI đóng vai, không phải phản hồi của người thật.
"PĐ" = phán đoán. Ảnh `A/xxxx.jpg` và `B/xxxx.jpg` nằm ở `player2/A/shots` và `player2/B/shots`.

## 1. Đã chơi gì và giới hạn

Nhân vật: 26 tuổi, tiếng Anh A2–B1, quen game điện thoại nhẹ, mỗi phiên 15–30 phút.

| | Phần A (người mới) | Phần B (bản lưu A2) |
|---|---|---|
| Số lệnh | 387 | 1459 |
| Play time | 575 s | 1622 s |
| Màn hình | phone, cuối phiên đổi sang desk | phone |

- **Nhiệm vụ đầu tiên**: xong ở lệnh 139, play time 221 s. Ước lượng người thật khoảng 8–10 phút, tính cả bài kiểm tra 12 câu.
- **Kẹt: 8 lần.** A: tượng chắn giữa vòng đáp án; không thấy "vật nhún nhảy" thứ 3. B: potato/cow; đứng sai chỗ ở hải đăng; đứng sai chỗ cạnh cây táo; "Tới đó" dừng xa người cần gặp 3 lần.
- **Bấm nhầm: 4 lần, đều do game chỉ sai.** 2 lần theo lời vẹt đã cũ, 2 lần nút "Chạm vật này" chọn con bò.
- **Cần trợ giúp hoặc gợi ý: 12 lần.** 7 lần Chỉ đường, 2 lần xem chữ, còn lại là Chưa nhớ, Không biết và Bảng.
- **20 trò**: đều chơi tới màn kết quả ít nhất một lần.
  - Cố tình thua: Chợ phiên, Bốn giỏ, Chữ bí mật, Nói sao cho phải, Lạc trong Sương, Đua thuyền (thả tay lái).
  - Thoát giữa chừng: Trạm gác, Người đưa lời.
  - Chơi từ 2 ván: Chợ phiên, Bốn giỏ, Chữ bí mật, Nhật ký, Nói sao cho phải, Lạc trong Sương, Lật cặp, Trạm gác, Đua thuyền. Chưa trò nào đủ 5–10 lượt, nên mọi nhận xét về độ nhàm là PĐ.
- **Chưa thử hết**: Vườn (chỉ xem 1 từ mới), Việc làm (chỉ thử "Đặt vào đâu?" rồi bỏ ca), Sương Chúa (chỉ xem màn mở đầu), nhiệm vụ 2 (dừng ở bước Ghép câu cuối), bấm nốt chuyến 4 của ván Khó ở Trạm gác.
- **Giới hạn công cụ**: không có âm thanh, tôi đọc dòng HEARD nên phần nghe dễ hơn thật. Lệnh `stick` không dùng được khi đua thuyền, tôi lái bằng phím trên màn hình phone, nên điểm điều khiển mobile của trò này là PĐ. Tôi đọc nhãn chữ của ảnh nhỏ trong Đèn thời gian khi vặn từng nấc.

## 2. Ba mươi phút đầu

Mốc giờ người thật là ước lượng.

| Mốc | Play time | Chuyện xảy ra |
|---|---|---|
| 0–1 phút | 0–10 s | Màn đầu một nút to, một câu cốt truyện (A/0001). Hiểu ngay là game học tiếng Anh. Chọn "Biết một ít". |
| 1–5 phút | 10–65 s | 12 câu kiểm tra, ra A2, đúng sức. Sau đó vẹt dạy chạm đất để đi, có vệt vàng và nút "Tới đó" (A/0035, 0039). |
| 5–15 phút | 65–290 s | Xong quán Nana, đặt tên, nhận 50 xu, mua mũ rơm 80 xu và một món trang trí. |
| 15–30 phút | 290–575 s | Đua thuyền 3 sao, Đốm Sương, truyện "Two spoons", nửa đầu nhiệm vụ 2, thoát rồi quay lại hôm sau, thử desk. |

- **Hiểu game là gì?** Có, trong phút đầu.
- **Biết bắt đầu từ đâu?** Có. Vệt vàng và "Tới đó" làm rất tốt.
- **Tìm và làm xong nhiệm vụ đầu?** Có, không cần người ngoài giúp, dù bị lời vẹt cũ làm sai một câu.
- **Có cảm giác đạt được?** Có: vật sống lại màu, màn "Những từ bạn vừa dùng được" (A/0135), mũ đội lên người cả trong trò đua thuyền.
- **Biết kiếm và tiêu tiền?** Có. "Mặc thử trước, ưng thì mới mua" (A/0178) rất tốt.
- **Học được gì?** soup, cheese, juice, sandwich, tea, fountain, bucket, brave, station; *some water*, *Can I have…?*, *a small dog*, First/Then/Next/Finally.
- **Có mục tiêu tiếp theo?** Có, thẻ "Việc tiếp theo" và nhiệm vụ Honey Cake.
- **Mai có quay lại?** Có, khoảng 7/10 (PĐ). Lý do: đua thuyền, thư của "W." mỗi ngày thêm một câu, quà ngày 3 và 7. Lý do ngần ngại: đi lại hay vướng, và nhiều chỗ vẫn là trắc nghiệm.

Quay lại hôm sau (A/0317): lưu đủ xu, đồ và bước nhiệm vụ. Màn chào không nhắc nhiệm vụ đang dở. Sau khi đổi sang desk và mở lại, Đốm Sương chặn đường gần như ngay lập tức dù tôi vừa ôn 5 mục (A/0343).

## 3. Từng trò

Chung cho hầu hết trò:
- Màn luật có mục tiêu, 3 bước, ví dụ và điều kiện thắng. Có nút Dễ / Vừa sức / Khó và nút "Cách chơi".
- Màn cuối có "Nghe lại chỗ đã trượt", nút Chơi lại và Trò khác.
- Trò tại chỗ thoát bằng ✕; tôi thử ở Trạm gác thì vào lại đúng chuyến đang dở. Trò đi bộ thoát bằng "Thôi" thì mất ván.

| Trò | Hiểu luật, hướng dẫn | Phản hồi sai, có nói vì sao? | Học được | Đoán mò qua được? | Lặp 5–10 lượt (PĐ) | Đề xuất |
|---|---|---|---|---|---|---|
| Khách chuyến phà | Rõ, có ví dụ | Rất rõ: khách nói lại, tô "hot" (B/0676) | Would you like…, You can… | Khó, 3 lần lắc đầu bị giảm thưởng | Hơi chán vì khung 3 bước cố định | Khách cũ quay lại, nhớ lần trước |
| Vụ mất đồ | Hiểu, nhưng đoạn chữ của Pip dài, liệt kê 7 người (B/1059) | Rất rõ, đối chiếu lời khai (B/1131) | was/were + -ing, đặt câu hỏi | Được đoán 2 lần trong 4 | Đi bộ nhiều | Có người nói dối để phải suy luận; hiện bảng đã tự lộ đáp án |
| Đài Tiếng Vọng | Rõ; gợi ý nhiều nấc rất hay (B/0727) | Có, nhưng bị sai oan (lỗi 2) | go to X, not Y; instead | Không | Ít chán, bản tin hôm sau khác và có duyên | NPC đáp lại khi mình chào |
| Chữ bí mật | Rõ | Tô màu, còn 3 lượt có nghĩa | Chính tả | Khó | Ít chán | Mở rộng từ điển (lỗi 7) |
| Lật cặp | Rất rõ | Nói nghĩa cả hai thẻ | Nghĩa; mức Khó là từ với câu | Được, không có thua | Chán ở mức vừa, mức Khó đỡ hơn | Lật thẻ thì nghe câu có từ đó |
| Ghép câu | Rõ | Giữ phần đúng, nhưng gợi ý chung chung (B/0509) | Trật tự từ | Có 2 lượt | Khá chán | Kéo để đổi chỗ từ; gợi ý theo lỗi |
| Nghe rồi gõ | Rất rõ | Rất tốt: nghe riêng từ thiếu (B/0389) | chair/share, sheep/ship | Không | Khá chán | Để người trên đảo đọc theo một câu chuyện |
| Bốn giỏ | Rất rõ | "3 từ cùng nhóm, lạc 1 từ" | Nhóm từ | Khó | Ít chán | Tự hoàn thành nhóm cuối |
| Chợ phiên | Khá rõ | Số nghe sai rất tốt (B/0260); phần trả giá gây hiểu lầm (lỗi 5) | Số, How about… | Không | Vừa | Cho trả giá thật nhiều lượt |
| Bếp Nana | Rõ | Rõ | Trình tự, cut/mix/pour | Khó | Chán vì đi lấy đồ xa | Gom nguyên liệu trong một khu |
| Một câu cho hôm nay | Rõ | Gần như không (lỗi 6) | Viết về mình, nhưng không được sửa | Được, câu nào cũng qua | Chán | Bắt lỗi đúng mẫu đang hỏi, ví dụ have to + V |
| Lạc trong Sương | Hiểu, nhưng không biết phải đứng sát tới đâu | Có, kèm "gần/xa" | Nghe tả cảnh, suy luận | Không | Ít chán | Vùng gọi rộng hơn (lỗi 4) |
| Đua thuyền | Rất rõ, có tập lái | Rõ, từ trượt quay lại sau | Cặp từ dễ nhầm | Thả tay chỉ được 5/13, không thưởng | Ít chán nhất | Đua với bóng kỷ lục của mình |
| Tháp Sương | Được, không có ví dụ như trò khác | Có đáp án và giải thích | Ôn hỗn hợp | Chỉ vài tầng | Vừa, vì vẫn là trắc nghiệm | Cho vật giúp sức tạo lối chơi khác nhau |
| Kho của Rosa | Rõ, lượt mẫu a/the rất hay | Rất rõ (B/0229) | a, the, another, the other | Khó | Vừa | Giới thiệu nút "Cái nào cũng được" ở lượt mẫu |
| Trạm gác bến phà | Rất rõ | Xuất sắc, chỉ đúng người sai và luật nào (B/0166) | must, don't have to, unless, neither…nor | Khó | Ít chán, mức Khó thật sự khác | Thêm chế độ hàng người đến liên tục |
| Đèn thời gian | Rất rõ | Xuất sắc (B/0082) | is -ing / going to / quá khứ | Khó | Vừa, cùng vài cảnh lặp lại | Thêm cảnh và câu có before/after |
| Momo làm theo lời | Rất rõ, lượt mẫu tuyệt | Rất rõ, Momo hỏi lại "Which ball?" (B/0027) | Giới từ, câu mệnh lệnh | Không | Ít chán | "apple green" thì gợi ý "green apple" thay vì "không hiểu green" |
| Người đưa lời | Rõ | Rất đúng chỗ: told you not to (B/0894) | Tường thuật | Không | Chán vì chạy qua lại | Một chuyến gom cả 3 lời nhắn |
| Nói sao cho phải | Rất rõ | Xuất sắc, NPC phản ứng và giải thích (B/0639) | Lịch sự | Khó | Vừa; ván 2 là cảnh khác | Ví dụ ở màn luật trùng đúng câu 2 của ván đầu |

Ngoài 20 trò:
- **Tai thính**: rất hợp người Việt, chỉ cách đặt môi (B/1157). Màn cuối chỉ có "3/8 · +3", không cho nghe lại cặp đã sai (B/1173).
- **Việc làm, "Đặt vào đâu?"**: đội đồ trên đầu rất vui, nhưng vòng sai im lặng (lỗi 9).
- **Vườn**: "Hôm nay ôn 5 cây là đủ" không gây áp lực.
- **Hôm nay**: thư của "W." là lý do quay lại tốt nhất.
- **Cửa hàng**: đẹp và rõ. Một buổi chơi dài ở phần B tôi kiếm khoảng 400 xu. Xu chỉ mua đồ trang trí, nên về lâu dài có thể hết mục tiêu (PĐ).

## 4. Lỗi

| # | Mức | Tái hiện | Mong đợi | Thực tế | Ảnh |
|---|---|---|---|---|---|
| 1 | P2 (nặng, gần P1 với người mới) | Trò đi bộ, bấm "Tới đó" tới Suri, Marlo hoặc Nana | Tới nơi, hiện nút Nói chuyện | Dừng cách vài bước, không có nút. Với Suri và Nana bấm lại vẫn đứng yên. Phải tự đi. Gặp 3 lần. | B/0990, 0993, 1065, 1406, 1409 |
| 2 | P2 | Đài Tiếng Vọng, việc "find the potato", Chỉ đường, Tới đó, "Chạm vật này" | Chọn potato | Chọn con bò bên cạnh, bị tính sai. Làm lại vẫn vậy. | B/0750, 0752, 0756 |
| 3 | P2 | Nhiệm vụ đầu: xong một bước, đọc lời vẹt | Vẹt nói việc mới | Vẹt giữ lời cũ "Tới rồi! Chạm nút Chọn vật này". Làm theo thì bị tính sai. | A/0049, 0055, 0056 |
| 4 | P2 | Lạc trong Sương: tới Hải đăng bằng bản đồ rồi gọi; hoặc gọi khi đứng cạnh cây táo | Được tính là đúng chỗ | Mất tim. Chọn sai nơi đến cũng trừ tim và hết ván, luật không nói. | B/0824, 0854, 0855, 0837 |
| 5 | P2 | Chợ phiên: ghi "Còn 3 lần trả giá", trả một lần, bị từ chối | Trả giá tiếp được | Chỉ còn nút mua (khoá vì thiếu xu) và "No, thank you", vẫn ghi "Trả giá thấp hơn". Từ chối là mất món và thua, không báo trước. | B/0306, 0308, 0275 |
| 6 | P2 | Nhật ký: gõ "I have to finished…" hoặc "she go market yesterday banana" | Chỉ ra lỗi | Lưu và đọc lại nguyên câu sai, chỉ có một câu cảnh báo chung. | B/0325, 0331 |
| 7 | P2 | Chữ bí mật: gõ "train", "plan" | Nhận từ | "Mình không biết từ…". Không mất lượt nhưng làm người học nghi từ đúng. | B/0566, 0582 |
| 8 | P2 | Người đưa lời, ở tin 3/3 bấm "Thôi"; hoặc tải lại trang khi đang ở tin 1 | Hỏi lại hoặc giữ tiến độ | Mất ván ngay. Vào lại từ 1/3; sau "Thôi" cùng ngày còn đúng lời nhắn cũ. | B/0932, 1433 |
| 9 | P2 | Việc làm "Đặt vào đâu?": đứng trong vòng sai hơn 5 giây | Nói đây là phía nào | Không có phản hồi, không báo còn mấy món. | B/1191 |
| 10 | P2 | Thua ván đầu rồi thắng ván sau cùng ngày | Được bù phần thưởng thắng | "Mỗi trò trả thưởng một lần mỗi ngày", 0 xu. Thua trước là mất thưởng cả ngày. | B/0866 |
| 11 | P2 | Nhiệm vụ đầu, phone: "Chạy tới đáp án đúng" | Thấy cả 3 vòng | Chỉ thấy "Can", hai vòng kia ngoài màn hình. Vòng "Do" có tượng chắn, đứng ở mép không được tính. | A/0086, 0090 |
| 12 | P3 | Tới bước "Come back to the café" | Câu đúng | "Đi theo vệt vàng tới Về quán đi con. Có khách rồi!." | A/0098 |
| 13 | P3 | Bài kiểm tra đầu vào | Một nút bỏ qua | Có cả "Chưa nhớ" và "Không biết", cái sau nhảy luôn không cho đáp án. | A/0006 |
| 14 | P3 | Phục vụ khách, đưa đúng món | Khách cảm ơn | Chuyển khách ngay, không có xác nhận trên màn hình. | A/0111 |
| 15 | P3 | Bốn giỏ: bấm Kiểm tra lại đúng bộ vừa sai | Không trừ lượt | Trừ thêm một lượt. | B/0346 |
| 16 | P3 | Lật cặp Khó: ghép "potato" với "I need a ___." | Chỉ một đáp án hợp | Bị coi là sai dù câu đúng ngữ pháp. | B/1246 |
| 17 | P3 | Thẻ việc trên phone ở trò đi bộ | Chữ không bị che | Nút "?" đè lên chữ. | B/0779, 1061 |

Không gặp lỗi P0. Không lỗi nào chặn hẳn việc hoàn thành khi người chơi biết tự lái.

## 5. Mười vấn đề lớn nhất

1. "Tới đó" dừng trước khi tới người cần gặp, không có nút nói chuyện (lỗi 1).
2. Nút chọn vật lấy nhầm vật bên cạnh khi đi theo chỉ đường (lỗi 2).
3. Vẹt giữ lời nhắc cũ và xúi người mới bấm sai ngay nhiệm vụ đầu (lỗi 3).
4. Lạc trong Sương phạt oan vì vùng gọi quá hẹp, ban đêm trên phone lại khó nhìn (lỗi 4).
5. Thua rồi thắng lại không được thưởng, làm mất lý do chơi lại (lỗi 10).
6. Trò đi bộ mất tiến độ khi bấm "Thôi" hoặc tải lại trang, trong khi trò tại chỗ thì giữ (lỗi 8).
7. Chợ phiên nói một đằng, cho làm một nẻo ở phần trả giá (lỗi 5).
8. Nhật ký chấp nhận mọi câu, kể cả sai đúng mẫu đang học (lỗi 6).
9. "Tới đó" ở bước nghe dẫn thẳng tới đáp án nên không cần nghe (A/0053). Nên chỉ dẫn tới khu vực.
10. Trò đi bộ lặp việc chạy qua lại; Đốm Sương, Tháp Sương và Sương Chúa đều là cùng kiểu câu hỏi trắc nghiệm.

## Năm điều nên giữ

1. Giải thích lỗi theo đúng lựa chọn của người chơi (Trạm gác, Đèn thời gian, Nói sao cho phải, Kho của Rosa).
2. Lượt mẫu không tính điểm, tự tay làm (Momo, Đèn thời gian, Trạm gác).
3. Đua thuyền: vui nhất, có tập lái, từ trượt quay lại trong cùng cuộc đua.
4. Gợi ý nhiều nấc: nghe lại, chữ có chỗ trống, rồi mới hiện cả câu và nghĩa.
5. Mặc thử trước khi mua, thư của "W." mỗi ngày, quà theo số ngày ghé mà không cần liên tục.
