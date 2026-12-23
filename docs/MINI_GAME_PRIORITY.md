# 10 mini game nên làm trước

Lập ngày 2026-12-23. Lấy 10 ý cao điểm nhất trong `MINI_GAME_IDEAS.md` chưa có trong game. Điểm, thời lượng và độ vui là phán đoán, chưa thử với người chơi. Nguồn ở `GAMEPLAY_RESEARCH.md`.

**Đã kiểm:** lõi sinh đề và chấm của ba ý đầu đã viết bằng TypeScript, qua kiểm kiểu `strict`, và chạy 3.000 hạt giống mỗi cấp mà không lần nào thiếu đề.
**Chưa có:** giao diện, cảnh 3D, câu chữ được giáo viên duyệt. Chưa dòng nào nằm trong `src/`.

| Hạng | Trò | Điểm | Kỹ năng chính | Công ước tính |
|---|---|---|---|---|
| 1 | Đèn thời gian của Ione | 90 | Thì và thể | Vừa; lớn nếu làm cảnh 3D riêng |
| 2 | Trạm gác bến phà | 88 | Đọc luật | Vừa |
| 3 | Kho của Rosa: cái nào cũng được? | 87 | Mạo từ, nghe | Nhỏ–vừa |
| 4 | Momo làm theo lời | 86 | Tự dựng câu | Lớn |
| 5 | Phiên dịch bến cảng | 84 | Truyền ý hai chiều | Vừa, nhiều nội dung |
| 6 | Bày phòng theo lời | 84 | Nghe chi tiết | Vừa |
| 7 | Hộp máy của Bram | 83 | Nghe và tra cứu | Vừa |
| 8 | Cuộc gọi từ hải đăng | 83 | Nghe điều kiện | Nhỏ–vừa |
| 9 | Người đưa lời | 82 | Thuật lại | Nhỏ–vừa |
| 10 | Biển do bạn viết | 82 | must, mustn't, don't have to | Vừa |

**Nên làm theo thứ tự 3 → 2 → 1.** Kho của Rosa nhỏ nhất, thử được sớm. Đèn thời gian điểm cao nhất nhưng cần cảnh riêng, nên đợi phần cảnh của Đua thuyền (`src/world/race.ts`) ổn định rồi dùng chung.

## Luật chung

- Mã theo lối đang có: nội dung ở `src/content`, luật thuần ở `src/game`, giao diện ở `src/ui`. Đề sinh từ `seeded('<trò>:' + dayKey())`.
- Mọi câu trả lời qua `applyAttempt`. Chỉ lần đầu mỗi mục trong ngày được ghi (`firstToday`).
- Ngữ pháp ghi theo mã riêng, ví dụ `lamp:just`, như `pair:` của Tai thính. Không truyền `where`: trường đó chỉ dành cho id từ vựng.
- Xem chữ khi trò yêu cầu nghe, hoặc xem bản dịch, thì `hinted: true`. Máy không có giọng đọc thì hiện chữ và ghi `reading`.
- Không đồng hồ, không mất gì khi thua. Dùng `host.end(..., false)`: vẫn được 5 xu.
- Thưởng theo mức chung: 15 xu và 10 XP lần đầu trong ngày. Chơi lại để luyện thì sinh đề mới, không thưởng, không ghi trình độ.
- **File dùng chung phải sửa:** `GameId` (`src/game/daily.ts`), `GAMES` (`src/ui/daily.ts`), `tests/e2e-games.mjs`. Nhiều phiên đang sửa ba file này, nên để một phiên gộp.

---

## 1. Đèn thời gian của Ione

**Cách chơi.** Ione gửi xuống bến một chiếc đèn cũ. Vặn đèn thì cảnh bến cảng chạy tới lui trong một buổi chiều: phà rời bến, Nana nướng bánh, Pip thả diều. Đề là 2–3 câu. Vặn tới lúc **mọi câu cùng đúng** rồi bấm "Thắp đèn".

> *The boat has just left. Nana is still cooking. Pip hasn't gone home yet.*

**Vì sao đáng làm.** Vặn đèn chính là hiểu thì. Người Việt hay sai thì và thể vì động từ tiếng Việt không chia. Không tìm được game nào dạy thì theo cách này (đã tìm riêng, nhưng không chắc là không có).

| Mục | Thiết kế |
|---|---|
| Mục tiêu | Nối dạng động từ với thời điểm: is leaving, is going to leave, left, has just left, hasn't left yet |
| Trình độ | A1–B1 với lõi đã thử. Cấp trên dùng đề B1; B2–C1 cần chế độ hai ở dưới |
| Tăng khó | A1: đang và sắp. A2: thêm quá khứ. B1: ba câu, thêm just và not yet |
| Thời lượng | 5 lượt, khoảng 3–4 phút |
| Thắng | Đúng từ 3/5 lượt ở lần thắp đầu hoặc thứ hai |
| Thua | Sai lần đầu: câu sai mờ đi và cảnh diễn lại lúc đó. Sai lần hai: đèn tự về giờ đúng, giải thích một câu, qua lượt |
| Chơi lại | Bấm "Buổi chiều khác" để có đề mới |
| Thưởng | Mức chung. Thắng 5 ngày thì bóng đèn đổi màu (cần một trường lưu mới) |
| Chỗ đặt | Đầu cầu cảng, mở từ đầu. Hải đăng khoá tới 56 từ hoặc C1 nên không đặt ở đó |

