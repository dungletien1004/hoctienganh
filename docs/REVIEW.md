# Đánh giá độc lập và QA: Echo Isle (2026-12-22)

## Phạm vi và cách làm

- Chơi bằng Edge ẩn (`playwright-core`), tắt toàn bộ âm thanh: `speechSynthesis`, `AudioContext`, nhận giọng đều bị stub.
- Đường người mới chơi ở `fa7ac47`, qua giao diện thật tới hết 3 nhiệm vụ bến cảng. Đường kiểm tra đầu vào chơi hai kiểu: luôn đúng và luôn sai. Các bước về sau được nhảy tới bằng cách sửa file lưu (chế độ dev).
- Trong lúc chơi, `main` thêm việc làm, Sương Chúa, trang sách, lời thoại dạo. Đã kiểm lại lỗi 1, 3, 20 và xem lướt phần mới ở `82e2d02`. **Số dòng theo `82e2d02`.**
- Điện thoại chỉ là giả lập khung 390×844, 360×640, 844×390. Chưa có máy thật, chưa có người học thật.
- Nhãn: **[chạy]** đã tái hiện trong trình duyệt; **[mã]** suy từ đọc mã.

## Điểm

| Tiêu chí | /10 | Lý do ngắn |
|---|---|---|
| Vui | 4,5 | Cốt truyện tốt, nhưng thao tác chủ yếu là bấm 1 trong 4; đánh thức từ lặp một kiểu |
| Dễ tiếp cận (người mất gốc) | 4 | Đoạn đầu ổn; sau đó gặp tường 5 từ không ai báo, câu ngữ pháp chưa dạy, câu ghép không nghĩa |
| Học được | 4 | Nhiều chỗ làm đúng được mà không cần hiểu tiếng Anh |
| Nhớ lâu | 4,5 | Có FSRS, nhưng dữ liệu đầu vào bị thổi phồng |
| Muốn quay lại | 4 | Có mục tiêu ngày và việc làm; phần thưởng chủ yếu là mũ áo |
| Đồ hoạ | 5 | Low-poly gọn, dễ nhìn; bong bóng xám giống nút UI, nhân vật bé và giống nhau |
| Điện thoại | 5 | Không vỡ khung, nhưng HUD chật và hướng dẫn dùng phím máy tính |

## A. Chặn chơi (sửa ngay)

### 1. Đóng thẻ "Đánh thức từ" làm kẹt cả game [chạy]
- **Tái hiện:** tới bong bóng xám → "Đánh thức" → bấm ✕ (ở thẻ học hoặc giữa câu hỏi). Sau đó không nói chuyện, đánh thức, làm nhiệm vụ được nữa; Đốm Sương và Sương Chúa cũng không chạy. Chỉ tải lại trang mới hết.
- **Nguyên nhân:** `src/main.ts:347` chờ `learnCard` và `ask` (`src/ui/challenge.ts:23`, `:50`). Hai Promise này không bao giờ resolve khi đóng bảng, nên `finally { busy-- }` không chạy.
- **Sửa:** cho hai hàm nhận tín hiệu đóng và resolve `null` (hoặc `Promise.race` với `onClose`). Thêm test e2e bấm ✕ ở từng loại bảng.

### 2. Câu "Báo lại cho Rosa" không thể suy ra đáp án [chạy]
- `src/content/quests.ts:154`: đề chỉ có "Report to Rosa. / Báo lại cho Rosa.", đáp án là "The animals are not hungry now". Không nói phải báo gì. Đây là nhiệm vụ chính, người mất gốc chỉ có thể đoán.
- **Sửa:** đề ghi rõ ý cần nói ("Nói với Rosa: bây giờ đàn vật không đói nữa"). Rà mọi bước `build` theo tiêu chí này và chấp nhận các trật tự đúng khác (ví dụ "Now the animals are not hungry").

### 3. Hết bến cảng là đụng tường 5 từ mà không được chỉ [chạy]
- **Tái hiện:** người mới xong 3 nhiệm vụ đầu, 0 từ. Nhiệm vụ chính ở làng bị khoá, bảng theo dõi lại ghi "❗ Pip cần bạn — con mèo…" (nhiệm vụ phụ). Bà Nana chỉ nói "Hiện chưa có nhiệm vụ mới". Chỉ khi hết nhiệm vụ phụ mới hiện "Đánh thức thêm từ".
- `src/main.ts:89-93` (`nextMain` rơi về nhiệm vụ phụ). Bong bóng từ cũng chưa được giới thiệu lần nào trong 3 nhiệm vụ đầu.
- **Sửa:** khi nhiệm vụ chính bị khoá vì khu vực, hiện "Đánh thức thêm N từ để mở Làng (x/5)" kèm mũi tên tới bong bóng gần nhất. Cho nhiệm vụ đầu tiên dạy đánh thức một từ.

## B. Logic học tập

### 4. Bài viết nhận cả câu vô nghĩa [chạy]
- "I have my a a a a a" qua bước viết "hai câu về gia đình", được "Đủ yêu cầu!" (`src/ui/steps.ts:167-185`). Lần kiểm đầu đúng thì được ghi là bằng chứng kỹ năng viết.
- Ngược lại người mất gốc không có lối ra: không ngân hàng từ, không gợi ý, không bỏ qua, bài mẫu chỉ hiện sau khi đã qua.
- **Sửa:** dưới B1 đổi sang điền khung câu hoặc ghép mảnh; có nút "Xem mẫu" (tính là có gợi ý). Đừng ghi bằng chứng "writing" từ phép kiểm cụm từ.

### 5. Bằng chứng trình độ ghi theo cấp người chơi, không theo cấp câu hỏi [chạy]
- `src/ui/steps.ts:25-26` dùng `level(c)`. Người xếp C2 trả lời câu PreA1 "A letter is in the box" → lưu `{level: "C2", ok: true}`. Người mới làm bài B1 thì ngược lại, sai bị tính vào PreA1.
- **Sửa:** truyền `q.level` vào `serve/sequence/build/mystery/write`; việc làm thêm dùng cấp của mẫu câu.

### 6. Đi bộ chỉ có thể "đúng" nên kỹ năng Nghe bị thổi lên [mã]
- `src/main.ts:277` và `:293` chỉ ghi `ok: true`. Đi lang thang đủ lâu là tới. Giao hàng lặp vô hạn nên bơm được bằng chứng Nghe ở cấp hiện tại.
- **Sửa:** không ghi bằng chứng cho tìm đường, hoặc ghi sai khi tới nhầm mốc.

### 7. "Nghe gọi món" thực ra là đọc [chạy]
- Ở chế độ hiện tiếng Việt (PreA1, A1), câu "One fish, please." hiện sẵn (`src/ui/steps.ts:39`). Nút "Hiện chữ" không làm gì, vẫn được tính là nghe không gợi ý (`:47`).
- **Sửa:** ẩn chữ mặc định ở mọi cấp; bấm "Hiện chữ" thì tính `hinted`; cho nút nghe chậm.

### 8. Câu đố đọc giải được bằng tiếng Việt [chạy]
- Ở PreA1/A1 mọi manh mối, câu hỏi đều có bản dịch ngay dưới (`src/ui/context.ts:36`, `steps.ts` `mystery`; trang sách `src/ui/pages.ts` cùng cách).
- Ở hội thoại và phá án, **14/17 câu có đáp án đúng là câu dài nhất**; thứ tự lựa chọn không xáo.
- **Sửa:** ẩn bản dịch manh mối, bấm mới hiện (tính gợi ý); xáo lựa chọn; làm phương án nhiễu dài tương đương.

### 9. Đúng ngay sau khi xem thẻ, hoặc bấm dò, vẫn được tính là nhớ [chạy]
- Thẻ từ hiện đáp án rồi hỏi ngay; `src/ui/challenge.ts:171-180` ghi như câu trả lời thật.
- Đánh thức từ: sai thì đáp án đúng được tô xanh, câu kế vẫn cùng từ; lần bấm đúng đó được ghi `Good` (`src/main.ts` vòng `while` trong `wordOrb`). Tôi sai 5 lần liền rồi qua: lịch chỉ ghi 1 sai + 1 đúng.
- **Sửa:** lần đầu sau thẻ học chỉ để tập (không tính bằng chứng); sau khi sai, hỏi lại sau vài mục và không tính là đúng sạch.

### 10. Kiểm tra đầu vào không có "Không biết" và dễ xếp quá cao [chạy + mô phỏng]
- Dòng chữ nói "Không biết cũng không sao" nhưng buộc phải chọn (`src/ui/intro.ts:65-89`).
- Mô phỏng 100.000 lượt thuật toán `src/learning/placement.ts`: **người đoán bừa bị xếp từ A1 trở lên 24%**, từ B1 trở lên khoảng 8%. Người chỉ biết PreA1 lên A1+ khoảng 41%.
- Bài sai trong kiểm tra thành "cây" trong vườn và lỗi trong sổ: người mới bị 4 từ chưa từng học (`father`, `red`, `water`, `come`), sau này hỏi lại không có thẻ giới thiệu.
- **Sửa:** thêm nút "🤷 Không biết"; không tạo thẻ FSRS từ bài đầu vào; đòi ít nhất 2 câu đúng ở cấp được xếp và không quá 1 sai.

