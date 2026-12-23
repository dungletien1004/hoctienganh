# Soát nội dung Echo Isle (bản v1)

Cách làm: đọc toàn bộ `src/content/*.ts`, phần sinh câu trong `src/game`, `src/learning`, và các màn hình chấm bài. Đã chạy máy sinh đề thật bằng vitest (jobs, radio, lamp, store, market, mystery, kitchen, momo, gate, guest, spill, race, messenger, journal, placement). Mẫu ở `out.txt`, `orders.txt`, `ids.txt` cùng thư mục. Chưa chơi trong trình duyệt; các đoạn mã đề xuất chưa chạy trong game, trừ hàm `otherOrders` đã chạy thử trên toàn bộ câu ví dụ.

Mức: **P1** = trả lời đúng bị chấm sai, hoặc dạy sai. **P2** = tiếng Anh/tiếng Việt sai hoặc cản người mới. **P3** = nhỏ.

---

## P1

### 1. `g_a1_13` — có hai đáp án đúng
- Nguyên văn: `How ___ is this hat?` đáp án `much`, nhiễu `many`, `old`.
- "How old is this hat?" hoàn toàn đúng.
- Sửa:
```ts
['how-much', 'How ___ is this hat? It is ten coins.', 'much', ['many', 'old'], 'Câu trả lời là số tiền ("ten coins") nên hỏi giá bằng "How much". "How old" là hỏi tuổi.', 'The answer is a price, so ask "How much".'],
```

### 2. `g_c1_09` — câu mẫu sai tiếng Anh
- Nguyên văn: `___ the lamp extinguished, she went downstairs.` → `Having`; giải thích: "Having + O + V3: sau khi đã làm xong".
- Không có cấu trúc đó. Đúng là `Having extinguished the lamp, …` (Having + V3 + tân ngữ).
- Sửa:
```ts
['participle-clause', '___ extinguished the lamp, she went downstairs.', 'Having', ['Had', 'Being'], '"Having + V3 + tân ngữ": làm xong việc này rồi mới làm việc kia.', '"Having" + past participle shows the earlier action.'],
```

### 3. Trò "Ghép câu" (`order`) — trật tự khác vẫn đúng bị chấm sai
- `ui/daily.ts`, `check()` chỉ so với một trật tự. Trong các câu ví dụ có khoảng 40 câu còn trật tự đúng khác (danh sách đầy đủ: `orders.txt`). Ví dụ: "In the morning I walk", "Today it is sunny", "Sometimes we eat outside", "Close the gate, please", "Please come here".
- Nghĩa tiếng Việt còn kéo người học về trật tự kia: `w_sometimes` "Thỉnh thoảng chúng tôi ăn ngoài trời", `w_sunday` "Chủ nhật chúng tôi thăm bà", `w_doctor` "Hôm nay bác sĩ bận".
- Sửa: thêm vào `game/daily.ts`
```ts
const TAIL = /^(.+) ((?:every day|today|tonight|yesterday|this year|together|in the (?:morning|afternoon|evening)|at (?:night|noon|nine|seven|ten|twelve)|on (?:sunday|monday|tuesday|thursday|saturday))|for lunch)$/;
const ALSO: Record<string, string[]> = {
  'suddenly the light went out': ['the light suddenly went out', 'the light went out suddenly'],
  'together we can achieve this': ['we can achieve this together'],
};
/** Các trật tự khác vẫn đúng của câu. */
export function otherOrders(ex: string): string[] {
  if (ex.includes('?')) return [];
  const t = plain(ex), out = [...(ALSO[t] ?? [])];
  if (t.startsWith('please ')) out.push(`${t.slice(7)} please`);
  if (t.endsWith(' please')) out.push(`please ${t.slice(0, -7)}`);
  const m = t.match(TAIL);
  if (m && /^(i|we|it|he|she|they|the|my) /.test(t)) out.push(`${m[2]} ${m[1]}`);
  const s = t.match(/^(i|we|you|he|she|they) sometimes (.+)$/);
  if (s) out.push(`sometimes ${s[1]} ${s[2]}`, `${s[1]} ${s[2]} sometimes`);
  return out;
}
```
và trong `ui/daily.ts`: `const ok = [plain(w.ex), ...otherOrders(w.ex)].includes(plain(given));`