### Kiểu dữ liệu, sinh đề, chấm

`src/game/lamp.ts`, bản đã chạy thử:

```ts
import { seeded, shuffled } from './daily';

/** một buổi chiều 14:00–18:00, mỗi nấc 10 phút */
export const TICKS = 24;
const JUST = 2; // "has just…" đúng trong 20 phút

export type Form = 'future' | 'now' | 'past' | 'just' | 'notYet';
export interface Happening { act: number; from: number; to: number } // `act` trỏ vào ACTS
export interface Claim { on: number; form: Form }                    // `on` trỏ vào happenings
export interface LampRound { happenings: Happening[]; claims: Claim[]; ok: number[]; focus: Claim }

/** câu có đúng vào lúc `t` không: vừa sinh đề, vừa chấm bằng đúng hàm này */
export const holds = (form: Form, h: Happening, t: number): boolean => {
  switch (form) {
    case 'future': return t < h.from;                    // The boat is going to leave.
    case 'now': return h.from <= t && t < h.to;          // The boat is leaving.
    case 'past': return t >= h.to;                       // The boat left.
    case 'just': return t >= h.to && t - h.to <= JUST;   // The boat has just left.
    case 'notYet': return t < h.to;                      // The boat hasn't left yet.
  }
};
export const times = (claims: readonly Claim[], hs: readonly Happening[]) =>
  Array.from({ length: TICKS }, (_, t) => t).filter((t) => claims.every((c) => holds(c.form, hs[c.on], t)));

const RULES = [
  { forms: ['now', 'future'], n: 2, widest: 4 },                            // A1
  { forms: ['now', 'future', 'past'], n: 2, widest: 4 },                    // A2
  { forms: ['now', 'future', 'past', 'just', 'notYet'], n: 3, widest: 3 },  // B1
] as const;

export function makeLamp(seed: string, band: 0 | 1 | 2, acts: number): LampRound | null {
  const rand = seeded(seed), rule = RULES[band];
  for (let tries = 0; tries < 500; tries++) {
    const happenings = shuffled(Array.from({ length: acts }, (_, i) => i), rand).slice(0, 3).map((act) => {
      const from = 1 + Math.floor(rand() * 16);
      return { act, from, to: from + 3 + Math.floor(rand() * 4) };
    });
    const now = Math.floor(rand() * TICKS);
    const claims: Claim[] = [];
    for (const on of shuffled([0, 1, 2], rand).slice(0, rule.n)) {
      const form = shuffled(rule.forms.filter((f) => holds(f, happenings[on], now)), rand)[0];
      if (form) claims.push({ on, form });
    }
    if (claims.length < rule.n || new Set(claims.map((c) => c.form)).size < 2) continue;
    const ok = times(claims, happenings);
    if (ok.length > rule.widest) continue;
    // không câu nào một mình đủ để giải
    if (claims.some((c) => times([c], happenings).length === ok.length)) continue;
    // câu trọng tâm: bỏ nó đi thì có thêm giờ đúng
    const needed = claims.filter((c) => times(claims.filter((d) => d !== c), happenings).length > ok.length);
    const focus = band === 2 ? needed.find((c) => c.form === 'just' || c.form === 'notYet') : needed[0];
    if (focus) return { happenings, claims, ok, focus };
  }
  return null;
}
```

Nội dung, `src/content/lamp.ts`, tối thiểu 8 việc:

```ts
export interface Act {
  who: string;                     // 'The boat'
  whoVi: string;                   // 'Chiếc phà'
  forms: Record<Form, string>;     // now: 'is leaving', past: 'left', just: 'has just left', …
  formsVi: Record<Form, string>;   // now: 'đang rời bến', just: 'vừa mới rời bến', …
  prop: 'ferry' | 'nana' | 'pip' | 'suri' | 'lamp' | 'cat' | 'bell' | 'kite';
}
```

Viết tay cả năm dạng, không ghép tự động: tránh sai động từ bất quy tắc. Chỉ chọn việc **có điểm kết thúc** (leave, close the shop, finish the cake). Việc không có điểm kết như "sleep" làm "has just slept" nghe gượng.

### Luật sinh đề và lý do

- **Hai câu là đủ khoá giờ.** Mỗi câu đúng trong một khoảng liền nhau, nên giao của ba khoảng chỉ do hai đầu mút quyết định. Bản đầu của tôi đòi cả ba câu đều cần thiết và **không sinh được đề nào**. Câu thứ ba vì vậy là để đọc thêm, không để khoá thêm.
- Đoán bừa trúng một lượt: 11,0% (A1), 11,3% (A2), 7,7% (B1), đo trên 3.000 đề mỗi cấp.
- Ở B1, câu trọng tâm luôn là just hoặc not yet.

### Ghi kết quả

Mỗi lượt ghi **một** mục, ở lần thắp đầu:

- Mọi câu đúng: ghi `ok: true` cho `focus`.
- Có câu sai: ghi `ok: false` cho câu sai đầu tiên tại giờ đã chọn.