### 11. Xếp cấp cao thì nhảy thẳng tới đoạn kết truyện [chạy]
- Đặt `placed = C2`: nhiệm vụ được chỉ là "Ione cần bạn". Chuỗi điều tra 11 nhiệm vụ trước đó bị bỏ qua (`src/game/rules.ts:78`, `src/main.ts:91-92`).
- **Sửa:** bắt đầu ở cốt truyện đầu với câu hỏi cấp cao hơn, hoặc có đoạn tóm tắt và hỏi "Xem lại từ đầu?".

### 12. Sổ lỗi khó hiểu [chạy]
- Hiện "Nhiệm vụ · Bạn trả lời: — · Đúng: 1 fish"; khi có chọn món thì hiện id kiểu `1 w_apple` (`src/ui/steps.ts:47`, `src/ui/panels.ts:45-46`).
- **Sửa:** lưu câu đề gốc và tên từ; "Đúng: 1 fish" kèm câu khách nói.

### 13. Đáp án đúng bị chấm sai [mã]
- `normalize` (`src/learning/challenge.ts`) không nhận chính tả Mỹ: `apologize`, `favorite`, `neighbor`, `gray`, `mom`.
- Câu "chọn tiếng Anh" có thể ra hai đáp án cùng nghĩa: `mum/mother`, `tree/plant`, `sorry/apologise`, `argument/quarrel`, `say/speak`, `nervous/worry`. Hai từ `cup`, `coffee` cùng icon ☕.
- Ghép chữ tự nộp khi đủ số ô, bấm nhầm ô cuối là sai luôn.
- **Sửa:** bảng từ đồng nghĩa; loại nhiễu trùng nghĩa; thêm nút "Kiểm tra" cho ghép chữ.

## C. Người mất gốc bị kẹt

14. **Ngữ pháp chưa dạy đã hỏi.** Nhiệm vụ 2 hỏi ngay "It ___ a boat" (am/is/are), đề không có tiếng Việt, chưa có lời giải thích nào trước đó. **[chạy]** Sửa: thêm thẻ mẫu câu 10 giây trước lần đầu gặp mỗi điểm ngữ pháp.
15. **Chỉ dẫn tìm đường chỉ có tiếng Anh** trên bảng theo dõi; nghĩa nằm sau nút "Gợi ý". Với PreA1 nên hiện cả hai.
16. **Chỉ dẫn nói tới vật không được giao hoặc không rõ:** "Take this carrot to it" (không nhận cà rốt), "Hang the first lantern" (không có đèn để treo), "follow the water" (`quests.ts:152`, `:544`, `:197`). Bước `find` chỉ cần tới gần là xong. **[mã]** Sửa: hiện vật cầm theo và hành động tại đích.
17. **Đốm Sương chen ngang truyện:** vừa đóng lời thoại ở quầy cá đã bị chặn bởi bảng ôn tập. **[chạy]** Sửa: cho vài giây miễn sau hội thoại, tắt hẳn đốm ở bến cho tới khi xong chương 1.

## D. Chỗ nhàm chán

- Đánh thức một từ = thẻ + 2 câu trắc nghiệm, lặp y nguyên cho mọi bong bóng. Để mở các khu cần 5, 14, 26, 40, 56 từ, tức phải "cày" giữa các chương. Sửa: xen dạng (kéo vật về đúng chỗ, nghe rồi chạy tới bong bóng đúng), đánh thức theo cụm 3 từ.
- Gần như mọi thử thách là chọn 1/N hoặc xếp mảnh. Không có hậu quả, nhân vật không phản ứng theo câu trả lời.
- Phần thưởng đánh thức (màu trở lại) là điểm mạnh nhất nhưng từng từ cho hiệu ứng như nhau. Nên có khoảnh khắc lớn theo mốc cả khu.
- Muốn quay lại: chưa có lý do cụ thể cho ngày mai (ví dụ một lá thư của Wren hiện thêm vài chữ mỗi ngày).

## E. Điện thoại

18. Toast đầu game bảo "Đi bằng WASD / phím mũi tên" trên màn cảm ứng (`src/main.ts:537`). **[chạy]**
19. **HUD che cảnh:** 8 nút menu chiếm cột phải cao khoảng 250px; ở 360×640, hai toast hoặc bong bóng lời thoại dạo phủ từ giữa màn xuống sát cần điều khiển. **[chạy]** Sửa: gộp menu phụ vào một nút; chỉ hiện một thông báo mỗi lúc.
20. **Màn ngang 844×390:** bảng phục vụ bị cuộn, mất câu hướng dẫn và nút nghe; phản hồi sai nằm dưới mép. **[chạy, `fa7ac47`]** Sửa: bố cục hai cột khi `max-height < 500px`, tự cuộn tới phản hồi.
21. `index.html` đặt `maximum-scale=1`, người mắt kém không phóng to được. Nút "Dịch/VI/Gợi ý" cao 30px, dưới mức chạm 44px. **[mã]**

## F. Nội dung Anh/Việt

22. Cửa hàng bán "feathers for **Pip**" nhưng Pip là cậu bé; con vẹt tên **Momo** (`src/ui/panels.ts:102-103`). **[chạy]**
23. Lời giải thích lộ ghi chú thiết kế: "(Pip trong game là cậu bé.)" (`src/content/drills.ts`, câu `object-pronoun`).
24. "Mùa thu hoạch bắt đầu vào mùa thu" lủng củng → "Vụ gặt bắt đầu vào mùa thu" (`words.ts`, `harvest`).
25. "Rabbits like a carrot" không tự nhiên → "Rabbits like carrots".
26. `road` = "con đường" và `sugar` = "đường" dễ lẫn ở câu hỏi nghĩa; ghi "đường (ăn)".
27. Ở mục Viết, đề tiếng Anh yêu cầu "two sentences" nhưng chỉ đếm số từ.

Chưa rà kỹ nội dung mới thêm ở `644f6b1` (từ, câu ngữ pháp, 24 trang sách, lời thoại dạo).

## G. Lỗi khác

- **"Chơi mới" không xoá màu trên đảo:** file lưu về 0 từ nhưng 14 bong bóng vẫn đã tỉnh; đánh thức lại không đổi gì (`world.ts:389` trả về sớm). **[chạy, `fa7ac47`]** Sửa: `location.reload()` sau khi tạo save mới hoặc đặt lại thế giới.

## Thứ tự đề nghị

1. Lỗi 1 (kẹt game).
2. Lỗi 2, 3 (người mới bỏ cuộc ở đây).
3. Lỗi 5, 6, 7, 9, 10 (số liệu học đang sai, càng để lâu file lưu càng lệch).
4. Lỗi 4, 8, 14, 19.
5. Phần còn lại.

## Lần 2 (kiểm ở `c689607`, 2026-12-22)

Chạy trên bản chụp `git archive c689607`, server riêng, tắt toàn bộ âm thanh. Điện thoại là giả lập cảm ứng 390×844, 360×640, 844×390, 667×375. Không có lỗi JavaScript trong các lượt chơi. **Số dòng theo `c689607`.**

### Điểm

| Tiêu chí | Lần 1 | Lần 2 | Lý do ngắn |
|---|---|---|---|
| Vui | 4,5 | 5,5 | Săn tiếng vọng bắt người chơi đi và nghe; hết kẹt game |
| Dễ tiếp cận | 4 | 6 | Tường 5 từ có chỉ dẫn, câu báo Rosa giải được, có "Không biết" |
| Học được | 4 | 5 | Nghe gọi món đã là nghe thật, ít đoán theo độ dài; thẻ mẫu câu lại lộ đáp án |
| Nhớ lâu | 4,5 | 5,5 | Số liệu bớt thổi phồng; đổi lại lại thiếu bằng chứng |
| Muốn quay lại | 4 | 5 | Có lá thư và săn tiếng vọng; thư hết sau 14 ngày |
| Đồ hoạ | 5 | 5 | Gần như không đổi |
| Điện thoại | 5 | 6 | Menu gập gọn, phản hồi tự cuộn tới; còn vài chỗ chồng nhau |

### Trạng thái mục lần 1

| Mục | Trạng thái |
|---|---|
| 1, 2, 3, 7, G | Đã sửa **[chạy]** |
| 6, 9, 13, 15, 18, 21–27 | Đã sửa **[mã]**. Còn lại: `mother` cho `mum` vẫn sai; nút nhỏ 36px, chưa tới 44px |
| 8 | Đã sửa phần lớn: đáp án đúng dài nhất còn 5/17 (trước 14/17), lựa chọn được xáo |
| 12 | Gần xong **[chạy]**: hiện tên món và câu khách; tiêu đề vẫn chỉ là "Nhiệm vụ" |
| 4, 10, 11, 14 | Mới sửa một phần, xem dưới |
| 5 | Đã sửa trong mã **[mã]** |
| 16, 17, 19, 20 | 19, 20 cải thiện, xem điện thoại; 16, 17 không kiểm lại |

### Cao

