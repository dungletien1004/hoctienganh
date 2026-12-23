# Sổ lỗi ba vòng chơi thử (2026-12-23 và 24)

Mọi người chơi và người đánh giá ở đây là **AI đóng vai**. "Đánh giá cuối" là phiên độc lập ở vòng 3 (`docs/playtest/round3/REVIEW.md`); "chưa kiểm được" nghĩa là chưa ai tái hiện lại sau khi sửa.

# Vòng 1

Nguồn: QA bằng trình duyệt thật (`docs/playtest/round1/QA.md`), ba lượt chơi thử mô phỏng, soát nội dung (`ENGLISH_REVIEW.md`). Bước tái hiện đầy đủ nằm trong các file đó; ở đây ghi mã, nguyên nhân, cách sửa và kiểm lại.

**Không gặp P0** khi chơi bình thường.

## P1
| Mã | Tái hiện | Mong đợi → thực tế | Nguyên nhân | Cách sửa | Kiểm lại |
|---|---|---|---|---|---|
| B01 | Mở game ở hai tab, chơi ở tab mới, đóng tab cũ | Tiến trình còn nguyên → quay về bản của tab cũ | Tab nào cũng ghi thẳng file lưu | Mỗi lúc một tab được ghi; tab cũ dừng và báo (`claim` trong `core/save.ts`) | `e2e:first` đạt |
| B02 | File lưu bị cắt cụt hoặc của bản mới hơn | Giữ lại, báo → coi như người mới, bấm Bắt đầu là mất | Lỗi đọc bị nuốt | Giữ bản sao `echo-isle-save-backup`, báo ở màn đầu, tải về được; thẻ hỏng bị bỏ riêng thay vì bỏ cả file | `e2e:first` đạt (hai kiểu file) |
| B03 | Bước ghép câu của nhiệm vụ | Đọc được mảnh từ → "SHOULD" còn "SH" | `.tile` của Chữ bí mật đè luật chung | Giới hạn luật đó vào `.guess` | Đánh giá cuối: đúng theo mã, chưa xem lại trên màn hình nhiệm vụ |
| C1–C9 | Xem `ENGLISH_REVIEW.md` mục P1 | Câu đúng được nhận → bị chấm sai | So với một đáp án duy nhất | `learning/orders.ts` (`otherOrders`, `sameSentence`), sửa câu đề | Test đơn vị |
| P01-1 | Người mới vào đảo | Thấy người giao việc → Marlo sau lưng, không mũi tên | Điểm xuất phát và hướng camera | Camera hướng về đích, mũi tên ở mép màn hình kèm khoảng cách, vệt đường, nút Tới đó, Momo nhắc từng việc | `e2e:first` đạt ở máy tính và điện thoại giả lập |
| P01-2 | Nhiệm vụ 1, đứng trên con thuyền đỏ | Được nhận là "boat" → chỉ mời đua thuyền | Từ gắn với một mô hình nhỏ đặt chỗ khác | Từ có vật thật trên đảo thì gắn vào vật thật (`REAL` trong `world.ts`): thuyền, hộp, đài phun nước, nhà kho, thư viện… | `e2e:first` đạt; đi tới được mọi vật |

