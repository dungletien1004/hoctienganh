# Echo Isle: lỗi và số đo (QA, vòng 1)

Bản kiểm: `scratchpad/v1`, dev server cổng 5402, và bản build ở cổng 4181. Edge headless, GPU RTX 4060 qua D3D11, tắt âm.
Đây là kiểm bằng script và thao tác giả lập, không phải người chơi thật hay điện thoại thật.
"Chạy thật" = đã tái hiện trong trình duyệt. "Đọc mã" = chưa tái hiện.

Không gặp lỗi P0 tự xảy ra khi chơi bình thường. Có hai đường làm mất tiến trình (B01, B02) và một lỗi hiển thị làm hỏng một loại bước nhiệm vụ (B03).

## P1

### B01. Mở hai tab: tab cũ ghi đè tiến trình của tab mới
- Tái hiện: mở game ở tab 1, bấm Chơi tiếp. Mở tab 2, bấm Chơi tiếp, chơi và kiếm thêm 1000 xu, xong một nhiệm vụ. Đóng tab 1.
- Mong đợi: tiến trình của tab 2 còn nguyên, hoặc có cảnh báo.
- Thực tế: file lưu quay về trạng thái của tab 1 (1777 xu → 777 xu, mất nhiệm vụ vừa xong). Mọi lần `commit` ở tab 1 cũng ghi đè (1500 → 500). Không có cảnh báo.
- Nguyên nhân: `src/main.ts:1209` (pagehide), `src/main.ts:1129` (ghi mỗi 5 giây), `src/core/save.ts:180` ghi thẳng, không so phiên bản.
- Sửa: nghe sự kiện `storage`, hoặc giữ Web Lock. Tab bị vượt thì dừng ghi và hiện "Game đang mở ở tab khác, bấm để tải lại".
- Xác nhận: chạy thật (t7, t13).

### B02. File lưu hỏng bị coi như không có, rồi bị xoá không hỏi
- Tái hiện: file lưu có một thẻ nhớ `null`, JSON bị cắt cụt, hoặc `v` lớn hơn bản đang chạy. Mở game.
- Mong đợi: báo file lưu có vấn đề, giữ bản sao, cứu phần còn đọc được.
- Thực tế: màn đầu chỉ có "▶ Bắt đầu" như người mới. Bấm vào là file cũ bị ghi đè ngay (777 xu, 86 từ → 0), không có bản sao.
- Nguyên nhân: `src/core/save.ts:155` ném lỗi khi thẻ là `null`; `src/core/save.ts:162` nuốt lỗi và trả `null`; `src/main.ts:1199` ghi save mới.
- Sửa: bỏ qua thẻ hỏng thay vì ném lỗi. Khi `load` thất bại mà khoá có dữ liệu thì chép sang `echo-isle-save-backup` và báo trên màn đầu.
- Mức: hậu quả là mất hết, nhưng cần file hỏng trước. Chưa thấy game tự làm hỏng file.
- Xác nhận: chạy thật (t7).

### B03. "Ghép câu" và khay món: chữ bị cắt, không đọc được
- Tái hiện: tới bước ghép câu của bất kỳ nhiệm vụ nào, ví dụ `q_colours`. Mọi cỡ màn hình, kể cả 1280x800.
- Mong đợi: mỗi ô hiện đủ từ.
- Thực tế: ô rộng 44px, chữ trắng in hoa tràn ra ngoài và mất trên nền kem: "SHOULD" còn "SH", "NEVER" còn "NE". Ở khay phục vụ, số lượng "×1", "×2" không thấy được.
- Ảnh hưởng: 7 nhiệm vụ có bước ghép câu (`q_colours`, `q_recipe`, `q_farm`, `q_side_lost_cat`, `q_side_quill_index`, `q_side_ione_lessons`, `q_side_bram_hour`), 3 nhiệm vụ phục vụ (`q_fish_stall`, `q_cafe`, `q_harvest`), và ca quán Nana.
- Nguyên nhân: `src/style.css:177` (`.tile` của Chữ bí mật) đè `src/style.css:112` (`.tile` dùng chung). Bản build cũng vậy.
- Sửa: đổi dòng 177–179 thành `.guess .tile`, `.guess .tile.hit`, `.guess .tile.near`.
- Mức: vẫn bấm được nên không kẹt hẳn; xếp P1 vì người mới không đọc được ô để ghép.
- Xác nhận: chạy thật, ảnh `tile_desktop.png`, `s1.png`, `s2.png`, `s3.png`.

## P2

