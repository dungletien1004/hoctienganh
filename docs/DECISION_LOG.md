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