**L2-1. Câu ngữ pháp gặp lần đầu ở cấp cao không còn được tính là bằng chứng [mã, chạy một phần].**
- `src/ui/challenge.ts:184-197`: mọi mục chưa có thẻ đều `record(..., fresh)` → `noEvidence`. Với từ vừa xem thẻ, hoặc câu vừa xem mẫu, thế là đúng. Nhưng từ B1 trở lên không có thẻ mẫu (`:188` chỉ hiện ở chế độ `show`), câu hỏi là câu lạ thật sự mà vẫn bị bỏ.
- Đánh thức từ không bao giờ được tính (`src/main.ts:435`), đã chạy: đánh thức xong, bằng chứng rỗng.
- Hệ quả: lên cấp cần 20 câu đúng ≥85% ở cấp đó (`src/learning/proficiency.ts:40`), nay tích rất chậm; C2 chỉ có 12 câu ngữ pháp nên gần như phải đợi ôn lại.
- Sửa: chỉ đặt `noEvidence` khi người chơi **thật sự** vừa được cho xem đáp án (`learnCard` hoặc `patternCard` đã hiện).

**L2-2. Thẻ "Mẫu câu mới" in đúng đáp án của câu hỏi ngay sau nó (lần 1, mục 14) [chạy].**
- `src/ui/challenge.ts:49-57` điền đáp án vào chính `prompt`: thấy "It is a boat.", bấm, rồi bị hỏi "It ___ a boat." Người học chỉ chép.
- Sửa: ví dụ dùng câu khác cùng mẫu ("It is a fish.").

### Vừa

**L2-3. Bài viết vẫn qua được bằng câu vô nghĩa (mục 4) [chạy].**
- "I have my a a a a a" đã bị chặn, nhưng "I have My one two three four five" và "my xx yy zz I have qq ww" vẫn "Đủ yêu cầu" (`src/ui/steps.ts:179-181`). Bài mẫu xem rồi chép lại được.
- Viết không còn ghi bằng chứng, nên chỉ còn là vấn đề học, không làm sai số liệu. Sửa: dưới B1 đổi sang điền khung câu.

**L2-4. Săn tiếng vọng kiếm xu không giới hạn [mã].**
- `src/main.ts:143`: 5 xu mỗi lần đúng, chơi lại bao nhiêu lần cũng được, trong khi việc làm có trần ngày. Sửa: dùng chung trần.

**L2-5. Máy không có giọng tiếng Anh thì không chơi được săn tiếng vọng [mã].**
- `startHunt` (`src/main.ts:114`) không kiểm `canSpeak`; thanh theo dõi không có chữ. Sửa: hiện từ tiếng Anh khi không có giọng.

**L2-6. Lá thư của Wren lệch cốt truyện.**
- `src/content/letter.ts` câu 8–10: Wren thấy sương tràn vào làng, mọi người quên tên đồ vật, cô muốn giúp. Theo `src/content/quests.ts:11-13`, Wren đi phà lúc 9:15, rồi Ione mới tắt đèn và sương mới bắt đầu. **[mã]**
- Câu 2 lộ tên Wren ngay ngày đầu, trước khi người chơi phá ra chữ "W". **[chạy]**
- Sửa: viết lại 8–10 theo góc nhìn người đi xa; câu đầu ký "W.".

**L2-7. Xếp cấp cao vẫn bỏ qua phần lớn truyện (mục 11) [mã].**
- `src/main.ts:96-101`: C2 nay được chỉ tới đoạn A2 ở nông trại thay vì "Ione cần bạn", vẫn bỏ bến cảng và làng. Commit sau `c689607` có thêm phần tóm tắt truyện; lần này không kiểm.

**L2-8. Người đoán bừa vẫn dễ bị xếp cao (mục 10).**
- "Không biết" chạy tốt: toàn bấm "Không biết" thì ra Pre-A1 nhanh, 0 thẻ bị tạo. **[chạy]** Nhưng `result()` (`src/learning/placement.ts:25`) không đổi, nên ai đoán vẫn có khoảng 24% lên A1+.

### Thấp (giao diện)

- **360×640, mở menu ☰:** lưới 3 cột đè lên bảng nhiệm vụ, chữ bị cắt ngang **[chạy]**. Sửa: ẩn bảng theo dõi khi menu mở.
- **360×640, đầu game:** bong bóng lời thoại, toast và nút "Nói chuyện" xếp sát, chiếm gần nửa dưới; nút "VI" bị ép mép **[chạy]**.
- **📅 Hôm nay:** lá thư dài đẩy nút "Nhận 🪙" ra ngoài màn ở cả bốn khung; phải cuộn mới thấy **[chạy]**. Sửa: đặt mục tiêu ngày lên trước thư, hoặc thu thư lại chỉ còn câu mới nhất.
- **Màn ngang, phục vụ:** phản hồi sai đã nhìn thấy, nhưng nút nghe bị cuộn khuất một phần **[chạy]**.
- **Lá thư:** "Mai quay lại…" nhưng ngày chỉ tăng khi trả lời ít nhất một câu, ghé chơi thôi thì không; không có dấu hiệu báo câu mới **[mã]**.

### Phần mới chạy được

- Săn tiếng vọng: đủ 5 vòng, chọn sai có "Đó là quả cam. Nghe lại nhé.", nhãn từ được ẩn, lần chọn đầu ghi bằng chứng nghe.
- Lá thư: hiện đúng số câu theo số ngày, bản dịch ẩn sau "Dịch".
- Menu gập: mở đủ 9 nút ở cả bốn khung.
- **Trang sách:** chỉ đọc mã (ẩn dòng tiếng Việt, xáo lựa chọn); **chưa mở thử trong trình duyệt**.

### Nên làm trước

L2-1, L2-2, L2-6, rồi L2-4 và L2-3.

## Lần 3 (kiểm ở `15fcc22`, 2026-12-22)

Bản chụp `git archive 15fcc22`, server riêng, tắt toàn bộ âm thanh. **Số dòng theo `15fcc22`**; các commit sau đó chưa được đánh giá.

**Cách chơi thử người mới:** một kịch bản bấm qua giao diện thật, luôn trả lời đúng, **dịch chuyển tức thời** thay cho đi bộ. Đi hết được 23 nhiệm vụ tới dòng "Bạn đã hoàn thành mọi nhiệm vụ", 0 lỗi JavaScript. Kịch bản không cảm được "vui", không trả lời sai, không chơi việc làm. Đường đi bộ được kiểm riêng bằng cách quét va chạm: mọi mốc, nhân vật, bong bóng từ và trang sách đều tới được (chưa xét rào khu bị khoá).

### Điểm

| Tiêu chí | Lần 2 | Lần 3 | Lý do ngắn |
|---|---|---|---|
| Vui | 5,5 | 6 | Đảo có cảnh để khám phá; vòng đánh thức từ vẫn lặp |
| Dễ tiếp cận | 6 | 6,5 | Viết có khung câu; thẻ mẫu còn gây rối |
| Học được | 5 | 5,5 | Số liệu đúng hơn; thẻ mẫu hay dạy lệch câu đang hỏi |
| Nhớ lâu | 5,5 | 5,5 | Không đổi đáng kể |
| Muốn quay lại | 5 | 5 | Thư đã khớp truyện; sau kết truyện chỉ còn chăm vườn |
| Đồ hoạ | 5 | 7 | Bến, làng, hải đăng, biển, địa hình khác hẳn nhau và có nét riêng |
| Điện thoại | 6 | 7 | Menu mở không còn đè chữ; nút "Nhận" không cần cuộn |

### Trạng thái mục lần 2

| Mục | Trạng thái |
|---|---|
| L2-1 bằng chứng ngữ pháp | Đã sửa **[mã]**; chơi hết truyện có 13 bằng chứng ngữ pháp |
| L2-2 thẻ mẫu lộ đáp án | Sửa một phần, xem L3-2 |
| L2-3 viết vô nghĩa | Dưới B1 đã sửa bằng khung câu (có lỗi mới L3-1). Từ B1 vẫn kiểm như cũ **[mã]** |
| L2-4 xu săn tiếng vọng | Đã sửa **[mã]**: chung trần với việc làm, quá trần còn 1/3 |
| L2-5 không có giọng đọc | Đã sửa **[mã]** |
| L2-6 lá thư | Đã sửa **[chạy]** |
| L2-7 xếp cấp cao bỏ truyện | Có đoạn tóm tắt cho B1 trở lên **[mã]** |
| L2-8 đoán bừa | Cải thiện **[mô phỏng]**: người đoán lên A1+ còn 16,5% (trước 24%). Người chỉ biết PreA1 vẫn 22% |
| Giao diện 360×640, 📅 | Đã sửa **[chạy]** |
| Trang sách (lần 2 chưa mở) | Chạy được **[chạy]**: nhặt, đọc, trả lời sai thì nhắc đọc lại, rồi giải thích; lần đầu ghi bằng chứng đọc |

### Cao

**L3-1. Khung câu viết in ra chữ dính nhau [chạy].**
- Kết quả hiện và được đọc to: "My grandmother**is** a doctor", "close the gate**tonight**". Câu thứ ba, "I helped**Nana**", suy từ cùng cấu trúc **[mã]**.
- `src/ui/steps.ts:184`: hai ô chọn đứng liền nhau được nối không có dấu cách; trên màn hình hai ô cũng sát nhau.
- Đây là câu mẫu người học đem theo, nên phải đúng. Sửa: nối các phần bằng `' '` (phần dọn dấu cách đã có sẵn ở cùng dòng), thêm test cho cả ba khung.