### B04. Esc không đóng được bảng sau khi bấm một nút trong đó
- Tái hiện: mở một trò ở Góc trò chơi, vào ván, nhấn Esc.
- Mong đợi: bảng đóng, như khi mở lần đầu.
- Thực tế: không có gì xảy ra, vì tiêu điểm đã rơi về `BODY`. Gặp ở 13 trò: secret, pairs, order, groups, market, journal, store, gate, lamp, momo, tact, guest, messenger. Nút ✕ vẫn đóng được ở mọi lần thử.
- Nguyên nhân: `src/ui/dom.ts:52`, phím chỉ được nghe trên chính bảng; nút đang có tiêu điểm bị `replaceChildren` gỡ đi.
- Sửa: nghe `keydown` ở `document` cho bảng trên cùng, hoặc trả tiêu điểm về khung bảng khi nội dung đổi. Sửa một chỗ là đủ cho mọi bảng.
- Xác nhận: chạy thật (t5, 31 lần).

### B05. Nhận việc làm khi đang làm nhiệm vụ ngoài đảo thì hai việc chồng nhau
- Tái hiện: `q_farm` bước 1, Rosa đang nhờ tìm vật. Mở Việc làm, chọn Săn tiếng vọng. Đi tới đúng vật Rosa cần rồi bấm E.
- Mong đợi: chỉ một việc chạy, hoặc được hỏi trước.
- Thực tế: khung vẫn hiện lời Rosa, nhưng lần bấm bị tính cho cuộc săn ("Đó là con ngựa. Nghe lại nhé."), nhiệm vụ không tiến. "Đặt vào đâu?" bày 4 vòng mà không có hướng dẫn; "Giao hàng" chạy ngầm không hiện.
- Gỡ được bằng "Thôi" trong khung, nhưng người chơi không có gì để biết điều đó.
- Nguyên nhân: `src/main.ts:178`, `:232`, `:243` không dừng `activity`; `src/main.ts:740` ưu tiên `hunt`.
- Sửa: dừng `activity` (và `takeDrop`, `layAnswers`, `setCalling`) trước khi bắt đầu việc làm, giống `beginActivity` ở dòng 140.
- Xác nhận: chạy thật (t6, ảnh `A_hunt_over_outing.png`).

### B06. Một biển hiệu ở Nông trại nằm trong nhà kho, không tới được
- Tái hiện: tới Nông trại, tìm biển "The most old tree on the island." (`s_a2_10`).
- Thực tế: biển ở (-53,9; 10,1), sâu 3,2 đơn vị trong vùng chặn của nhà kho. Dò mọi điểm đi được: không điểm nào hiện nút "Sửa biển này". Giống nhau ở mức Đẹp và Nhẹ máy. Vì vậy không thể tự sửa đủ biển của Nông trại ngoài đảo để nhận 30 xu.
- Đường vòng: "🪧 Sửa biển hiệu" ở Việc làm có thể đưa ra biển này, nhưng không trả thưởng cả khu (đọc mã).
- Nguyên nhân: `src/world/signs.ts:69`, hết 80 lần thử thì đặt biển ở vị trí cuối dù không trống.
- Sửa: tìm rộng hơn khi hết lượt thử, và thêm một test "mọi biển đều tới được".
- Xác nhận: chạy thật (t2, t3, ảnh `sign_barn_false.png`).

### B07. Camera không né nhà: nhân vật bị che kín
- Tái hiện: đứng sau nhà kho (-55; 5), quán cà phê (-16,5; 4,3) hoặc toà thị chính (-30; -58).
- Thực tế: mái nhà che hết nhân vật. Ở góc nhìn mặc định, khoảng 159/8225 điểm đứng (2%) bị công trình lớn che, theo phép tính gần đúng bằng vùng chặn. Cây có cơ chế tự thu nhỏ, nhà thì không. Xoay camera thì thấy lại.
- Nguyên nhân: `src/world/world.ts:1361` không kiểm vật cản giữa camera và nhân vật.
- Sửa: rút ngắn khoảng cách hoặc nâng góc camera khi đường nhìn cắt vùng chặn lớn.
- Xác nhận: chạy thật, ảnh `cam_behind_*.png`.

### B08. Lấy xu không giới hạn từ bước phục vụ
- Tái hiện: `q_fish_stall`, bước phục vụ. Làm đúng 2 khách đầu, đóng bảng, vào lại, lặp.
- Thực tế: 10 lần được 140 xu, nhiệm vụ vẫn ở bước đó.
- Nguyên nhân: `src/ui/steps.ts:58` cộng 5 xu ngay sau mỗi khách. Ca quán Nana dùng chung hàm này (đọc mã).
- Sửa: cộng dồn, chỉ trả khi xong cả bước.
- Xác nhận: chạy thật (t6).

