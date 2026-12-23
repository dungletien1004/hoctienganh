# Hệ thống học dùng chung

Cập nhật 2026-12-23. Chỉ ghi cái đã có trong mã.

## Một luồng cho mọi trò
1. **Chọn từ:** `src/learning/pick.ts`, hàm `pickWords`. Chữ bí mật, Ghép câu, Nghe rồi gõ, Lật cặp và Đài Tiếng Vọng lấy từ ở đây.
2. **Ghi câu trả lời:** `applyAttempt` trong `src/game/rules.ts` là cửa duy nhất. Nó cập nhật lịch ôn, trình độ, sổ lỗi và số hoàn cảnh đã dùng từ.
3. **Quay lại bước 1:** từ vừa sai ở trò này được ưu tiên ở trò khác.

## Từ nào được hỏi (`need`)
Cộng điểm khi: đã đến hạn ôn (quá hạn lâu thì cao hơn, có trần), từng sai mà chưa vững, trí nhớ còn yếu, mới dùng đúng ở dưới ba trò. Mỗi ván phần lớn là từ đã gặp, thêm một ít từ mới ở mức hiện tại hoặc thấp hơn. Người mới chưa có từ nào thì ván gồm toàn từ mới, vừa sức.

Ván được chọn một lần rồi giữ cả ngày (`save.games.rounds`): đóng mở lại không đổi đề.

## Theo dõi gì, ở đâu
| Điều cần biết | Trường trong file lưu |
|---|---|
| Từ đã học, thời điểm ôn, độ bền trí nhớ | `cards` (FSRS) |
| Từ và câu hay sai | `errors` |
| Còn nhớ sau ít nhất một ngày | `recall` |
| Trình độ từng kỹ năng, gồm nghe | `evidence` (40 câu gần nhất) |
| Điểm ngữ pháp yếu | `errors[].point`; trò Sửa biển hiệu hỏi điểm này trước |
| Dùng từ đúng ở hoàn cảnh khác | `uses`: các trò mà từ được dùng đúng, không gợi ý. Sổ tay ghi "dùng đúng ở N nơi" |
| Dạng câu hỏi đã qua của mỗi từ | `passed` |

## Luật giữ cho số liệu trung thực
- XP, xu và thời gian chơi không ảnh hưởng tới trình độ.
- Trả lời có gợi ý vẫn vào lịch ôn nhưng không cộng, không trừ trình độ, không tính là "dùng đúng".
- Mỗi mục chỉ được ghi lần đầu trong ngày ở mỗi trò (`firstToday`).
- Câu đoán được mà không cần hiểu thì dùng `noEvidence`.

## Đánh thức từ: trong bảng và ngoài đảo
Một lượt đánh thức gồm ba từ của cùng khu. Hai trong ba lượt không mở bảng nào: người chơi đi tới từng vật xám đang nhún nhảy để "gặp" (vật nói tên và câu ví dụ, bảng chỉ đường hiện nghĩa), bấm "Sẵn sàng", rồi game đọc tên từng từ và người chơi đi tới đúng vật (`src/ui/wake.ts`). Lượt còn lại hỏi trong bảng như cũ (nghe, ghép chữ, nhớ lại). Cả hai kiểu đều ghi qua `applyAttempt` với `noEvidence`: câu trả lời ngay sau khi xem thẻ là tập dượt, không tính vào trình độ. Chọn sai rồi mới đúng, hoặc bấm xem chữ, thì ghi là có gợi ý.

## Đốm Sương: ôn trong bảng hoặc ngoài đảo
Lần gặp thứ nhất, thứ ba, thứ năm… (khi quanh đó có đủ sáu vật đã đánh thức và không có việc nào khác đang chạy), Đốm Sương giấu tên ba vật gần đó, ưu tiên từ đến hạn ôn; người chơi nghe tên rồi đi tới đúng vật. Câu trả lời đầu của mỗi vật được ghi là `listening`, tính vào trình độ. Đúng từ một nửa thì Đốm Sương tan, như khi trả lời trong bảng. Các lần còn lại vẫn là bốn câu hỏi trong bảng.

