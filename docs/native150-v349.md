# v349 — chiêu 150 theo đúng client gốc (6 phái) + tối ưu nhỏ

## Chiêu 150: Thiên Vương, Thiếu Lâm, Ngũ Độc, Thiên Nhẫn, Nga My, Thúy Yên

### Nguồn dữ liệu

Bản gốc là client play.htz.vn. Mọi giá trị lấy bằng chính module kỹ năng của client đó (`79a382438c.js` đọc `Skills.txt` và chạy script cấp kỹ năng `\script\skill\*.lua`), cho từng cấp 1–25. Đã lưu tại `tools/skills-v349/native150.json`.

Những giá trị lấy theo cấp: số nhánh, kiểu phóng (MisslesForm), Param1/Param2, WaitTime, cách giãn thời gian (MslsGenerate), tốc độ và thời gian bay. Các sự kiện phụ (start/fly/collide/vanish) cũng chỉ bật từ một cấp nhất định, ví dụ Hào Hùng Trảm chỉ tỏa ba lưỡi từ cấp 16.

### Bản trước (v313–v348) khác gốc ở đâu

- **Hào Hùng Trảm:**
  - Sóng đao có 16 hướng, mỗi hướng 1 khung. Trước đây ảnh bị chạy như 17 khung hoạt hình nên sóng xoay tròn.
  - Ba lưỡi tỏa ra sau khi trúng gần như không thấy, vì được phóng từ một điểm với khoảng cách bằng 0.
- **Tỏa hình quạt (Spread):** trước dùng góc cố định 0,2 rad. Gốc là Param1/64 vòng, cách tâm Param2.
  - Tung Hoành Bát Hoang: 5 hướng, mỗi hướng lệch 39,4°.
  - Bá Vương Tạm Kim và Hào Hùng Trảm tản khai: 3 hướng.
  - Băng Ngưng Hàn Yên: 5 hướng, lệch 22,5°, cách tâm 64 px.
- **Lặp đòn (ManyAttack):** trước bị giới hạn 3 lần. Bá Vương Tạm Kim đâm 5 lần, mỗi lần cách 3 khung, mỗi lần 3 mũi.
- **WaitTime và giãn thời gian bị bỏ qua:**
  - Hình Tiêu Cốt Lập: 3 nhịp ở 0, 13, 26 khung.
  - U Hồn Phệ Ảnh: 2 phát cách 6 khung.
  - Tam Giới Quy Thiền: đợt 2 sau 14 khung.
  - Ma Âm Kích: sau 3 khung.
- **Thiếu sự kiện phụ:** Vi Đà Hộ Pháp (sau 5 khung) và Tử Vi Băng Hoa (cầu băng đuổi mục tiêu rồi nổ). Ảnh nổ `mag_bz_bin1` được giải mã từ SPR gốc, điểm neo theo đúng quy tắc 160/192 của client.
- **Sự kiện phụ đi từ vị trí và hướng của chính missile:** Wall/Line/Spread/Circle/Zone tính theo 64 hướng như KSkill gốc.

### Giữ nguyên

Giữ nguyên cách đánh xuyên của các tia phía trước (từ v342):
- Tầm bằng tầm của chiêu, đã gồm mức 65% cho chiêu tầm xa.
- Mỗi quái trúng 1 lần.
- Hiệu ứng trúng gắn theo quái (v343).
- Sát thương và cân bằng không đổi.

Sự kiện va chạm của các tia này phát ra ở quái bị trúng.

### Mã

- Runtime: `js/native150-v349.fragment.js`, chèn vào `js/advanced-renderer-v330.extension.js` trước `emitNode`.
- Build: `node tools/build-native150-v349.cjs`.
- Kiểm tra: `node tools/verify-native150-v349.cjs`, đã thêm vào GitHub Actions. Hai bài kiểm tra cũ (v313, v333) được cập nhật theo số ảnh mới và cách phát sự kiện bay gốc.

## Tối ưu hiệu năng (`tools/build-perf-v349.cjs`)

Đo bằng Chromium headless (vẽ bằng CPU, 4× chậm, màn điện thoại, map 21). Phần lớn thời gian khung hình là vẽ ảnh (drawImage, fill), không phải JS. So với v284, mức JS mỗi giây tương đương.

Đã bỏ các việc thừa lặp lại mỗi khung hình:
- `matchMedia` khi đoán chế độ chuột/cần điều khiển: nay được cache, đặt lại khi đổi kích thước hoặc xoay màn hình.
- `navigator.getGamepads()`: chỉ gọi sau khi trình duyệt báo có tay cầm.
- `Date`/`toISOString` của buff thời gian chơi: tính lại mỗi ngày một lần.
- Tìm tâm pháp cấp 120 (`advancedPassive310`): không còn tạo mảng mới mỗi lần gọi.
- Hiệu ứng Khinh Công: không `save()`/`restore()` khi không có gì để vẽ.