### Vừa

**L3-2. Thẻ "Mẫu câu mới" lấy câu cùng điểm ngữ pháp nhưng khác đáp án, nên thường dạy lệch [chạy].**
- `src/ui/challenge.ts:188-191`. Cả 11 lượt thẻ ở PreA1/A1 đều có đáp án khác câu hỏi.
- "Đi với I thì dùng am" → hỏi "It ___ a boat". "Câu phủ định dùng any" → hỏi "I would like ___ water" (đáp án "some"). "I can swim: biết làm gì" → hỏi xin bánh "___ I have a sandwich".
- Ở `q_farm`, hai thẻ in sẵn chéo nhau: thẻ trước câu 1 là nguyên câu 2, thẻ trước câu 2 là câu 1 vừa làm.
- Sửa: mỗi điểm ngữ pháp một thẻ viết tay nêu đủ quy tắc (am/is/are, a/an, some/any), ví dụ không trùng câu nào trong bài.

**L3-3. Đánh thức từ là phần chán nhất, và chiếm nhiều nhất [chạy].**
- Đường chính buộc đánh thức 56 từ: 280 trên 684 màn hình của cả lượt chơi (41%), màn nào cũng theo đúng một khuôn thẻ → nghe → chọn tiếng Anh (`src/main.ts:425`).
- Bị dồn thành từng đợt 5, 9, 12, 14, 16 từ giữa các chương; càng về sau đợt càng dài.
- Câu thứ hai hỏi ngay sau thẻ nên gần như không phải nghĩ.
- Sửa: đánh thức theo cụm 3 từ (xem 3 thẻ rồi hỏi xen kẽ), đổi dạng theo khu (nghe rồi chạy tới, kéo vật về chỗ), và giảm mốc mở khu.

**L3-4. Cây trong rừng che mất màn hình [chạy].** Ở khu rừng, thông đứng giữa máy quay và nhân vật chiếm gần nửa khung 1280×800 và một mảng lớn trên 360×640, che cả bong bóng từ. Sửa: làm mờ cây chắn máy quay, hoặc dọn cây quanh đường đi.

### Thấp

- Bài viết từ B1 vẫn là ô trống cộng "Xem mẫu" chép được. Không còn ghi bằng chứng nên chỉ ảnh hưởng việc học **[mã]**.
- Kết truyện hay nhưng khép bằng một toast như nhiệm vụ thường; chưa có khoảnh khắc đóng chương (đảo đổi trời, trang tổng kết) **[chạy]**.

### Không thấy chỗ kẹt

Lượt chơi hết truyện không bị kẹt. Một lượt trước đó kịch bản đứng ở đợt đánh thức thứ ba vì không thấy nút "Đánh thức"; lần chạy lại có thử nhiều hướng tiếp cận thì qua. Chưa xác định được do nhân vật đứng gần che nút hay do kịch bản.

### Nên làm trước

L3-1 (sửa một dòng), L3-2, rồi L3-3.

## Lần 4 (kiểm ở `cf15d7f`, 2026-12-22)

Bản chụp `git archive cf15d7f`, server riêng, tắt toàn bộ âm thanh, khung 1280×800 và 360×640 (cảm ứng giả lập). Không có lỗi JavaScript. **Số dòng theo `cf15d7f`**; các commit sau đó chưa được đánh giá. Phần lớn trạng thái được dựng bằng cách sửa file lưu (chế độ dev).

### Lỗi tìm được

Không thấy lỗi chặn chơi.

**L4-1. Bấm "Tự gõ" nhưng vẫn ghi là câu chọn đáp án (vừa) [chạy].**
- `src/ui/challenge.ts:160` gán `ch` mới bên trong `ask()`, còn nơi gọi (`:207-212`) vẫn giữ `ch` cũ khi `record`.
- Gõ đúng "boat": file lưu ghi `passed: recall` và bằng chứng **từ vựng**; không có `type`, không có bằng chứng **viết**.
- Hệ quả: dạng gõ luôn bị coi là "chưa thử", kỹ năng viết không lên dù người học tự gõ.
- Sửa: `ask()` trả về `kind` và `skill` thực tế, `record` dùng giá trị đó.

**L4-2. Câu phải gõ không có "Chưa nhớ" và không có lối đi tiếp (vừa) [chạy].**
- `src/ui/challenge.ts:168` chỉ tạo nút khi câu có lựa chọn hoặc mảnh ghép. Ở câu "Viết bằng tiếng Anh", ô trống bấm "Kiểm tra" không có gì xảy ra; người quên từ chỉ còn gõ bừa hoặc đóng bảng.
- Đây là chỗ cần "Chưa nhớ" nhất. Sửa: hiện nút cho cả `type` và `cloze`.

**L4-3. "Sửa biển hiệu" trả xu không giới hạn (thấp) [chạy + mã].**
- `src/ui/signs.ts:26`: 2 xu mỗi biển đúng, không đi qua trần ca làm như phục vụ và săn tiếng vọng. Bấm bừa cũng được 2–3 trên 6.
- Sửa: dùng `payShift`.

**L4-4. Sổ lỗi không đọc được với các trò mới (thấp) [chạy].**
- `src/ui/panels.ts:55-61`: biển hiệu, lá thư, tính tiền đều mang tiêu đề "Nhiệm vụ". Lỗi lá thư chỉ còn "Bạn trả lời: an · Đúng: the", không có câu.
- Sửa: tra `id` theo tiền tố `sign:`, `letter:`, `price:` và hiện câu gốc.

**L4-5. Vài chỗ nhỏ (thấp).**
- Người chơi C2 gặp biển cấp A1–A2 ("There is many apples", "I lose my cat"): không đủ biển gần cấp thì lấy cả kho (`src/ui/signs.ts:15-16`). **[chạy]**
- Biển `preposition-move` có hai lỗi ("in to" và "from of") trong khi mỗi biển được giới thiệu là một lỗi. **[mã]**
- Chọn sai biển thì câu đúng không được tô xanh trong danh sách, chỉ ghi ở dưới. **[chạy]**
- Trả lời xong, nút "Chưa nhớ" vẫn còn, nằm giữa câu trả lời và phản hồi. **[chạy]**
- Chạm để đi không tự vòng qua vật cản: nhân vật dừng lại, phải chạm thêm. **[chạy]**

### Đã chạy đúng

- Đánh thức cụm 3 từ: đủ ba dạng (nghe, ghép chữ, chọn), ba từ cùng trở lại ở cả hai khung; đóng giữa chừng không kẹt.
- Chạm để đi: nhân vật đi tới, có vòng đích; chạm vào nhân vật thường đến đủ gần để nói chuyện.
- "Chưa nhớ" ở câu chọn: hiện đáp án và lý do.
- Lá thư: chọn sai thì báo và cho chọn lại, chọn đúng thì câu hiện đầy đủ.
- Tính tiền: ba khách, chọn sai có giải thích -teen/-ty và phát lại.
- Sổ Trí nhớ: báo "cần thêm dữ liệu" khi chưa đủ 10 câu. Phần trăm khi đủ dữ liệu chưa được kiểm.
- File lưu cũ (thiếu `letter`, `recall`, `yard`, `passed`) nạp được; bảng "Chào mừng trở lại" mở đúng.
- L3-1, L3-2 đã sửa trong mã. L3-4: cây không còn che nhân vật; tán ở mép dưới khung máy tính vẫn đặc.

### Điểm

| Tiêu chí | Lần 3 | Lần 4 | Lý do ngắn |
|---|---|---|---|
| Vui | 6 | 6,5 | Đánh thức theo cụm, có chuỗi thưởng; thêm việc để làm |
| Dễ tiếp cận | 6,5 | 7 | Chạm để đi, thẻ mẫu nêu đủ quy tắc |
| Học được | 5,5 | 6 | Biển hiệu đúng lỗi người Việt, luyện -teen/-ty; câu gõ ghi sai dạng |
| Nhớ lâu | 5,5 | 6 | Nhớ lại trước khi xem lựa chọn, có đo sau 1 ngày |
| Muốn quay lại | 5 | 6 | Thư phải giải mỗi ngày, sân nhà để trang trí, lời chào khi quay lại |
| Đồ hoạ | 7 | 7 | Không đánh giá thay đổi nhân vật và con vật một cách riêng |
| Điện thoại | 7 | 7 | Các bảng mới vừa khung 360×640 |

Điểm vẫn là cảm nhận của một người đánh giá chơi qua kịch bản, chưa có người học thật.

## Lần 5 (kiểm ở `d461005`, 2026-12-23)

Bản chụp `git archive d461005`, server riêng, tắt toàn bộ âm thanh. **Số dòng theo `d461005`**; các commit sau đó chưa được đánh giá. Không có lỗi JavaScript.

### Lỗi tìm được

Không thấy lỗi chặn chơi.

