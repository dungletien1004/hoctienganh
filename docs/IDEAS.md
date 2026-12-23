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

## Sau kết truyện

Theo `main` tại `cf15d7f`. "Xong truyện" = `save.questsDone.includes('q_last_letter')` (viết một hàm `ended(save)` dùng chung). Mỗi việc ước chừng ≤1 giờ, gồm test; chỉ dùng cơ chế đã có. Sức hút của cả 5 việc là **[GĐ]**, chưa thử với người chơi. Xếp theo nên làm trước.

### E1. Mục tiêu mới: "Đảo rực rỡ"
- **Làm:** thay dòng "Hãy chăm vườn từ…" ở cuối `drawTracker` (`main.ts`) khi `ended`: cho khu có tỉ lệ từ `stage(cards,id) >= 3` thấp nhất, hiện "Làm <khu> rực rỡ: x/y từ nhớ vững" và nút "Ôn khu này" gọi `practice()` tối đa 8 từ của khu (ưu tiên đến hạn, rồi `stability` thấp). Đủ 100% thì thêm huy hiệu `gold_<zone>` trong `achievements.ts`, +150 xu, `world.celebrate(zone)`.
- Không còn từ nào đến hạn thì ghi "Mai quay lại", không cho ôn dồn để cày.
- **Kiểm chứng:** unit cho hàm chọn khu và danh sách ôn; huy hiệu chỉ cấp một lần.

### E2. Sương về theo ngày
- **Làm:** sau kết truyện, mỗi ngày một khu (chọn theo `dayKey()`) có Sương Chúa trở lại: thêm vào `bossZones()` nếu `save.fogDay !== dayKey()`. `bossFight` dùng 7 từ đến hạn hoặc yếu nhất của khu thay vì ngẫu nhiên. Thắng: +60 xu, đặt `save.fogDay`, không `push` huy hiệu lần nữa. Bỏ qua không mất gì, không cộng dồn.
- **Kiểm chứng:** unit: hôm nay đã thắng thì không xuất hiện, sang ngày thì có; e2e đổi ngày giả.

### E3. Khách du lịch hỏi đường (người chơi trả lời, không chỉ nghe)
- **Làm:** thêm việc trong `jobBoard`: nghe và đọc câu đố từ `PLACES` của `jobs.ts` ("Where is the place where you can borrow books?"), người chơi trả lời. Dưới A2 chọn 1 trong 4; từ A2 ghép mảnh hoặc gõ ("It is the library."), chấm bằng `normalize`, chấp nhận "the library". 4 khách mỗi ca, trả qua `payShift`. Chọn 1/4 ghi `hinted` khi đúng; gõ đúng ghi skill `writing`.
- **Kiểm chứng:** unit: nhiễu không trùng đáp án, mọi địa danh có đáp án được chấp nhận; e2e một ca.

### E4. Săn tiếng vọng nâng cao: nghe cả câu
- **Làm:** khi `ended` hoặc trình độ ≥B1, `sayHunt` đọc `word.ex` với từ đích thay bằng tiếng "hmm" ("I put my book on the… hmm"), hoặc đọc nguyên câu nếu `blank()` không tách được. Người chơi vẫn chạm vật như cũ. Máy không có giọng đọc thì hiện câu có chỗ trống. Thưởng 8 xu mỗi vòng đúng ngay.
- Lưu ý: câu ví dụ phải đủ gợi ý để đoán được từ; lọc trước những từ mà câu có thể khớp hai vật trong khu (danh sách loại trừ viết tay). Không lọc được thì giữ cách đọc nguyên câu.
- **Kiểm chứng:** test: mọi từ có vật 3D cho ra câu đọc khác rỗng; duyệt tay một khu.

### E5. Wren về đảo: thư mới có chỗ trống
- **Làm:** thêm `LETTER_AFTER` (14 câu, cùng định dạng `LETTER`, mỗi câu một chỗ trống mạo từ, -s hoặc thì) kể chuyện phà mùa xuân và Wren sống lại ở đảo ("Yesterday I walked to the harbor."). `letter()` trong `panels.ts` chuyển sang mảng này khi `ended`, với bộ đếm riêng `save.afterLetter` và `save.afterDay` (mỗi ngày tối đa mở một câu, không dùng `streak.days` vì người chơi lâu sẽ mở hết ngay).
- Nên có giáo viên hoặc người thứ hai đọc lại câu.
- **Kiểm chứng:** test nội dung: đáp án có trong lựa chọn; unit: cùng ngày không mở hai câu.

