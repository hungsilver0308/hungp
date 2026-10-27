# v334: Phi Long Tại Thiên / Thiên Hạ Vô Cẩu bay nhanh hơn 20%

- Tăng hệ số vận tốc hiện tại thêm x1,2: Phi Long từ 0,65 lên 0,78 vận tốc gốc; Thiên Hạ từ 0,8 lên 0,96 vận tốc gốc.
- Toàn bộ đoạn bay đi, hội tụ, vượt mục tiêu và quay về dùng chung hệ số mới. Thời gian mỗi đoạn và lịch hai lượt sát thương chia 1,2 (còn khoảng 83,33% so với trước).
- Mốc tối thiểu cho đường bay cực ngắn cũng chia 1,2, không tạo trường hợp mục tiêu gần đứng nguyên tốc độ cũ.
- Giữ số đạn, quỹ đạo, tầm đánh, khoảng vượt 96 đơn vị, sát thương và khung sprite. Thời lượng hiệu ứng xuất chiêu/nổ không thay đổi; chỉ thời điểm nổ được đồng bộ theo lượt bay.
- Đổi cache query của hai script để tải đúng bản mới; không sửa bundle hoặc các chiêu khác.

Kiểm thử `verify-flight-speed-v334.cjs` chạy hai cấu hình boost 1 và 1,2 qua cùng bộ phát, đối chiếu mọi chặng và lịch sát thương ở bốn vị trí mục tiêu, gồm cự ly rất gần. `test-flight-speed-v334-browser.cjs` bấm ô chiêu thật, đối chiếu lịch sát thương với thời gian bay hai lượt và kiểm tra dọn projectile. Thêm `--live` để kiểm tra Cloudflare.
