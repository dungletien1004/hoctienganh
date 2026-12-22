# Định hướng mỹ thuật

Low-poly, flat shading, màu ấm. Mọi model dựng bằng code (`src/world/kit.ts`, `characters.ts`).
Vùng chưa khôi phục bị bạc màu và lấy lại màu theo tỉ lệ từ đã đánh thức (không xám hẳn, để đảo vẫn dễ chịu).
Từ trong thế giới là mô hình low-poly (`src/world/models.ts`, mỗi từ một mesh), xám cho đến khi được đánh thức; từ chưa có mô hình dùng bong bóng emoji.

## Cảnh đảo (đợt 2)
Mỗi khu có công trình mốc riêng (`src/world/landmarks.ts`); đường, bờ biển, sóng, bầu trời và ánh sáng theo giờ (`src/world/scenery.ts`). Đo ở mức high: làng khoảng 280 draw call, bến khoảng 356, khoảng 200 nghìn tam giác; mức low khoảng 180 và 85 nghìn. Chưa đo FPS trên điện thoại thật.