## Luyện tập của nhiệm vụ ở ngoài đảo
`src/ui/outing.ts`. Trong một bước luyện tập, từ có vật đứng ở khu đã mở (cách cư dân dưới 45 đơn vị) được hỏi bằng tai: tới đúng vật. Câu ngữ pháp mà mọi đáp án dài tối đa 18 chữ cái được hỏi bằng các đáp án trên mặt đất: đứng vào nửa giây là chọn. Từ không có vật để tới mà còn đang học (`stage` dưới 2) thì được hỏi bằng câu ví dụ có chỗ trống, ba từ nằm trên mặt đất. Phần còn lại vẫn trong bảng. Chỉ câu trả lời đầu của mỗi mục được ghi, theo cùng luật với bảng: ngay sau thẻ hoặc mẫu câu là tập dượt, xem chữ là có gợi ý. Chạm đúng một vật còn xám thì vật đó được đánh thức.

## Tháp Sương cho người mới
Tới A1 (`gentle` trong `src/game/tower.ts`): năm mạng, năm tầng đầu ưu tiên từ đã gặp, câu vừa sai được hỏi lại một lần. Lần hỏi lại không được ghi (mỗi mục chỉ ghi lần đầu trong ngày).

## Từ mới trong một bước luyện tập
Khi một bước có 2–4 từ chưa gặp, chúng được giới thiệu chung một màn (`learnTogether` trong `ui/challenge.ts`) rồi mới hỏi từng từ. Câu trả lời ngay sau đó vẫn là tập dượt, không tính vào trình độ. Một từ mới lẻ thì vẫn có thẻ riêng.

## Nhiệm vụ cao hơn mức đang luyện
`src/game/ramp.ts`. Khi nhận nhiệm vụ có mức cao hơn mức đang luyện từ một bậc, game báo rõ và mời luyện năm mục trước: từ mới của chính nhiệm vụ đó, rồi ngữ pháp và từ ở các mức nằm giữa. Không khoá gì: người chơi vẫn được làm luôn. Bảng chỉ đường ưu tiên việc cách không quá một bậc khi còn việc như thế.

## Mức đang luyện trong một lần mở game
`level` trong `src/ui/context.ts`. Mức tính từ câu trả lời (`workingLevel`) đi lên thì được dùng ngay; đi xuống thì chỉ có hiệu lực từ lần mở game sau. Lý do: lượt chơi giả lập cho thấy mức có thể tụt rồi lên lại trong nửa giờ. Hệ quả cần biết: trong một buổi, nội dung có thể được chọn ở mức cao hơn mức mà câu trả lời đang chỉ ra.

## Chưa dùng chung
- Chợ phiên và Bếp Nana ưu tiên món là từ cần ôn (`wantedToday`), nhưng món chỉ có trong danh sách soạn sẵn của hai trò.
- Khách chuyến phà, Vụ mất đồ, Bốn giỏ và các trò ngữ pháp mới lấy đề từ nội dung soạn riêng, chưa chọn theo nhu cầu ôn. Từ 2026-12-23 Lật cặp, Bốn giỏ, Vụ mất đồ và Lạc trong Sương có ghi kết quả, theo cách dè dặt (bảng trong `PLAYTEST_SIMULATED.md`): Lật cặp chỉ tính là một lần ôn; Vụ mất đồ tố trúng thì tính là có gợi ý.
- Ngữ pháp yếu mới chỉ dẫn Sửa biển hiệu, chưa dẫn Ghép câu.
- Trọng số trong `need` là phán đoán, chưa hiệu chỉnh bằng dữ liệu người học.

## Thay đổi 2026-12-23 (tối)
- **Từ đầu tiên:** `FIRST_WORDS` xếp thứ tự 40 từ hay dùng (hello, I, you, have, go…). Tới A1, cứ hai lượt đánh thức thì một lượt kèm một từ không đứng trên đảo.
- **Nhắc lại ngay sau thẻ** được ghi là có trợ giúp với lịch ôn, nên lần hẹn đầu sớm hơn trước.
- **Chấm nhiều đáp án đúng:** `learning/orders.ts` (trật tự câu, cách viết, số), từ đồng nghĩa khi gõ theo nghĩa, `game/messenger.ts` cho lời kể lại.
- **Sai trong bước phục vụ** đưa món hoặc con số nghe nhầm vào lịch ôn.
- **Tới A1 không bắt ghép chữ** một từ vừa thấy lần đầu; sai thì hỏi lại bằng dạng khác.
- **Độ khó Dễ/Khó** dịch đề của một ván lên xuống một bậc (`Ctx.shift`), không đổi ước lượng trình độ.
- **Mũi tên tự bật khi lạc** ở bước nghe thì câu trả lời tính là có gợi ý.