### 4. Bước "build" (ghép câu trong nhiệm vụ) — hai câu có đáp án khác
- `q_farm`: `The animals are happy now`. "Now the animals are happy" cũng đúng, và đề tiếng Việt ghi đúng trật tự đó ("bây giờ đàn vật vui rồi"). Sửa:
```ts
{ type: 'build', prompt: l('Tell Rosa the good news about the animals.', 'Nói với Rosa: đàn vật rất vui.'), answer: 'The animals are very happy' },
```
- `q_side_ione_lessons`: `I should never have let you go alone`. "I never should have let you go alone" cũng đúng. Sửa:
```ts
{ type: 'build', prompt: l('Help Ione say what she regrets.', 'Giúp Ione nói: lẽ ra chị không nên để em đi một mình.'), answer: 'I should not have let you go alone' },
```

### 5. `q_recipe`, bước xếp thứ tự — ba bước đổi chỗ được
- Nguyên văn: "Then put butter and honey in a bowl." / "Next, add two eggs." / "After that, add flour and mix."
- Then, Next, After that ngang nhau; không có gì cho biết trứng hay bơ vào trước. Người chơi bị báo "Chưa đến lượt bước này" dù suy luận hợp lý.
- Sửa:
```ts
l('First, wash your hands.', 'Đầu tiên, rửa tay.'),
l('Then put butter and honey in an empty bowl.', 'Rồi cho bơ và mật ong vào một cái tô không.'),
l('Next, add two eggs to the butter and honey.', 'Tiếp theo, cho hai quả trứng vào bơ và mật ong.'),
l('After the eggs, add flour and mix.', 'Sau trứng, cho bột vào rồi trộn.'),
l('Finally, bake the cake for thirty minutes.', 'Cuối cùng, nướng bánh ba mươi phút.'),
```

### 6. Câu gõ từ (`type`) — từ đồng nghĩa đúng bị chấm sai
- `learning/challenge.ts`, `isCorrect`. Đề chỉ có nghĩa tiếng Việt, đã thử: "ốm" gõ `sick` → sai; "nhỏ" gõ `little` → sai; "to, lớn" gõ `large` → sai; "nói" (`w_say`) gõ `speak` → sai; "bà" gõ `grandma` → sai; "kỳ nghỉ" gõ `vacation` → sai. Dính cả cửa "write" ở Tháp Sương và nút "Tự gõ".
- Sửa: thêm bảng và dùng khi `kind === 'type'`
```ts
const ALSO_RIGHT: Record<string, string[]> = {
  say: ['speak'], speak: ['say'], ill: ['sick'], small: ['little'], big: ['large'], holiday: ['vacation'],
  grandmother: ['grandma', 'granny'], grandfather: ['grandpa', 'grandad'], shop: ['store'], cookie: ['biscuit'],
  stone: ['rock'], present: ['gift'], torch: ['flashlight'], coat: ['jacket'], bike: ['bicycle'], picture: ['photo', 'painting'],
  rubbish: ['trash', 'garbage'], cup: ['glass', 'mug'], happy: ['glad'], fast: ['quick'], child: ['kid'], phone: ['telephone'],
  clock: ['watch'], lamp: ['light'], afraid: ['scared'], argument: ['quarrel'], quarrel: ['argument'], journey: ['trip'],
  path: ['trail'], house: ['home'], beautiful: ['pretty'], repair: ['fix'], hide: ['conceal'], conceal: ['hide'],
  hello: ['hi'], goodbye: ['bye'], 'thank you': ['thanks'], however: ['nevertheless'], nevertheless: ['however'], road: ['street'],
};
// trong isCorrect, dòng cuối:
return normalize(given) === normalize(c.answer) || (c.kind === 'type' && !!ALSO_RIGHT[c.answer]?.includes(normalize(given)));
```