```ts
applyAttempt(c.save, { id: `lamp:${claim.form}`, level: LEVEL_OF[claim.form], skill: 'grammar',
  ok, hinted, point: POINT_OF[claim.form], given: clock(t), expected: clock(round.ok[0]) });
// LEVEL_OF: now A1, future A1, past A2, just B1, notYet B1
// POINT_OF (đã có trong drills.ts): present-continuous, going-to, past-simple, present-perfect, present-perfect
```

Có 5 lượt mà chỉ 2–5 dạng, nên khoá `firstToday` là `lamp:<ngày>:<lượt>`, không phải theo dạng. Đề luyện thêm thì `noEvidence: true`.

### Cảnh và điều khiển

- Bước đầu: bảng `modal` rộng, thanh kéo 24 nấc (`<input type="range">`, dùng được bàn phím), cảnh vẽ bằng DOM với hình đang có. Đủ để thử xem trò có vui không.
- Bước sau: cảnh 3D nhỏ, dùng lại `kit.boat`, `kit.lamp`, `makeCharacter`; mỗi `prop` có hàm `pose(t)`. Cảnh phải đọc được không cần chữ: phà ở bến, đang ra, đã khuất.
- Nút 🔊 cho từng câu. Đồng hồ hiện giờ thật (14:00–18:00).
- Cảnh không được tự nói câu nào đang đúng khi đang kéo, nếu không người chơi chỉ việc dò.

### Chế độ hai, B2–C1 (chưa thử)

Câu có hai việc: "By the time the boat left, Pip had gone home." Người chơi kéo **các khối việc** trên thanh giờ. Luật: quá khứ hoàn thành là `b.to <= a.from`; quá khứ tiếp diễn là `b.from < a.from && a.from < b.to`. Với hai khối, đặt bừa trúng khoảng 23%, quá cao. Phải dùng ba khối và hai câu, rồi đo lại trước khi ghi bằng chứng.

### Cách kiểm

- Unit: 366 ngày × 3 cấp đều có đề; `ok` khác rỗng và khớp `times()`; không câu nào một mình đủ giải; tỉ lệ đoán bừa dưới 12%.
- Unit cho `holds` ở biên: đúng lúc `from`, đúng lúc `to`, `to + 2`, `to + 3`.
- Nội dung: mỗi việc đủ năm dạng; dạng `just` có "has just" hoặc "have just"; giáo viên đọc lại.
- e2e: kéo tới `ok[0]` và thắng; kéo sai hai lần thấy đáp án; đóng mở lại không ghi thêm.
- Người thật: 3 người A2, hỏi "vì sao chọn giờ này". Nếu họ dò từng nấc thì trò hỏng.

**Rủi ro.** "The boat left" vẫn đúng ngay sau khi "has just left" đúng: đề nhận cả hai, đừng giải thích ngược lại. "Just" bằng 20 phút là quy ước của trò, phải nói ra ở lượt đầu. Cảnh 3D có thể tốn hơn mọi phần khác cộng lại.

---

## 2. Trạm gác bến phà

**Cách chơi.** Captain Marlo dán luật hôm nay lên cột. Sáu người xếp hàng, khác nhau về áo, mũ, đồ mang và vé. Chọn mọi người **được phép** lên rồi bấm "Mở cổng". Cả nhóm được xét cùng lúc.

> *You can't bring a box unless you have a ticket. Anyone who isn't wearing red can come.*

**Vì sao đáng làm.** Không hiểu luật thì không đoán nổi: 64 cách chọn, một cách đúng. Ý đọc luật rồi soi người lấy từ game giải trí; phần đồng hồ và không khí nặng nề thì bỏ.

| Mục | Thiết kế |
|---|---|
| Mục tiêu | Đọc câu điều kiện, lượng từ và ngoại lệ, rồi áp dụng đúng |
| Trình độ | PreA1–B1 với lõi đã thử; B2–C1 thêm luật mới (as long as, provided that, whose) |
| Tăng khó | PreA1: 1 luật, only và no. A1: 2 luật, can't, or, must. A2: except, don't have to, who. B1: unless, neither…nor, anyone who |
| Thời lượng | 4 chuyến, khoảng 3–5 phút |
| Thắng | Đúng từ 3/4 chuyến trong hai lần mở cổng |
| Thua | Sai lần đầu: chỉ báo số người xếp sai. Sai lần hai: hiện từng người và luật chặn họ. Phà vẫn chạy |
| Chơi lại | Chuyến mới sinh từ hạt giống khác |
| Thưởng | Mức chung. Đúng cả 4 chuyến ngay lần đầu: phà kéo còi, pháo giấy |
| Chỗ đặt | Bến phà, cạnh Marlo; khu mở từ đầu |

### Kiểu dữ liệu, sinh đề, chấm

`src/game/gate.ts`, bản đã chạy thử (khi nhập vào dự án, chuyển câu chữ sang `src/content/gate.ts`):