## P2
| Mã | Lỗi | Cách sửa | Kiểm lại |
|---|---|---|---|
| B04 | Esc không đóng bảng sau khi bấm nút bên trong | Nghe phím ở cả trang, đóng bảng trên cùng | Đánh giá cuối: 12/12 trò đạt |
| B05 | Nhận việc làm khi đang có trò: hai việc chồng nhau | Nhận việc thì cất trò đang chơi | Đánh giá cuối: đạt ở ca đã thử (Săn tiếng vọng) |
| B06 | Biển `s_a2_10` nằm trong nhà kho | Tìm chỗ khắp khu | Script: cả 48 biển đều tới được |
| B07 | Nhà, cổng cảng che kín nhân vật | Khoét phần vật cản nằm giữa camera và nhân vật | Ảnh chụp 5 chỗ |
| B08 | Lấy xu không giới hạn ở bước phục vụ | Trả một lần khi xong bước | Chơi thật phần trả xu |
| B09 | Tải lại trang trong lời kết: mất thưởng, mất đoạn kết truyện | Trả trước lời kết; nhớ `endingSeen` và chiếu lại | Chưa kiểm được |
| P02-1 | Khung việc che đích trên điện thoại | Rút còn hai dòng, có nút thu gọn | Đạt một phần: khoảng 110px ở trò đi bộ, nhưng đánh giá cuối đo 129–207px ở nhiệm vụ đầu |
| P02-3 | Đốm Sương cắt ngang trò đang chơi | Không xuất hiện khi đang có việc | Đánh giá cuối: 0 lần trong 20 trò |
| P02-4, P03-1, P01-3 | Kho của Rosa chấm sai "a", "another" | Nhận mọi món hợp lệ | Test, e2e |
| P02-6 | Lạc trong Sương lặp lời tả hai ngày liền | Ít nhất ba lời tả mỗi nơi | Chưa kiểm được qua hai ngày chơi |
| P03-2 | Nhật ký từ chối câu đúng, nhận câu vô nghĩa | Kiểm khung và chuỗi từ rời; nói thật máy kiểm được gì | Đạt một phần, xem R3-3 và R3-8 |
| P01-4 | Trạm gác một luật cho cả bốn chuyến | Mỗi chuyến một bộ luật | Test |
| P01-5 | Ghép câu, Nghe rồi gõ quá khó cho Pre-A1 | Câu 3–5 từ; chọn từ thiếu trước khi gõ | Test, chơi thử |
| P01-6, P01-11, P03-11 | Gợi ý và Chỉ đường không giúp gì | 💡 Chỉ đường bật mũi tên thật; tự bật khi đi lạc | Đạt; nhưng thành đường tắt, xem R3-5 |
| P01-9, P03-8 | Nút đi tiếp khuất dưới mép | Dính đáy bảng, tự cuộn tới | Đo ở hai cỡ màn hình |
| P01-10 | Thiếu tiếng Việt ở câu bắt buộc phải hiểu | Có nghĩa, hoặc nút Dịch nếu nghĩa làm lộ đáp án | Đạt ở phần đã xem (nhiệm vụ đầu) |
| P03-10 | Người mới đạt C2 thấy "Chuyện cho tới lúc này" | Viết lại thành lời kể của dân đảo cho người vừa tới | Đánh giá cuối: đạt |

# Vòng 2 (chơi trên commit `51fb20f`, sửa ở `42d1cae` và `d828894`)
Không gặp P0, P1.

| Mã | Lỗi | Cách sửa | Kiểm lại ở vòng 3 |
|---|---|---|---|
| R2-1 | Chào xong, vẹt vẫn chỉ vào nút không còn tác dụng | Lời vẹt theo bước hiện tại; nói chuyện lại thì Marlo nhắc việc | Đạt |
| R2-2 | "Tới đó" dừng xa người đang đi dạo | Đích bám theo người | Chưa hết: hụt 14/63 chuyến, xem R3-7 |
| R2-3 | Phone: vòng đáp án ngoài màn hình | Xoay camera tìm chỗ đủ rộng | Chưa hết: đủ ba vòng ở 82/101 chỗ, xem R3-1 |
| R2-4 | Nút "Chọn vật này" lấy nhầm vật bên cạnh | Nút hiện hình vật | Đạt ở chỗ đã thử |
| R2-5 | Chấm sai "should've", "the frog by the pond", "200" | Thêm vào phép so câu | Đạt đúng ba câu đó; câu cùng loại còn sai, xem R3-2, R3-4 |
| R2-6 | Nhật ký nhận "I had say", "I have dog" | Thêm luật bắt lỗi | Đạt một phần, xem R3-3 |
| R2-7 | Lạc trong Sương: sai số lượt gọi sau khi vào lại | Đếm từ file lưu | Đạt |
| R2-8 | Thua rồi thắng không được trả phần còn lại | Trả bù một lần | Đạt; chữ trên nút sai, xem R3-9 |
| R2-9 | Bỏ nhiệm vụ giữa chừng thì làm lại từ đầu | Nhớ từng câu đã làm (`quest.did`) | Đạt |
| R2-10 | Sự kiện rơi đồ chen vào nhiệm vụ | Chờ tới khi không còn việc | Người đánh giá cuối không bị chen ngang |

# Vòng 3 (chơi trên commit `d828894`)
Không gặp P0, P1. "Đo lại" là chạy lại đúng script của người đánh giá sau khi sửa, do phiên chính làm, không phải người chơi mới.