### 7. Câu điền từ (`cloze`) ở mức B2 trở lên — không có gợi ý nên nhiều từ đúng
- `ui/challenge.ts`: nghĩa tiếng Việt chỉ hiện khi mức < B2. Người B2+ chỉ thấy "They found an _____ boat.", "Her answer was _____.", "He gave a _____ smile." Hàng chục từ đều đúng nhưng chỉ nhận một.
- Sửa: luôn cho nghĩa của từ
```ts
if (ch.kind === 'cloze') head.push(h('div', { class: 'hint' }, levelIndex(level(c)) < 4 ? ch.word!.exVi : `${ch.word!.vi} · bắt đầu bằng “${ch.word!.en[0]}”`));
```

### 8. `msg_49` — kể lại bằng "if" bị chấm sai
- Đáp án: `She asked whether you had eaten anything that day.` Người B2 gõ `She asked if you had eaten anything that day.` → `sameReport` trả `false` (đã thử). "if" ở đây là cách nói thường gặp nhất.
- Sửa trong `game/messenger.ts`: thay `.replace(/\bif\b(?= you were)/g, 'whether')` bằng
```ts
.replace(/\b(asked|wondered) if\b/g, '$1 whether')
```

### 9. `q_side_quill_last_entry`, khung viết — câu ghép ra sai ngữ pháp
- Màn hình ghép thành `The fog did not lift not until both sisters had spoken.` (phủ định hai lần; câu mẫu có dấu phẩy nhưng khung thì không).
- Sửa:
```ts
frame: ['It was', ['not until', '*no sooner', '*not since'], 'both sisters had spoken that the fog lifted. Be that as it may, it', ['may yet return,', '*may yet to return,', '*may yet returned,'], 'and whoever', ['reads', '*read', '*reading'], 'this should not wait ten years', ['to answer.', '*for answer.', '*answering.']],
sample: 'It was not until both sisters had spoken that the fog lifted. Be that as it may, it may yet return, and whoever reads this should not wait ten years to answer.',
```

---

## P2 — tiếng Anh, tiếng Việt, đáp án

### 10. `however` / `nevertheless` cùng nằm trong một câu trắc nghiệm
- Chạy 1.000 lần: khi hỏi `however`, `nevertheless` xuất hiện trong lựa chọn 59% số lần ("tuy nhiên" / "dù vậy"). `regret`/`remorse` và `grudge`/`resentment` 17%. Các cặp dưới đây 3–5%.
- Sửa: thêm vào `SYNONYMS`
```ts
['however', 'nevertheless'], ['regret', 'remorse'], ['grudge', 'resentment'], ['conceal', 'hide'], ['reliable', 'plausible'],
['desolate', 'abandoned'], ['taciturn', 'laconic'], ['find', 'discover'], ['arrive', 'come'], ['thorough', 'meticulous'], ['mitigate', 'assuage'],
```

### 11. "xanh" dịch cho cả blue và green
- `w_blue` "Biển màu xanh." và `w_green` "Chiếc lá màu xanh." là hai từ học trong nhiệm vụ thứ hai. Người mất gốc đọc xong tưởng blue = green.
- Sửa `exVi`: `w_blue` → `Biển màu xanh dương.`; `w_green` → `Chiếc lá màu xanh lá.`; `w_car` → `Xe của anh ấy màu xanh dương.`; `w_dress` → `Cô ấy có chiếc váy xanh lá.`
- Cùng lỗi: `s_prea1_05` → `Biển màu xanh dương.`; `p_01` lựa chọn Blue → `Xanh dương`; `game/momo.ts` `sách xanh`, `bóng xanh` → `sách xanh dương`, `bóng xanh dương`, `táo xanh` → `táo xanh lá`; `game/mystery.ts` `cái cốc xanh` → `cái cốc xanh dương`; `lost.ts` dock `cổng lớn màu xanh` → `cổng lớn màu xanh dương`.

### 12. `retell.ts` "Lá thư muộn" — thầy Quill thành "she"
- `When Quill opened it, she realised it was meant for her.` Mọi nơi khác là Mr. Quill / thầy Quill.
- Sửa: `When Mr. Quill opened it, he realised it was meant for him.` (khoá `opened · realised · for him`) và `If he had read it earlier, he would have answered it.`