```ts
import { seeded, shuffled } from './daily';

export interface Traveller { top: 'red' | 'blue' | 'green'; hat: boolean; carry: 'bag' | 'box' | 'fish' | null; ticket: boolean }
type Test = (v: Traveller) => boolean;
/** `misread`: người hiểu sai chỗ khó của câu sẽ cho ai qua */
export interface Rule { point: string; en: string; vi: string; test: Test; misread: Test }
export interface GateRound { queue: Traveller[]; rules: Rule[]; answer: boolean[] }

const TOPS = ['red', 'blue', 'green'] as const, THINGS = ['bag', 'box', 'fish'] as const;
const COLOUR_VI = { red: 'đỏ', blue: 'xanh dương', green: 'xanh lá' }, THING_VI = { bag: 'túi', box: 'hộp', fish: 'cá' };

function rulesFor(band: number, rand: () => number): Rule[] {
  const c = TOPS[Math.floor(rand() * 3)], t = THINGS[Math.floor(rand() * 3)];
  const cv = COLOUR_VI[c], tv = THING_VI[t];
  const banks: Rule[][] = [
    [ // PreA1
      { point: 'quantifier', en: `Only people in ${c} can come.`, vi: `Chỉ người mặc áo ${cv} được lên.`, test: (v) => v.top === c, misread: () => true },
      { point: 'imperative', en: 'No hats, please.', vi: 'Xin đừng đội mũ.', test: (v) => !v.hat, misread: (v) => v.hat },
    ],
    [ // A1
      { point: 'can', en: 'People with hats can\'t come.', vi: 'Người đội mũ không được lên.', test: (v) => !v.hat, misread: (v) => v.hat },
      { point: 'conjunction', en: `You need a ${c} shirt or a ${t}.`, vi: `Bạn cần áo ${cv} hoặc ${tv}.`, test: (v) => v.top === c || v.carry === t, misread: (v) => v.top === c && v.carry === t },
      { point: 'must', en: 'You must have a ticket.', vi: 'Bạn phải có vé.', test: (v) => v.ticket, misread: () => true },
    ],
    [ // A2
      { point: 'quantifier', en: `Everyone except people in ${c} can come.`, vi: `Mọi người, trừ người mặc áo ${cv}, được lên.`, test: (v) => v.top !== c, misread: (v) => v.top === c },
      { point: 'have-to', en: 'You don\'t have to take off your hat, but you must have a ticket.', vi: 'Không cần bỏ mũ, nhưng phải có vé.', test: (v) => v.ticket, misread: (v) => !v.hat && v.ticket },
      { point: 'relative', en: `People who are carrying a ${t} can't come.`, vi: `Người đang mang ${tv} không được lên.`, test: (v) => v.carry !== t, misread: (v) => v.carry === t },
    ],
    [ // B1
      { point: 'unless', en: `You can't bring a ${t} unless you have a ticket.`, vi: `Không được mang ${tv}, trừ khi có vé.`, test: (v) => v.carry !== t || v.ticket, misread: (v) => v.carry !== t || !v.ticket },
      { point: 'conjunction', en: `People with neither a hat nor a ${c} shirt can come.`, vi: `Người không đội mũ và cũng không mặc áo ${cv} được lên.`, test: (v) => !v.hat && v.top !== c, misread: (v) => v.hat || v.top === c },
      { point: 'relative', en: `Anyone who isn't wearing ${c} can come.`, vi: `Bất cứ ai không mặc màu ${cv} đều được lên.`, test: (v) => v.top !== c, misread: (v) => v.top === c },
    ],
  ];
  return shuffled(banks[band], rand).slice(0, band === 0 ? 1 : 2);
}

export function makeGate(seed: string, band: 0 | 1 | 2 | 3): GateRound | null {
  const rand = seeded(seed);
  for (let tries = 0; tries < 800; tries++) {
    const queue = Array.from({ length: 6 }, (): Traveller => ({
      top: TOPS[Math.floor(rand() * 3)], hat: rand() < 0.5, carry: [...THINGS, null][Math.floor(rand() * 4)], ticket: rand() < 0.5,
    }));
    if (new Set(queue.map((v) => JSON.stringify(v))).size < 6) continue;
    const rules = rulesFor(band, rand);
    const pass = (tests: Test[]) => queue.map((v) => tests.every((f) => f(v)));
    const answer = pass(rules.map((r) => r.test));
    const n = answer.filter(Boolean).length;
    if (n < 2 || n > 4) continue;
    const same = (other: boolean[]) => other.every((x, i) => x === answer[i]);
    // luật nào cũng cần, và hiểu sai luật nào cũng ra kết quả khác
    if (rules.some((_, i) => same(pass(rules.filter((_, j) => j !== i).map((r) => r.test))))) continue;
    if (rules.some((_, i) => same(pass(rules.map((r, j) => (j === i ? r.misread : r.test)))))) continue;
    return { queue, rules, answer };
  }
  return null;
}
```

Chấm: `picked.every((x, i) => x === round.answer[i])`.

### Luật sinh đề và lý do

- 2–4 trong sáu người được lên; chọn hết hoặc bỏ hết không bao giờ thắng.
- Bỏ luật nào đi cũng ra đáp án khác, nên không bỏ qua được câu nào.
- `misread` ghi cách hiểu sai thường gặp. Đề nào mà hiểu sai vẫn ra đúng thì bị loại. Nhờ vậy khi sai, trò đoán được **sai ở luật nào** và giải thích đúng chỗ. Danh sách hiểu sai là phán đoán, cần sửa theo lỗi người chơi thật.

### Ghi kết quả

Một mục mỗi chuyến, ở lần mở cổng đầu, `skill: 'reading'`:

- Đúng: ghi `ok: true` cho luật khó nhất trong chuyến (B1 luôn chọn `unless` nếu có).
- Sai: ghi `ok: false` cho luật có kết quả `misread` trùng với lựa chọn của người chơi. Không trùng luật nào thì ghi cho luật khó nhất.

```ts
applyAttempt(c.save, { id: `gate:${rule.point}`, level: LEVELS[band], skill: 'reading', ok, hinted,
  point: rule.point, given: describe(picked), expected: rule.en });