| Mã | Lỗi | Nguyên nhân | Cách sửa | Kiểm lại |
|---|---|---|---|---|
| R3-1 | Phone, ngay nhiệm vụ đầu: không thấy đủ ba vòng đáp án (5/5 lần) | Không góc xoay nào đủ chỗ thì đặt vòng ra ngoài màn hình | Thử nhiều góc hơn, khoảng cách hẹp hơn, rồi lùi camera | Đo lại: 101/101 chỗ (trước 82/101), nhiệm vụ đầu 4/4 lần. `e2e:first` nay đòi thấy cả ba và chạm đất để trả lời |
| R3-2 | Người đưa lời không nhận "told me" | Phép so chỉ biết "told you" | Coi "told me", "said to me" như "said" | Test chạy qua mọi lời nhắn có "said" |
| R3-3 | Nhật ký nhận "people is always look", "rather to be"; từ chối câu mở đầu bằng "Not…" | Luật thiếu | Thêm luật và câu mở đầu | Test |
| R3-4 | Ghép câu không nhận "over the bridge across the river"; lại nhận câu cụt "the boat on the sea is" | Chỉ sửa từng câu bị báo | Đọc hết các câu mẫu có giới từ, trạng từ và thêm trật tự đúng; chặn câu cụt | Test |
| R3-5 | Đài Tiếng Vọng: bấm Chỉ đường cả bốn việc vẫn được khen "đúng ngay" | Không đếm việc nhờ mũi tên | Nói rõ mấy việc tự nghe ra; từ A2, nhờ mũi tên cả ván thì không tính thắng. Bếp Nana chỉ nói rõ số món nhờ mũi tên, vì còn phần nấu phải nghe | Trình duyệt, B2: bấm Chỉ đường cả bốn việc thì không thắng |
| R3-6 | Lạc trong Sương: đoán đúng nơi, đi bằng bản đồ rồi gọi thì mất tim | Bản đồ thả cách hải đăng 22 m, gọi được trong 12 m | Lần gọi đầu tiên đúng khu không mất lượt | Trình duyệt: không mất tim |
| R3-7 | "Tới đó" hụt 14/63 chuyến tới cư dân | Đường chốt lúc bấm, người vẫn đi dạo | Tới gần thì tính lại đường | Đo lại: 0/65 |
| R3-8 | "Yesterday I eat rice and fish." được ghi như câu đạt | Không soát thì | Bắt động từ để nguyên khi câu hoặc câu hỏi nói chuyện đã qua | Test |
| R3-9 | Nút sau khi thua ghi "không thêm thưởng" | Chữ cũ | "thắng thì được bù xu" | Đọc mã |
| R3-10 | Tháp Sương không nhận "rock" cho "hòn đá"; Chỉ đường cho khách không nhận "light house", "coffee shop" | Một đáp án duy nhất | Nhận từ đồng nghĩa ở chỗ thay được; bỏ qua dấu cách | Test |
| R3-11 | Đua thuyền: đúng 4/11 cổng vẫn có sao thời gian | Sao không xét số cổng đúng | Sao thời gian cần đủ số cổng tính thưởng; sai cổng chậm lâu hơn | Test |
| R3-12 | "Đặt vào đâu?" không nói ở khu nào, không có Tới đó | Thiếu | Tên khu, nút 🚶 Tới đó, nút Dịch; tới gần thì camera quay về đích và lùi ra cho thấy bốn vòng; thu gọn vẫn còn tên việc | Trình duyệt, phone; `e2e` |
| R3-13 | Rừng ban đêm quá tối trên phone | Ánh trăng yếu | Tăng ánh sáng đêm | Ảnh trước và sau |
| R3-14 | Sáu trò đi bộ: bấm "Thôi" hoặc tải lại trang là mất ván | Tiến độ không được lưu | Lưu chỗ đang chơi, vào lại thì chơi tiếp | `e2e:games` ở Đài, Bếp, Khách, Vụ mất đồ; Người đưa lời và Lạc trong Sương chỉ đọc mã |
| R3-15 | Chợ phiên: "No, thank you" bỏ hẳn món mà không báo | Thiếu lời | Ghi ngay trên nút | Đọc mã |
| R3-16 | Ghép câu sai từ đầu là xoá sạch mảnh | Chỉ giữ phần đầu đúng | Giữ mọi mảnh đã đúng chỗ | Test, `e2e:games` |
| R3-17 | Captain Marlo hỏi tên khi đang nói với người khác | Tên cố định | Người giao việc hỏi | Đọc mã |
| R3-18 | Tai thính kết thúc cụt | Thiếu | Nghe lại từ đã nhầm, chơi lượt nữa | Đọc mã |
| R3-19 | Mặt 🙂 và 😊 ở Nói sao cho phải gần như giống nhau | | Dùng 😐 dưới mức thắng | Đọc mã |
| R3-20 | Phone: lời của Momo che vòng đáp án; chạm vào chữ thì dừng trước vòng | Không tính ô lời nhắc | Đặt vòng tránh ô đó; chạm chữ là đi vào vòng | `e2e:first`; phần chạm chữ chỉ đọc mã |
| R3-21 | Phone: nút "Leo thôi" của Tháp Sương bị cắt | Trang mở đầu dài | Rút chữ, nút dính đáy | `e2e:games` |
| R3-22 | Đua thuyền: số 11 và 12 là hai mặt đồng hồ giống nhau | Biểu tượng | Không hỏi bằng hình các từ này | Đọc mã |
| R3-23 | Đài báo "Đúng rồi" rồi báo ngay "chưa phải chỗ đài bảo" | Đứng ở chỗ việc trước vừa xong | Chỉ nhắc sau khi đã đi khỏi đó | Đọc mã |
| R3-24 | Momo làm theo lời: câu không hiểu thì xoá cả ba ô | Ô bị xoá trước khi biết kết quả | Giữ câu, chỉ xoá khi Momo làm được | `e2e:games` |
| R3-25 | Người đưa lời: xếp sai thứ tự mà giải thích về đổi ngôi; bấm ✕ sau khi kể đúng thì phải kể lại | | Nói đúng loại lỗi; đóng bảng vẫn tính | Đọc mã |
| R3-26 | Từ nhiệm vụ hai, người mới mất nút 🚶 Tới đó | Chỉ hiện ở nhiệm vụ đầu | Hiện trong ba nhiệm vụ đầu (tới A1) | Đọc mã |
| R3-27 | Dân đảo tự nói câu không dịch, chen vào giọng nhiệm vụ | | Tới A1: im khi đang có nhiệm vụ, có sẵn nghĩa lúc khác | Đọc mã |

