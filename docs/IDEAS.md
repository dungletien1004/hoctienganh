# Đề xuất tiếp theo (đợt 2, 2026-12-22)

Xếp theo giá trị/công sức, cao trước. Công sức: **S** vài hàm và 1 test; **M** thêm một màn chơi; **L** đụng thế giới 3D và nội dung nhiều.
Nguồn **[S]** = chỉ thấy qua tóm tắt công cụ tìm kiếm, chưa đọc toàn văn. **[GĐ]** = giả định, chưa có bằng chứng, cần thử với người thật. Giá trị và công sức đều là phán đoán.
Mã nhắc tới theo `69b030a`; `main.ts`, `audio.ts` đang được sửa nên kiểm lại trước khi code. Mọi trường lưu mới đặt ở cấp đầu của `SaveData` và thêm vào `newSave()` để `migrate` tự điền.

## 1. "Chuyến đi hôm nay" và chào mừng quay lại (S)
- **Làm:** nút to trên thanh theo dõi khi không có nhiệm vụ đang dở, chạy 3 chặng: (1) `practice()` với `reviewQueue(save, knownIds, 8)`; (2) chỉ mũi tên tới bong bóng xám gần nhất (đã có logic trong `drawTracker`), đánh thức 1 từ; (3) `jobBoard` hoặc nhiệm vụ kế. Thanh 3 chấm, xong thì hiện tổng kết "nhớ đúng x/8".
- Không bao giờ hiện tổng số thẻ nợ. Nếu `streak.last` cách ≥3 ngày: "Mừng bạn quay lại", phiên này chỉ 5 mục.
- Cuối chuyến đầu tiên hỏi "Bạn muốn ghé đảo sau việc gì? (ăn tối / đi học về / trước khi ngủ)", lưu `save.cue`, hiện lại ở thanh theo dõi. Không gửi thông báo.
- **Kiểm chứng:** unit cho chọn số mục theo khoảng nghỉ; e2e: có 50 thẻ đến hạn vẫn chỉ hỏi ≤8; đi hết 3 chặng.
- **Nguồn:** đã gián đoạn thì dễ bỏ hẳn ([SSLA](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/acceptance-and-engagement-patterns-of-mobileassisted-language-learning-among-nonconventional-adult-l2-learners-a-survival-analysis/C1186B329F808A11DDF2C748E77FD1EE)) [S]; gắn việc học vào thói quen có sẵn hợp hơn chỉ nhắc nhở ([Stawarz và cs.](https://www.researchgate.net/publication/278405715_Beyond_Self-Tracking_and_Reminders_Designing_Smartphone_Apps_That_Support_Habit_Formation), nghiên cứu nhỏ) [S]. Con số 8/5 mục là [GĐ].

## 2. Nhớ ra trước, lựa chọn hiện sau (S)
- **Làm:** trong `ask()` (`ui/challenge.ts`), với `recall` và thẻ `stage ≥ 2`: che các lựa chọn, hiện hai nút "✍️ Tự gõ (+2 🪙)" và "Hiện lựa chọn". Tự gõ dùng `typeBox()` sẵn có và ghi `kind: 'type'`, skill `writing`. Thêm "🤷 Chưa nhớ" cho mọi câu trắc nghiệm: tính sai, không trừ gì khác, hiện đáp án.
- Giải quyết một phần lỗi trong `KNOWN_ISSUES.md`: đúng nhờ chọn 1/4 vẫn tính là nhớ.
- **Kiểm chứng:** unit: "Chưa nhớ" cho `Rating.Again`; e2e: ở stage 2 không thấy lựa chọn trước khi bấm. Theo dõi tỉ lệ người chọn "Tự gõ" (xem mục 5).
- **Nguồn:** gọi lại giúp nhớ ([Karpicke & Roediger](https://pubmed.ncbi.nlm.nih.gov/18276894/)); ở L2, lợi ích đi cùng việc gọi lại thành công ([SSLA](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/does-repeated-practice-make-perfect-the-effects-of-withinsession-repeated-retrieval-on-second-language-vocabulary-learning/F14BA8A576CD2563D14CEA46E35D842E)) [S]. Thiết kế nút là [GĐ].

## 3. Lá thư của Wren thành bài nghe–điền (S)
- **Làm:** câu mới nhất trong `letter()` (`ui/panels.ts`) bị "Sương che" 1–2 chỗ. Mỗi câu trong `content/letter.ts` thêm `gaps: { word, options[], point }`. Ưu tiên mạo từ, -s số nhiều, -s ngôi ba, thì quá khứ (ví dụ "My sister read**s** many book**s**"). Nghe bằng `speak()`, chọn hoặc gõ mảnh thiếu; điền đúng thì nét chữ hiện ra. Sai vẫn được đọc tiếp sau khi xem đáp án.
- Ghi `applyAttempt` id `letter:<n>`, skill `listening`, `hinted` nếu bấm "Dịch". Không có giọng đọc thì thành bài đọc, ghi skill `grammar`.
- **Kiểm chứng:** test nội dung: mọi `gaps.word` có trong câu; e2e: mở 📅, điền, câu hiện đủ, mở lại không hỏi lại.
- **Nguồn:** tiếng Việt không biến hình theo thì/số, không có mạo từ nên người Việt hay bỏ các mảnh này ([tổng quan lỗi](https://files.eric.ed.gov/fulltext/EJ1440877.pdf), bằng chứng chủ yếu mẫu nhỏ) [S]. Hiệu quả của nghe–chép: chỉ thấy tên nghiên cứu, chưa có kết quả, coi là [GĐ].

## 4. Tai thính nhiều giọng, bám âm hay sai (S)
- **Làm:** `say()` nhận thêm chỉ số giọng; `ears.ts` mỗi vòng đổi giọng `en-*` và tốc độ 0.85–1.05. Chọn cặp theo trọng số: nhóm `focus` sai nhiều (đếm từ `save.errors` có `point` trùng) ra nhiều hơn. Sau 6/8 đúng một nhóm, thêm vòng "Nghe trong câu": "I see a (ship/sheep)".
- Máy chỉ có một giọng thì giữ như cũ. Về lâu dài thu audio (đã có trong backlog) vì TTS có thể không tách được âm cuối.
- **Kiểm chứng:** unit cho hàm chọn cặp (bơm lỗi `k-g`, tỉ lệ nhóm này tăng); thử tay trên 2 máy rằng từng cặp nghe phân biệt được, cặp nào không thì loại.
- **Nguồn:** luyện nghe nhiều biến thể giúp cả nghe lẫn phát âm, hiệu ứng nhỏ–vừa ([meta HVPT](https://resolve.cambridge.org/core/services/aop-cambridge-core/content/view/6ABB8C1F32D88D53EA8D05A4565E76F6/S0272263125100879a.pdf/high-variability-phonetic-training-hvpt-a-meta-analysis-of-l2-perceptual-training-studies.pdf)) [S]; lỗi âm cuối của người Việt ([Nguyen 2019](https://hs.kku.ac.th/ichuso/2019/034-ICHUSO-2019.pdf)) [S]. Nghiên cứu dùng giọng người thật; giọng TTS thay thế được không là [GĐ].

## 5. Đo xem có nhớ thật không (S)
- **Làm:** `save.log: {t, id, kind, ok, gapDays, first}` (giữ 500 dòng), ghi trong `applyAttempt`; `gapDays` tính từ `last_review` trước khi `review()`. Thẻ "Trí nhớ" trong Sổ tay: tỉ lệ đúng lần đầu sau ≥1 ngày và ≥7 ngày, chỉ hiện khi đủ 10 mẫu. Kèm số ngày ghé. Dữ liệu ở trên máy, đi theo tệp xuất.
- **Kiểm chứng:** unit với `now` giả: ôn sau 8 ngày vào đúng nhóm; log không vượt 500.
- **Nguồn:** số ngày dùng app và streak không chứng minh đã học ([luận văn Duolingo](https://his.diva-portal.org/smash/get/diva2:2108365/FULLTEXT01.pdf)) [S].

## 6. Quán Nana Bo có hội thoại và giá tiền (S–M)
- **Làm:** sau mỗi đơn trong `cafeShift`, khách hỏi "How much is it?"; người chơi nghe Nana báo giá và chạm đúng tờ tiền/số trong 3 lựa chọn, có cặp 13/30, 14/40, 15/50. Cấp ≥A2 đổi chiều: khách hỏi "Do you have…?" và chọn câu đáp. Không đồng hồ.
- **Kiểm chứng:** unit: nhiễu luôn chứa cặp -teen/-ty khi giá thuộc nhóm đó; e2e một ca đầy đủ.
- **Nguồn:** nhiệm vụ có kết quả thật (TBLT; độ lớn hiệu ứng còn tranh cãi, [Boers và cs.](https://resolve.cambridge.org/core/journals/studies-in-second-language-acquisition/article/call-for-cautious-interpretation-of-metaanalytic-reviews/76C39A1C16E34AEA928E69FF89F69E72)) [S]. Việc người Việt lẫn -teen/-ty là [GĐ].

## 7. "Đặt vào đâu?": giới từ trong không gian 3D (M)
- **Làm:** nhiệm vụ giao hàng kết thúc bằng một lệnh: "Put the basket **behind** the well." Quanh mốc hiện 4 vòng sáng (in front of, behind, left of, next to…); đi vào một vòng để đặt, dùng `setCarry`. "Trước/sau" tính theo một mặt trước cố định của mốc và có biển mũi tên, để không phụ thuộc camera. A2+: hai lệnh nối nhau.
- Sai: đồ bật lại, Momo nói "That is *next to* the well".
- **Kiểm chứng:** unit cho toạ độ 4 vòng và chấm; e2e đặt đúng/sai; thử 3 người xem có hiểu "trước/sau" giống game không.
- **Nguồn:** game nghe theo kiểu TPR (Roblox, trẻ em) báo tăng khả năng nghe, trong [kết quả tìm TPR/giới từ](https://www.degruyterbrill.com/document/doi/10.1515/eujal-2023-0014/html) không thấy nghiên cứu nào về đúng giới từ: hiệu quả ở đây là [GĐ].

## 8. "Sửa biển hiệu": lỗi riêng của người Việt (M)
- **Làm:** vài biển gỗ trong làng hiện câu bị Sương làm hỏng: "I have two cat", "She is teacher", "Yesterday I go". Chạm vào chữ sai (hoặc khe thiếu), rồi chọn cách sửa; biển sáng lên. Nội dung `content/signs.ts`: `{tokens, badIndex, fix, options, point, explainVi, level}`, 24 biển, xoay 3 biển/ngày. Dùng lại `explainVi` của drill cùng `point`.
- Phản hồi đúng–sai luôn kèm câu hoàn chỉnh, để câu sai không phải ấn tượng cuối.
- **Kiểm chứng:** test nội dung (`badIndex` hợp lệ, câu sau sửa khác câu gốc); giáo viên duyệt; so tỉ lệ đúng theo `point` giữa lần 1 và sau 7 ngày (mục 5).
- **Nguồn:** [tổng quan lỗi](https://files.eric.ed.gov/fulltext/EJ1440877.pdf) [S]. Cơ chế "tìm lỗi" tốt cho người mới hay không là [GĐ]; chỉ mở từ A1.

## 9. "Kể lại cho Momo": nói 3 lần, tự nghe lại (M)
- **Làm:** sau bước `sequence` hoặc hết nhiệm vụ, mời (bỏ qua được) kể lại bằng 3 thẻ tranh. Lần 1 có đủ câu, lần 2 chỉ từ khoá, lần 3 chỉ tranh. Ghi bằng `MediaRecorder`, phát lại cạnh câu mẫu; blob giữ trong bộ nhớ, đóng bảng là xoá, không tải lên. Không chấm điểm, không ghi bằng chứng; thưởng xu cho việc hoàn thành. Không hỗ trợ/không cấp mic: đọc to và bấm "Xong".
- **Kiểm chứng:** e2e với mic giả và khi bị từ chối; không có request mạng; theo dõi tỉ lệ bỏ qua, >70% thì bỏ tính năng.
- **Nguồn:** kể lại rút ngắn dần (4/3/2) cải thiện độ trôi chảy, không cải thiện độ chính xác ([Tran & Saito 2021](https://discovery.ucl.ac.uk/10156231/1/OASIS_Summary_Tran_and_Saito_2021.pdf)) [S]. Bản rút gọn bằng thẻ tranh cho người mới là [GĐ].

## 10. Khu vực "làm việc trở lại" (L)
- **Làm:** khi một khu đạt 50% và 100% từ (`zoneSaturation`), cư dân nhờ một việc bằng câu dùng chính từ của khu ("Ring the bell", "Feed the duck"). Làm đúng thì có thay đổi thấy được và ở lại: thuyền ra khơi, chuông điểm, vịt bơi. Lưu `save.restored: string[]`, dựng lại khi tải.
- Bắt đầu với 1 khu (bến cảng) rồi mới nhân ra.
- **Kiểm chứng:** e2e đạt ngưỡng → làm việc → tải lại vẫn còn; đo draw call góc bến (đang khoảng 356) không tăng quá 10%.
- **Nguồn:** không có nghiên cứu trực tiếp, [GĐ]. Lý do: đánh giá độc lập thấy phần thưởng từng từ giống nhau, và hướng này tách khỏi "tô lại màu" của [Noun Town](https://store.steampowered.com/app/2313720/Noun_Town_Language_Learning/) [S].

## Cố ý không đề xuất
Đồng hồ đếm ngược, mạng sống, bảng xếp hạng, streak mất trắng, chấm "điểm phát âm" bằng nhận giọng trình duyệt ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API): âm thanh có thể được gửi lên máy chủ).

## Thứ tự làm đêm nay
1 → 2 → 3 → 4. Mục 5 nên vào sớm vì dữ liệu không thu lại được về sau. Mục 10 không nên bắt đầu khi chưa xong các mục trên.
