# v278 — mượt hơn, vật cản chuẩn gốc, lớp cảnh vật trước/sau

Dựa trên v277 (`tools/v278/build-v278.cjs`). Không đổi ảnh nền, sprite, hiệu ứng hay độ phân giải: chất lượng đồ họa giữ nguyên.

## Vật cản (ô không đi được)

- Ảnh nền `img/z/<map>.jpg` là vùng cắt 3584×3584 của map gốc; vị trí cắt được dò lại cho cả 42 map (khớp 96–100% với vật cản gốc).
- Vật cản cũ (`window.JMO`) dùng ô 32×16 px. Lỗi:
  1. Ô nửa chéo (mã 2–5) bị chặn cả ô.
  2. Ở 5 map (145, 167, 195, 341, 342), các khối 512 px không có dữ liệu vật cản bị chặn toàn bộ.
  3. Ảnh của map 225 (Sa Mạc 1) thật ra là ảnh map 224, nhưng lại dùng vật cản của 225.
- `js/nav-v278.js`: vật cản Region_C gốc (cùng nguồn jxhungp world72) ở ô 8 px.
  - Giữ ô nửa chéo. Khối không có dữ liệu thì đi được, trừ khi ảnh là vùng đen phẳng ngoài cảnh.
  - Map 225 dùng vật cản của ảnh đang hiển thị (224).
  - Vẫn chỉ giữ vùng liên thông lớn nhất, nên quái và người chơi không bị kẹt ở vùng không tới được.
- Map 145 và 341 mở thêm nhiều nhất (+2,5% và +12% diện tích đi được). Các map còn lại mở thêm 0,2–2,3%. Không đóng ô nào trước đây đi được. Chi tiết từng map: `docs/map-navigation-v278.json`.
- Vẫn còn vùng trống không vào được:
  - Cao nguyên, đỉnh vách bị vật cản bao quanh. Game gốc cũng không vào được (trong map gốc không có đường lên).
  - Một số vùng chỉ nối với khu chính qua phần map nằm ngoài khung 3584 (ví dụ một phần Hoa Sơn 2, Tần Lăng 7, Vũ Lăng sơn 70). Muốn vào được những vùng này phải mở rộng map hoặc có khinh công.

## Lớp cảnh vật trước/sau

- Dữ liệu là mặt phẳng chiều sâu và alpha gốc của từng cây, mái nhà, tường, vách (jxhungp world26/63), cắt theo khung ảnh hungp: `img/occlusion-v278/<map>.json` và `<map>-<n>.webp`.
- Alpha được đóng gói riêng, không lưu màu: 38 map (map 225 dùng chung với 224), khoảng 16 MB.
- Khi nhân vật, quái hoặc AI đứng sau một vật thể, phần vật thể nằm trước được vẽ lại từ chính ảnh nền, che theo alpha gốc. Kết quả giống cách cắt lớp của jxhungp nhưng không cần canvas phụ cho từng nhân vật.
- Các mảnh này được tạo một lần rồi lưu cache: tối đa 96 MB trên PC, 24 MB trên điện thoại.
- Phong Lăng Độ (336) và Mạc Cao Quật (340) dùng dữ liệu native-foreground-world63 (bản world37 có mặt nạ hình hộp nên không dùng).

## Hiệu năng

- **Tìm đường:** A* trên typed array (jxhungp world75). Chỉ tính lại đường tối đa 2 lần mỗi khung hình. Mục tiêu đang di chuyển chỉ tính lại khi rời khối 32 px. Bản đồ đuổi theo người chơi được cache theo khối 32 px và giới hạn độ sâu.
- **Mô phỏng bù khung:** tối đa 6 tick mỗi khung trên PC, 4 trên điện thoại (trước là 10), tránh vòng xoáy giật.
- **Lưu game:** tối đa 1 lần ghi mỗi 2 giây. Lưu ngay khi ẩn hoặc đóng trang và trước mọi lần đọc dữ liệu.
- **Gợi ý cộng điểm / tự cộng điểm:**
  - Tiềm năng được cộng theo nhóm, không còn cộng từng điểm một.
  - Gợi ý võ công chạy theo lát 10 ms, không đơ máy.
