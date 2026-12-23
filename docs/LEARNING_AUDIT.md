# Soát giá trị học của 11 trò trong Góc trò chơi (2026-12-23)

Phương pháp: **đọc mã** (`src/ui/*`, `src/game/*`, luật ở `game/rules.ts`, `learning/proficiency.ts`). Chưa đo trên người chơi, nên mức ảnh hưởng là phán đoán.

Nhắc luật tính: trả lời đúng không gợi ý và **mọi** câu sai (kể cả có gợi ý) vào ước lượng trình độ; đúng có gợi ý thì không. Trình độ lên khi có ≥20 câu ở cấp hiện tại, đúng ≥85%. Vì vậy đúng "rẻ" (đoán được) ghi sạch sẽ đẩy trình độ lên.

## Đã sửa trong đợt này

- **Chợ phiên:** ba mức trả giá luôn xếp tăng dần, "bấm nút giữa" là xong mà không cần đọc số. Nay xáo theo ngày.
- **Bếp Nana:** máy không có giọng đọc thì người mới đọc bản dịch tiếng Việt mà vẫn được ghi `reading` sạch. Công thức cũng hiện thẳng tiếng Việt ở mức "bấm Dịch". Nay dùng `lineEl`: thấy hoặc mở bản dịch đều tính `hinted`.

## Cần sửa, theo mức nghiêm trọng

Đọc lại mã ngày 2026-12-23: ✅ đã xong, ◐ xong một phần, không ghi gì là còn nguyên.

### Cao (có thể thổi phồng trình độ)

1. **Một câu cho hôm nay: xem mảnh ghép rồi chuyển sang gõ được tính là tự viết** (`ui/journal.ts`). `hinted` chỉ dựa vào chế độ lúc gửi. Chép lại các mảnh vừa thấy cho `writing` sạch. Sửa: đã hiện mảnh ghép hoặc đã mở "📖 Nhật ký" thì giữ cờ gợi ý.
   - ✅ Xong (6681e0e): đổi chế độ là giữ cờ gợi ý; nhiệm vụ viết này cũng không còn ghi bằng chứng.
2. **Một câu cho hôm nay: chỉ soát khung câu nhưng ghi đúng cho một từ** (`game/journal.ts`). "I like … " kèm chữ vô nghĩa, đủ số từ, vẫn là `writing` đúng cho từ khó nhất trong câu. Sửa: đặt `noEvidence` (vẫn lên lịch thẻ), hoặc chỉ ghi khi câu chỉ gồm từ game biết.
   - ✅ Xong (6681e0e): `noEvidence`, chỉ lên lịch thẻ.
3. **Khách chuyến phà: ghi bằng chứng cho từ người chơi không cần hiểu** (`ui/guest.ts`, `suggest`). Ghi `reading` lên từ của đáp án đúng, trong khi thứ phải hiểu là câu trả lời của khách (hot, thirsty, quiet). Đoán 1/4 cũng đúng sạch. Sửa: `noEvidence`, hoặc ghi vào một mã riêng cho câu hỏi–đáp.
   - ✅ Xong (6681e0e): bước gợi ý `noEvidence`.

### Vừa

4. **Người mới chỉ mất điểm, không được điểm** (`guest`, `radio` khi không có giọng, `kitchen`, `journal` ghép mảnh). Đúng có gợi ý bị bỏ, sai có gợi ý vẫn tính. Ở mức luôn hiện tiếng Việt, mỗi lần sai kéo trình độ xuống. Sửa ở `applyAttempt`: `hinted` thì không ghi cả hai phía (thẻ FSRS vẫn chấm). Đây là đổi luật chung, cần chủ dự án quyết.
   - ✅ Xong (6681e0e): `applyAttempt` bỏ cả đúng lẫn sai khi `hinted`.
5. **Ghép câu: chữ hoa và dấu chấm chỉ ra đầu và cuối câu** (`ui/daily.ts`, `order`). Câu 3 từ gần như tự giải, vẫn ghi `grammar` sạch. Sửa: bỏ dấu cuối và hạ chữ hoa đầu câu trên mảnh (giữ tên riêng và "I"); loại câu dưới 4 từ từ A2. Câu hỏi ghép ở Vụ mất đồ và câu gợi ý ở Khách chuyến phà cũng lộ như vậy.
   - ◐ Xong một phần (6681e0e): Ghép câu dùng `loosePieces`. Còn lại: mảnh câu ở Khách chuyến phà và câu hỏi ở Vụ mất đồ vẫn giữ chữ hoa, dấu câu; riêng Khách còn ghi `grammar` từ các mảnh đó.
6. **Bốn giỏ: người mới giải bằng tiếng Việt** (cấp PreA1–A1 in nghĩa dưới mọi từ). Không ghi bằng chứng nên không thổi phồng, nhưng gần như không học. Sửa: chỉ hiện nghĩa khi người chơi chạm giữ hoặc sau khi sai một lần.
   - ✅ Xong (6681e0e): nghĩa chỉ hiện sau lần chọn sai đầu tiên.
7. **Vụ mất đồ: đoán trúng 50%** (4 nghi phạm, 2 lần đoán, chỉ cần hỏi 2 người). Không ghi bằng chứng; chỉ là thưởng không cần hiểu. Sửa: bắt nghe đủ manh mối trước khi được tố, hoặc một lần đoán.
   - ✅ Xong (6681e0e): phải nghe đủ manh mối mới được tố (vẫn 2 lần đoán).

### Thấp

8. **Lật cặp** không gọi `applyAttempt` dù lấy từ đến hạn ôn, nên chơi xong thẻ vẫn đến hạn. Chủ yếu là trí nhớ vị trí; không ghi là chấp nhận được.
9. **Đài Tiếng Vọng, Bếp Nana:** trong lúc chơi, chạm một từ xám để đánh thức bị coi là trả lời sai. Vật có nhãn tiếng Anh cũng cho phép khớp mặt chữ thay vì hiểu nghĩa.
10. **Nghe rồi gõ:** sai một lỗi chính tả là `listening` sai. Có thể bỏ qua lỗi một ký tự ở từ dài.
11. **Chữ bí mật:** nhận cả chuỗi chữ không phải từ ("aeiou") để dò chữ. Không ghi bằng chứng khi đoán đúng (có gợi ý), nên chỉ ảnh hưởng giá trị học.

## Đã ổn

- **Nghe rồi gõ:** không lộ chữ trước khi gửi, ghi đúng `listening`.
- **Chợ phiên, bước tìm món và nghe giá:** đọc/nghe tiếng Anh thật, chỉ lần đầu trong ngày; mở "Chữ" thì `hinted`. Vẫn còn may rủi 1/4 và 1/3 như mọi câu trắc nghiệm.
- **Bếp Nana, đi lấy đồ:** chọn giữa mọi vật trên đảo, khó đoán mò.
- **Chữ bí mật, Bốn giỏ, Vụ mất đồ, Lật cặp:** không đẩy trình độ.
- Khóa `firstToday` chặn ghi lặp khi mở lại.