### B09. Tải lại trang trong lời kết nhiệm vụ thì mất thưởng thêm, và mất đoạn kết truyện
- Tái hiện: xong bước cuối, khi lời kết đang mở thì tải lại trang.
- Thực tế: phần "Đúng ngay n bước · +6 xu mỗi bước" không được trả (mất 18 xu ở lần thử). Với `q_last_letter`, màn "Đảo đã có tiếng nói trở lại" và pháo hoa không bao giờ hiện nữa.
- Nguyên nhân: `src/main.ts:656`, nhiệm vụ được ghi là xong trước `await dialogue` (dòng 664), còn thưởng ở dòng 671 và `ending()` ở dòng 675.
- Sửa: cộng thưởng trước lời kết. Lưu cờ "đã xem kết" và phát lại khi vào game nếu chưa có.
- Xác nhận: chạy thật (t6, t7).

## P3

| Mã | Lỗi | Nơi | Cách sửa | Xác nhận |
|---|---|---|---|---|
| B10 | Nhập file `{"v":1}` xoá hết tiến trình, không hỏi, không cảnh báo | `src/ui/panels.ts:299` | Hỏi lại và cho thấy tên, số từ, số xu trong file | Chạy thật |
| B11 | Đua thuyền: Esc không thoát ở màn đầu, lúc tạm dừng, lúc xem kết quả; không dừng được trong khoảng 2 giây đếm ngược. Nút "Về bến" chạy đúng | `src/ui/race.ts:89`, `:225` | Cho Esc gọi `leave` khi không chạy | Chạy thật |
| B12 | Trả lời đúng rồi bấm ✕ trong 1,2 giây: bước hội thoại không được tính, phải làm lại | `src/ui/dialogue.ts:35` | Đặt `finished = true` ngay khi đúng | Chạy thật |
| B13 | Đang chơi trò đi bộ mà tới điểm của bước "tìm" thì bảng nhiệm vụ bật lên giữa trò | `src/main.ts:714` | Bỏ qua khi có `activity` | Chạy thật |
| B14 | Màn nhỏ: toast đè lên khung nhiệm vụ, che chữ và nút (chạm vẫn xuyên qua). Rõ nhất ở 320x568 và 360x640 với Đài Tiếng Vọng | `src/style.css:137` và khối `max-width: 480px` | Đặt toast dưới khung | Chạy thật |
| B15 | 640x360: khung Bếp Nana, Đài Tiếng Vọng, Lạc trong Sương lấn vào cần điều khiển; cần đè lên nút ❔. Lời chào của cư dân che khung nhiệm vụ | `src/style.css:31`, `:136` | Giới hạn chiều cao khung, xếp nút một hàng | Chạy thật |
| B16 | Vùng chạm dưới 40px: nút 🔊 cao 33–36px ở khắp nơi, "🔊 Nghe lại" 34px, thanh Đèn thời gian 34px, từ "in"/"on" ở Momo rộng 35–39px | `src/style.css:86` | Tối thiểu 44px trên màn cảm ứng | Chạy thật |
| B17 | Chữ dưới 12px: nhãn nút menu 10px; chữ nhỏ trong khung 11,7px | `src/style.css:28` | Tối thiểu 12px | Chạy thật |
| B18 | Trang sách nằm sát nhau: `p_08`, `p_09`, `p_10` và `p_05`, `p_06`. Nhặt trang này rồi mới tới trang kia, nên vẫn gom đủ; nhìn như một trang | `src/world/world.ts:680` | Kiểm khoảng cách với trang khác | Vị trí: chạy thật; nhặt lần lượt: đọc mã |
| B19 | File lưu có `evidence.grammar: null` thì vào game với HUD trống và lỗi runtime; `placed` lạ thì hiện "undefined"; vị trí lưu ngoài đảo thì nhân vật đứng yên, phải dùng bản đồ | `src/core/save.ts:123` | Kiểm từng kỹ năng, mức và vị trí | Chạy thật, chỉ với file sửa tay |

## Hiệu năng

FPS không khoá khung hình, camera quay liên tục, mỗi khu đo 3 giây, mọi từ đã đánh thức. Máy đo là RTX 4060, nên con số chỉ cho thấy còn dư nhiều, không nói gì về điện thoại thật.

| Khu | Đẹp 1280x800 | Draw call / tam giác | Đẹp, CPU chậm 6 lần | Nhẹ 390x844 | Draw call / tam giác | Nhẹ, CPU chậm 6 lần |
|---|---|---|---|---|---|---|
| Bến cảng | 951 | 169 / 191k | 88 | 1588 | 123 / 85k | 43 |
| Làng | 832 | 176 / 206k | 87 | 1335 | 89 / 78k | 53 |
| Nông trại | 800 | 170 / 199k | 84 | 1447 | 93 / 80k | 64 |
| Rừng | 479 | 114 / 172k | 88 | 1318 | 58 / 65k | 91 |
| Phố cổ | 462 | 137 / 194k | 85 | 846 | 61 / 81k | 106 |
| Hải đăng | 578 | 99 / 168k | 84 | 1058 | 59 / 75k | 112 |

