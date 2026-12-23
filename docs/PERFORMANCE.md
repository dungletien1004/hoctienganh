# Hiệu năng đồ hoạ

Đo ngày 2026-12-23 bằng Edge headless với **SwiftShader** (dựng hình hoàn toàn bằng CPU), cửa sổ 1280×800, pixel ratio 1.
**Chưa đo trên điện thoại hay GPU thật.** Draw call và tam giác đáng tin; thời gian khung chỉ dùng để so các phương án với nhau trên cùng máy, không suy ra được FPS, nhiệt hay pin.

## Cách đo

- Người chơi mới (không đánh thức từ nào), giữa trưa, không mưa; `window.__game.world.teleport` tới từng khu, chờ 2,5 giây, lấy trung vị 9 khung.
- "Gần" là camera mặc định (`camPitch 0.66`, `camDist 15`), "rộng" là `0.5` / `30`.
- Số liệu gồm cả lượt đổ bóng. Sinh vật di chuyển nên mỗi lần đo lệch vài draw call.
- Thời gian dựng khung là một lần `renderer.render` cộng `gl.readPixels` để chờ vẽ xong; không tính phần cập nhật trò chơi.
- Thời gian giữa hai lần chạy khác nhau dao động mạnh (máy còn chạy việc khác), nên bảng chỉ ghi số "sau". So trước/sau xem mục A/B.
- "Trước" là mã ngay trước đợt tối ưu này (đã có quầy trò chơi, khách, phà).

## Chất lượng cao (có bóng, khử răng cưa)

| Khu / góc | Draw call trước → sau | Tam giác (sau) | Thời gian dựng khung (sau, ms) |
|---|---|---|---|
| Bến cảng, gần | 158 → 149 | 196k | 84 |
| Bến cảng, rộng | 222 → 190 | 205k | 124 |
| Làng, gần | 169 → 141 | 196k | 86 |
| Làng, rộng | 213 → 173 | 210k | 108 |
| Quầy trò chơi, gần | 143 → 126 | 189k | 95 |
| Quầy trò chơi, rộng | 190 → 162 | 203k | 113 |
| Nông trại, gần | 165 → 145 | 194k | 90 |
| Nông trại, rộng | 200 → 178 | 204k | 115 |
| Rừng, gần | 123 → 113 | 172k | 74 |
| Rừng, rộng | 150 → 139 | 182k | 94 |
| Phố cổ, gần | 152 → 139 | 175k | 84 |
| Phố cổ, rộng | 158 → 140 | 177k | 95 |
| Hải đăng, gần | 100 → 96 | 152k | 80 |
| Hải đăng, rộng | 113 → 109 | 159k | 76 |

## Chất lượng thấp

| Khu / góc | Draw call trước → sau | Tam giác (sau) | Thời gian dựng khung (sau, ms) |
|---|---|---|---|
| Bến cảng, gần | 93 → 92 | 88k | 30 |
| Bến cảng, rộng | 159 → 137 | 96k | 40 |
| Làng, gần | 85 → 86 | 82k | 29 |
| Làng, rộng | 129 → 117 | 93k | 35 |
| Quầy trò chơi, gần | 71 → 70 | 75k | 32 |
| Quầy trò chơi, rộng | 117 → 106 | 88k | 34 |
| Nông trại, gần | 87 → 87 | 79k | 30 |
| Nông trại, rộng | 129 → 120 | 88k | 37 |
| Rừng, gần | 64 → 64 | 66k | 28 |
| Rừng, rộng | 94 → 92 | 78k | 32 |
| Phố cổ, gần | 80 → 80 | 69k | 31 |
| Phố cổ, rộng | 91 → 90 | 71k | 34 |
| Hải đăng, gần | 55 → 55 | 57k | 30 |
| Hải đăng, rộng | 66 → 66 | 60k | 30 |

## So trước/sau trong cùng một lần chạy (chất lượng cao)

Vẽ xen kẽ từng khung theo cách cũ và cách mới, trung vị 10 khung mỗi bên.

| Khu / góc | Draw call | Thời gian dựng khung (ms) |
|---|---|---|
| Bến cảng, rộng | 222 → 190 | 136 → 125 |
| Làng, gần | 169 → 141 | 97 → 92 |
| Phố cổ, gần | 154 → 139 | 90 → 86 |

Tức là bớt khoảng 10–17% draw call và 5–8% thời gian dựng khung.

## Đã làm trong đợt này (`world.ts`)

- Đèn lồng quanh người chơi được tắt hẳn vào ban ngày: đèn cường độ 0 vẫn tốn tính toán trên mọi điểm ảnh. Hai bộ shader được biên dịch sẵn lúc vào đảo để chập tối không bị khựng (chưa kiểm chứng trên GPU thật).
- Bong bóng từ và người dân cách người chơi từ 22 đơn vị trở lên không còn đổ bóng.
- Trang sách ở xa hơn 44 đơn vị không được vẽ (giống bong bóng từ).

## Đã làm trước đó

- `characters.ts`: đứng yên thì hai chân dùng chung một mesh; cách camera hơn 45 đơn vị thì cả người là một mesh tĩnh.
- `critters.ts`: đàn vật có bounding sphere cố định nên ngoài khung nhìn thì không vẽ.
- `scenery.ts`: bỏ các tam giác mặt đất chìm sâu dưới biển.
- Trang sách và tường khoá khu dùng ít lượt vẽ hơn.

## Chỗ còn tốn

- Đổ bóng: tắt hẳn thì khung ở bến cảng (rộng) nhanh hơn khoảng 28% (132 → 95 ms). Chất lượng thấp đã tắt.
- Góc rộng: bong bóng từ là nhóm nhiều draw call nhất (tới khoảng 50 ở nông trại), sau đó là cảnh và người dân.
- Cây cỏ là InstancedMesh phủ cả đảo nên không bị cắt ngoài khung nhìn. Chia theo ô sẽ bớt tam giác nhưng tăng draw call; chưa thử.
- Chất lượng cao dùng pixel ratio tới 1,75: trên điện thoại màn DPR cao đây có thể là khoản tốn nhất. Chưa đo được bằng cách này.