```

Khoá `firstToday`: `gate:<ngày>:<chuyến>`.

### Cảnh và điều khiển

- Bản đầu: `modal` với sáu thẻ. Mỗi thẻ có hình người, **và chữ nhỏ tên màu, mũ, đồ, vé**, vì không được dựa vào màu một mình.
- Bản 3D: sáu `makeCharacter` đứng trên cầu cảng. `World.setActors` hiện chỉ giữ **một** khách có thân riêng (`this.guest`), nên cần mở rộng thành danh sách; đo lại số lệnh vẽ ở bến trước khi giữ.
- Chạm người để người đó bước lên một bước; chạm lần nữa thì lùi lại.

### Cách kiểm

- Unit: 366 ngày × 4 cấp đều có đề; số người được lên từ 2 tới 4; bỏ hoặc hiểu sai từng luật đều đổi đáp án.
- Unit cho từng luật bằng bảng viết tay ít nhất 4 người. Quan trọng nhất là `unless`.
- Nội dung: `point` phải có trong `drills.ts`; mỗi luật có bản tiếng Việt.
- e2e: thắng một chuyến, sai hai lần, chơi hết bằng bàn phím.
- Người thật: hỏi 3 người B1 nghĩa của câu "unless" sau khi chơi.

**Rủi ro.** Luật chồng nhau thành câu đố logic hơn là tiếng Anh: giữ tối đa hai luật. "Only people in red can come" có thể hiểu là ai mặc đỏ đều được: trò theo nghĩa đó, Marlo nói rõ ở lượt đầu. Chủ đề kiểm soát người dễ gây khó chịu: giữ giọng vui, lý do là thuyền nhỏ, người chưa lên thì đi chuyến sau.

---

## 3. Kho của Rosa: cái nào cũng được?

**Cách chơi.** Trong kho có vài cái xô khác màu và một cái thang. Rosa vừa nhắc tới một cái xô rồi nhờ việc:

- *"Bring me **a** bucket."* → bấm **"Cái nào cũng được"**.
- *"Bring me **the** bucket."* → chạm đúng cái vừa nhắc.
- *"I have this one. Bring me **the others**."* → chạm hết những cái còn lại.

Sau đó **đổi vai**: bạn dặn Pip, tự chọn a hay the. Chọn sai thì Pip làm đúng theo lời bạn: bảo "a bucket" thì cậu mang đại một cái; bảo "the bucket" khi có ba cái chưa ai nhắc thì cậu hỏi "Which one?".

**Vì sao đáng làm.** Mạo từ là chỗ người Việt khó vì tiếng Việt không có hệ tương đương. Ở đây a và the dẫn tới **hai việc khác nhau**, không phải hai ô để điền. Lưu ý: một nghiên cứu 2020 thấy game dạy mạo từ không hơn bài điền chỗ trống, nên phải đo, đừng tin sẵn.

| Mục | Thiết kế |
|---|---|
| Mục tiêu | Phân biệt "một cái bất kỳ" với "cái ta đều biết"; another, the other, the others |
| Trình độ | A1–B1 với lõi đã thử; B2 thêm nghĩa chung không mạo từ (Buckets are useful) |
| Tăng khó | A1: a và the. A2: thêm another, the other. B1: thêm the others |
| Thời lượng | 3 kho × 3–4 lời nhờ, rồi 3 câu đổi vai; khoảng 3–4 phút |
| Thắng | Đúng ngay từ 70% số lời nhờ |
| Thua | Không có màn thua. Sai thì Rosa nói cô muốn gì, vật đúng nhảy lên, đi tiếp |
| Chơi lại | Kho mới |
| Thưởng | Mức chung |
| Chỗ đặt | Nhà kho ở nông trại (mở khi có 14 từ hoặc A2). Người A1 chưa tới được: cho chơi từ bảng Góc trò chơi |

### Kiểu dữ liệu, sinh đề, chấm

`src/game/store.ts`, bản đã chạy thử:

```ts
import { seeded, shuffled } from './daily';

export interface Thing { id: string; kind: string; colour: string }
export type Det = 'a' | 'the' | 'another' | 'the other' | 'the others';
/** `any`: cái nào trong nhóm cũng được; `exact`: đúng những cái này */
export type Want = { any: string[] } | { exact: string[] };
export interface Request { det: Det; kind: string; want: Want }
export interface StoreRound { things: Thing[]; talked: string; held: string | null; requests: Request[] }

const KINDS = ['bucket', 'ladder', 'rope', 'box', 'cup'], COLOURS = ['red', 'blue', 'green', 'yellow'];
const BANDS: Det[][] = [['a', 'the'], ['a', 'the', 'another', 'the other'], ['a', 'the', 'another', 'the other', 'the others']];