**Chưa sửa:** Chợ phiên trả giá quá thấp vẫn được bớt; Kho của Rosa luôn chọn món vừa nhắc thì đúng cả "a" lẫn "the"; Đèn thời gian giải thích chưa đủ khi hỏi "bao lâu"; Vụ mất đồ trích một câu người chơi chưa nghe; Fern không nói gì khi giao việc cho người vào ở C2; khung bảng canh giữa nên nút xê dịch khi hiện lời giải.

# Vòng 4 (chơi trên commit `b58aced`)
Không gặp P0, P1. Chưa có người chơi nào thử lại các sửa đổi dưới đây.

| Mã | Lỗi | Nguyên nhân | Cách sửa | Kiểm lại |
|---|---|---|---|---|
| R4-1 | Đánh thức từ để mở Làng: không biết ba vật ở đâu, bỏ cuộc hai lần (gần P1 với người mất gốc) | Bước "gặp" không có mũi tên; vật đứng cạnh cư dân thì nút nói chuyện chiếm chỗ | Mũi tên và 🚶 Tới đó tới vật gần nhất chưa gặp; nút của vật cần tìm được ưu tiên | Trình duyệt: gặp đủ ba vật, 3/3 lượt |
| R4-2 | Màn xong nhiệm vụ bảo gặp Pip, bảng việc bảo đánh thức từ | Hai chỗ tính việc kế tiếp khác nhau | Dùng chung một cách tính (`behind` trong `main.ts`) | Đọc mã |
| R4-3 | 19 câu đúng bị từ chối ở Chỉ đường cho khách, Nhật ký, Người đưa lời, Ghép câu, Tháp Sương | So với danh sách cách nói | Tìm tên chỗ ở bất cứ đâu trong câu; nhận động từ tường thuật ở hiện tại; cho đổi chỗ a/the; nhật ký không từ chối vì cách mở đầu | Test, gồm cả các câu người chơi đã gõ |
| R4-4 | Nhật ký nhận "I will finished", "I very like it" | Thiếu luật | Thêm luật | Test |
| R4-5 | Chỉ đường cho khách chỉ cho trả lời một lần | | Sai lần đầu được sửa một lần; chỉ lần đầu tính vào năng lực | `e2e` chỉ chơi đường trả lời đúng |
| R4-6 | Người đưa lời: ba lời đều tới nơi mà kết quả 0/3 | Chỉ đếm lần đầu | Đếm lời tới nơi, nói riêng số lời đúng ngay | `e2e:games` |
| R4-7 | Ghép câu: sai lần hai thì mọi ô tô xanh | Tô theo trạng thái xong | Ô sai chỗ màu đỏ, gạch ngang | Đọc mã |
| R4-8 | Tháp Sương: "Chưa nhớ" mất tim; bấm ✕ không báo gì | | Ba lần đầu mỗi lượt leo không mất tim; báo tầng đã lên và xu nhận được | `e2e:games`; phần ✕ chỉ đọc mã |
| R4-9 | "Đặt vào đâu?": đứng trong vòng mà không có phản ứng | Vòng hiện ra dưới chân thì không tính | Đứng 5 giây thì được nhắc bước ra rồi vào lại | Đọc mã |
| R4-10 | Đua thuyền: màn đầu ghi 3:10, sao đòi 1:46; hỏi từ A1 ở mức B2 | Hai mốc khác nghĩa; không lọc theo mức | Ghi rõ cả hai mốc; từ B2 chỉ hỏi từ A2 trở lên | Đọc mã |

**Chưa sửa:** Đua thuyền đọc cả câu có từ cần điền (chủ ý là nghe để chọn từ, nhưng dễ); Đèn thời gian trùng câu giữa hai buổi; bảng Người đưa lời xê dịch sau khi báo sai; Người đưa lời một lần tụt từ 2/3 về 1/3 sau khi tải lại trang, bốn lần thử sau không lặp lại.
