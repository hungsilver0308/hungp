# v333: hiệu ứng đi kèm phủ hết đường bay

## Thời Thặng Lục Long

- Đổi từ 4 tia/góc 90° thành 3 tia/góc 60°: -30°, 0°, +30°. Giữ tầm 0,75 gốc, sát thương mỗi lần va chạm và quy tắc xuyên quái.
- Lớp phụ 1101 trước đây chỉ có một quả cầu bay về mục tiêu giữa, tách khỏi bốn đầu rồng bay hết tầm. Nay mỗi đầu rồng có một lớp phụ cùng đường bay, cùng thời gian sống và cùng đồng hồ; không còn quả cầu bay riêng.
- Vệt lửa 1103 bị bộ sinh vệt chung chặn ở 6 lần phát. Với nhịp gốc 1/18 giây, phần lửa mới dừng ở khoảng 180 đơn vị, trong khi rồng còn bay tiếp đến 384 ở cấp chiêu 20.
- Thay giới hạn 6 lần bằng lịch phát phủ toàn bộ thời gian bay, có mẫu tại điểm cuối. Mỗi đám lửa giữ đủ 6 khung trong 2/3 giây; không kéo giãn hoặc tăng tốc khung của đám lửa để lấp đường đi.

## Rà soát lớp phụ của các phái

- Sửa chung lịch `ef/eft`, gồm Thủy Anh Man Tú (1065), Thiết Liên Tứ Sát (1070), Thời Thặng Lục Long (1073), lớp 1084 của Hào Hùng Trảm (1058). Đường bay hình sin/vòng cung dùng chung phép lấy vị trí với sprite chính.
- Metadata Ngọc Tuyền Tâm Kinh (1114) cũng dùng lịch này; nút 1115 gốc không có sprite nên không tự tạo thêm hình thay thế.
- Nếu một bước mô phỏng vượt nhiều thời điểm phát, đặt từng vệt ở vị trí tương ứng dọc đường, tránh dồn chồng ở đầu đạn rồi bị bộ gộp bỏ mất.
- Rà graph của 24 chiêu 150 và 48 lượt nút chính/phụ; kiểm tra thêm bộ phát thật của 136 chiêu tấn công thuộc đủ 10 phái trên trình duyệt. Lớp `es/sk`, lớp bay trước/sau, nổ `ec/ev`, chuyển pha fly → hit, rơi → nổ và các chiêu quay về tiếp tục dùng đồng hồ/đường bay hiện hành.
- Giữ giới hạn 240 đối tượng renderer, tải atlas dùng chung, giải phóng sau diễn hoạt; tối đa 48 mẫu vệt trên một đường bay dài. Mẫu được phân bố đến cuối đường thay vì cắt mất đoạn cuối. Thử một lần xuất chiêu Thời Thặng cấp 20: 39 đám lửa, đỉnh 44 FX cùng tồn tại, dọn sạch sau diễn hoạt.
- Không đổi sát thương, asset, số khung hoặc tốc độ khung gốc; Thiên Lôi Chấn Nhạc vẫn x2 theo yêu cầu trước.

## Kiểm thử

- `node tools/verify-companion-fx-v333.cjs`: 3 tia/60°, 3 lớp phụ trùng quỹ đạo, vệt cuối đủ 384 đơn vị, đủ 6 khung từng đám lửa, mọi nút `ef`, mô phỏng bước thời gian lớn, mọi graph 150, giới hạn và dọn FX.
- `node tools/test-companion-fx-v333-browser.cjs`: thao tác bấm thật, preload/decode atlas, đồng bộ lửa/đầu rồng, khung của lửa cuối, audit 136 chiêu/10 phái. `--screenshot` xuất ảnh kiểm chứng ra thư mục cha workspace; `--live` chạy trên Cloudflare.
- Các bài kiểm thử v330 và v332 đã cập nhật kỳ vọng 3 tia/60°, tiếp tục kiểm tra sát thương, tầm 0,75, xuyên quái, 6 bổng 150 và hai tầng Thiên Lôi.
