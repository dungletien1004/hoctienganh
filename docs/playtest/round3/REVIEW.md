# Đánh giá cuối độc lập: Echo Isle, commit d828894

Người chấm là AI đóng vai người chơi khó tính B2–C1, chơi qua trình duyệt ẩn (Edge, tắt âm). Đây không phải phản hồi của người thật. Chưa thử điện thoại thật, micro thật, giọng đọc thật.

Đã chơi trước khi đọc báo cáo và mã:
- Người mới trên máy tính, làm bài kiểm tra đầu vào (ra C2), xong hai nhiệm vụ. 121 lệnh, 151 giây game.
- Bản lưu B2, đủ 20 trò: 13 trò trên phone, 7 trò trên máy tính. 1102 lệnh, 1561 giây game.
- Sau khi đọc báo cáo: thêm một người mới "chưa biết gì" trên phone tới hết nhiệm vụ đầu, và các script trong thư mục này.

Không có lỗi trang nào trong ba phiên. Điểm trong `scores.json` chấm trước khi đọc báo cáo, không sửa lại.

Ký hiệu ảnh: `new/`, `b2/`, `newbie/` là thư mục con, ảnh nằm trong `shots/`.

## 1. Điểm và cảm nhận

| Trò | Dễ hiểu | Vui | Thân thiện người mới | Hiệu quả học | Hoàn thiện |
|---|---|---|---|---|---|
| Khách chuyến phà | 8 | 7 | 8 | 7 | 8 |
| Vụ mất đồ | 8 | 7 | 7 | 8 | 7 |
| Đài Tiếng Vọng | 8 | 6 | 8 | 5 | 6 |
| Chữ bí mật | 9 | 8 | 7 | 7 | 8 |
| Lật cặp | 9 | 7 | 8 | 7 | 8 |
| Ghép câu | 8 | 6 | 8 | 6 | 6 |
| Nghe rồi gõ | 9 | 6 | 8 | 7 | 8 |
| Bốn giỏ | 9 | 8 | 8 | 8 | 8 |
| Chợ phiên | 8 | 8 | 7 | 9 | 8 |
| Bếp Nana | 8 | 7 | 8 | 8 | 8 |
| Một câu cho hôm nay | 8 | 6 | 7 | 5 | 5 |
| Lạc trong Sương | **7** | 7 | 6 | 8 | 7 |
| Đua thuyền | 8 | 7 | 7 | 7 | 7 |
| Tháp Sương | 8 | 6 | 7 | 6 | 7 |
| Kho của Rosa | 8 | 8 | 8 | 9 | 9 |
| Trạm gác bến phà | 9 | 9 | 8 | 9 | 9 |
| Đèn thời gian | 8 | 8 | 7 | 9 | 8 |
| Momo làm theo lời | 8 | 9 | 8 | 9 | 9 |
| Người đưa lời | **7** | 7 | 6 | 8 | 6 |
| Nói sao cho phải | 9 | 9 | 7 | 9 | 9 |

Thân thiện với người mới: **8/10**. Muốn quay lại: **8/10**.
Điểm này chấm khi chưa gặp lỗi N1. Sau khi gặp nó trên phone, tôi thấy 8 là hơi cao; tôi giữ nguyên số và nói rõ ở đây.

Giới hạn: Đua thuyền chỉ lái thật ba cổng tập, lượt đua thật tôi buông tay để thử thua, nên điểm trò này kém chắc hơn.

**Hay nhất**
- Trạm gác, Momo, Nói sao cho phải, Kho của Rosa và Đèn thời gian tốt thật, kể cả với người giỏi. Lời giải khi sai chỉ đúng người, đúng luật.
- Momo hiểu "Could you please drop the red ball into the well, and place the blue one next to the house?" (`b2/0219`).

**Kém nhất**
- Trò đi bộ cho qua mà không cần nghe.
- Vài chỗ vẫn chấm sai câu đúng.
- Nội dung lẫn mức: chọn "Khó" ở mức B2 mà gặp "I buy things at the shop on the corner".
- Người vào mức C2 nhận nhiệm vụ B1 với từ mới "newspaper" (`new/0088`).

