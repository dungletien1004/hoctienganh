# Nghiên cứu cải tiến lối chơi và làm quen

Ngày tra: 2026-12-23. Dựa trên bản mã `scratchpad/v1`. Bổ sung cho `docs/GAMEPLAY_RESEARCH.md`, không lặp lại các bảng ở đó.

## Cách đọc bằng chứng
- **[Đ]**: đã mở nguồn. Phần lớn đọc qua công cụ tóm tắt trang, không phải đọc từng chữ. Riêng [N2] và tóm tắt của [N10], [N13] là đọc thẳng văn bản gốc.
- **[T]**: chỉ thấy ở đoạn trích hoặc tóm tắt của công cụ tìm kiếm. Phải đối chiếu trước khi trích ra ngoài.
- **[Cũ]**: lấy từ `docs/GAMEPLAY_RESEARCH.md`, lần này không mở lại.
- **[Mã]**: đọc thấy trong mã v1. Chưa chạy game để xác nhận.
- **[SL]**: suy luận của người viết. Mọi giá trị, công, con số giây và thứ tự ưu tiên trong tài liệu này đều là [SL], trừ khi ghi khác.

## Giới hạn
- **Reddit: không đọc được luồng nào** (công cụ bị chặn). **YouTube:** mở được trang video của Razbuten nhưng không có lời thoại; chỉ đọc ghi chú của người khác. **GDC:** chỉ đọc bài tường thuật bài nói của George Fan, không xem bài nói; bài về Celia Hodent không nêu lời khuyên cụ thể nên không dùng.
- **Steam:** API đánh giá bị ngắt kết nối. Chỉ đọc được trang tổng hợp VaporLens của Noun Town và Wagotabi. Trọng số ở đó do máy tính ra, không phải tỉ lệ người chơi.
- Không tìm được: nghiên cứu so chạm-để-đi với cần ảo cho người mới trong game 3D; phân tích tổng hợp về độ khó thích ứng riêng cho game ngôn ngữ; nghiên cứu nào về đúng nhóm người Việt mất gốc chơi game 3D.