**L5-1. "Đặt vào đâu?" tự chấm sai ngay chỗ người chơi đang đứng (cao) [chạy].**
- `src/main.ts:184-191`: câu mới đặt `inside = -1`, nên khung hình kế tiếp coi vòng đang đứng là vừa bước vào và sau 0,9 giây chấm luôn. Khi câu mới dùng cùng mốc (đài phun nước hai lần liền), người chơi vừa đúng xong đã bị báo "That is to the left of the fountain… Thử chỗ khác".
- Trên 360×640 xảy ra 3/3 lần đổi câu cùng mốc; trên 1280×800 1/1.
- Cái sai này được ghi là lần trả lời đầu: vào sổ lỗi và bằng chứng nghe. Người chơi không làm gì mà trình độ bị trừ. Đứng gần mốc lúc nhận ca cũng bị chấm như vậy.
- Sửa: ở `nextPlacing` đặt `inside = world.ringAt()` sau `setRings` và để `since = 0`, chỉ chấm khi người chơi đổi vòng.

**L5-2. Bàn phím: Esc không đóng bảng, mở bảng thì tiêu điểm không vào bảng (vừa) [chạy].**
- `src/ui/dom.ts` (`modal`) không nghe Escape và không gọi `focus()`. Mở "Sổ tay" bằng Enter, tiêu điểm nằm ở `body`; Tab đi hết nút trong bảng rồi rơi ra ngoài.
- "Chỉ đường" (A2 trở lên): ô nhập không được chọn sẵn, trả lời xong nút "Khách tiếp" cũng không, mỗi khách phải dùng chuột hoặc Tab lại.
- Sửa: trong `modal` chuyển tiêu điểm vào bảng, bắt Esc (khi `closable`), trả tiêu điểm khi đóng.

**L5-3. Làm xong truyện sớm thì mất phần còn lại của lá thư đầu (vừa) [mã].**
- `src/ui/panels.ts:209`: `storyOver` thì chỉ hiện thư thứ hai. Thư đầu mở theo ngày (14 ngày); người học hết truyện trong vài ngày không bao giờ đọc được phần sau, các câu đã đọc cũng biến mất.
- Sửa: giữ thư đầu (mở trọn khi truyện khép), thư mới đặt bên dưới.

**L5-4. 360×640: bảng nhiệm vụ của "Đặt vào đâu?" che các vòng (vừa) [chạy].**
- Đứng cách đài phun nước 10–19 đơn vị, bảng chiếm từ y=80 tới 245 còn cả bốn vòng nằm ở y=98–168, tức là bị che hết. Vòng trái/phải chỉ rõ khi đã đi sát.
- Sửa: trên màn nhỏ bỏ dòng giải thích sau câu đầu, hoặc thu bảng còn câu lệnh và nút.

**L5-5. Chỗ nhỏ (thấp).**
- `src/ui/jobs.ts:84`: ô nhập thiếu `type: 'text'` nên không nhận kiểu dáng, hiện thành khung mảnh mặc định **[chạy]**.
- `src/ui/panels.ts:36`: `errorTitle` chưa biết tiền tố `guide:`, lỗi chỉ đường vẫn mang tên "Nhiệm vụ" **[mã]**.
- `src/main.ts:463`: kết truyện ghi "N ngày liên tiếp", nhưng `streak.days` là tổng số ngày đã ghé, không bao giờ đặt lại **[mã]**.
- "Chỉ đường" với người mới: câu đố dài ("the place at the harbor where Suri sells her catch") mà nút dịch chỉ ra "Khách đang hỏi một địa điểm. Đó là chỗ nào?", không dịch câu đố (`src/game/jobs.ts:101`) **[chạy]**.

### 15 phút đầu của người mới

Một kịch bản chơi từ màn hình đầu, không sửa file lưu, đi bằng cách bấm chuột xuống đất, chờ đọc theo độ dài chữ và cố ý trả lời sai một phần (từ: khoảng 15%; ngữ pháp: nhiều hơn). Đây là mô phỏng, không phải người thật, nên chỉ nói được về nhịp và độ lặp, không nói được người học có hiểu hay không.

- Sau 15 phút: 5 nhiệm vụ, 6 từ, không kẹt. Đường đi và dấu ❗ đủ rõ; kịch bản chỉ đi trượt 3 lần.
- **Chỗ chán nhất là câu sai quay lại y nguyên.** "___ is the key? It is in the box." hiện 4 lần trong 70 giây; "I would like ___ water" 3 lần trong 45 giây, cùng lời giải thích (`src/ui/challenge.ts:220`). Sai lần hai nên đổi sang câu khác cùng điểm ngữ pháp, hoặc để cuối buổi.
- **Nhịp đầu game nặng về thẻ:** nhiệm vụ "Grey Boxes" gồm 4 thẻ từ + 4 câu hỏi + 2 thẻ mẫu + 2 câu ngữ pháp liền nhau trước khi được đi đâu (khoảng 1 phút 50 giây).
- Bước "Look at the boxes" hoàn thành ngay khi vừa hiện vì người chơi đang đứng sẵn ở đó, nên chỉ dẫn không có ai đọc.

### Đã chạy đúng

- "Đặt vào đâu?": bốn câu, trả công; đặt sai thì nói vị trí đang đứng bằng tiếng Anh và tiếng Việt.
- "Chỉ đường cho khách": chọn đáp án ở Pre-A1, gõ ở A2, "Chưa nhớ", trả công theo số đúng.
- Kết truyện: bảng tổng kết vừa khung 360×640; sau đó bảng nhiệm vụ chuyển sang "Làm Bến cảng rực rỡ", có nút ôn khi từ đến hạn.
- Thư Wren thứ hai: mỗi ngày một câu, chọn xong báo "Mai sẽ có câu mới".

Chưa kiểm: sương quay lại mỗi ngày, huy hiệu vàng, săn tiếng vọng bằng câu ví dụ.

### Điểm

| Tiêu chí | Lần 4 | Lần 5 | Lý do ngắn |
|---|---|---|---|
| Vui | 6,5 | 6,5 | Thêm trò có đi lại; câu lặp kéo xuống |
| Dễ tiếp cận | 7 | 6,5 | Bàn phím thiếu, "Chỉ đường" khó với người mới |
| Học được | 6 | 6,5 | Giới từ bằng hành động, tự viết tên địa điểm |
| Nhớ lâu | 6 | 6 | Không đổi đáng kể |
| Muốn quay lại | 6 | 6,5 | Sau kết truyện còn việc để làm |
| Đồ hoạ | 7 | 7 | Không đánh giá riêng pháo hoa và đèn lồng |
| Điện thoại | 7 | 6,5 | Vòng bị bảng che, lỗi tự chấm lặp lại nhiều |

### Nên làm trước

L5-1, L5-2, câu sai lặp y nguyên, rồi L5-3 và L5-4.

## Lần 6 (kiểm ở `d18d33c`, 2026-12-23)

Bản chụp `git archive d18d33c`, server riêng (dev và `vite preview`), tắt toàn bộ âm thanh; micro là micro giả. Cây làm việc đang có sửa dở ở `src/world/landmarks.ts`, `scenery.ts`, không nằm trong bản kiểm. Không có lỗi JavaScript. **Số dòng theo `d18d33c`.**

### Lỗi tìm được

**L6-1. "Nhập file lưu" không làm gì cả (nghiêm trọng) [chạy].**
- `src/ui/panels.ts:316-317` ghi file nhập vào `localStorage` rồi `location.reload()`; lúc tải lại, `pagehide` (`src/main.ts:840`) ghi bản đang chơi đè lên.
- Thử với file hợp lệ (tên, 777 xu, B1) và file cũ chỉ có `v`, `name`, `coins`: sau tải lại vẫn là bản cũ, không báo gì. Người chuyển máy hoặc khôi phục sao lưu sẽ tưởng mất tiến trình.
- Sửa: đặt cờ để `pagehide` không ghi sau khi nhập (hoặc sau khi xoá), rồi thử lại bằng e2e: nhập, tải lại, đọc tên. "Chơi lại từ đầu" đã tránh bẫy này bằng `Object.assign`.

**L6-2. Chơi ngoại tuyến hỏng sau lần vào đầu tiên (cao) [chạy trên bản build].**
- `public/sw.js` chỉ cache những gì đi qua service worker; HTML, JS, CSS của lần đầu tải trước khi worker hoạt động. Sau một lần vào, cache chỉ có `/icon.svg`; tắt mạng rồi tải lại: `ERR_FAILED`.
- Sau hai lần vào thì chạy được. Chú thích trong file ghi "Offline play after the first visit" là chưa đúng.
- Sửa: cache sẵn trang và các asset trong `install` (danh sách sinh lúc build), hoặc trang gửi danh sách tài nguyên đã tải cho worker.

**L6-3. Săn tiếng vọng bằng câu ví dụ: nhiều câu không đoán được, đoán sai bị tính là nghe kém (cao với B1+) [chạy].**
- `src/main.ts:117-121`: câu ví dụ che từ. Trong một khu có nhiều đáp án hợp lý: "Open the ___", "This ___ is for you" (cake/letter), "The ___ is too hot" (soup/tea), "The ___ is big", "I like ___".
- Chọn cốc cho "Open the hmm." được ghi `listening`, đáp "door", trả lời "cup" vào sổ lỗi (`main.ts:146`).
- Sửa: chỉ dùng câu có đúng một đáp án (viết riêng một trường gợi ý), và lần đoán từ câu không ghi là bằng chứng nghe.