- **Bộ nhớ ảnh:** cache ảnh đã giải mã giữ 4000 ảnh trên PC, 1500 trên điện thoại, thời gian giữ 60 giây (trước 512 ảnh và 10 giây), nên không tải và giải mã lại liên tục.
- **Bản đồ nhỏ:** ảnh nền 3584×3584 trước bị thu nhỏ vào bản đồ nhỏ ở mỗi khung hình. Giờ chỉ tạo bản sao 512 px một lần cho mỗi ảnh nền. Trên máy vẽ canvas bằng CPU, đây là phần tốn nhất.
- **Trang chủ:** `riding-v276.js` (6,7 MB) trước bị nạp 2 lần, giờ chỉ nạp 1 lần.

## Thời tiết (`js/weather-v278.js`)

- Tuyết và mưa chạy theo đồng hồ khung hình thật. Trước bị nhảy theo nhịp 30 hình/giây trên PC, 15 trên điện thoại.
- Bông tuyết nhỏ hơn 1,6 px thiết bị vẽ bằng ô vuông; bông lớn vẫn vẽ tròn.
- Gradient sương mù được tạo một lần.
- Màn đêm dùng lớp phủ đã cache như trước.

## Đo (Chromium headless, vẽ bằng CPU, chỉ để so sánh tương đối)

| Trường hợp | v277 | v278 |
|---|---|---|
| Dược Vương Cốc, Auto, thời gian JS mỗi giây (3 lần đo) | 140–415 ms | 34–163 ms |
| Hoa Sơn, tuyết | 609 ms | 120 ms |
| Hoa Sơn, bão | 245 ms | 111 ms |
| Hoa Sơn, đêm | 157 ms | 118 ms |
| Điện thoại giả lập (412×860, CPU chậm 4×), tuyết | 459–473 ms | 284–323 ms |

Không có lỗi console ở 9 map đã kiểm tra (2, 21, 41, 70, 145, 224, 319, 341, 342). Số quái hạ được trong 10 giây Auto tương đương v277.

## Kiểm tra

Lệnh: `node tools/verify-v278.cjs`. Lệnh này cũng chạy trong GitHub Actions, cùng với `verify-mounted-v274` và `verify-ai-v276` (hai script này nay kiểm tra bundle v278).

## v280 — nhìn xuyên vật cản (thay cho lớp che)

Theo yêu cầu: nhân vật, quái và AI luôn vẽ trên cây, mái nhà, tường. Khi đứng sau một vật thể (mặt phẳng chiều sâu gốc nằm trước và chính điểm ảnh của vật thể phủ lên thân), nhân vật mờ dần còn 45% độ đục trong khoảng 0,2 giây, và rõ lại khi bước ra. Tên và thanh máu không mờ. Chỉ nhân vật đang đứng sau vật thể mới dùng canvas phụ. Dữ liệu dùng chung `img/occlusion-v278` (chỉ đọc kênh alpha một lần khi vào map).

## v281 — quái theo vùng camera, tải trước tài nguyên

- Quái chỉ được tạo trong vùng camera mở rộng thêm 1000 px mỗi phía trên PC, 500 px mỗi phía trên điện thoại (v282: 500 px PC, 250 px điện thoại). Mọi điểm sinh của map vẫn giữ nguyên; điểm ngoài vùng chờ đến khi vùng tới. Quái yên, đầy máu ra xa quá vùng (thêm 200 px chống dao động) được cất ở điểm sinh và quay lại nguyên trạng khi vùng tới gần. Trùm, trùm vàng, quái đang đánh, bị thương hoặc đang bị nhắm không bao giờ bị cất.
- Tải trước: khi vào game, đổi trang bị, lên/xuống ngựa, các tư thế đứng/chạy/đánh/phép của nhân vật (đi bộ và cưỡi ngựa) được vẽ thử một lần lên canvas ẩn để tải và giải mã đúng ảnh sẽ dùng; khi vào map, mọi động tác (đứng, chạy, đánh, trúng đòn, ngã) của các loại quái và trùm có thể xuất hiện trên map được tải trước. Chạy theo lát 6 ms khi trình duyệt rảnh, không chặn khung hình.