## 2. Kiểm từng tuyên bố

### Lỗi vòng 1 (BUG_REPORT)
| Mã | Kết quả | Bằng chứng |
|---|---|---|
| B01 hai tab | Đúng | Bản build: tab cũ báo và dừng; đóng tab cũ, tiến trình tab mới còn (`saves.mjs`) |
| B02 file lưu hỏng | Đúng | File cắt cụt và file bản mới hơn: có báo, có bản sao. Thẻ `null`: vẫn "Chơi tiếp", còn 120 xu |
| B03 chữ bị cắt ở ô ghép | Đúng theo mã, chưa xem ở nhiệm vụ | `style.css:206` đã giới hạn vào `.guess` |
| C1–C9 câu đúng bị chấm sai | Chưa kiểm được từng mục; cùng loại lỗi vẫn còn | N2, N4 |
| P01-1 thấy người giao việc | Đúng | `newbie/0006`: mũi tên, tên, nút sáng, vẹt chỉ đúng nút |
| P01-2 thuyền thật là "boat" | Đúng | `newbie/0022` |
| B04 Esc | Đúng | 12/12 trò tại chỗ đóng được sau khi bấm nút bên trong (`games.mjs`) |
| B05 việc làm chồng trò | Đúng với ca đã thử | Đang có trò đi bộ, nhận Săn tiếng vọng: khung đổi sang việc mới (`games2.mjs`) |
| B06 biển không tới được | Đúng | 48/48 biển tới được (`signs.mjs`) |
| B07, B08, B09 | Chưa kiểm được | Không tái hiện lại. BUG_REPORT cũng ghi B09 "chưa tái hiện lại" |
| P02-1 khung việc khoảng 110px | **Sai ở nhiệm vụ đầu** | Đo trên phone 390x780: 129px lúc đầu, 159px bước nghe, **207px** bước chạy tới đáp án (`last.mjs`, `newbie/0024`). Trò đi bộ thì tôi không đo |
| P02-3 Sương cắt ngang trò | Đúng theo mã | `main.ts:1052`; trong 20 trò không bị cắt ngang lần nào |
| P02-4 Kho của Rosa "a", "another" | Đúng | `b2/0116`, và "a rope" nhận "Cái nào cũng được" |
| P02-6 lặp lời tả hai ngày | Chưa kiểm được | Chỉ chơi một ngày |
| P03-2 nhật ký | **Đúng một nửa** | N3 |
| P01-4 bốn chuyến bốn luật | Đúng | `b2/0068` tới `0091` |
| P01-5 câu ngắn cho Pre-A1 | Chưa kiểm được | Không chơi hai trò này ở Pre-A1 |
| P01-6 Chỉ đường | Đúng, nhưng thành đường tắt | N5 |
| P01-9 nút đi tiếp khuất | Đúng | Không gặp nút khuất ở 13 trò phone |
| P01-10 thiếu tiếng Việt | Đúng ở phần đã xem | Nhiệm vụ đầu của người mới |
| P03-10 "Chuyện cho tới lúc này" với C2 | Đúng | `new/0035` |