**L6-4. Kể lại: micro có thể vẫn bật sau khi tưởng đã xong (vừa) [chạy, micro giả].**
- Bấm ghi rồi bấm "Kể xong" trước khi cho phép: sang lần 2 thì micro bật, không có nút dừng nào gắn với bản ghi đó; tắt khi bấm "Kể xong" hoặc đóng bảng.
- Bấm nút micro hai lần trong lúc chờ quyền: một luồng **không bao giờ tắt**, kể cả đã đóng bảng.
- Sửa: khoá nút khi đang chờ quyền; sau `getUserMedia`, nếu `closed || !mic.isConnected || recorder` thì dừng luồng ngay (`src/ui/retell.ts:36-45`).

**L6-5. Chỗ nhỏ (thấp).**
- Sương quay lại chỉ hiện con Sương ở làng; bảng nhiệm vụ, lời chào không nhắc, người chơi đứng chỗ khác khó biết **[chạy + mã]**.
- Kể lại: bấm "Kể xong" ba lần không nói gì vẫn được 24 xu (vẫn nằm trong giới hạn ca trả đủ) **[chạy]**.
- Tải lại giữa ca "Đặt vào đâu?", "Săn", "Chỉ đường", "Kể lại" là mất ca, không hỏi **[chạy]**. Không hỏng file lưu; có thể chấp nhận.

### Đã chạy đúng

- Xuất file lưu: đủ trường. File JSON hỏng không làm mất bản đang chơi.
- Huy hiệu vàng: đặt mọi từ của làng ở mức nhớ vững thì có thông báo "Làng rực rỡ" và hiện trong Thành tựu.
- Sương hằng ngày: xuất hiện ở khu đã giải phóng sau khi hết truyện; thoát giữa trận thì vẫn còn, không kẹt.
- Săn tiếng vọng: đọc "hmm" đúng chỗ, sai thì đọc từ trơn.
- Kể lại khi từ chối quyền: báo rõ và vẫn làm tiếp được.
- Tải lại giữa nhiệm vụ truyện: còn nhiệm vụ, có nút "Tiếp tục".

Chưa kiểm: thắng Sương quay lại rồi sang ngày hôm sau, ghi âm bằng micro thật và nghe lại, ngoại tuyến trên điện thoại thật hoặc khi cài như ứng dụng. File cũ thiếu trường chỉ kiểm được bằng đọc `migrate` (`src/core/save.ts:86`, có điền mặc định), vì đường nhập đang hỏng.

### Điểm

| Tiêu chí | Lần 5 | Lần 6 | Lý do ngắn |
|---|---|---|---|
| Vui | 6,5 | 6,5 | Săn câu ví dụ thành đoán mò |
| Dễ tiếp cận | 6,5 | 6,5 | Chưa kiểm lại bàn phím |
| Học được | 6,5 | 6,5 | Thêm kể lại; săn câu ghi bằng chứng sai |
| Nhớ lâu | 6 | 6,5 | Huy hiệu vàng và Sương ngày hoạt động |
| Muốn quay lại | 6,5 | 6,5 | Sương ngày ít được báo |
| Đồ hoạ | 7 | 7 | Không đánh giá |
| Điện thoại | 6,5 | 6,5 | Không kiểm lại |

### Nên làm trước

L6-1, L6-2, L6-4, L6-3.

## Lần 7 (kiểm ở `8101ad8`, 2026-12-23) và tổng kết

Bản chụp `git archive 8101ad8`, server riêng (dev và `vite preview`), tắt toàn bộ âm thanh. Chỉ kiểm hồi quy của các sửa sau Lần 6; nội dung B2–C2 mới thêm không được đọc lại. `vitest` 58/58 đạt. Không có lỗi JavaScript. **Số dòng theo `8101ad8`.**

### Lỗi còn lại

Không thấy lỗi nặng.

**L7-1. 360×640: vòng của "Đặt vào đâu?" vẫn bị bảng nhiệm vụ che (vừa; L5-4 chưa hết) [chạy].**
- Đứng cách mốc 10 đơn vị: bảng kéo tới y=265, vòng sau/trái/phải ở y=186–227. Cách 19 đơn vị: cả bốn vòng ở y=141–199. Bật "Chữ to" thì bảng tới y=298, che cả vòng trước khi đứng cách 10.
- Sửa: trên màn thấp, từ câu thứ hai bỏ dòng giải thích và đưa "Bỏ ca" lên cùng hàng tiêu đề; hoặc đặt bảng xuống đáy khi đang chơi trò này.

**L7-2. Đóng bảng thì mất tiêu điểm (thấp) [chạy].**
- `src/ui/dom.ts:37-38` gọi `before.focus()` khi HUD còn `visibility: hidden` (lớp `behind` chỉ được gỡ ở `onChange`), nên tiêu điểm về `body`. Người dùng bàn phím phải Tab lại từ đầu sau mỗi lần đóng.
- Sửa: gọi `onChange` trước, rồi mới `focus()`.

**L7-3. Máy không có giọng đọc thì gợi ý chữ cái đầu không hiện (thấp) [mã].** `src/main.ts:329`.

### Đã chạy đúng

- Nhập file lưu: bản nhập (tên, 777 xu, B1) còn nguyên sau tải lại và chơi tiếp; file hỏng không đụng bản đang chơi; file cũ thiếu trường được điền mặc định.
- Ngoại tuyến trên bản build: tải lại được ngay sau lần vào đầu.
- Săn tiếng vọng bằng câu: có chữ cái đầu; chọn sai không còn vào sổ lỗi hay bằng chứng nghe.
- Bàn phím: mở bảng thì tiêu điểm vào trong, Esc đóng.
- Chữ to ở 360×640: các bảng không tràn ngang.
- Mưa dạng vệt hiện đúng.

Chưa kiểm: micro thật (phần nhả micro chỉ đọc mã ở lần này), điện thoại thật.

## Tổng kết sau 7 lần

| Tiêu chí | Điểm | Ghi chú |
|---|---|---|
| Vui | 6,5 | Nhiều việc làm hơn, nhịp đầu game còn nặng thẻ |
| Dễ tiếp cận | 7 | Bàn phím và ngoại tuyến đã dùng được |
| Học được | 6,5 | Có đọc, nghe, viết, kể; bằng chứng đã trung thực hơn |
| Nhớ lâu | 6,5 | Có ôn cách ngày, chưa có số đo trên người thật |
| Muốn quay lại | 6,5 | Sau truyện còn việc, lý do hằng ngày còn mỏng |
| Đồ hoạ | 7 | Ổn cho web game |
| Điện thoại | 6,5 | Bảng nhiệm vụ chiếm nhiều màn hình; chưa thử máy thật |

Điểm do một người đánh giá và kịch bản tự động, không phải người học thật.

### 5 việc đáng làm nhất

1. **Cho 3–5 người Việt ở mức A0–A2 chơi 20 phút, có quan sát.** Mọi điểm "dễ hiểu", "vui", "học được" ở đây vẫn là suy đoán. Ghi chỗ họ dừng, hỏi, bỏ qua; một tuần sau kiểm lại 10 từ.
2. **Rút nhịp 15 phút đầu:** xen đi lại giữa các thẻ (nhiệm vụ "Grey Boxes" hiện khoảng 12 màn liền trước khi được đi), để thẻ mẫu câu sau lúc đã cần dùng nó.
3. **Màn nhỏ:** thu gọn bảng nhiệm vụ khi đang đi (L7-1), rồi thử trên điện thoại thật, gồm cần điều khiển, giọng đọc và tốc độ khung hình.
4. **Lý do quay lại ngày mai:** một việc mới mỗi ngày nhìn thấy được ngay khi vào (từ đến hạn, Sương quay lại, câu thư mới) gom vào một chỗ.
5. **Kiểm tra người học dùng được tiếng Anh:** thêm vài tình huống phải tự viết hoặc nói câu trọn vẹn ở A2 trở lên (đã có "Chỉ đường" và kể lại, nhưng kể lại không kiểm gì).

Việc nhỏ đi kèm: L7-2, L7-3.

## Lần 8 — chơi thử tìm chỗ kém vui (kiểm ở `5b1d144`, 2026-12-23)

Bản chụp `git archive 5b1d144`, server riêng, tắt toàn bộ âm thanh. Kịch bản chơi như người mới (bấm thật, đi bằng cách chạm đất, có lúc trả lời sai) 18 phút ở mỗi cỡ 360×640 và 1280×800, rồi mở lại file lưu với đồng hồ cộng 26 giờ. Tôi xem một phần ảnh chụp. Chưa đủ 30 phút liền, chưa phải người thật, và "vui/chán" là đánh giá của tôi. Không xét phần trò chơi hằng ngày đang làm. Không có lỗi JavaScript.

Xếp theo tác động/công sức, việc đầu đáng làm nhất.

