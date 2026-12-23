# Nhật ký quyết định (2026-12-22)

1. Three.js + DOM thuần: tải nhẹ, không cần framework cho UI dạng bảng.
2. Model, âm thanh, nhạc đều sinh bằng code: không rủi ro giấy phép.
3. Không backend: chi phí 0, không thu thập dữ liệu.
4. `ts-fsrs` thay vì tự viết thuật toán ôn.
5. Trình độ tách khỏi XP; đúng nhờ gợi ý không nâng ước lượng.
6. Đổi trọng tâm câu chuyện sang "trả lại lời nói" vì Noun Town đã có "đảo mất màu".
7. Chat bird tên Momo (tránh trùng NPC Pip).
8. Theo yêu cầu người dùng: chia việc bằng sub-session, không dùng sub-agent; test phải tắt âm.

## 2026-12-23: câu trả lời có gợi ý không tính vào trình độ
Trước đây đúng có gợi ý không được tính nhưng sai có gợi ý vẫn bị tính, nên người mới (luôn thấy tiếng Việt) chỉ có thể mất điểm. Nay `applyAttempt` bỏ cả hai phía; lịch ôn FSRS và sổ lỗi vẫn ghi như cũ. Phiên chính tự quyết theo quyền chủ dự án đã giao; muốn đổi lại thì sửa một dòng trong `src/game/rules.ts`.

## 2026-12-23 (tối): sau ba vòng chơi thử mô phỏng
Phiên chính tự quyết theo quyền tự chủ được giao.
- **Dùng sub-agent trong giai đoạn này.** Chủ dự án viết trong yêu cầu lần này "3 sub-agent hoặc sub-session" và "Tổ chức sub-agent"; công cụ của phiên không tạo được sub-session. Quy ước chung trong `CLAUDE.md` giữ nguyên.
- **Tên và ngoại hình hỏi sau nhiệm vụ đầu**, không phải trước: người mới được cử động ngay.
- **"🚶 Tới đó" luôn có sẵn khi có mũi tên.** Đổi lại, đi bộ dễ hơn; ở phần nghe, mũi tên chỉ tự bật khi lạc và câu trả lời khi đó tính là có gợi ý.
- **Trò nào cũng chơi lại được trong ngày**, đề khác, thưởng của trò trả một lần. Thua trước thắng sau thì nhận phần còn thiếu.
- **Dễ / Vừa sức / Khó** chỉ đổi đề trong ván, không đổi trình độ đã lưu.
- **Từ B1, tiền công nhiệm vụ theo số bước đúng ngay** (40% cố định, sàn 50% khi nhiệm vụ cao hơn mức người chơi). Người mới luôn nhận đủ.
- **Người vào ở C1–C2 bắt đầu truyện từ các chương B1**: trước đây hết truyện sau bốn nhiệm vụ.
- **Nhật ký nói thật giới hạn:** máy chỉ bắt được mở đầu câu và một số lỗi rõ; câu còn nghi thì ghi nhưng không khen.
- **Mỗi lúc một tab được ghi file lưu.**