Khi CPU chậm 6 lần ở mức Nhẹ, Bến cảng và Làng thấp nhất (95% khung dưới 51 ms và 44,5 ms). Đó là lẫn lúc khởi động: đo lại hai lượt sau khi game chạy ổn thì Bến cảng 113 và 92, Làng 97 và 76, Phố cổ 103 và 76.

## Bộ nhớ: không thấy rò rỉ

| Sau khi | Heap (MB) | Nút DOM | Listener | Geometry | Texture |
|---|---|---|---|---|---|
| 180 lần mở/đóng bảng | 15,0 | 351 | 52 | 243 | 151 |
| 540 lần | 15,2 | 351 | 52 | 243 | 151 |
| 18 trò × 5 | 15,6 | 365 | 52 | 246 | 151 |
| 18 trò × 10 | 15,8 | 365 | 52 | 248 | 151 |
| Đua thuyền × 8 | 16,4 | 411 | 65 | 248 | 151 |
| Đua thuyền × 16 | 16,4 | 409 | 65 | 248 | 151 |
| Đáp án, đồ mang, khách × 60 | 16,6 | 410 | 65 | 253 | 150 |
| Đi qua 6 khu × 8 | 16,6 | 395 | 65 | 253 | 141 |

## Đã kiểm và đạt

- 34/34 nhiệm vụ nhận từ đúng cư dân qua nút thật và làm tới hết, tải lại trang ở 103 lần đổi bước. Không mất xu, XP, từ hay bước. Điều kiện: mọi khu đã mở; chưa đi theo tiến trình mở khu tự nhiên.
- Mọi cư dân, mọi vật từ vựng, 47/48 biển và mọi điểm nhiệm vụ đều có chỗ đứng để tương tác.
- Đi lại: không ra được khỏi đảo, không đi được trên nước. Câu "có thể đi ra mặt nước ở vài mép đảo" trong `docs/KNOWN_ISSUES.md` không còn đúng ở bản này. Không thấy chỗ kẹt; điểm dịch chuyển của cả 6 khu đều trống; không vào được trong nhà.
- 19 trò (trừ đua thuyền) thoát bằng ✕ ở 4 mức sâu: đóng được, đi lại được ngay. Đua thuyền thoát bằng "Về bến".
- Nút "Thôi" dừng được cả 6 trò đi bộ.
- Thưởng: bấm đúp nút thưởng ngày chỉ nhận một lần, tải lại vẫn "Đã nhận". Đua thuyền chỉ trả xu lần đầu trong ngày.
- Tải lại giữa lúc đua: vào lại bình thường.
- Mất mạng (bản build): chơi tiếp được và tải lại được.
- Từ chối micro: "Kể lại cho Momo" và câu luyện nói đều có lối đi tiếp. Kiểm bằng cách giả lập lỗi, không dùng micro thật.
- Mất tiêu điểm khi đang giữ phím và mở bảng khi đang giữ phím: nhân vật không tự chạy. Ẩn tab lúc đua thì tự tạm dừng (giả lập sự kiện ẩn tab).
- 18 trong 22 kiểu file lưu hỏng vẫn vào được game và mở được 7 bảng chính. Bốn kiểu còn lại: ba kiểu ở B02, một ở B19.
- Bấm ngẫu nhiên trên bản build: 1024 thao tác ở máy tính, 586 ở 360x640. Không lỗi console, không bảng nào hết nút. Lượt này không xong nhiệm vụ nào, nên chỉ phủ phần đầu game.
- 320x568, 360x640, 640x360: không nút nào tràn ngang, nút ✕ luôn thấy, không bảng nào phải cuộn ngang.

- Chơi hết 20 trò, Đốm đổ đồ và chuyện cư dân ở Pre-A1 và B1 bằng `tests/e2e-games.mjs` của dự án, chạy trên bản này: 790/790 kiểm tra đạt. Đây là bộ kiểm sẵn có, không phải script tôi viết.

## Chưa kiểm

- Điện thoại thật, iOS Safari, Firefox, micro thật, giọng đọc thật.
- Qua nửa đêm khi đang chơi, và hết dung lượng localStorage.
- Thoát giữa chừng ở trình độ cao: lượt thử thoát 19 trò chạy ở Pre-A1.
- Lái đua về đích bằng tay người: bộ kiểm của dự án lái bằng script, tôi chỉ thử thêm trường hợp hết giờ.

Script và ảnh nằm cùng thư mục: `t1.mjs` tới `t14.mjs`, `shots/`.