/** null khi người nói tiếng Anh sẽ không dùng từ hạn định này trong tình huống đó */
export function meaning(det: Det, kind: string, things: readonly Thing[], talked: string, held: string | null): Want | null {
  const all = things.filter((t) => t.kind === kind).map((t) => t.id);
  const rest = all.filter((id) => id !== held), holding = held !== null && all.includes(held);
  switch (det) {
    case 'a': return all.length > 1 ? { any: all } : null;
    case 'the': return all.length === 1 ? { exact: all } : all.includes(talked) ? { exact: [talked] } : null;
    case 'another': return holding && rest.length > 1 ? { any: rest } : null;
    case 'the other': return holding && rest.length === 1 ? { exact: rest } : null;
    case 'the others': return holding && rest.length > 1 ? { exact: rest } : null;
  }
}

/** `picked` là các vật đã chạm; `anyButton` là đã bấm "Cái nào cũng được" */
export const right = (w: Want, picked: readonly string[], anyButton: boolean) =>
  'any' in w ? anyButton : !anyButton && picked.length === w.exact.length && w.exact.every((id) => picked.includes(id));

export function makeStore(seed: string, band: 0 | 1 | 2): StoreRound | null {
  const rand = seeded(seed);
  for (let tries = 0; tries < 300; tries++) {
    const [many, single] = shuffled(KINDS, rand);
    const n = band === 0 ? 3 : 2 + Math.floor(rand() * 3);
    const things: Thing[] = [
      ...shuffled(COLOURS, rand).slice(0, n).map((colour) => ({ id: `${colour} ${many}`, kind: many, colour })),
      { id: single, kind: single, colour: COLOURS[Math.floor(rand() * 4)] },
    ];
    const talked = things[Math.floor(rand() * n)].id;
    const held = band === 0 ? null : things[Math.floor(rand() * n)].id;
    const requests: Request[] = [];
    for (let i = 0; i < 24 && requests.length < 4; i++) {
      const det = BANDS[band][Math.floor(rand() * BANDS[band].length)], kind = rand() < 0.25 ? single : many;
      const want = meaning(det, kind, things, talked, held);
      if (want && !requests.some((r) => r.det === det && r.kind === kind)) requests.push({ det, kind, want });
    }
    const any = requests.filter((r) => 'any' in r.want).length;
    if (requests.length >= 3 && any >= 1 && any < requests.length) return { things, talked, held, requests };
  }
  return null;
}
```

### Luật sinh đề và lý do

- `meaning` trả `null` khi câu sẽ kỳ trong tiếng Anh, ví dụ "the bucket" khi có ba cái mà chưa ai nhắc.
- Mỗi kho luôn có cả hai kiểu đáp án. Bấm mãi "Cái nào cũng được" chỉ đúng 33–44% lời nhờ, tuỳ cấp.
- Phải có nút riêng cho "cái nào cũng được". Nếu chỉ cho chạm vật, người luôn chạm cái vừa nhắc sẽ đúng cả với a lẫn the, và trò không đo được gì.
- `any` nghĩa là người nói chưa xác định, **không** phải họ chê các cái khác. Lời giải thích phải nói đúng vậy.

### Lời dẫn

```ts
// 'talked' phải được nói ra trước mọi lời nhờ, nếu không "the" vô nghĩa
`Look, there are ${n} ${kind}s here. The ${colour} one is very old.`;   // colour của `talked`
`I already have the ${colour} one.`;                                     // colour của `held`
```

Lời nhờ xoay vài khung để không thuộc lòng: "Bring me…", "I need…", "Can you pass me…?". Số nhiều viết tay trong bảng `KINDS` (box → boxes).

### Đổi vai

- Trò cho một ý bằng tiếng Việt: "Bạn cần đúng cái xô đỏ vừa nhắc" hoặc "Bạn cần một cái xô, cái nào cũng được". Người chơi chọn từ hạn định cho câu "Pip, bring me ___ bucket."
- Chấm bằng cách so `meaning(det đã chọn, …)` với ý cần, không so chữ. Nhờ vậy câu nào ra đúng nghĩa cũng được nhận.

### Ghi kết quả

```ts
applyAttempt(c.save, { id: `store:${det.replace(' ', '-')}`, level: LEVEL_OF[det],
  skill: 'grammar', // cả hai chiều; nghe chỉ là đường đưa đề
  ok, hinted, point: 'article', given, expected });