| # | Việc | Tác động | Công |
|---|---|---|---|
| 1 | **Có màn kết cho mỗi lượt ôn và trận Sương.** "Ôn 5 mục" lúc quay lại hỏi 8 câu (tính cả hỏi lại) rồi bảng tự đóng, không nói đúng mấy câu, được gì. `practice` đã đếm `right/total` (`src/ui/challenge.ts:227-228`) nhưng đóng luôn. Thêm thẻ kết: đúng x/y, cây đã tưới, xu, nút "đi tiếp". | Cao | Thấp |
| 2 | **Cho phần thưởng nhiệm vụ hiện ra.** `finishQuest` bắn pháo (`world.burst`) *trước* hội thoại kết nên bị bảng che; sau hội thoại chỉ còn một dòng toast (`src/main.ts:448-459`). Chuyển pháo và âm thanh xuống sau hội thoại, thêm thẻ lớn ✅ xu/XP và "tiếp theo: …". | Cao | Thấp |
| 3 | **Đếm chuỗi trả lời đúng trong lượt ôn/nhiệm vụ.** Câu đúng nào cũng cùng một "✨ Chính xác!" và một tiếng; chuỗi 🔥 chỉ có khi đánh thức từ. Hiện "Đúng 3 liền!" ở bảng phản hồi, âm cao dần. | Vừa–cao | Thấp |
| 4 | **Bong bóng xám thua NPC đứng gần.** Lượt điện thoại: nhiệm vụ "Đánh thức thêm 5 từ", nhân vật đứng ở bong bóng cạnh sạp cá, mũi tên vàng chỉ đúng chỗ, nhưng nút là "Nói chuyện với Suri"; kịch bản kẹt khoảng 10 phút (người thật sẽ đi vòng, nhưng sẽ bối rối). `near()` luôn ưu tiên NPC trong 3,4 đơn vị (`src/world/world.ts:656-660`). Ưu tiên từ *còn xám* khi nó gần hơn NPC, như đã làm khi săn tiếng vọng (`src/main.ts:754-758`). | Vừa | Thấp |
| 5 | **Sửa số "cây khát".** Ngày hôm sau Vườn ghi "Đang có 19 cây, **22 cây khát nước**" (điện thoại: 9 cây, 12 khát). `due` gồm cả câu ngữ pháp, "cây" chỉ đếm từ (`src/ui/panels.ts:198-202`; huy hiệu 💧 ở `src/main.ts:292` cũng vậy). Tách "22 mục đến hạn" hoặc chỉ đếm từ. | Vừa | Thấp |
| 6 | **Đừng hỏi lại ngay câu vừa sai.** Khi nó là mục cuối, "I would like ___ water" hiện 2–3 lần liền nhau, lần sau chỉ cần nhớ đáp án vừa thấy. Chen một mục đã biết vào giữa. | Vừa | Thấp |
| 7 | **Màu trở lại sau từng từ.** Đánh thức 3 từ: xem 3 thẻ rồi mới được hỏi, khoảng 40 giây mới có màu đầu tiên. Bức tường "thêm 5 từ" đến lúc khoảng phút thứ 7–8 và mất hơn 2 phút toàn thẻ. Đổi thành thẻ → hỏi → màu nổ ra, từng từ một (hoặc 2 từ, có hỏi xen). | Cao | Vừa |
| 8 | **Cắt chuỗi thẻ trong nhiệm vụ, cho làm trong thế giới.** "Grey Boxes" khoảng 14 màn liền, vừa xem thẻ "blue" là hỏi "blue". "Wren's Honey Cake" và "The Quiet Café" cũng nhiều phút đứng yên đọc bảng. Xen một việc đi/chạm vật sau 2 từ; hỏi lại từ sau đó vài màn. | Cao | Cao |

Đã ổn so với các lần trước: được đi ngay trong phút đầu, nhiệm vụ đầu xong sau khoảng 1,5 phút, lúc quay lại biết ngay có gì để làm.

## Lần 9 — Góc trò chơi và bản đồ mới (kiểm ở `244d9a3`, 2026-12-23)

Bản chụp `git archive 244d9a3`, server riêng, tắt toàn bộ âm thanh. Kịch bản chạy 7 trò ở 360×640 và 1280×800, người mới và đã mở hết (B1); lời giải lấy từ dữ liệu game, nên **độ khó và độ vui chỉ là đánh giá của tôi**. Không có lỗi JavaScript, không thấy nút nào tràn ngang. Bản đồ đẹp, đọc được trên cả hai cỡ; khu khoá ghi rõ cần bao nhiêu từ.

### Lỗi thật

**L9-1. Đóng rồi mở lại là "cày" được trình độ (nặng) [chạy].** Trò chưa xong thì mở lại vẫn đúng câu đó. "Nghe rồi gõ": thấy "Câu đúng: …", đóng bảng, mở lại, gõ y hệt → ghi *nghe đúng*, +2 xu; lặp 3 lần được 3 bằng chứng đúng cho một câu. `skillLevel` chỉ cần 8 mẫu đạt 75%, nên vài phút là được công nhận trình độ. "Ghép câu" cùng kiểu (`src/ui/daily.ts:108,139`, đọc mã). "Chữ bí mật" mở lại được đủ 6 lượt [chạy]; "Bốn giỏ" được lại 4 lần sai [mã]. Sửa: lưu tiến độ ván trong ngày (câu đang làm, lượt còn lại), hoặc đã hiện đáp án thì câu đó không ghi bằng chứng nữa.

**L9-2. Vụ mất đồ: đoán được mà không cần điều tra (vừa) [chạy].** Vừa nghe Pip là bốn nút buộc tội đã hiện; được đoán 2/4 nên đoán bừa trúng 50% (kịch bản đoán ngay người đầu và trúng, +40 xu vì là trò cuối). Ở B1 Pip không đưa manh mối nào. Đoán sai hết vẫn hiện "🎉 Xong rồi!" và trả đủ xu; bấm "Thôi" rồi vào lại thì được đoán lại. Sửa: chỉ cho buộc tội khi sổ có đủ manh mối; thua thì màn khác, trả ít hơn.

**L9-3. Đài Tiếng Vọng: tiếng Việt lẫn mạo từ Anh (thấp) [chạy].** "Đầu tiên, đi tới **the fish stall**", "đi tới **the café**. À xin lỗi…" (`src/game/radio.ts:28-31`). Cần tên tiếng Việt cho địa điểm.

**L9-4. Bốn giỏ, câu đố ghép từ: nhãn lặp (thấp) [chạy].** "sun + ___ · sun + ___", "book + ___ (book + ___)". `en` và `vi` giống nhau (`src/content/daily.ts`, `src/ui/daily.ts:212,229`). Cho nghĩa Việt thật (sunflower = hoa hướng dương…).

**L9-5. Tải lại trang giữa Đài/Vụ án thì mất ván, không báo (thấp) [chạy với Đài].** Trên điện thoại, trình duyệt tự nạp lại tab là chuyện thường.

### Khó hiểu hoặc chán, xếp theo tác động/công sức

1. **Người mới không học được gì từ "Bốn giỏ":** 16 từ chưa dạy, chạm chỉ nghe, không có nghĩa; thua thì đáp án là một khối chữ đậm kín màn hình kèm 🎉. Cho xem nghĩa sau mỗi giỏ, đáp án thành 4 thẻ, bỏ 🎉 khi thua. Thêm "gần đúng, còn 1 từ lạ".
2. **Kết quả trò nào cũng một kiểu** (🎉 + một dòng). "Đúng 4/5" không cho xem lại câu sai; "Lật cặp: 12 lượt" không biết tốt hay dở, không có kỷ lục.
3. **Vụ mất đồ không chỉ đường:** sau khi nghe Pip, mũi tên tắt, người chơi không biết nghi phạm đứng đâu trên đảo. Đánh dấu họ trên bản đồ mới.
4. **Dòng nhân chứng** "Suri và Mr. Quill và Captain Marlo" → dùng dấu phẩy.
5. **"Chữ bí mật" nhận mọi chuỗi** ("abc"), nên dò chữ cái dễ hơn nghĩ ra từ. Người mới gặp từ 3 chữ và được gợi ý nghĩa thì gần như chắc trúng; có thể chấp nhận, nhưng nên hiện bàn chữ cái đã loại.

## Lần 10 — test tự động cho Góc trò chơi (kiểm ở `55af772`, 2026-12-23)

`npm run e2e:games` (`tests/e2e-games.mjs`) chơi cả 9 trò ở 360×640, hai mức Pre-A1 và B1, tắt tiếng và giọng đọc. 251 kiểm tra, **250 đạt, 1 hỏng**. Không có lỗi trang, không tràn ngang.

**L10-1. Đài Tiếng Vọng: bỏ dở rồi vào lại, cùng một đồ vật được tính lần nữa (vừa) [chạy, B1].** Tìm đúng đồ vật → "Thôi" → vào lại → làm đến việc đó và chạm lại: thêm một câu trả lời (16 → 17), tức thêm bằng chứng nghe và xu cho đáp án đã biết. `touch` gọi thẳng `applyAttempt`, không qua `firstToday` như các trò khác (`src/ui/radio.ts:70`). Sửa: bọc bằng `firstToday(c.save.games, \`radio:${word.id}\`)`. Bản tin Pre-A1 không có việc tìm đồ vật nên không bị.

Test chưa kiểm: bấm micro, điện thoại thật, trò đang làm chưa commit (bếp); trò mới chưa có kịch bản sẽ bị báo tên ở dòng "not finished".

## Lần 11 — 11 trò trong Góc trò chơi có ngợp không (kiểm ở `ce45b80`, 2026-12-23)