### Lỗi người chơi vòng 2 nêu
| Lỗi | Kết quả | Bằng chứng |
|---|---|---|
| "Tới đó" dừng hụt | **Không đạt hẳn** | Chơi thật: dừng cách Pip 4 m, không có nút (`b2/0826`, `0834`). Script: 14/63 chuyến (22%) tới nơi mà không có nút nói chuyện; bấm lần hai thì được cả 14 (`walk.mjs`). Vòng 2 nói bấm lại vẫn kẹt, nên có tiến bộ |
| Nút chết sau câu chào | Đạt | Vẹt đổi lời, nút nhắc lại việc, không lỗi trang (`newbie/0010`, `0014`) |
| Vòng đáp án ngoài màn hình phone | **Không đạt** | N1 |
| Nút "Chọn vật này" lấy nhầm vật | Đạt ở chỗ đã thử | Nút có hình vật (`newbie/0022`); chưa dựng lại ca potato và con bò |
| Chấm oan: "should've", "the frog by the pond", "200" | Đạt đúng ba câu đó | `marks.mjs`, `last.mjs`; nhưng câu cùng loại vẫn bị, xem N2 và N4 |
| Nhật ký nhận câu sai | **Đạt một phần** | "had say", "is eat" đã bị chặn; "people is always look" vẫn được ghi |
| Lạc trong Sương: tới Hải đăng bằng bản đồ rồi gọi | **Không đạt** | N6 |
| Lạc trong Sương: nói sai số lượt sau khi vào lại | Đạt | Sai 2 lần, tải lại: ghi "còn được gọi sai 1 lần" |
| Thua rồi thắng | Đạt về xu, sai về chữ | Bốn giỏ: +5 rồi +10 (`b2/0525`, `0548`). Nút vẫn ghi "luyện, không thêm thưởng" |
| Bốn giỏ trừ lượt khi gửi lại đúng bộ cũ | Đạt theo mã | `ui/words.ts:318` |
| Người đưa lời mất tiến độ khi bấm "Thôi" | **Chưa sửa, tài liệu không ghi** | Đang 2/3, bấm Thôi: thoát ngay, vào lại 1/3 (`games2.mjs`) |
| Chợ: "No, thank you" làm mất món, không báo trước | **Chưa sửa** | `b2/0576`, kết quả thua ở `0588` |
| Bỏ nhiệm vụ giữa chừng thì làm lại từ đầu | Đạt | Thôi rồi tải lại: câu đã trả lời vẫn được nhớ (`last.mjs`) |

### Tuyên bố khác
| Tuyên bố | Kết quả |
|---|---|
| Kết thúc "thắng/thua nói thật" (GAMEPLAY_IMPROVEMENTS) | **Sai với Đài Tiếng Vọng**: bấm Chỉ đường cả 4 việc vẫn được khen "Bạn làm đúng ngay mọi việc đài nhờ" (`b2/0995`) |
| Ghép câu "nhận trật tự đúng khác" | **Nói quá**: xem N4 |
| Người đưa lời "nhận nhiều cách nói đúng" | **Nói quá**: xem N2 |
| Độ khó cho cả 20 trò | Có nút; ở Ghép câu "Khó" với B2, 4/5 câu vẫn ở mức A1–A2 |
| `e2e:first`: người mới bằng ngón tay "chỉ bấm thứ hiện trên màn hình" | **Nói quá**: script gọi `click()` trong trang, và ở bước vòng đáp án thì chọn "📋 Bảng" (`tests/e2e-first.mjs:51`). Vì vậy bài này đạt mà N1 vẫn còn |
| KNOWN_ISSUES: đóng bảng giữa nhiệm vụ thì "bước đó làm lại từ đầu" | Đã cũ: phần luyện tập nay nhớ câu đã làm |
| KNOWN_ISSUES: mức không hạ trong cùng lần mở | Đúng; nhưng mở lại thì HUD đổi B2 thành B1 rồi về B2 trong một buổi, không một lời báo (`b2/0642`, `1100`). Tôi có cố tình thua vài ván |
| BUG_REPORT cột "Kiểm lại: Vòng 2" | Chưa có kết quả: 7 lỗi chỉ ghi "Vòng 2" mà không nói đạt hay không. Lỗi vòng 2 chưa được đưa vào sổ |
| TEST_REPORT, NEXT_SESSION | Còn mô tả trạng thái trước đợt sửa này |
| Báo cáo chủ dự án yêu cầu | `BEFORE_AFTER_COMPARISON.md`, `FINAL_PLAYTEST_REPORT.md`, `PLAYTEST_SCREENSHOTS/` chưa có trong `docs/` lúc tôi đọc |

Tôi không chơi lại bản v1, nên không tự xác nhận mức tiến bộ trước và sau.

## 3. Lỗi mới hoặc còn lại

Không gặp P0 hay P1.