### 13. Fern lúc nữ, lúc nam
- `tact.ts`, `tact-more.ts`, `retell.ts`, `q_side_fern_fog` gọi Fern là she/cô. Nhưng `fern_1..3` (`stories.ts`) dịch "Anh nghe thấy…", và `lamp.ts` dùng hình 🧔.
- Sửa trong ba chuyện của Fern: "anh/Anh" → "tôi/Tôi", "em" → "bạn"; giải thích `fern_2` → `Fern đang đi ủng mới và dấu chân quay về lều: là dấu chân của chính cô.` Trong `lamp.ts` đổi `🧔🪵💨` → `👩🪵💨`.

### 14. Bản tin radio trộn tiếng Anh vào câu tiếng Việt (từ A2)
- Mẫu thật: `Đầu tiên, đi tới the apple tree. À xin lỗi, không phải: đi tới cây cầu cũ.`
- Sửa `game/radio.ts`: khai báo trong `makeBulletin`
```ts
const wrongVi = wrong?.kind === 'go' ? PLACE_VI[wrong.spot] ?? wrong.name : '';
```
và dùng `vi: \`${link[1]}, đi tới ${wrongVi}. À xin lỗi, không phải: ${vi}.\``.

### 15. Radio bảo "find the abandoned"
- `w_abandoned` là tính từ nhưng nằm trong danh sách vật, nên câu đọc lên là `After that, find the abandoned.`
- Sửa `ui/radio.ts`, dòng `things:` → `en: w.id === 'w_abandoned' ? 'abandoned boat' : w.en` (và `vi: 'con thuyền bị bỏ hoang'` cho từ này).

### 16. Bếp Nana thiếu mạo từ
- `Today we are making fish sandwich.` / `… making apple pie.` / `… making cheese omelette.` Đúng lỗi người Việt hay mắc nhất mà game đang dạy.
- Sửa `game/kitchen.ts`:
```ts
const ONE_DISH = new Set(['banana_cake', 'apple_pie', 'cheese_omelette', 'veg_stew', 'fish_sandwich', 'fruit_trifle', 'fruit_salad']);
const dishEn = ONE_DISH.has(recipe.id) ? `a${/^[aeiou]/.test(recipe.en) ? 'n' : ''} ${recipe.en}` : recipe.en;
// en: `Today we are making ${dishEn}.`
```

### 17. Momo nói "a apple"
- `perform()` trả `I can’t see a apple here.` (đã thử).
- Sửa: `` return `I can’t see ${/^[aeiou]/.test(name) ? 'an' : 'a'} ${name} here.`; ``

### 18. `g_a1_49` — nhiễu gần như đúng
- `My sister likes ___.` với nhiễu `dance`: "likes dance" (danh từ) vẫn chấp nhận được.
- Sửa nhiễu: `['to dancing', 'dances']`.

### 19. Khung viết `q_side_barn` — "close the hole"
- Không nói "close the hole". Sửa:
```ts
frame: ['A fox', ['took', '*take', '*taking'], 'your eggs. You should', ['cover', '*covers', '*covered'], 'the', ['hole', 'small hole'], ['today', 'tonight', 'now'], '.'],
sample: 'A fox took your eggs. You should cover the hole today.',
```

### 20. Nhật ký từ chối câu trả lời rất thường gặp
- Đã thử: `My name's Lan.` → "start"; `My favorite color is red` → "start"; `Yes, I do.` → "start" cho "Do you like fish?"; `Today it is sunny` → "start".
- Sửa `game/journal.ts`, trong `expand`: thêm `.replace(/\bname's\b/g, 'name is').replace(/\bfavorite\b/g, 'favourite').replace(/\bcolor\b/g, 'colour')`.
- `j_a1_06` `open: ['it is', 'today it is']`.
- Câu báo `start` nói rõ hơn: `Câu này bắt đầu giống câu mẫu thì mới ghi được. Trả lời cả câu, đừng chỉ “Yes” hay “No”.`

### 21. "Nghe rồi gõ" chấm sai vì cách viết
- `I have 10 fingers` và `The harbour is quiet at night` đều bị chấm sai (đã thử). Trên điện thoại, gõ số là chuyện thường; `harbour` lại là cách viết Anh mà game dùng ở mọi từ khác.
- Sửa: so bằng hàm sau ở cả hai vế
```ts
const NUM = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
const heard = (s: string) => normalize(plain(s).replace(/\b\d+\b/g, (d) => NUM[+d] ?? d));
```