## v282 — ảnh nhân vật JX từ máy chủ hungp, vùng quái 500/250 px

- 7.748 ảnh động tác nhân vật (đầu, tóc, áo, tay, vũ khí của nam/nữ) mà gói ngựa `riding-v276` chưa có được dựng lại từ SPR gốc trong các gói `.pak` của jxweb.online (đường dẫn `\spr\npcres\man|woman\<tên>.spr`, đủ 9.613/9.613 tên của `jxlook.js`), cùng kích thước, điểm neo, số khung và tỉ lệ 0,6 như `jxlook.js` (kênh trong suốt trùng khớp tuyệt đối với ảnh cũ).
- Đóng gói theo từng món trang bị (mọi động tác của một món nằm chung một tấm): `img/jxpack-v282/*.webp` + chỉ mục `js/jxpack-v282.js` (khóa → tấm, x, y, số cột khi ảnh quá rộng phải xuống dòng).
- Runtime lấy ảnh từ chính hungp; không còn yêu cầu nào tới volamidle.pages.dev (chỉ dùng làm dự phòng nếu một khóa thiếu trong gói).
- Vùng sinh quái theo camera: 500 px mỗi phía trên PC, 250 px trên điện thoại.
- Công cụ: `tools/v282/` (đọc paks.idx, băm tên, giải nén NRV, giải mã SPR, dựng và đóng gói).

## v283 — một máy chủ duy nhất, quái và AI chỉ trong vùng camera

- Mọi tài nguyên game giờ chỉ lấy từ hungp.pages.dev:
  - Bỏ dự phòng volamidle.pages.dev trong `__jxl282Url`. Khóa nào không có trong gói thì không vẽ.
  - Bỏ thuộc tính `crossOrigin` dành riêng cho volamidle.
  - Bỏ 36 trường `url` trỏ tới volam.vinarpg.com trong danh mục ảnh hiệu ứng `graphics/hq-v251`. Ảnh vẫn nạp từ `path` cục bộ như trước.
  - Ảnh cưỡi ngựa (`js/riding-v276.js` + 178 tấm `img/riding-world33/*.webp`, 275 MB) nay nằm trong repo. Bước deploy chỉ kiểm tra SHA-256, không còn tải từ jxhungp.pages.dev.
  - `tools/verify-v278.cjs` kiểm tra các file runtime không còn địa chỉ máy chủ khác. Ngoại lệ: liên kết nhóm Zalo do người chơi bấm mở, và namespace SVG.
  - API chat và kết nối mạng vẫn đi qua `/api` cùng tên miền (`_worker.js`).
- Vùng sinh quái là camera mở rộng 500 px mỗi phía trên PC, 250 px trên điện thoại.
  - Mọi quái ngoài vùng bị gỡ khỏi bản đồ trong vòng 0,25 giây, ở bất kỳ trạng thái nào: đang đánh, bị thương, đang quay về hay đang bị nhắm. Ngoại lệ: trùm, trùm hoàng kim, boss tuần và Dummy.
  - Quái bị gỡ được giữ lại trên điểm sinh. Khi vùng tới gần, chính đối tượng đó quay lại. Nếu lúc bị gỡ nó đã bị thương hoặc đang đánh thì được hồi đầy máu và đặt lại trạng thái.
  - Mục tiêu của nhân vật và AI trỏ vào quái bị gỡ được xóa.
- AI cũng chỉ ở trong vùng:
  - AI ra ngoài vùng, AI dư, AI chết hết thời gian nằm và AI của map cũ được cất vào bể (tối đa 48).
  - Khi thiếu, AI trong bể được đặt lại vào một điểm đi được trong vùng (ưu tiên ngay ngoài màn hình), hồi đầy máu và nội lực, chỉ dựng lại chỉ số khi cấp chênh nhiều. Chỉ khi bể rỗng mới tạo AI mới.
  - Số AI bằng 10% số điểm sinh quái nằm trong vùng.

## v284 — vùng sinh quái 250 px

Vùng sinh quái (và vùng giữ quái, AI) là camera mở rộng 250 px mỗi phía trên cả PC và điện thoại.
