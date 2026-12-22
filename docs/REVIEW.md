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