### 22. `normalize` thiếu cách viết Mỹ của từ B1–C1
- `rumor`, `behavior`, `recognize`, `scrutinize` bị chấm sai (đã thử), trong khi `neighbor`, `realize` được nhận.
- Sửa: thêm vào `SPELLING`: `[/\brumor/g, 'rumour'], [/\bbehavior/g, 'behaviour'], [/\brecogniz/g, 'recognis'], [/\bscrutiniz/g, 'scrutinis']`.

### 23. Đề "build" in sẵn đáp án tiếng Anh ở mức B1–C1
- `q_side_quill_index`: đề hiện "Tell Mr. Quill: the books have been put back." và `q_side_bram_hour`: "Tell Bram: She would have wanted it to keep time again." Người chơi chỉ việc chép.
- Sửa: `l('Tell Mr. Quill that the job is done.', 'Nói với thầy Quill: sách đã được xếp lại.')` và `l('Tell Bram what his wife would have wanted.', 'Nói với cụ Bram: hẳn bà muốn nó lại chạy đúng giờ.')`. Ở Pre-A1/A1 cứ để, vì đó là giúp đỡ.

---

## P2 — quá sức Pre-A1 trong 30 phút đầu

### 24. Câu ví dụ của các từ đầu tiên
- Từ đầu tiên của game (`boat`) đi kèm "We row across the river in a small boat." Thẻ `bread` nói "flour and yeast", `box` "the lid of the cardboard box", `apple` là thành ngữ. Người chưa biết gì gặp ngay câu mức A2.
- Bản thay (vẫn đủ manh mối cho trò săn từ và ô trống):

| id | ex | exVi |
|---|---|---|
| w_boat | The boat is on the sea. | Con thuyền ở trên biển. |
| w_apple | This apple is red and sweet. | Quả táo này đỏ và ngọt. |
| w_orange | An orange is round and sweet. | Quả cam tròn và ngọt. |
| w_banana | A banana is long and yellow. | Quả chuối dài và có màu vàng. |
| w_bag | My book is in my bag. | Quyển sách của tôi ở trong túi. |
| w_key | I open the door with a key. | Tôi mở cửa bằng chìa khoá. |
| w_box | The toys are in the box. | Đồ chơi ở trong hộp. |
| w_bread | I eat bread and an egg. | Tôi ăn bánh mì và một quả trứng. |
| w_egg | A chicken gives us an egg. | Con gà cho ta một quả trứng. |
| w_tea | My mum drinks hot tea. | Mẹ tôi uống trà nóng. |
| w_cake | I eat cake on my birthday. | Tôi ăn bánh ngọt vào ngày sinh nhật. |
| w_dog | The dog says woof. | Con chó kêu gâu gâu. |
| w_pig | The pig is pink and says oink. | Con lợn màu hồng và kêu ụt ịt. |
| w_tree | The bird is in the tree. | Con chim ở trên cây. |
| w_flower | A red flower is in the garden. | Một bông hoa đỏ ở trong vườn. |
| w_door | Close the door, please. | Làm ơn đóng cửa. |
| w_chair | Sit on the chair, please. | Mời ngồi lên ghế. |
| w_book | I read a book at night. | Tôi đọc sách vào buổi tối. |

### 25. `q_fish_stall` hỏi từ chưa dạy
- Nhiệm vụ thứ ba bắt nghe "One banana and one water, please." nhưng chưa nhiệm vụ nào dạy `water`, `one`, `two`. `water` và các số không đứng trên đảo nên người chơi có thể chưa gặp bao giờ.
- Sửa: thêm trước bước `serve` (giữ luật tối đa hai từ giữa hai lần đi)
```ts
{ type: 'practice', words: ['w_one', 'w_two'], intro: l('Can you count? One, two!', 'Bạn biết đếm không? Một, hai!') },
{ type: 'find', instruction: l('Take this fish to the boat.', 'Mang con cá này tới con thuyền.'), spot: 'boat', carry: 'w_fish', done: l('Thank you for the fish!', 'Cảm ơn vì con cá!') },
{ type: 'practice', words: ['w_water', 'w_banana'], intro: l('Water and a banana, please!', 'Cho nước và một quả chuối!') },
{ type: 'find', instruction: l('Go to the fish stall.', 'Đi tới sạp cá.'), spot: 'fish_stall' },
```
- Lưu ý: file lưu nhớ số thứ tự bước; ai đang làm dở nhiệm vụ này sẽ lùi lại vài bước.
- `order('One banana and one water…')`: đổi "một phần nước" → "một chai nước".