**N1, P2 (nặng, nên sửa đầu tiên). Phone: người mới không thấy vòng đáp án ngay ở nhiệm vụ đầu.**
- Tái hiện: phone 390x780, "Chưa biết gì", chào Marlo, chọn con thuyền, tới câu "The boat is ___".
- Thực tế: vẹt bảo "Đi vào vòng có chữ bạn chọn", nhưng trên màn hình không có chữ nào (`newbie/0024`, `0025`). Đi lùi mới thấy "grey" (`0027`).
- Lặp lại 5 lần: 0, 0, 2, 1, 1 vòng nằm trong phần nhìn thấy trên tổng 3. Chưa lần nào đủ ba (`first.mjs`, `first-rings-0..3.jpg`).
- Đo ở 101 chỗ trên phone: 82 chỗ thấy đủ ba, 7 chỗ thấy một hoặc không. Máy tính: 101/101 đủ.
- Không xếp P1 vì còn nút "📋 Bảng". Chỗ xem: `World.layAnswers` trong `world/world.ts:1341`; khi không góc xoay nào đủ chỗ thì nó đặt vòng ra ngoài màn hình.

**N2, P2. Người đưa lời chấm sai "told me".**
- "Suri told me that you should have told her about the storm" bị chấm sai (`b2/0894`).
- Thử 23 lời có mẫu "said": đổi sang "told me" thì 0/23 được nhận; "said that" 23/23.
- `flat` trong `game/messenger.ts` chỉ biết "told you".

**N3, P2. Một câu cho hôm nay vừa nhận câu sai vừa từ chối câu đúng.**
- Được ghi và thưởng: "it would be table green because yes" (`b2/0599`).
- Được ghi: "I'd rather to be unknown…" (`0608`), "people is always look at their phone when eat dinner" (`0638`).
- Bị từ chối: "Not really, they connect us", kèm lời "Chỉ Yes hay No thì chưa đủ" (`0626`). "I agree because phones make people lazy" cũng bị (`marks.mjs`).
- Game có nói thật là máy chỉ kiểm được một phần. Chỗ xem: `clash` và `STARTERS` trong `game/journal.ts`.

**N4, P2. Ghép câu chấm sai "We walk over the bridge across the river".** Câu tự nhiên, bị báo "over chưa đứng ở chỗ thứ 3" (`b2/0350`). `otherOrders` trong `learning/orders.ts` chỉ sửa từng mẫu một.

**N5, P2. Đài Tiếng Vọng (và phần lấy nguyên liệu của Bếp Nana) qua được mà không nghe.** Chỉ đường, Tới đó, bấm nút. Đài: 4/4 việc, đủ 20 xu, được khen "đúng ngay" (`b2/0977` tới `0995`). `ui/radio.ts`, hàm `advance`, chỉ xét `missed`, bỏ qua `guided`. Tương tự, "Tới đó" ở bước nghe của nhiệm vụ đầu dẫn thẳng tới đáp án (`newbie/0020`).

**N6, P2. Lạc trong Sương vẫn phạt người đoán đúng nơi.** Đoán ra hải đăng, dùng bản đồ tới "Hải đăng", bấm Gọi: mất tim, "Đúng khu rồi, nhưng ở chỗ khác" (`b2/0956`, `0958`). Bản đồ thả cách hải đăng 22,4 m, vùng nhận là 12 m, vùng tha là 16 m (`game/lost.ts:46`, `main.ts:175`). Nông trại cũng vậy: 19,8 m tới nhà kho.

**N7, P2. "Tới đó" hụt 22% số chuyến tới cư dân.** Đường đi chốt theo chỗ đứng lúc bấm, còn cư dân vẫn đi dạo. `walkTowards` trong `world/world.ts:972` không cập nhật điểm cuối. Bấm lần hai thì tới.