`npm run e2e:games` đã thêm kịch bản Bếp Nana và Một câu cho hôm nay: **307/307 đạt** (11 trò, Pre-A1 và B1, 360×640, tắt tiếng). Lỗi L10-1 không còn. Chơi thử người mới 15 phút trên 360×640 bằng kịch bản (không phải người thật); không có lỗi JavaScript trong lượt đó.

### Thấy gì [chạy]

- **Có ngợp.** Bảng cao 1091 px trong khung 557 px: thấy trọn 4 mục, phải cuộn khoảng hai màn. Với người mới, **hai mục đầu tiên lại đang khoá** (Khách chuyến phà, Vụ mất đồ), Bếp Nana khoá nằm gần cuối.
- Mọi mục cùng một kiểu thẻ, không biết nên chơi gì trước, trò nào 1 phút, trò nào phải đi khắp đảo.
- Thưởng "chơi hết" (+25) đòi đủ mọi trò đang mở: 8 trò ở người mới, 11 khi mở Làng. Gần như không ai đạt, và nó biến trò chơi thành danh sách việc.
- **Người mới không được dẫn tới Góc trò chơi.** Trong 15 phút, nhiệm vụ và mũi tên không nhắc lần nào; trên điện thoại nút nằm sau "Thêm". Làng mở ở khoảng phút 8 và có thêm 3 trò, nhưng toast chỉ nói mở khu.

### Đề xuất cách sắp (theo thứ tự nên làm)

1. **"Trò hôm nay" một thẻ lớn ở đầu**, có nút "Chơi". Đổi theo ngày, chọn trong các trò đang mở; ngày đầu nên là Lật cặp (không cần gõ). Thưởng thêm cho đúng trò này.
2. **Hai nhóm, lưới 2 cột chỉ icon + tên**, thêm thời lượng:
   - *Ngồi chơi:* Lật cặp, Chữ bí mật, Bốn giỏ, Ghép câu, Nghe rồi gõ, Chợ phiên, Một câu cho hôm nay.
   - *Đi dạo trên đảo:* Đài Tiếng Vọng, Bếp Nana, Khách chuyến phà, Vụ mất đồ.
   11 ô là khoảng 6 hàng, gần vừa một màn 360×640; mô tả chỉ hiện ở thẻ lớn hoặc khi chạm.
3. **Trò khoá gom thành một dòng cuối:** "🔒 3 trò nữa mở khi tới Làng".
4. **Đổi thưởng "chơi hết" thành "chơi 3 trò hôm nay"**, hiện tiến độ ●●○ ở đầu bảng.
5. **Giới thiệu đúng lúc:** sau nhiệm vụ thứ hai, một lời của Momo kèm chấm đỏ trên "Thêm"/"Trò chơi"; khi mở Làng, toast nêu thêm "+3 trò mới".

Việc 3 và 1 rẻ nhất mà đỡ ngợp nhiều nhất.

## Lần 12 — người vào B1, và người chơi ngày thứ 7 (HEAD 6681e0e, 2026-12-23)

Server riêng cổng 5203 từ `git archive` HEAD, Edge không đầu, tắt tiếng, màn 360×640.

**Cách làm và giới hạn**
- (a) Chơi 20 phút bằng script bấm giao diện thật: làm bài đầu vào (đúng đến B1, bỏ trên B1) rồi đi theo dòng nhiệm vụ. Đoạn đi bộ thay bằng chờ 6 giây rồi dịch chuyển. Script không đi đánh thức từ, và kẹt 4,5 phút cuối ở bài sắp xếp công thức vì không biết giải (lỗi của script, không phải của game).
- (b) Từ save của người mới chơi 15 phút (lần 11), giả ngày bằng cách đổi `Date`. Ôn qua giao diện ở ngày +1 đến +3; ngày +4 đến +6 **không chạy được** (hết giờ); ngày +7 mở lời chào, góc trò chơi, mục tiêu, vườn, cửa hàng. Lặp đề: gọi trực tiếp hàm ra đề cho 14 ngày ở A1 và B1.
- Cảm giác "hay/chán" là đánh giá của tôi, chưa hỏi người chơi thật.

**Kết quả chính**
- Bài đầu vào: 12 câu, khoảng 25 giây máy, xếp đúng B1.
- 20 phút vai B1: 8 nhiệm vụ, 635 xu. Thẻ và câu hỏi đếm được: PreA1 16, A1 23, A2 11, **B1 0**. Câu B1 chỉ gặp trong hội thoại và bài viết của nhiệm vụ cầu.
- Sau nhiệm vụ cầu (phút 8:47), mọi nhiệm vụ chính từ `q_library` trở đi đều khoá (đã kiểm bằng `questState`): Phố cổ đòi 40 từ đã đánh thức hoặc xếp B2. Bảng chỉ đường quay về "Chào hòn đảo" (Pre-A1), dù `q_side_fern_trail` (B1) đang mở.
- Trong 42 từ rừng + nông trại không có từ B1 nào; B1 chỉ có 8 từ ở Phố cổ và 1 ở Hải đăng. Vì vậy đường mở Phố cổ toàn là từ PreA1–A2.
- Ngày quay lại: lời chào chỉ nêu "Ôn 5 mục" và "lá thư có thêm nét chữ". Không nhắc góc trò chơi, trò hôm nay hay thưởng 3 trò. Đốm Sương có chặn ngay khi vừa vào.

**Lặp đề trong 14 ngày** (số khác nhau)

| Trò | A1 | B1 |
|---|---|---|
| Chữ bí mật | 14/14 | 14/14 |
| Nhật ký | 14/14 | 10/14 (hết câu, lặp từ ngày 11) |
| Bốn giỏ | 6/14 | 6/14 |
| Bếp Nana | 5/14 | 7/14 |
| Hàng ở chợ | 12 món, lượt nào cũng quay vòng | 12 món |
| Khách phà (tên) | 11/14 | 11/14 |
| Vụ mất đồ (đồ bị mất) | 4–5 món | 4–5 món |
| Ghép câu / Nghe gõ (câu) | 63/70, 64/70 | 55/70, 64/70 |

**Xu**: cửa hàng tổng 1010 xu, cộng đồ trang trí sân 20 xu/từ đã đánh thức. Thu nhập: 3 trò 70 + mục tiêu ngày 60 = khoảng 130/ngày, chưa kể nhiệm vụ (tổng 3405 xu). Người B1 có hơn nửa giá cả cửa hàng sau 20 phút, nên từ giữa game xu không còn gì đáng mua (suy ra từ bảng giá, chưa chơi đến đó).

**Tối đa 8 việc, xếp theo tác động/công sức**

| # | Việc | Tác động | Công |
|---|---|---|---|
| 1 | `nextMain`: khi không còn nhiệm vụ chính ở trình độ người chơi, chỉ nhiệm vụ phụ cùng trình độ, hoặc "Đánh thức thêm N từ để mở Phố cổ", không quay về Pre-A1 | Cao | Nhỏ |
| 2 | Người xếp B1 được mở Phố cổ (hoặc hạ ngưỡng từ theo trình độ đã xếp). Hiện cốt truyện đứt sau 9 phút | Cao | Nhỏ, cần cân lại nhịp |
| 3 | Lời chào ngày mới thêm một dòng và một nút: "⭐ Trò hôm nay: … · chơi 3 trò +25 🪙" | Cao | Nhỏ |
| 4 | Thẻ từ và câu ôn của người B1 phải có B1: gói đánh thức hoặc "Gieo hạt" kèm 1–2 từ đúng trình độ; thêm từ B1 đặt ở Rừng | Cao | Vừa |
| 5 | Thêm câu nhật ký B1 (ít nhất 14), công thức và giỏ để không quay vòng trong một tuần; đồ bị mất đổi theo trình độ | Vừa | Vừa (nội dung) |
| 6 | Mốc theo ngày ghé (3, 7, 14): tặng đồ chỉ có ở mốc, hoặc một đoạn thư/kỷ niệm. Lá thư chỉ có 14 câu | Vừa | Vừa |
| 7 | Chỗ tiêu xu lặp lại: đồ theo mùa/tuần (mỗi tuần 1–2 món đổi), vẫn mua bằng câu tiếng Anh | Vừa | Vừa |
| 8 | Bài sắp xếp công thức: sau 2 lần sai nên tô bước đã đúng, tránh phải đoán lại từ đầu (chưa kiểm xem đã có gợi ý nào; cần người thử) | Thấp | Nhỏ |

**Đã xử lý (phiên chính, 10:57):** 1, 2 (Phố cổ mở từ B1; trình độ đã xếp được tính như số từ tương ứng, nên Hải đăng còn cần 16 từ thay vì 56), 3, 4 (một phần: mỗi nhóm đánh thức kèm một từ đúng tầm khi từ B1 trở lên; chưa đặt thêm từ B1 trong Rừng), 5 (nội dung quay đủ vòng mới lặp; nhật ký hết câu thì lấy câu chưa trả lời ở cấp dưới; 14 đồ bị mất), 6 (quà ở ngày ghé 3, 7, 14, 30), 7 (ba món đổi theo tuần). Mục 8: bài sắp xếp đã giữ các bước đúng, không phải làm lại từ đầu.