// LEVEL_OF: a A1, the A1, another A2, the other A2, the others B1
```

- Chỉ ghi lần đầu mỗi `det` trong ngày: khoá `store:<ngày>:<det>`.
- Đổi vai chỉ có 2–5 lựa chọn, đoán dễ trúng: đặt `noEvidence: true`.

### Cách kiểm

- Unit cho `meaning`: bảng viết tay cho 1, 2, 3 vật cùng loại × có hoặc không đang cầm × có hoặc không vừa nhắc.
- Unit: 366 ngày × 3 cấp; mỗi kho có cả hai kiểu đáp án; mọi `exact` khác rỗng.
- Nội dung: câu có `talked` luôn đứng trước lời nhờ đầu tiên; đúng số nhiều; không "a orange".
- e2e: làm hết một kho; bấm mãi "Cái nào cũng được" thì không thắng.
- Đo hiệu quả: so tỉ lệ đúng ở drill `article` trước và sau 7 ngày với người không chơi. Cần người học thật.

**Rủi ro.** Người A1 không hiểu nút "Cái nào cũng được": lượt đầu làm mẫu. Trong đời thật, "the bucket" còn đúng nhờ tình huống (cái đang ở trên tay): trò bỏ qua trường hợp này và **không được** nói luật "nhắc rồi mới dùng the" là luật duy nhất.

---

## 4. Momo làm theo lời

**Cách chơi.** Ghép mảnh hoặc gõ một câu lệnh; Momo làm đúng từng chữ. Bảo "put the fish in the well" thì cá xuống giếng thật.

- **Mục tiêu:** tự dựng câu mệnh lệnh, giới từ, trật tự từ; thấy ngay hậu quả của câu.
- **Trình độ:** A1 (Go to the well) → A2 (Pick up the red box and put it behind the bench) → B1 (until, if) → B2 (every, unless).
- **Tăng khó:** ít mảnh gợi ý hơn, nhiều bước hơn, có vật giống nhau nên phải nói rõ hơn.
- **Thời lượng:** 3 việc, 4–5 phút.
- **Thắng, thua, chơi lại:** thắng khi thế giới tới trạng thái đích. Không thua; Momo làm sai theo lời, bạn nói lại. Càng ít câu càng nhiều sao. Việc mới mỗi ngày.
- **Thưởng:** mức chung.
- **Chỗ đặt:** quảng trường, quanh giếng.
- **Tái dùng:** `ringPositions` (`game/place.ts`), `setCarry`, `loosePieces`, `normalize`. Bộ phân tích câu phải viết mới, chỉ nhận một ngữ pháp nhỏ.
- **Rủi ro:** câu đúng tiếng Anh mà máy không hiểu sẽ rất bực. Phải nói "Momo chưa biết cách nói này" và **không** ghi sai. Bot Colony đã dùng ý ra lệnh cho robot; tránh giống họ về tên và truyện.

## 5. Phiên dịch bến cảng

**Cách chơi.** Một khách Việt và một người đảo không hiểu nhau. Bạn nghe một bên rồi chuyển lời cho bên kia. Dịch thiếu ý thì họ làm thiếu thật: quên nói "không đường" là khách nhận ly trà ngọt.

- **Mục tiêu:** truyền đủ ý, không dịch từng chữ; tự dựng câu.
- **Trình độ:** A1 (gọi món) → A2 (hẹn giờ, chỉ đường) → B1 (lý do, phàn nàn) → B2 (nói giảm, từ chối khéo).
- **Tăng khó:** số ý trong một lời (2 → 4), rồi bỏ mảnh ghép.
- **Thời lượng:** 1 cuộc, 6 lượt, 3–4 phút.
- **Thắng, thua, chơi lại:** thắng khi cả hai được đúng thứ họ cần. Thiếu ý thì họ hỏi lại một lần. Mỗi ngày một cuộc khác.
- **Thưởng:** mức chung, kèm lời cảm ơn của khách.
- **Chỗ đặt:** cầu cảng, khi phà cập bến.
- **Tái dùng:** `Actor` với `ferry` và khách, cách hiện lời ở `ui/guest.ts`, `loosePieces`.
- **Chấm:** mỗi lời là danh sách ý, mỗi ý có vài cách nói được nhận. Chấm từng ý, không so cả câu.
- **Rủi ro:** câu gõ tự do hợp lý nhưng lạ. Dưới B1 chỉ ghép mảnh; từ B1 cho gõ nhưng đặt `noEvidence`. Cần khoảng 30 cuộc viết tay.

## 6. Bày phòng theo lời

**Cách chơi.** Khách trọ tả căn phòng cũ của họ. Nghe rồi đặt đồ lên lưới 5×5 trong phòng mẫu.

- **Mục tiêu:** nghe chi tiết, giới từ, so sánh vị trí.
- **Trình độ:** PreA1 (on, in, under) → A2 (between, next to, opposite) → B1 (as far as possible from) → B2 (tả gián tiếp).
- **Tăng khó:** 3 → 7 món; người kể đổi ý giữa chừng ("Actually…").
- **Thời lượng:** 1–2 phòng, 3–4 phút.
- **Thắng, thua, chơi lại:** thắng khi mọi câu đều đúng; **nhận mọi cách bày đúng**. Sai thì đọc lại đúng câu chưa thoả. Xong được bày nghịch tự do.
- **Thưởng:** mức chung; có thể giữ một món cho sân nhà (`yard`).
- **Chỗ đặt:** nhà xanh trong làng.
- **Tái dùng:** `wordModel` cho đồ vật; mỗi câu là một hàm kiểm như `Rule.test` ở mục 2.
- **Rủi ro:** "trước, sau" lệch khi xoay máy quay: khoá góc nhìn. Ý này đã phổ biến, nên khác biệt nằm ở nghe cả đoạn và nhận nhiều đáp án.

## 7. Hộp máy của Bram

**Cách chơi.** Bram đứng trước chiếc máy cũ và tả nó. Bạn chỉ có trang hướng dẫn tiếng Anh. Tra đúng dòng rồi chọn câu dặn ông.

- **Mục tiêu:** nghe tả, đọc tra cứu, câu điều kiện.
- **Trình độ:** A2 (If the light is red, press the button) → B1 (unless, both) → C1 (hướng dẫn dài, có ngoại lệ).
- **Tăng khó:** trang dài hơn, hai điều kiện, Bram tả vòng vo.
- **Thời lượng:** 3 bộ phận, 3–5 phút.
- **Thắng, thua, chơi lại:** ba bộ phận chạy thì đồng hồ điểm chuông. Sai thì máy xì khói và Bram càu nhàu; sai ba lần thì mai làm lại. Máy mới sinh mỗi ngày.
- **Thưởng:** mức chung; kim đồng hồ tháp chạy tới hết ngày.
- **Chỗ đặt:** tháp đồng hồ (Phố cổ, 40 từ hoặc B2). Người A2–B1 chưa tới được: đặt bản nhỏ ở quảng trường.
- **Tái dùng:** khung nghe trước, đọc sau của `ui/kitchen.ts`; cách sinh luật ở mục 2.
- **Rủi ro:** dễ quá nhiều chữ trên điện thoại. Giữ trang hướng dẫn tối đa 6 dòng.

## 8. Cuộc gọi từ hải đăng

**Cách chơi.** Ione gọi, chỉ nói một chiều. Lời chỉ đường có mốc tự kiểm: "Walk towards the trees. If you can see the pond, you've gone too far."

- **Mục tiêu:** nghe điều kiện, giữ ý trong đầu, tự sửa hướng.
- **Trình độ:** A2 (until, past) → B1 (if you can see…) → B2 (unless, should have reached).
- **Tăng khó:** nhiều chặng hơn, mốc tự kiểm nói vòng hơn.
- **Thời lượng:** 1 cuộc, 3–4 phút, phần lớn là đi bộ.
- **Thắng, thua, chơi lại:** đứng đúng chỗ và gọi lại. Báo sai ba chỗ thì Ione thắp đèn chỉ đường. Mỗi ngày một đích.
- **Thưởng:** mức chung; ở đích có một mẩu chuyện của Ione.
- **Chỗ đặt:** nhận cuộc gọi ở quảng trường, đi khắp các khu đã mở.
- **Tái dùng:** `Activity.tick`, `isNear` và cách đếm lượt sai của `lost.ts`, `SPOT_POS`.
- **Rủi ro:** gần với Lạc trong Sương. Chỉ làm nếu trò kia được thích. Câu "you can see the pond" phải kiểm bằng khoảng cách và góc nhìn thật, không thì thành dạy sai.

## 9. Người đưa lời

**Cách chơi.** Fern nhờ nhắn Nana. Nghe một lần, chạy qua đảo, thuật lại. Nana làm theo **điều bạn nói**.

- **Mục tiêu:** nhớ ý, đổi ngôi, tường thuật.
- **Trình độ:** A2 (She wants two eggs) → B1 (She said that…) → B2 (She asked whether…).
- **Tăng khó:** 2 → 4 ý, có số và giờ, thêm lời đáp mang về.
- **Thời lượng:** 2 lời nhắn, 3–4 phút.
- **Thắng, thua, chơi lại:** đủ ý là thắng. Thiếu ý thì được quay lại hỏi. Cặp người và lời nhắn đổi mỗi ngày.
- **Thưởng:** mức chung.
- **Chỗ đặt:** giữa hai cư dân bất kỳ ở khu đã mở.
- **Tái dùng:** `Activity.talk`, `marker`, `questionFor` và kiểu câu trong `game/mystery.ts`; chấm theo ý như mục 5.
- **Rủi ro:** đi bộ dài mà không có gì xảy ra. Chọn cặp cách nhau vừa phải, dọc đường cho nghe lại nhưng ghi `hinted`.

## 10. Biển do bạn viết

**Cách chơi.** Mayor Odile cần biển báo. Ghép câu cho biển; bốn khách tới và làm **đúng theo biển**. Viết "You don't have to feed the ducks" khi muốn cấm thì khách vẫn cho vịt ăn.

- **Mục tiêu:** must, mustn't, don't have to, should, can.
- **Trình độ:** A2 (mustn't với don't have to) → B1 (should, be allowed to) → B2 (unless, except).
- **Tăng khó:** hai biển cùng lúc, khách có hoàn cảnh riêng.
- **Thời lượng:** 3 biển, 3–4 phút.
- **Thắng, thua, chơi lại:** thắng khi khách cư xử đúng ý thị trưởng. Sai thì xem hậu quả rồi viết lại. Ba tình huống mới mỗi ngày.
- **Thưởng:** mức chung; biển của bạn đứng ở quảng trường tới hết ngày.
- **Chỗ đặt:** quảng trường, không phải toà thị chính, vì Phố cổ mở muộn.
- **Tái dùng:** `ui/signs.ts`, `kit.sprite` cho chữ trên biển, `Traveller` ở mục 2.
- **Rủi ro:** cảnh khách làm theo biển cần nhiều hoạt cảnh. Bản đầu chỉ dùng biểu tượng và một câu kể.

---

## Trước khi bắt đầu

1. Đọc lại Kho của Rosa và Trạm gác với một người dạy tiếng Anh: khoảng 11 khung luật và 5 từ hạn định, sửa sớm thì rẻ.
2. Làm bản không 3D của mục 3, cho 3 người A1–A2 chơi. Chỉ dựng cảnh khi họ muốn chơi ván hai.
3. Góc trò chơi đã có 12 trò và sắp có Đua thuyền. Lời chê "quá nhiều, lạc lối" gặp ở sản phẩm khác, nên mỗi trò mới nên **thay** hoặc gộp một trò yếu. Ứng viên bị thay: Lật cặp, vì `LEARNING_AUDIT.md` ghi trò này chủ yếu là nhớ vị trí.