### 26. `anchor` và `rope` (A2) nằm ở khu đầu tiên
- Bến cảng chỉ có 11 vật; người mới cần 5 từ để mở Làng và dễ chạm phải hai từ A2 này. Sửa: đổi khu của `w_anchor`, `w_rope` sang `lighthouse`, hoặc không chọn chúng vào nhóm đánh thức khi mức là Pre-A1. Cần kiểm lại số từ mở khu và lời tả "old anchor" ở sạp cá (`lost.ts`).

### 27. Giải thích dùng thuật ngữ ("động từ nguyên mẫu", "danh từ", "âm nguyên âm", "tân ngữ", "ngôi thứ ba số ít")
Bản thay:

| id | explainVi mới |
|---|---|
| g_prea1_06 | Trước từ bắt đầu bằng a, e, i, o, u thì dùng "an": an apple. |
| g_prea1_07 | "Cat" không bắt đầu bằng a, e, i, o, u nên dùng "a". |
| g_prea1_08 | "Egg" bắt đầu bằng chữ e nên dùng "an". |
| g_prea1_28 | "Orange" bắt đầu bằng chữ o nên dùng "an". |
| g_prea1_29 | "Book" không bắt đầu bằng a, e, i, o, u nên dùng "a". |
| g_prea1_17 | Nhờ ai làm gì thì nói thẳng việc đó, không thêm s hay -ing: "Open the door". |
| g_prea1_39 | Nhờ ai làm gì thì nói thẳng việc đó, không thêm s hay -ing: "Sit down". |
| g_a1_07 | "Your mother" là một người nên hỏi bằng "does". |
| g_a1_14 | Sau "can", từ chỉ việc làm giữ nguyên: can swim, không thêm s, không có "to". |
| g_a1_18 | "He" là người làm. Người được nhắc tới sau "know" thì đổi thành "him". |
| g_a1_38 | Sau "can", từ chỉ việc làm giữ nguyên: can speak. |
| g_a1_48 | Sau "Let's", từ chỉ việc làm giữ nguyên: Let's go. |
| s_prea1_10 | Nhờ ai làm gì thì nói thẳng việc đó: "close", không thêm s hay -ing. |

`patterns.ts`:
```ts
article: { rule: '"an" đứng trước từ bắt đầu bằng a, e, i, o, u. Còn lại dùng "a".', examples: ['a pencil', 'an umbrella', 'an old man'] },
plural: { rule: 'Từ hai trở lên thì thêm "s" vào tên đồ vật.', examples: ['one dog, two dogs', 'one cup, five cups'] },
possessive: { rule: 'my (của tôi), your (của bạn) đứng trước tên đồ vật.', examples: ['my hat', 'your house'] },
imperative: { rule: 'Nhờ ai làm gì: nói thẳng việc đó. Cấm: Don\'t + việc đó. Rủ nhau: Let\'s + việc đó.', examples: ['Sit here, please.', 'Don\'t touch it.', 'Let\'s sing.'] },
can: { rule: 'can + việc làm (giữ nguyên từ): biết hoặc được làm gì. can\'t: không thể.', examples: ['She can sing.', 'I can\'t fly.', 'Can I sit here?'] },
```

### 28. Sai một từ vựng thì không được giải thích
- `ask()` trong `ui/challenge.ts`: sai câu từ vựng chỉ hiện "cat = con mèo" và một câu tiếng Anh, không có bản dịch và không nói lựa chọn vừa bấm nghĩa là gì. Người Pre-A1 không đọc được câu ví dụ đó.
- Sửa:
```ts
const chosen = ch.word && !ok ? c.words.find((w) => w.id === given || w.en === given) : undefined;
const why = ch.drill ? (viMode(c) === 'english' ? ch.drill.explainEn : ch.drill.explainVi)
  : ch.word ? `${chosen ? `Bạn chọn “${chosen.en}” = ${chosen.vi}. ` : ''}${ch.word.ex}${viMode(c) === 'english' ? '' : ` (${ch.word.exVi})`}` : '';
```