## Nguồn
| Mã | Nguồn | Mức | Điều dùng tới |
|---|---|---|---|
| N1 | [10 mẹo hướng dẫn của George Fan, GDC 2012](https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan) | Đ | Làm thay vì đọc; rải ra; cho làm một lần; tối đa tám từ trên màn hình; chỉ nhắc người đang làm sai |
| N2 | [Andersen và cs., CHI 2012](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf) | Đ | Hơn 45.000 người, ba game. Hướng dẫn chỉ có ích ở game phức tạp nhất (chơi lâu hơn 29%); đúng ngữ cảnh thì hơn lệch ngữ cảnh 16% thời gian chơi, cũng chỉ ở game đó. Chặn tự do để dạy không thấy lợi. Nút trợ giúp có ích ở game phức tạp, nhưng ở Refraction người chơi qua ít hơn 12% màn; ở Hello Worlds, bản có hướng dẫn đúng ngữ cảnh có ít người quay lại hơn 3,5% |
| N3 | [NN/g: thẻ hướng dẫn trên di động](https://www.nngroup.com/articles/mobile-tutorials/) | Đ | 70 người, 4 app iPhone: đọc thẻ trước không làm tốt hơn (91% so với 94%, không ý nghĩa thống kê) mà thấy việc khó hơn (4,92 so với 5,49 trên 7) |
| N4 | [NN/g: hướng dẫn hay trợ giúp theo ngữ cảnh](https://www.nngroup.com/articles/onboarding-tutorials/) | Đ | Trợ giúp nên hiện khi có dấu hiệu cần; dễ đóng, dễ tìm lại; đi kèm từng bước |
| N5 | [Hướng dẫn tiếp cận game: cơ bản](https://gameaccessibilityguidelines.com/basic/), [trung cấp](https://gameaccessibilityguidelines.com/intermediate/) | Đ | Nhắc lại mục tiêu và điều khiển; chỗ tập không thua; không dùng riêng màu hay riêng âm thanh; tránh bắt giữ nút |
| N6 | [Cỡ nút cảm ứng](https://gameaccessibilityguidelines.com/ensure-interactive-elements-virtual-controls-are-large-and-well-spaced-particularly-on-small-or-touch-screens/) | Đ | Tối thiểu khoảng 0,96 cm trên điện thoại, có khoảng cách |
| N7 | [Ghi chú về video của Razbuten](https://kksgandhi.github.io/personal_site/Razbuten's_games_for_nongamers.html), [Pixel Poppers](https://pixelpoppers.com/link/030cc5/what-games-are-like-for-someone-who-doesnt-play-games) | Đ (nguồn thứ cấp, một người chơi) | Dạy đúng lúc và nhắc lại; dấu chỉ đường hay bị bỏ qua khi hiện cùng nhiều thứ; dễ rút sai bài học khi thua |
| N8 | [VaporLens: Noun Town](https://vaporlens.app/app/2313720/noun_town_language_learning.md) | Đ | Chê: nhận giọng kém, dịch sai, không hợp người mới hẳn, giao diện khó hiểu, đoạn đầu chậm và lặp |
| N9 | [VaporLens: Wagotabi](https://vaporlens.app/app/2701720) | Đ | Khen: bài có cấu trúc, khó dần. Chê: không rõ nút nào đi tiếp thoại, người chưa biết chữ bị ngợp |
| N10 | [Yan và cs. 2014](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/11/YanYuGarciaBjork.pdf) | Đ, tóm tắt | Đoán sai rồi được cho đáp án vẫn nhớ tốt hơn chỉ đọc cặp từ, kể cả sau 48 giờ. Không phải nghiên cứu ngoại ngữ |
| N11 | Butowska và cs. 2021 ([bài](https://link.springer.com/article/10.3758/s13421-021-01218-6), trang không mở được) | T | Phản biện N10: đoán giúp nhận ra bản dịch nhưng không giúp nhớ liên kết từ ↔ nghĩa |
| N12 | Van der Kleij và cs. 2015 ([trang](https://people.acer.org/en/publications/effects-of-feedback-in-a-computer-based-learning-environment-on-s/), 403) | T | Phản hồi có giải thích 0,49; chỉ cho đáp án 0,32; chỉ báo đúng sai 0,05 |
| N13 | [Teather và cs. 2017](https://www.csit.carleton.ca/~rteather/pdfs/ec2017.pdf) | Đ, tóm tắt và mở đầu | Cần ảo thiếu phản hồi xúc giác, ngón dễ trượt, che màn hình; nhưng người thử vẫn thích chạm hơn nghiêng máy |
| N14 | [Kao và cs. 2024, phản hồi "juicy"](https://spiral.imperial.ac.uk/entities/publication/253c32f5-d124-4a23-88b5-9aaaf114608d) | Đ, tóm tắt | n = 1.699. Phản hồi gắn với thành công thì có lợi; phóng đại hiệu ứng lại giảm động lực |
| N15 | [Phụ đề từng phần, ReCALL](https://www.cambridge.org/core/journals/recall/article/partial-and-synchronized-captioning-a-new-tool-to-assist-learners-in-developing-second-language-listening-skill/9394E3F0AD25FD5F32895F965F7ECCAD) | Đ, tóm tắt | Hiện dưới 30% số chữ (những từ khó nghe) mà mức hiểu ngang phụ đề đủ. Dùng video TED, không phải người mất gốc |
| N16 | [Pérez-Serrano và cs. 2022](https://frontiersin.org/articles/10.3389/fpsyg.2022.997951/full) | Đ | Từ mới cùng nhóm nghĩa khó nhớ hơn từ khác nhóm. 102 người, 12 từ, kiểm tra ngay; các nghiên cứu khác không thống nhất [T] |
| N17 | [Hiệu ứng ví dụ mẫu (Wikipedia)](https://en.wikipedia.org/wiki/Worked-example_effect) | Đ | Người mới học tốt hơn khi xem lời giải mẫu rồi rút dần; người đã giỏi thì mẫu thành thừa |
| N18 | [Thử nghiệm của Duolingo, First Round](https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker) | Đ, lời kể của người trong cuộc | Dời màn đăng ký ra sau: người dùng mỗi ngày tăng khoảng 20% |
| N19 | itch.io: [nhật ký 1](https://itch.io/devlog/820450/devlog-2-first-playtest-lessons-learned.amp), [nhật ký 2](https://itch.io/devlog/840128/devlog-3-usability-vs-vision-lessons-from-our-latest-playtest.amp) | Đ | Người thử không biết vật nào bấm được, không biết cách bắt chuyện, hiểu sai biểu tượng trái tim |
| N20 | [Làm game cho người học tiếng, Laurent Le Brun](https://laurent.le-brun.eu/blog/designing-a-video-game-for-language-learners) | Đ, ý kiến một nhà làm game | Nghe lại thoải mái, bản dịch theo ý người chơi, không trừ mạng vì lỗi gõ |
| N21 | [Assist Mode, Super Mario Odyssey](https://www.mariowiki.com/Assist_Mode) | Đ | Mũi tên dưới đất chỉ tới mục tiêu kế; gấp đôi máu |
| N22 | Sinh viên Việt, lời nhờ vả ([trang](https://researchprofiles.canberra.edu.au/en/publications/effects-of-oral-corrective-feedback-combined-with-explicit-instru/), 403) | T | Gợi ý giải thích quy tắc giúp nhiều nhất, trong bốn kiểu sửa lỗi |

---

## (a) Nguyên tắc và chỗ áp dụng

1. **Làm một lần hơn đọc một trang** (N1, N3, N5). `ui/howto.ts` là thẻ chữ ba bước trước khi chơi, đúng kiểu mà N3 thấy không giúp và làm việc trông khó hơn. Áp vào: lượt đầu của mỗi trò phức tạp là lượt mẫu; thẻ chỉ còn một dòng mục tiêu, bản đầy đủ nằm sau nút ❔.
2. **Chỉ dạy trò phức tạp** (N2). Trò tự hiểu qua tay (Lật cặp, Ghép câu, Nghe rồi gõ) nên vào thẳng. Dành công cho Khách chuyến phà, Vụ mất đồ, Đèn thời gian, Kho của Rosa, Trạm gác, Momo. Lưu ý: N2 cũng cho thấy nút trợ giúp có thể gây hại, nên đừng coi ❔ là đủ.
3. **Nhắc đúng người, đúng lúc** (N1, N4, N7). Bếp Nana đã tự bật mũi tên sau 30 giây (tới A2). Áp vào: bước `find` của nhiệm vụ, Đài Tiếng Vọng, Lạc trong Sương; hiện các chỗ này chỉ có khi người chơi tự bấm, hoặc không có.
4. **Mục tiêu luôn trong tầm mắt, mỗi lúc một việc** (N5, N7). Áp vào: bảng nhỏ (tracker) ghi một động từ và một đích; thông báo 6 giây không được là nơi duy nhất ghi cách đi.
5. **Hiện dần** (N1, N4). Màn hình máy tính bày đủ chín nút menu từ giây đầu [Mã]; điện thoại đã gấp còn ba. Áp vào: menu, Góc trò chơi, số liệu trên HUD.
6. **Sai phải cho biết vì sao** (N12 [T], N7, N22 [T]). Áp vào: Ghép câu, Nghe rồi gõ, Đài, Chợ và Bếp hiện chỉ báo "chưa đúng" hoặc cho đáp án [Mã].
7. **Mẫu trước, rút dần** (N17). Áp vào: lượt 1 có mẫu, lượt 2 có gợi ý, lượt 3 tự làm; người từ B1 bỏ qua mẫu.
8. **Đoán sai không hại nếu có đáp án ngay** (N10; phản biện ở N11 [T]). Áp vào: cho đoán nghĩa trước khi xem, nhưng sau đó vẫn phải có lần gọi lại từ → nghĩa.
9. **Người mất gốc cần nghĩa tiếng Việt ở mọi câu** (N8, N9, N20). [Mã] Các câu tiếng Anh trong Vụ mất đồ, Kho của Rosa, Nói sao cho phải và lời Momo **không có bản dịch nào**, dù `viMode` là "show". Đây là lỗ hổng lớn nhất tìm được.
10. **Nghe: hiện một phần chữ trước khi hiện hết** (N15). Áp vào: nút 📄 Chữ có nấc giữa, chỉ hiện từ khoá.
11. **Chạm to, thưa, không bắt giữ nút** (N5, N6, N13). Giữ chạm-để-đi làm cách chính, cần ảo là phụ. Áp vào: mảnh từ của Momo, lưới bốn cột của Bốn giỏ, Turbo của Đua thuyền.
12. **Phần thưởng gắn với việc làm đúng, không phóng đại** (N14). [Mã] Trò tại chỗ luôn kết thúc bằng 🎉, kể cả khi thua.
13. **Có chỗ thử mà không mất gì** (N5, N20). [Mã] 18/20 trò khoá tới mai sau một lần chơi, kể cả khi thua. Người vừa hiểu luật thì hết lượt.
14. **Từ mới cùng nhóm nghĩa dễ lẫn** (N16, còn tranh cãi). Áp vào: sáu cặp của Lật cặp, từ mới trong Bốn giỏ.

---

## (b) Làm quen: năm phút đầu

### Hiện nay [Mã]
Màn tên game → bảng tạo nhân vật (tên và bốn hàng màu) → bảng kiểm tra trình độ → thả xuống đảo, thông báo 6 giây về cách đi. Nhiệm vụ đầu: chào Marlo → "Go to the boat" (**không có mũi tên** cho tới khi bấm 💡 Gợi ý) → luyện hai từ. Người mới gặp hai bảng trước khi được cử động.

### Đề xuất
| Phút | Người chơi làm | Màn hình | Khi họ kẹt |
|---|---|---|---|
| 0:00–0:20 | Bấm **Bắt đầu**, đứng ngay trên bến, Marlo trong tầm mắt | Không bảng nào. Vòng sáng dưới đất và bàn tay chạm: "Chạm xuống đất để đi" | 6 giây không đi: vòng sáng nhấp nháy, Momo đọc câu tiếng Việt trên màn hình. 15 giây: hiện thêm cần tròn hoặc hình phím WASD |
| 0:20–0:50 | Tới gần Marlo, bấm nút **Nói chuyện** | Mũi tên vàng tới Marlo; nút Nói chuyện đập nhẹ ở lần đầu | Đứng gần 5 giây không bấm: "Bấm nút này để nói chuyện" |
| 0:50–1:20 | Nghe "Hello!", chọn "Hello!" | Hai đáp án to, có loa và nghĩa. Marlo vẫy tay, một mảng bến có màu | Chọn "Goodbye": Marlo quay lưng, "Goodbye = tạm biệt"; thử lại |
| 1:20–2:10 | "Go to the boat." Đi tới thuyền | **Mũi tên bật sẵn ở lần đầu.** Bảng nhỏ: 🔊 câu tiếng Anh, nghĩa, hình ⛵ | 20 giây không gần hơn: máy quay lia tới thuyền rồi trả lại |
| 2:10–3:00 | Học `boat`, `red`; con thuyền đỏ lên ngay trước mắt | Mỗi từ: nghe → chạm đúng vật → màu trở lại. Không thẻ chữ dài | Sai: tên và nghĩa của vật vừa chọn, rồi hỏi lại |
| 3:00–3:30 | Marlo: "What is your name?" Gõ tên, chọn áo | Bảng tạo nhân vật dời về đây, có nút "Để sau" | Bỏ trống thì dùng tên mặc định như hiện nay |
| 3:30–4:00 | Chọn: "Mình mới bắt đầu" hoặc "Mình biết một ít" | Bảng trình độ dời về đây. "Mới bắt đầu" là nút chính, đi tiếp ngay | Bài kiểm tra vẫn dừng được bất kỳ lúc nào |
| 4:00–5:00 | Đánh thức một vật xám cạnh đường tới Pip | Nút 📒 Sổ tay hiện ra, kèm "Bạn đã biết 3 từ" và việc kế: Pip | Mũi tên tới Pip; menu khác vẫn ẩn |

### Luật kèm theo
- **Mỗi lúc một lời nhắc**, cố giữ khoảng tám từ (N1 nói về tiếng Anh; số chữ tiếng Việt là ước chừng). Làm đúng thì lời nhắc biến mất; đã làm được thì không nhắc lại.
- **Menu mở dần:** từ đầu chỉ ⚙️; 📒 sau từ đầu tiên; 🗺️ sau nhiệm vụ 1; 🎲 sau nhiệm vụ 2 (game đã có thông báo ở mốc này); còn lại sau nhiệm vụ 3. Tính từ `questsDone` nên không cần trường lưu mới. Người vào từ A2 thấy đủ.
- **Không chặn người giỏi:** màn tên có dòng nhỏ "Mình đã biết tiếng Anh, kiểm tra trước".
- **Không xoay máy quay bằng tay trong năm phút đầu.** Máy quay tự theo; kéo để xoay chỉ nhắc khi vật bị che.
- **Đốm Sương không xuất hiện** cho tới khi xong nhiệm vụ 1.

### Lưu ý khi làm
- [Mã] `main.ts` coi file lưu là có thật nhờ `stored.placed`. Dời bài kiểm tra ra sau thì phải đặt tạm `placed = 'PreA1'` và thêm cờ "chưa hỏi trình độ"; nếu không, thoát ở phút thứ hai là mất tiến trình.
- File: `src/main.ts` (khởi đầu, `drawTracker`, menu), `src/ui/intro.ts`, `src/content/quests.ts` (`q_arrival`, giữ nguyên id), `src/core/save.ts`, `src/world/world.ts` (vòng sáng, lia máy quay).
- Công: M–L. Làm trước, đều S: mũi tên bật sẵn ở `find` đầu tiên; lời nhắc cách đi ở lại tới khi đã đi được; ẩn menu.

### Đo bằng gì
Thời gian tới bước đi đầu tiên (mục tiêu dưới 20 giây), tới câu trả lời đầu (dưới 75 giây), xong nhiệm vụ 1 (dưới 4 phút); số lần phải nhắc; tỉ lệ xong nhiệm vụ 1 mà không cần người khác chỉ. Các mốc này là [SL], cần chỉnh theo người thật.

---

## (c) Từng trò

⭐ = đáng làm nhất của trò đó. Công: S dưới nửa ngày, M một hai ngày, L hơn. Mọi hiện trạng ghi ở đây là [Mã].

### 1. Khách chuyến phà (`guest`)
| Cải tiến | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|
| ⭐ Nhu cầu 1 là lượt mẫu: game hỏi hộ một câu, tô sáng "likes hot food" ở lời khách và ở thẻ hợp ý; nhu cầu 2 còn gợi ý, nhu cầu 3 tự làm | N17, N2 | Cao | M | `ui/guest.ts` |
| Chọn sai: đặt cạnh nhau "Khách nói …" và "Món này …", tô chỗ lệch. Nay chỉ có câu chê của khách | N12, N7 | Cao | S | `ui/guest.ts`, `game/guest.ts` |
| Ghép câu mời: giữ các mảnh đầu đã đúng, không xoá sạch; cho gỡ từng mảnh (nay không gỡ được) | N20 | Vừa | S | `ui/guest.ts` |
| Bấm Thôi rồi vào lại thì còn các lựa chọn đã xong | N5 | Vừa | M | `ui/guest.ts`, `core/save.ts` |

### 2. Vụ mất đồ (`mystery`)
| Cải tiến | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|
| ⭐ Thêm nghĩa tiếng Việt cho lời khai, câu hỏi và manh mối: `say()` hiện chỉ có loa và tiếng Anh | N8, N9 | Cao | S–M | `ui/mystery.ts`, `game/mystery.ts` |
| Sổ thành bảng: hàng là nghi phạm, cột là ở đâu / mang gì / làm gì, dòng 🧩 ở trên. Người chơi tự gạch người không khớp | N5 | Cao | M | `ui/mystery.ts` |
| Đoán sai: chỉ đúng ô mâu thuẫn trong bảng, không chỉ nhắc lại manh mối | N12 | Vừa | S | `ui/mystery.ts` |
| Từ A2: câu hỏi đã ghép đúng một lần thì lần sau bấm là hỏi luôn. Trò dài 1,6–6,5 phút vì ghép lại cho từng người | `PLAYTEST_SIMULATED.md` | Vừa | S | `ui/mystery.ts` |

### 3. Đài Tiếng Vọng (`radio`)
| Cải tiến | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|
| ⭐ Sai thì nói rõ: "Bạn chạm *box* (cái hộp). Đài nói: *Touch the …*". Nay chỉ "Chưa phải. Nghe lại nhé" | N12, N7 | Cao | S | `ui/radio.ts` |
| Tự bật mũi tên sau 30 giây tới A2, dùng chung với Bếp Nana | N1, N4 | Cao | S | `ui/radio.ts` |
| Thêm nút nghe riêng việc hiện tại; nay "Nghe lại" đọc cả bản tin | N20 | Cao | S | `ui/radio.ts` |
| 📄 Chữ hai nấc: từ khoá trước, cả câu và nghĩa sau | N15 | Vừa | M | `ui/radio.ts`, `game/radio.ts` |

### 4. Chữ bí mật (`secret`)
| Cải tiến | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|
| ⭐ Tới A1: hiện hình và nghĩa từ đầu. Trò thành nhớ chính tả thay vì mò chữ; nay nghĩa chỉ hiện khi còn ba lượt | N8; xem cả N11 | Cao | S | `ui/daily.ts` |
| Hàng chữ cái a–z cho biết chữ nào đã loại, chạm để gõ | N5 (giảm nhớ) | Cao | M | `ui/daily.ts`, `style.css` |
| Ô màu thêm dấu ✓ / ↔ / –, không dựa riêng vào màu | N5 | Vừa | S | `ui/daily.ts`, `style.css` |
| Còn hai lượt thì cho nghe từ | N15 | Vừa | S | `ui/daily.ts` |

### 5. Lật cặp (`pairs`)
| Cải tiến | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|
| ⭐ Mở cả 12 thẻ khoảng năm giây lúc đầu, và lật sai thì ghi nghĩa đúng của từ vừa lật | N12, N17 | Cao | S | `ui/daily.ts` |
| Từ mới trong ván lấy từ các nhóm nghĩa khác nhau | N16 (còn tranh cãi) | Vừa | S | `ui/daily.ts`, `learning/pick.ts` |
| Thẻ lật sai úp khi người chơi chạm tiếp, thay cho 0,9 giây cố định | N5 (tự quyết nhịp) | Vừa | S | `ui/daily.ts` |
| Xong ván: hỏi nhanh ba từ (từ → nghĩa) để có một lần gọi lại thật | N10, N11 | Vừa | M | `ui/daily.ts` |

### 6. Ghép câu (`order`)
| Cải tiến | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|
| ⭐ Sai lần đầu: giữ phần đầu đúng, đánh dấu chỗ bắt đầu lệch. Nay lời nhắc bảo "chạm một từ để gỡ ra" nhưng mã đã xoá hết | N12 | Cao | S | `ui/daily.ts` |
| Sai lần hai: một câu giải thích trật tự (chủ ngữ, động từ; tính từ trước danh từ), tái dùng `content/patterns.ts` | N12, N22 | Cao | M | `ui/daily.ts`, `content/patterns.ts` |
| Thêm nút Kiểm tra, không tự chấm khi chạm mảnh cuối. `ui/challenge.ts` đã làm vậy vì sợ chạm nhầm | N5 | Vừa | S | `ui/daily.ts` |
| Tới Pre-A1: mảnh đầu đặt sẵn ở câu 1–2 | N17 | Vừa | S | `ui/daily.ts` |

### 7. Nghe rồi gõ (`dictation`)
| Cải tiến | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|
| ⭐ Tới A1: chỉ gõ hoặc chọn một, hai từ thiếu; sau đó mới tăng tới cả câu. Nay người mất gốc phải gõ trọn câu ngay | N15, N17 | Cao | M | `ui/daily.ts` |
| So từng từ: từ đúng, từ thiếu, từ sai; bấm vào từ sai để nghe riêng | N12 | Cao | M | `ui/daily.ts` |
| Cho sửa một lần trước khi hiện đáp án | N20 | Vừa | S | `ui/daily.ts` |
| Lỗi gõ một chữ cái: nhận, nhắc nhẹ. Trừ khi khác biệt đó tạo thành từ khác hoặc là đuôi ngữ pháp | N20 | Vừa | M | `ui/daily.ts` |

### 8. Bốn giỏ (`groups`)
| Cải tiến | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|
| ⭐ Tới A1: nghĩa hoặc hình hiện từ đầu, và một giỏ được xếp sẵn hai từ làm mẫu. Nay nghĩa chỉ hiện sau khi đã sai | N17, N8 | Cao | S | `ui/daily.ts` |
| Sai thì nói "3 từ cùng nhóm, 1 từ lạc" và giữ lựa chọn | N12 | Cao | S | `ui/daily.ts` |
| Thêm nút Kiểm tra; nay chạm từ thứ tư là bị chấm | N5 | Vừa | S | `ui/daily.ts` |
| Điện thoại hẹp: hai hoặc ba cột, chữ từ 16px (nay bốn cột, 14px) | N6 | Vừa | S | `style.css` |

### 9. Chợ phiên (`market`)
| Cải tiến | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|
| ⭐ Nghe nhầm giá: cho nghe hai số cạnh nhau, tô chỗ khác ("thir**teen** / thir**ty**") | N12 | Cao | M | `ui/market.ts`, `game/market.ts` |
| Trả giá lần đầu có một dòng: "Trả thấp thì người bán có thể tăng lại. Còn N lần", và luôn hiện số lần còn | N1, N5 | Cao | S | `ui/market.ts` |
| Món đầu là mẫu, không mặc cả; mặc cả bắt đầu ở món hai | N1, N17 | Vừa | S | `ui/market.ts` |
| Thiếu tiền ở cuối: cho quay lại một món đã bỏ | N5 | Thấp | M | `ui/market.ts` |

### 10. Bếp Nana (`kitchen`)
| Cải tiến | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|
| ⭐ Nghe từng món: bảng nhỏ có nút 🔊 cho riêng món hiện tại, cả công thức là nút phụ | N5, N20 | Cao | S | `ui/kitchen.ts` |
| Tới A1: mũi tên bật sẵn ở món đầu, món sau chờ 30 giây như nay | N17, N21 | Cao | S | `ui/kitchen.ts` |
| Lúc nấu: sai thì nói đã chọn việc gì và Nana nói gì; đánh dấu việc đã xong | N12 | Vừa | S | `ui/kitchen.ts` |
| Giữ các món đã lấy khi thoát giữa chừng (trò phải đi nhiều) | N5 | Vừa | M | `ui/kitchen.ts`, `core/save.ts` |

### 11. Một câu cho hôm nay (`journal`)
| Cải tiến | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|
| ⭐ Tới A1: khung câu có chỗ trống ("I like ___.") và 4–6 từ có nghĩa để điền, thay cho đống mảnh rời | N17 | Cao | M | `ui/journal.ts`, `content/journal.ts` |
| Các mảnh từ có nghĩa tiếng Việt khi `viMode` là "show" | N8 | Cao | S | `ui/journal.ts` |
| Nói rõ máy chỉ kiểm khung câu, chưa kiểm ngữ pháp; đặt câu của bạn cạnh câu mẫu | N12, trung thực | Vừa | S | `ui/journal.ts` |
| Sau vài ngày, cư dân nhắc lại câu bạn từng viết | N14 (gắn với việc đã làm) | Vừa | M | `ui/journal.ts`, `content/chatter.ts` |

### 12. Lạc trong Sương (`lost`)
| Cải tiến | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|
| ⭐ Lần gọi sai cho biết câu nào không khớp chỗ đang đứng: "Bạn ấy thấy thuyền. Ở đây không có thuyền" | N12, N7 | Cao | M | `ui/lost.ts`, `content/lost.ts` |
| Tới A1: lần gọi đầu không trừ tim; sau 45 giây gợi ý khu | N5, N1 | Cao | S | `ui/lost.ts` |
| Hiện lời tả trong bảng nhỏ sau khi bấm 📄, khỏi mở lại bảng | N5 | Vừa | S | `ui/lost.ts` |
| Tim nhãn "còn 3 lần gọi": biểu tượng tim dễ bị hiểu sai | N19 | Vừa | S | `ui/lost.ts` |

### 13. Đua thuyền Tiếng Vọng (`race`)
| Cải tiến | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|
| ⭐ Lượt đầu tập lái: ba cổng, không giờ, không đá; cổng đầu có vệt sáng tới lối đúng | N5, N1 | Cao | M | `ui/race.ts`, `game/race.ts` |
| Trước khi đua cho nghe nhanh các từ mới của lượt này. Không dạy từ mới giữa trò phản xạ | [Cũ] Trancelation, deHaan | Cao | S | `ui/race.ts` |
| Turbo: chạm một lần để bật, không bắt giữ nút | N5 | Vừa | S | `ui/race.ts` |
| Tới A1: hết giờ vẫn cho về đích, chỉ mất sao tốc độ | N5 | Vừa | S | `ui/race.ts`, `game/race.ts` |

### 14. Tháp Sương (`tower`)
| Cải tiến | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|
| ⭐ Tới A1: ba tầng đầu không mất tim, và sau hai lần sai liền nhau thì cửa kế là từ đã vững | N5, N21 | Cao | S–M | `game/tower.ts`, `ui/tower.ts` |
| Màn cuối có nút "Luyện các câu vừa trượt" rồi mới Leo lại | N10, N12 | Cao | S | `ui/tower.ts` |
| Tầng 1 chỉ một cửa; chọn hai cửa giới thiệu từ tầng 2 | N1 | Vừa | S | `ui/tower.ts` |
| Đổi mục tiêu người mới: "lên tầng 5" thay cho "cao nhất có thể" | N9 (khó dần, có mốc) | Vừa | S | `ui/tower.ts` |

### 15. Kho của Rosa (`store`)
| Cải tiến | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|
| ⭐ Kho đầu là mẫu có hình: "a bucket" thì mọi cái xô sáng, "the bucket" thì chỉ cái Rosa vừa nói sáng. Thay cho đoạn chữ mở đầu | N1, N17 | Cao | M | `ui/store.ts` |
| Thêm nghĩa tiếng Việt cho lời Rosa: `line()` chỉ có tiếng Anh. Ẩn sau nút Dịch và ghi là có gợi ý, vì bản dịch có thể lộ đáp án | N8 | Cao | M | `ui/store.ts`, `game/store.ts` |
| Sai: trích lại câu trước của Rosa, tô món đã được nhắc | N12 | Cao | S | `ui/store.ts` |
| Chia 10–15 câu thành ba kho, mỗi kho một điểm dừng | N9 | Vừa | M | `ui/store.ts` |

### 16. Trạm gác bến phà (`gate`)
| Cải tiến | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|
| ⭐ Chuyến 1 làm mẫu một người ("Cô này có vé ✓ → lên") và chỉ có ba người; A1 cũng bắt đầu bằng một luật rồi mới lên hai. Nay chỉ Pre-A1 có một luật, và chuyến nào cũng xếp hàng dài | N1, N17 | Cao | M | `game/gate.ts`, `ui/gate.ts` |
| Mở cổng sai: chỉ một người cụ thể và luật dính tới họ. Nay có số người sai và câu luật, không nói ai | N12 | Cao | S | `ui/gate.ts` |
| Chạm một luật thì từ khoá (`hat`, `ticket`) sáng ở cả luật và nhãn người | N5 | Vừa | M | `ui/gate.ts` |
| Hiện "còn 1 lần mở cổng" ngay trên nút | N5 | Vừa | S | `ui/gate.ts` |

### 17. Đèn thời gian (`lamp`)
| Cải tiến | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|
| ⭐ Buổi 1 là buổi tập một câu: câu tự sáng khi đúng lúc vặn đèn, để thấy "is cooking" khớp lúc nào. Không tính điểm | N5, N17 | Cao | M | `ui/lamp.ts`, `game/lamp.ts` |
| Thắp sai: nói cảnh đang ra sao và câu cần gì ("Bánh đã xong. *is baking* cần lúc đang nướng") | N12 | Cao | M | `ui/lamp.ts`, `content/lamp.ts` |
| Nút ◀ ▶ giữ thì chạy tiếp; thanh kéo cao hơn 34px | N6 | Vừa | S | `ui/lamp.ts`, `style.css` |
| Tới A1: ba buổi thay vì năm | N9 | Vừa | S | `ui/lamp.ts` |

### 18. Momo làm theo lời (`momo`)
| Cải tiến | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|
| ⭐ Ghép theo ô: Put the [vật] [giới từ] the [chỗ]; mỗi ô chỉ hiện từ hợp. Nay bày một lúc khoảng 15 mảnh | N17, N5 | Cao | M | `ui/momo.ts` |
| Việc 1 làm mẫu: Momo tự nói và làm một câu, người chơi đổi một ô | N1, N17 | Cao | S | `ui/momo.ts` |
| Chưa giống tranh: nói khác ở đâu ("Bạn nói *under*, tranh là *on*") | N12 | Cao | S | `ui/momo.ts`, `game/momo.ts` |
| Nghĩa tiếng Việt cho lời Momo và các mảnh từ; mảnh từ cỡ thường, không phải nút `small` | N8, N6 | Vừa | S | `ui/momo.ts` |

### 19. Người đưa lời (`messenger`)
| Cải tiến | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|
| ⭐ Lần sai đầu nêu đúng chỗ cần đổi (`x.why`, ví dụ "I am, my → he is, his"). Nay người xếp mảnh chỉ thấy "Xếp lại nhé" | N12, N22 | Cao | S | `ui/messenger.ts` |
| Lời thứ nhất là mẫu: hai câu xếp cạnh nhau, mũi tên từ I sang he | N17 | Cao | S | `ui/messenger.ts` |
| Có nút nghe lại lời gốc một lần ngay tại người nhận, ghi là có gợi ý. Nay quên thì phải chạy về | N5 | Vừa | S | `ui/messenger.ts` |
| Giữ các lời đã đưa khi thoát giữa chừng | N5 | Vừa | M | `ui/messenger.ts`, `core/save.ts` |

### 20. Nói sao cho phải (`tact`)
| Cải tiến | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|
| ⭐ Thêm nghĩa tiếng Việt cho lời nhân vật và các câu trả lời. Nay chỉ có tiếng Anh, trong khi người Pre-A1 vẫn nhận cảnh mức A2. Dịch phải giữ sắc thái | N8, N9 | Cao | M–L (35 cảnh) | `content/tact.ts`, `content/tact-more.ts`, `ui/tact.ts` |
| Chưa tới A2 thì không đưa trò này vào "Ba trò hôm nay" | N9 | Cao | S | `ui/daily.ts` |
| Sau khi chọn: gắn nhãn "ấm / lạnh / gắt" cho cả ba câu để so | N12, N22 | Vừa | S | `ui/tact.ts` |
| Chọn câu kém thì cho nói lại một lần, không tính điểm | N5 | Vừa | S | `ui/tact.ts` |

---

## (d) Mười việc chung, theo thứ tự nên làm

| # | Việc | Trò hưởng | Cơ sở | Giá trị | Công | File |
|---|---|---|---|---|---|---|
| 1 | **Mọi câu tiếng Anh đều có nghĩa khi `viMode` là "show"**; có test để không sót. Câu mà bản dịch lộ đáp án thì để sau nút Dịch và ghi là có gợi ý | mystery, store, tact, momo, journal | N8, N9 | Cao | M | `ui/context.ts` (`lineEl`), các file trò, `tests/content.test.ts` |
| 2 | **Chọn trò theo trình độ:** thêm mức tối thiểu cho mỗi trò; "Ba trò hôm nay" chỉ lấy trò vừa sức. `picksOf` nay không xét trình độ | tact, lamp, messenger, store và Góc trò chơi | N9 | Cao | S | `ui/daily.ts` |
| 3 | **Bộ nhắc khi kẹt dùng chung:** đứng yên hoặc không gần hơn sau 20–30 giây, hoặc sai hai lần → nhắc, rồi mũi tên. Gồm cả bước `find` của nhiệm vụ | radio, lost, kitchen, guest, messenger, mystery, nhiệm vụ | N1, N4, N7 | Cao | M | mới `ui/nudge.ts`, `main.ts`, `ui/activity.ts` |
| 4 | **Khuôn phản hồi ba dòng khi sai:** bạn chọn gì (nghĩa) · đúng là gì · vì sao, kèm loa | Gần như cả 20 | N12, N7 | Cao | M | `ui/dom.ts` hoặc mới `ui/explain.ts`, từng trò |
| 5 | **Lượt mẫu thay thẻ luật** ở sáu trò phức tạp; trò đơn giản vào thẳng; thẻ đầy đủ nằm sau ❔ | guest, mystery, store, gate, lamp, momo | N1, N2, N3, N17 | Cao | L | `ui/howto.ts`, từng trò |
| 6 | **Chơi lại để tập:** xong hoặc thua thì chơi đề khác, không thưởng thêm. Cần hạt giống mới, và dọn `rounds`, `tried` của riêng trò đó | 18 trò đang khoá tới mai | N5, N20 | Cao | M | `ui/daily.ts`, `main.ts`, `game/daily.ts` |
| 7 | **Màn kết trung thực và có ích:** thua thì không 🎉; liệt kê từ đã trượt kèm loa (Tháp và Đua đã có) | Các trò tại chỗ và trò đi bộ | N14, N12 | Cao | S–M | `ui/daily.ts`, `main.ts` |
| 8 | **Sửa cỡ chạm và chữ:** mảnh từ và nút chính từ 44px, chữ từ 16px. `.tile` khai báo hai lần trong `style.css` (dòng 112 và 177): bản sau ép 40×40px, chữ trắng in hoa, nên có thể làm hỏng mảnh từ ở bước Ghép câu của nhiệm vụ. **Cần mở game kiểm** | momo, groups, secret, nhiệm vụ Ghép câu | N6 | Cao | S | `style.css` |
| 9 | **Giữ ván dở:** lưu bước hiện tại của trò đang chơi, vào lại thì "Tiếp tục" | guest, kitchen, messenger, mystery, radio | N5 | Vừa | M–L | `core/save.ts`, `ui/activity.ts`, `main.ts` |
| 10 | **Tự tăng giảm trợ giúp trong ván:** hai lần sai thì thêm gợi ý, hai lần đúng thì bớt. Chỉ đổi trợ giúp, không hạ trình độ; câu có trợ giúp ghi là `hinted` | Hầu hết | N17, N1; chưa có bằng chứng riêng cho game tiếng | Vừa | L | mới `learning/support.ts`, từng trò |

**Thứ tự đi:** việc 8, 2 và 7 đều nhỏ, có thể làm ngay cùng lúc với việc 1. Rồi 3 và 4, vì các trò dùng lại. Việc 5 nên thử ở hai trò (Khách chuyến phà, Đèn thời gian) trước khi làm cả sáu: N2 cho thấy hướng dẫn thêm cũng có thể gây hại.

**Ràng buộc phải giữ:** mọi câu trả lời qua `applyAttempt`; không đổi id đã phát hành; lượt mẫu và lượt tập không ghi vào trình độ; việc 6 giữ `firstToday`.

## Chưa trả lời được
- Người Việt mất gốc thật thấy đỡ khó hơn hay không: cần người thật, không suy ra được từ các nguồn trên.
- Bao nhiêu giây thì nên nhắc: 20–30 giây là ước chừng, dựa trên mốc 30 giây đang có ở Bếp Nana.
- Hiện nghĩa tiếng Việt từ đầu có làm người chơi ngừng nghe tiếng Anh không: nên so tỉ lệ nhớ sau một ngày (`recall`).