**P3**
- N8. Người đưa lời: bấm "Thôi" ở lời 2/3 là mất ván, không hỏi lại.
- N9. Chợ phiên: "No, thank you" bỏ món vĩnh viễn, không báo; lời khuyên cuối ván lại nói về trả giá (`b2/0588`).
- N10. Nút sau khi thua ghi "luyện, không thêm thưởng", trong khi thắng lại vẫn được bù.
- N11. Đèn thời gian: "…for over half an hour" sai vì mới làm chưa đủ 30 phút, lời giải chỉ nói "Fern đang nhóm lửa" (`b2/0195` tới `0204`).
- N12. Vụ mất đồ: vừa nghe Pip xong, Sổ vẫn ghi "Đi hỏi Pip trước nhé" (`b2/0767`). Lời giải trích câu Rosa chưa từng nói với tôi (`b2/0848`).
- N13. Người vào ở C2: Captain Marlo hỏi tên giữa rừng dù chưa gặp (`new/0074`); Fern không nói câu nào khi giao việc (`new/0041`).
- N14. Thông báo che lời vẹt và che bảng chào (`new/0042`, `b2/0004`).
- N15. Tháp Sương: "chấp nhận (điều đau buồn)" không nhận "accept" và không báo cần cụm bốn từ (`b2/1060`).

## 4. So với mục tiêu

| Mục tiêu | Kết quả |
|---|---|
| Không còn P0, P1 đã biết | **Đạt** trong phạm vi đã thử (Edge ẩn). Sau báo cáo này còn 7 lỗi P2 |
| Người mới tự xong nhiệm vụ đầu | **Đạt trên máy tính. Trên phone: xong được nhưng có chỗ kẹt** (N1). Lượt phone của tôi tới màn thưởng ở 93 giây game. Tôi biết cách chơi, nên đây không chứng minh cho người thật |
| Mỗi trò có hướng dẫn dễ hiểu | **Đạt**: 20/20 trò có mục tiêu và cách chơi; 19 trò có ví dụ, Đua thuyền thay bằng ba cổng tập. Phần yếu nhất hiện nay là chấm bài, không phải hướng dẫn |
| Thân thiện người mới 9/10 | **Không đạt**: tôi chấm 8; ba người vòng 2 chấm 7, 7,5 và 8 |
| Không trò nào dưới 8/10 về dễ hiểu | **Không đạt**: tôi chấm Lạc trong Sương 7, Người đưa lời 7. Vòng 2 còn có Khách chuyến phà, Vụ mất đồ, Đài, Chợ phiên, Tháp, Đèn thời gian có ít nhất một điểm dưới 8 |

## 5. Năm việc nên làm tiếp

1. Sửa N1: nếu không đủ chỗ cho ba vòng trong khung hình thì tự mở câu trả lời trong bảng. Thêm bài kiểm phone đòi cả ba vòng nằm trong màn hình ở nhiệm vụ đầu, không được bấm "Bảng".
2. Cho đường đi bám theo cư dân đang di chuyển (N7). Bản đồ thả gần nơi chính của khu, hoặc gọi đúng khu thì không mất tim (N6).
3. Sửa chấm bài theo nhóm thay vì từng câu: "told me" (N2), giới từ đổi chỗ (N4), nhật ký (N3). Khi máy không chắc thì đừng chấm sai.
4. Đã bấm Chỉ đường thì giảm thưởng và không khen "đúng ngay" (N5); hoặc chỉ dẫn tới khu, không tới đúng vật.
5. Cập nhật tài liệu: ghi lỗi vòng 2 và kết quả kiểm lại, bỏ dòng đã cũ, viết hai báo cáo còn thiếu. Sau đó cho người thật chơi trên điện thoại thật.

## Ghi chú về cách làm

- Lần đầu mở dev server từ v3, Vite đã tạo lại cache trong `D:\Me\hoctienganh\node_modules\.vite\deps`, vì `node_modules` của v3 là liên kết tới đó. Thư mục này git bỏ qua, mã nguồn và tài liệu không đổi. Tôi đã tắt server đó và chạy lại với cache riêng. Lần tới mở dev server của dự án có thể mất vài giây để tạo lại cache.
- Tôi không chạy lại `npm test` hay `e2e`.
- Các script `walk.mjs`, `rings.mjs`, `marks.mjs`… cần dev server ở cổng 5403; server đó đã tắt.