---

## P2 — tiến trình học (điểm 7)

### 29. 50 từ đầu gần như toàn danh từ
- Trong 107 từ Pre-A1 chỉ 26 từ đứng trên đảo, tất cả là đồ vật và con vật. 81 từ còn lại (I, you, yes, no, eat, go, this, what, số đếm…) chỉ tới qua nút "Gieo hạt mới" trong Vườn hoặc vài suất từ mới trong trò chơi.
- Nhiệm vụ Pre-A1 và A1 chỉ dạy 20 từ: 15 vật và con vật, 4 màu, 1 tính từ. Không có động từ hay đại từ nào.
- Khi lấy từ mới, `newWords` xáo ngẫu nhiên. Mẫu thật của năm hạt đầu: "mum, toy, here, two, good"; "yes, there, ball, twelve, here". Từ dùng nhiều nhất không được ưu tiên.
- `have`, `my`, `your`, `in`, `on`, `and` **không có** trong `words.ts` dù câu hỏi Pre-A1 dùng liên tục (g_prea1_08, 11, 12, 18, 19).
- Sửa A — thêm vào CUỐI `PRE_A1`:
```ts
['have', 'có', 'verbs', '', 'I have a dog.', 'Tôi có một con chó.'],
['my', 'của tôi', 'pronouns', '', 'This is my hat.', 'Đây là mũ của tôi.'],
['your', 'của bạn', 'pronouns', '', 'What is your name?', 'Tên của bạn là gì?'],
['in', 'ở trong', 'directions', '', 'The cat is in the box.', 'Con mèo ở trong hộp.'],
['on', 'ở trên', 'directions', '', 'The hat is on the table.', 'Cái mũ ở trên bàn.'],
['and', 'và', 'linking', '', 'I see a cat and a dog.', 'Tôi thấy một con mèo và một con chó.'],
```
- Sửa B — `game/rules.ts`, thứ tự cố định cho người mới:
```ts
const FIRST = ['hello', 'yes', 'no', 'i', 'you', 'thank_you', 'please', 'have', 'my', 'this', 'what', 'one', 'two', 'three', 'big', 'small', 'good', 'eat', 'drink', 'go', 'look', 'he', 'she', 'it', 'name', 'friend', 'your', 'in', 'on', 'and', 'where', 'water', 'sorry', 'goodbye', 'come', 'see', 'we', 'they'].map((x) => `w_${x}`);
const turn = (w: Word) => { const i = FIRST.indexOf(w.id); return i < 0 ? FIRST.length : i; };
// trong newWords: .sort((a, b) => byDistance(a) - byDistance(b) || (at === 0 ? turn(a) - turn(b) : 0))
```
- Sửa C — `main.ts`, `wordOrb`: hiện chỉ mức B1+ được kèm một từ không có vật trên đảo. Cho mức Pre-A1 kèm một từ từ `newWords` ở mỗi nhóm đánh thức (và tương tự `extra` trong `wakeOutside`).

### 30. Lặp lại giãn cách: có, nhưng bước đầu quá dễ dãi
- Có FSRS thật. Chạy thử một từ trả lời đúng mãi: 10 phút → 2 ngày → 11 ngày → 46 ngày → 163 ngày.
- Câu hỏi ngay sau thẻ từ chỉ là nhắc lại nhưng vẫn được ghi "Good". Thêm một câu chọn 1 trong 4 sau 10 phút là từ được hẹn 2 ngày, đúng lần nữa là 11 ngày và thành "đã nhớ vững". Tất cả có thể chỉ bằng nhận mặt nghĩa, đoán bừa trúng 25%.
- Sửa: trong `applyAttempt`, lần nhắc lại tính là có trợ giúp với bộ nhớ:
```ts
review(s.cards, a.id, a.ok, a.hinted || a.noEvidence, now);
```
- Từ đến hạn quay lại qua Đốm Sương, "Ôn tập cùng nhau", Vườn từ, bảng chào ngày sau và các trò. Ở bến cảng, Đốm Sương chỉ bật sau 3 nhiệm vụ; trước đó người chơi phải tự bấm ôn (Vườn từ, hoặc nói chuyện với cư dân) thì từ mới quay lại.