**Gợi ý thứ tự:** E1 → E2 (tạo nhịp ngày), rồi E3. E4, E5 khi còn giờ. E5 hết sau 14 ngày nên không thay được E1, E2.

## Trò chơi hằng ngày

Viết 2026-12-23, đối chiếu `main` tại `5b1d144`. Công sức, điểm và độ vui đều là ước đoán **[GĐ]**, chưa thử với người chơi. **[S]** = chỉ đọc tóm tắt công cụ tìm kiếm.

### Nghiên cứu nói gì (và không nói gì)
- Không tìm thấy nghiên cứu nào đo riêng hiệu quả của "câu đố mỗi ngày một lần" tới việc học tiếng. Phân tích gộp về công nghệ học từ vựng L2 cho tác động vừa ([Yu & Trainin, d ≈ 0,64](https://resolve.cambridge.org/core/services/aop-cambridge-core/content/view/08A549A6CFD1078406E6A4F8AFE28184/S0958344021000239a.pdf/a-meta-analysis-examining-technology-assisted-l2-vocabulary-learning.pdf)) [S], không phải bằng chứng cho riêng trò nào dưới đây.
- Vì sao trò mỗi ngày giữ chân: ván ngắn, mỗi ngày một đề (khan hiếm), dễ kể lại với người khác. Đây là ý kiến chuyên gia về trò đoán chữ phổ biến, chưa phải thí nghiệm ([Northeastern](https://news.northeastern.edu/2022/01/21/what-makes-wordle-so-g-r-e-a-t/)) [S]. Chơi mãi một kiểu cũng nhanh chán ([Penn Today](https://penntoday.upenn.edu/news/wordle-case-pure-play-cait-lamberton)) [S].
- Chuỗi ngày: chuỗi còn nguyên làm người ta tiếp tục, chuỗi **bị hiện là đã đứt** làm giảm động lực; cho sửa chuỗi thì đỡ ([Silverman & Barasch 2023](https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions)) [S]. Người ta có thể coi giữ chuỗi quan trọng hơn việc đang làm. Nghiên cứu về hành vi tiêu dùng, không phải học tiếng. Bằng chứng "chuỗi gây lo âu" tìm được chủ yếu là báo chí, yếu.

### Luật chung cho Góc trò chơi
- Không chuỗi có thể đứt, không đếm giờ, không thông báo, không hình phạt khi nghỉ. Giữ `streak.days` như "số ngày đã ghé" (chỉ tăng).
- Đề sinh từ `dayKey()`; lỡ ngày nào thì thôi, không dồn. Thưởng chỉ lần đầu trong ngày, chơi lại để luyện thì thoải mái.
- Mỗi ngày làm nổi **một** trò, các trò khác vẫn mở. Một ván 1–3 phút. Luôn có nút bỏ qua và xem đáp án.
- Đề lấy từ từ đã học (ưu tiên đến hạn); người mới chưa đủ từ thì dùng từ khu đầu. Kết quả đi qua `applyAttempt`: nhận diện không tính như tự viết ra; đúng sau gợi ý ghi `hinted`.
- Chia sẻ (nếu làm): chỉ chép vào clipboard một dòng biểu tượng không lộ đáp án, không bảng xếp hạng.

### Đề xuất
Thứ tự theo (học × vui) / công sức; thang 1–5.

| # | Trò | Học | Vui | Công | Điểm |
|---|---|---|---|---|---|
| T1 | Đồ vật đố bạn | 5 | 5 | 2 | 12,5 |
| T2 | Chữ giấu trong đèn | 3 | 5 | 2 | 7,5 |
| T3 | Cầu ván | 4 | 3 | 2 | 6,0 |
| T4 | Thư trong chai | 5 | 3 | 2 | 7,5 |
| T5 | Bốn giỏ chợ | 3 | 4 | 2 | 6,0 |
| T6 | Lưới đôi | 2 | 4 | 1 | 8,0 |
| T7 | Gói hàng lạc chỗ | 5 | 5 | 3 | 8,3 |
| T8 | Momo nói nhầm | 4 | 4 | 3 | 5,3 |
| T9 | Một câu cho hôm nay | 5 | 3 | 3 | 5,0 |

Theo điểm: T1, T7, T6, T2, T4, T3, T5, T8, T9. T2–T6 đang được phiên chính làm, nên việc **mới** đáng làm tiếp là T1 rồi T7.

**T1. Đồ vật đố bạn** (mới)
- Luật: 3 manh mối tiếng Anh, mở dần ("It is yellow." → "It is long." → "Monkeys like it."); chạy tới đúng vật trong làng rồi chạm. Đoán sớm được nhiều xu hơn, sai chỉ mở thêm manh mối. 3 vật/ngày.
- Học: nghe–đọc hiểu câu miêu tả, nối nghĩa với vật.
- 3D: dùng cơ chế chạm vật của Săn tiếng vọng; vật đúng nhảy lên. Cần viết manh mối tay cho khoảng 40 vật và kiểm không vật nào khớp hai bộ.

**T2. Chữ giấu trong đèn** (đoán từ 4–5 chữ)
- Luật: 6 lượt; mỗi chữ cái là một chiếc đèn: sáng (đúng chỗ), nhấp nháy (có nhưng sai chỗ), tắt. Sau lượt 3 cho xem hình hoặc nghĩa.
- Học: chính tả, cụm chữ tiếng Anh. Đoán xong hỏi nghĩa 1 câu; chỉ câu đó mới ghi bằng chứng nhớ.
- 3D: đèn treo trên hải đăng, giải xong đèn lớn quét đảo.

**T3. Cầu ván** (ghép câu)
- Luật: mỗi từ là một tấm ván, xếp đúng trật tự để qua suối; có 1 ván thừa từ A1. Sai thì ván lung lay ở chỗ đầu tiên sai.
- Học: trật tự từ, mạo từ, -s. Hiện luật ngắn từ `patterns.ts` sau khi sai.
- 3D: Pip bước qua cầu khi câu đúng.

**T4. Thư trong chai** (nghe rồi gõ)
- Luật: nghe một câu, gõ lại; nghe lại và nghe chậm tuỳ ý. Chỗ sai được gạch chân để sửa một lần.
- Học: tách âm thành chữ, âm cuối. Máy không có giọng đọc thì ẩn trò này.
- 3D: chai dạt vào bãi cát, mở ra là một mẩu chuyện nối tiếp.

**T5. Bốn giỏ chợ** (16 từ, 4 nhóm)
- Luật: chọn 4 từ cùng nhóm; sai 4 lần thì hiện đáp án. Người mới: nhóm theo chủ đề, hiện hình, không bẫy. Từ A2 mới có nhóm theo dạng từ (đều thêm -es, đều có âm /iː/).
- Học: nghĩa và quan hệ giữa từ (chỉ ghi nhận diện).
- 3D: quả/đồ vào 4 giỏ ở quầy Nana Bo.

**T6. Lưới đôi** (lật cặp)
- Luật: 6–8 cặp từ ↔ hình hoặc âm ↔ chữ; không đồng hồ.
- Học: ít (trí nhớ vị trí chiếm phần lớn); hợp làm trò nghỉ tay. Cặp âm ↔ chữ có ích hơn chữ ↔ hình.
- 3D: phơi lưới ở bến, mỗi cặp đúng gỡ được một con cá.

**T7. Gói hàng lạc chỗ** (mới)
- Luật: gió thổi 3 gói hàng; đọc/nghe mô tả ("It is under the bench, next to the well.") để tìm, rồi trả lại đúng chỗ theo lệnh.
- Học: giới từ, nghe lệnh, hỏi "Where is it?".
- 3D: dùng `game/place.ts` và `setCarry` đã có; đây là trò tận dụng thế giới 3D nhiều nhất.

**T8. Momo nói nhầm** (mới)
- Luật: Momo tả một góc làng bằng 4 câu, đúng 1 câu sai sự thật hoặc sai ngữ pháp. Đi tới nhìn, chọn câu sai, chọn cách sửa.
- Học: đọc kỹ, số nhiều, màu, vị trí.
- 3D: phải quan sát cảnh thật; dùng lại kiểu màn sửa biển hiệu. Cần soạn đề tay.

**T9. Một câu cho hôm nay** (mới)
- Luật: một cư dân hỏi một câu về chính bạn ("What did you eat?"); ghép mảnh hoặc gõ. Không chấm đúng–sai cả ý, chỉ soát khung câu và gợi câu mẫu.
- Học: tự tạo câu, thứ trắc nghiệm không cho được.
- 3D: câu trả lời lưu vào "Nhật ký đảo" đọc lại được. Lưu trên máy.

**Lưu ý khi đặt tên:** T2 và T5 dùng cơ chế giống những trò đố phổ biến. Dùng tên, màu, hình và đề của riêng Echo Isle như trên; không nhắc tên trò khác trong game. Đây không phải ý kiến pháp lý.

## Trò có chiều sâu (bổ sung 2026-12-23)

Mỗi ván nhắm 3–8 phút. Thời lượng, độ vui và công sức là ước đoán **[GĐ]**. Công: **S** logic thuần + 1 bảng; **M** thêm luồng trong thế giới 3D và nội dung vừa; **L** nhiều nội dung tay. Khác T1–T9 ở chỗ có hội thoại, di chuyển và nhiều bước. "Ngày" = `seeded('<trò>:' + dayKey())` trong `game/daily.ts`.

| # | Trò | Vòng chơi và luật | Kỹ năng theo CEFR | Cần soạn | Công | Khác nhau mỗi ngày |
|---|---|---|---|---|---|---|
| D1 | Vụ mất đồ | Hỏi dân đảo, loại trừ, chỉ ra người lấy. Đoán sai được thử lại 1 lần | PreA1–A1 has/is; A2 quá khứ; B1 phủ định, before/after; B2 lời kể gián tiếp | Mẫu câu hỏi, lời khai, 8 đồ vật | M | Thủ phạm, đồ, manh mối sinh từ seed |
| D2 | Đài Tiếng Vọng | Nghe bản tin, đi làm 2–5 việc theo đúng thứ tự | PreA1 go to; A1 then; A2 đính chính; B1 if/unless; B2 bản tin dài | Khung câu bản tin | S–M | Tổ hợp nơi, vật, người |
| D3 | Khách chuyến phà | Một khách mới: hỏi sở thích, dẫn đi, gợi ý đúng 3 thứ | A1 Do you like…?; A2 would like; B1 giải thích vì sao; B2 xử lý phàn nàn | 20 khách mẫu, nhãn cho nơi/món | M | Sở thích trộn ngẫu nhiên |
| D4 | Chợ phiên mặc cả | Ngân sách cố định, mua đủ danh sách; trả giá tối đa 3 lượt mỗi quầy | A1 số, How much; A2 so sánh; B1 lý do, điều kiện | Câu trả giá và phản ứng của 3 người bán | M | Danh sách, giá, độ dễ tính |
| D5 | Bếp Nana | Nghe công thức, lấy nguyên liệu trong làng, làm đúng thứ tự | A1 mệnh lệnh; A2 some/any, lượng; B1 before/until | 12 công thức | M | Công thức, 1 nguyên liệu bị thay |
| D6 | Người đưa lời | Nhớ lời A, chạy sang nói lại cho B | A2 He wants…; B1 He said that…; B2 câu hỏi gián tiếp | 30 lời nhắn kèm đáp án chấp nhận | M | Cặp người và lời nhắn |
| D7 | Lạc trong Sương | Một người lạc tả cảnh quanh họ; tìm ra rồi chỉ đường về | A1 there is, màu; A2 next to, past; B1 nhiều chặng | Đặc điểm của 24 địa điểm | M | Điểm lạc, điểm về |
| D8 | Thợ ảnh đảo | Được đặt "a yellow duck next to the pond"; đi tới, xoay máy, bấm chụp | A1 màu, danh từ; A2 giới từ; B1 đang làm gì | 40 đề; kiểm khung hình bằng phép chiếu camera | M–L | Đề và đối tượng |
| D9 | Họp hội đồng làng | Chọn phe, nêu 3 lý lẽ; Mayor Odile phản bác, chọn câu đáp | B1–C1 because, however, although | 20 đề, mỗi đề khoảng 12 câu | L | Đề xoay vòng (hết sau 20 ngày) |
| D10 | Chuyện bên lửa | Ghép truyện từ thẻ, Fern hỏi "What happened next?" | A2 quá khứ; B1 liên từ; B2 giả định | Thẻ mở, giữa, kết | M | Bộ thẻ rút ngẫu nhiên |

**Làm trước: D2 → D1 → D3.** D2 rẻ nhất vì tận dụng đi tới nơi, chạm vật, nói chuyện. D1 cho chiều sâu suy luận. D3 bắt người chơi hỏi và gợi ý, tức tự tạo câu.

### Chung cho D1–D3 (đọc trước khi code)
- Thêm id vào `GameId`; đánh dấu xong bằng `save.games`, thưởng một lần/ngày. Đề dở không lưu: tải lại thì sinh lại y hệt từ seed. Trình độ đổi giữa ngày có thể đổi đề, chấp nhận được.
- Sinh đề là hàm thuần, ví dụ `makeCase(day, level, openSpots)`, trong `game/<tên>.ts`; câu chữ ở `content/`. Chỉ dùng nơi và người đã mở khoá.
- `applyAttempt` chỉ gọi với **id từ vựng có thật** (id lạ sẽ thành thẻ và lọt vào đếm thành tựu). Hiểu cả câu không gắn được từ nào thì không ghi. Đã bấm "Dịch" hoặc "Chữ" thì `hinted`.
- Không đồng hồ, không mạng. Luôn có "Bỏ vụ này".
- Đang chơi thì khoá `hunt`, giao hàng, đặt đồ (một hoạt động một lúc). `interact()` ưu tiên trò đang chạy trước nhiệm vụ.

### D2. Đài Tiếng Vọng
- **Mở:** nút "📻" trong Góc trò chơi. Đài đọc cả bản tin; "Nghe lại" không giới hạn; "Chữ" hiện văn bản (tính gợi ý).
- **Dữ liệu:** `type Task = {kind:'go', spot} | {kind:'talk', npc} | {kind:'touch', wordId}`; `interface Bulletin {lines: Line[]; tasks: Task[]; decoy?: SpotId}`.
- **Số việc:** PreA1 2, A1 3, A2 3 + một đính chính ("not the well, the fountain"), B1+ 4 + một điều kiện ("If Suri is at the harbor, …"). Sự thật của điều kiện nằm trong chính bản tin, không phụ thuộc thời tiết trong game.
- **Khung câu:** mở ("Good morning, island!"), nối (First / Then / After that / Finally), `go`: "go to {spot}", `talk`: "say hello to {npc}", `touch`: "find the {word}". `touch` chỉ chọn từ đã thức và có vật 3D.
- **Chấm:** tới trong vùng của `spot` (như `checkErrand`), bấm nói chuyện với `npc`, chạm vật (như `huntPick`). Làm đúng việc kế thì qua. Chạm người/vật sai: đài nhắc lại câu đó, việc đó mất "sạch". Đi ngang chỗ khác không tính sai.
- **Ghi bằng chứng:** chỉ `touch` (`listening`, sạch hoặc `hinted`).
- **Không có giọng đọc:** hiện chữ, ghi skill `reading`.
- **Kiểm chứng:** cùng ngày và level ra cùng bản tin; không lặp nơi liền nhau; mọi đích đã mở; e2e dịch chuyển qua đủ việc (tắt âm).

### D1. Vụ mất đồ
- **Cốt:** "Someone took {item}!" 4 nghi phạm trong số dân đảo. Mỗi người có 3 thuộc tính sinh theo ngày: **ở đâu** (quán cà phê, bến, vườn, thư viện), **mang gì** (bag, box, basket, map), **đang làm gì** (reading, cooking, fishing, sleeping). Không dựa vào ngoại hình.
- **Vòng:** (1) Pip nêu vụ việc. (2) Đi hỏi 3 nhân chứng (không phải nghi phạm), mỗi người cho 1 manh mối về thủ phạm. (3) Hỏi nghi phạm: "Where are you?" / "What do you have?" (từ A2 dùng quá khứ, ghép câu hỏi bằng mảnh). Câu trả lời vào sổ vụ án bằng **tiếng Anh**. (4) Tố cáo với Pip: "It was {name}."
- **Dữ liệu:** `interface Suspect {npc; place; thing; doing}`; `type Clue = {attr:'place'|'thing'|'doing'; value; negated: boolean}`; `interface Case {item; suspects: Suspect[]; culprit; witnesses: {npc; clue}[]}`.
- **Sinh:** chọn thủ phạm; tạo 3 manh mối đúng với họ; chỉ nhận đề khi mỗi manh mối loại ít nhất 1 người khác và cả 3 cùng nhau chỉ còn đúng 1 người; không đạt thì rút lại bằng cùng dòng ngẫu nhiên.
- **Đủ người:** lúc đầu chỉ tới được Marlo, Pip, Suri (thêm Nana Bo khi mở làng, 5 từ; nông trại 14 từ). Chưa mở làng thì ẩn D1. Tới được dưới 6 người thì chơi bản nhỏ: nghi phạm là Marlo, Suri, Nana, còn Pip đưa luôn 2 manh mối, không cần nhân chứng.
- **Theo cấp:** PreA1 3 nghi phạm, 2 manh mối, dùng `place` và `thing`; A1 đủ 3 thuộc tính; A2 quá khứ; B1 có manh mối phủ định ("The thief wasn't at the dock."); B2 nhân chứng thuật lời ("Rosa said she saw a basket.").
- **Đoán sai:** Pip đọc đúng manh mối mà người bị tố không khớp; được tố thêm 1 lần; sau đó giải luôn. Kẻ "trộm" có lý do hiền lành ("I wanted to fix it.") để giữ giọng ấm.
- **Ghi bằng chứng:** không ghi lúc nghe lời khai. Khi ghép câu hỏi đúng ngay thì ghi trên từ vựng chính của câu (`grammar`).
- **Kiểm chứng:** quét 365 ngày × mọi level: luôn đúng 1 đáp án; mọi câu sinh ra đúng mạo từ a/an và thì; e2e một vụ đúng, một vụ sai.

### D3. Khách chuyến phà
- **Cốt:** mỗi ngày một khách ở bến, có tên, quê, 3 nhu cầu ẩn: **ăn/uống** (món trong thực đơn quán), **xem** (một địa điểm), **làm** (read, rest, fish, walk).
- **Vòng:** (1) Chào, khách giới thiệu. (2) Hỏi tối đa 5 câu chọn từ thực đơn câu ("Do you like fish?", "Are you hungry?", "Do you like quiet places?"); khách trả lời thật kèm manh mối. (3) Chọn gợi ý cho từng nhu cầu và **nói ra** bằng ghép mảnh hoặc gõ ("You can go to the library."). (4) Dẫn khách tới nơi "xem" (đi tới `spot`; bản đầu không cần khách đi theo, họ hiện lời khi tới). (5) Khách để lại lời nhắn trong sổ lưu niệm.
- **Dữ liệu:** `interface Option {id; kind:'food'|'place'|'activity'; en; tags: string[]}` (khoảng 24); `interface Guest {name; from; look; hello: Line}` (20); câu hỏi gắn với một tag.
- **Sinh:** với mỗi loại, chọn 4 lựa chọn; khách thích/ghét các tag sao cho đúng 1 lựa chọn hợp; 5 câu hỏi phải đủ để suy ra cả 3.
- **Theo cấp:** PreA1 1 nhu cầu, câu hỏi có sẵn; A1–A2 ghép câu hỏi; B1 khách đổi ý một lần và hỏi "Why?" (trả lời "Because it is quiet."); B2 khách phàn nàn, chọn câu xin lỗi và đề nghị khác.
- **Kết quả:** 1–3 bông hoa theo số gợi ý đúng; xu như nhau cho lần đầu trong ngày. Không có "thua".
- **Kiểm chứng:** 365 ngày: mỗi loại đúng 1 đáp án; `tags` mọi lựa chọn có ít nhất một câu hỏi hỏi tới; chấm câu gõ bằng `normalize`; người bản ngữ hoặc giáo viên đọc lại câu.
