# Hiệu năng đồ hoạ

Đo ngày 2026-12-22 bằng Edge headless với **SwiftShader** (dựng hình bằng CPU), cửa sổ 1280×800, pixel ratio 1.
**Chưa đo trên điện thoại hay GPU thật**: số draw call và tam giác đáng tin, còn FPS, nhiệt và pin thì chưa biết.

## Cách đo

- `window.__game.world.teleport` tới từng khu, giữa trưa, người chơi mới (không đánh thức từ nào), chờ 2,5 giây, lấy trung vị 9 khung hình của `renderer.info.render`.
- "Gần" là camera mặc định (`camPitch 0.66`, `camDist 15`), "rộng" là `0.5` / `30`.
- Số liệu gồm cả lượt đổ bóng. Sinh vật di chuyển nên mỗi lần đo lệch vài draw call.
- Cột "nếu sửa thêm world.ts" đo bằng cách giả lập hai thay đổi đề xuất bên dưới lúc chạy; mã chưa được sửa.

## Chất lượng cao (có bóng)

| Khu / góc | Draw call trước | sau | nếu sửa thêm world.ts | Tam giác trước | sau |
|---|---|---|---|---|---|
| Bến cảng, gần | 173 | 169 | 148 | 193k | 181k |
| Bến cảng, rộng | 287 | 271 | 214 | 203k | 190k |
| Làng, gần | 214 | 210 | 183 | 209k | 191k |
| Làng, rộng | 293 | 268 | 220 | 221k | 205k |
| Nông trại, gần | 187 | 183 | 160 | 197k | 181k |
| Nông trại, rộng | 247 | 229 | 189 | 205k | 192k |
| Rừng, gần | 144 | 136 | 120 | 179k | 162k |
| Rừng, rộng | 176 | 170 | 144 | 187k | 171k |
| Phố cổ, gần | 165 | 155 | 137 | 177k | 164k |
| Phố cổ, rộng | 184 | 174 | 152 | 182k | 169k |
| Hải đăng, gần | 100 | 100 | 89 | 158k | 145k |
| Hải đăng, rộng | 115 | 113 | 100 | 162k | 150k |

## Chất lượng thấp

| Khu / góc | Draw call trước | sau | nếu sửa thêm world.ts | Tam giác trước | sau |
|---|---|---|---|---|---|
| Bến cảng, gần | 93 | 91 | 80 | 84k | 80k |
| Bến cảng, rộng | 213 | 197 | 151 | 94k | 89k |
| Làng, gần | 90 | 86 | 77 | 81k | 73k |
| Làng, rộng | 161 | 151 | 120 | 91k | 85k |
| Nông trại, gần | 96 | 93 | 85 | 79k | 72k |
| Nông trại, rộng | 159 | 148 | 122 | 87k | 84k |
| Rừng, gần | 71 | 66 | 62 | 70k | 62k |
| Rừng, rộng | 107 | 103 | 89 | 81k | 74k |
| Phố cổ, gần | 83 | 81 | 76 | 72k | 66k |
| Phố cổ, rộng | 105 | 105 | 93 | 75k | 69k |
| Hải đăng, gần | 54 | 55 | 52 | 62k | 56k |
| Hải đăng, rộng | 68 | 67 | 62 | 65k | 59k |

## Đã làm

- `characters.ts`: đứng yên thì hai chân dùng chung một mesh; cách camera hơn 45 đơn vị thì cả người là một mesh tĩnh (`THREE.LOD`). Đổi lại, người ở xa không còn hoạt ảnh.
- `critters.ts`: đàn vật có bounding sphere cố định nên ra ngoài khung nhìn thì không vẽ (trước đây luôn vẽ khi người chơi ở gần).
- `scenery.ts`: bỏ các tam giác mặt đất chìm sâu dưới biển.
- `models.ts`: thêm `pageModel()` (chưa được dùng cho tới khi sửa `world.ts`).

## Đề xuất chưa làm (world.ts)

1. `setPages`: thay `kit.group(kit.mesh(...) × 3)` bằng `pageModel()` (import từ `./models`). Mỗi trang giấy từ 3 draw call (6 khi có bóng) còn 1 (2).
2. `makeBarrier`: thêm `forceSinglePass: true` cho vật liệu tường khoá khu. Mỗi tường từ 2 draw call còn 1.
3. Chưa đo: cây và cỏ là InstancedMesh phủ cả đảo nên không bao giờ bị cắt ngoài khung nhìn. Chia theo ô sẽ bớt tam giác nhưng tăng draw call.

## Đã kiểm tra

`tsc --noEmit`, `npm test` (57/57), `npm run e2e` (30/30, không lỗi) sau khi tối ưu. Ảnh chụp các khu và người ở gần, ở xa không thấy khác rõ rệt (xem bằng mắt, không so từng điểm ảnh).