### 31. Sai rồi có học lại, trừ các bước nhiệm vụ
- Trong `practice`: có. Câu sai quay lại tối đa hai lần trong cùng phiên, có câu khác xen giữa; sai lần hai thì đổi sang câu cùng điểm ngữ pháp; thẻ bị đánh "Again" nên đến hạn ngay.
- Trong bước nhiệm vụ (`serve`, `mystery`, `sequence`, `build`, hội thoại): không. Lỗi ghi dưới id `q:…`, mà `reviewQueue` chỉ lấy id từ và drill, nên không bao giờ được hỏi lại. Nghe nhầm "two apples" thì từ `apple`, `two` không hề được ôn.
- Sửa trong `ui/steps.ts`, `serveIt`, ngay sau `if (first) mark(…)` (đặt trước dòng `first = false`):
```ts
if (first && !ok) for (const i of order.items) if (tray.get(i.word) !== i.qty) {
  const w = items.find((x) => x.id === i.word)!;
  applyAttempt(c.save, { id: w.id, level: w.level, skill: 'listening', ok: false, noEvidence: true, given: '—', expected: w.vi });
}
```

---

## P3

- `w_ear`: "The rabbit has a long ear." (thỏ một tai) → `My left ear is cold.` / `Tai trái của tôi lạnh.`
- `w_tomato`: "Ketchup is made from the tomato." → `This tomato is red and soft.` / `Quả cà chua này đỏ và mềm.`
- `w_lemon`: "quả chanh" ở Việt Nam là quả xanh (lime) → `quả chanh vàng`.
- `w_fruit`: "Trái cây tốt cho bạn." dịch từng chữ → `Trái cây tốt cho sức khoẻ.`
- `s_a2_06`: "Cây cổ thụ nhất đảo." → `Cái cây già nhất đảo.`
- `p_20`: "được thông qua hơn một phiếu" dễ hiểu thành "nhiều hơn một phiếu" → `được thông qua với cách biệt đúng một phiếu`.
- `guest.ts`: "Đi thuyền mình bị say. Thôi nước nhé!" → `Mình bị say sóng. Cho mình tránh xa nước nhé!`; câu hỏi "Do you like to move?" → `Do you like to be active?` (trả lời `Yes, I do. I like to be active.`).
- `store.ts`: "Bạn cần một thang / một xô" thiếu loại từ → đổi nghĩa thành `cái thang`, `cái xô`, `cái hộp`, `cái cốc`.
- `spill.ts`: "quả bóng nào cũng được…" thiếu viết hoa đầu câu.
- `g_a2_38`: "Don't worry. I don't tell anyone." vẫn đúng ngữ pháp; đổi nhiễu `don't` → `didn't to`.
- `g_b2_68`: người Mỹ dùng "must not have rained" với đúng nghĩa này; đổi nhiễu `mustn't` → `shouldn't`.
- `q_colours`: tựa "The grey letter" nhưng manh mối "The letter is white." → `The letter is small.` / `Lá thư nhỏ.`
- Chính tả: 49 lần `harbor`, 9 lần `harbour`, trong khi mọi từ khác viết kiểu Anh (colour, grey, neighbour). Nên thống nhất `harbour` trong phần chữ hiển thị; không đổi id `harbor`.
- Lá thư của Wren (`foggy`): sai chỉ báo "Chưa đúng, nghe lại nhé.", không nói vì sao.

## Đã soát, không thấy lỗi
420 trong 425 drill (đáp án và phương án nhiễu), `tact.ts` và `tact-more.ts`, `pages.ts` (đáp án), `stories.ts` (đáp án), `daily.ts` (bốn giỏ, không từ nào hợp hai nhóm theo cách phá được lời giải), `signs.ts` (đáp án), `letter.ts`, `gate.ts`, `market`, `lamp`, `mystery`, `jobs`.
