# Chiêu cấp 120 — đối chiếu v366

Nguồn: https://volam.vinarpg.com/assets/zcHZB4i4.20261029-v6.js (29/10/2026).
Bản chụp dữ liệu, SHA-256 và hàm xử lý tham chiếu: tools/skills120-v366-reference.json.

## Kết quả

Cả 10 chiêu (708–717), 20 cấp mỗi chiêu, khớp tên, môn phái, loại chiêu, cấp yêu cầu, giới hạn, tham số, giá trị và nhãn hiệu ứng của nguồn. Không thay đổi thông số cân bằng.

- Đảo Hư Thiên: kháng, kháng tối đa, hồi sinh lực, hóa giải.
- Đại Thừa Như Lai Chú: phản đòn cận chiến và tầm xa.
- Mê Ảnh Tung: tự kích hoạt khi có địch, tăng sát thương 6 giây; né tránh và bước lùi. Dùng cơ chế thực tế của game nguồn, không diễn giải thành dịch chuyển chủ động theo câu mô tả ngắn.
- Hấp Tinh Yểm: xác suất thêm độc dựa trên sát thương, thời gian độc và hồi chiêu. Game nguồn hiện không có cơ chế trừ nội lực trong chiêu này, dù câu giới thiệu nói đến nội lực.
- Bế Nguyệt Phất Trần: tăng cấp hỗ trợ cho đúng 5 chiêu 86, 89, 92, 282, 332.
- Ngự Tuyết Ẩn: dưới 50% máu, miễn sát thương trong thời gian ẩn thân.
- Hỗn Thiên Khí Công: xác suất giảm kháng vật lý và hỏa, hồi kháng khi hết hạn.
- Ma Âm Phệ Phách: 3 địch ở gần hoặc dưới 40% máu và có địch; khống chế trong bán kính hiệu lực; giữ ngoại lệ world boss.
- Xuất Ứ Bất Nhiễm: dưới 35% máu, xóa độc/lạnh/bỏng, miễn sát thương ngắn hạn.
- Lưỡng Nghi Chân Khí: dưới 30% máu, khiên theo máu tối đa và tăng tốc trong thời gian hiệu lực.

## Thay đổi

Bảng chi tiết hiển thị hiệu quả hiện tại, cấp kế tiếp và cấp 1 khi chưa học; loại chiêu dùng đúng nhãn gốc. Ngự Tuyết Ẩn dùng nhãn miễn sát thương đã được game nguồn cập nhật.

Sửa tuyệt chiêu boss bỏ qua ẩn thân/miễn thương; khiên hấp thụ hết không còn rò 1 HP. Dùng điều kiện máu thấp hơn mốc thay vì nhỏ hơn hoặc bằng. Đổi bản đồ không xóa hồi chiêu. Hỗn Thiên không tiêu hao hồi chiêu khi mục tiêu đã bị hiệu ứng. Mê Ảnh chỉ né cho đúng môn phái.

Giữ các thiết lập riêng đã có của hungp: tầm hỗ trợ 65% qua __supportRange339; học/nâng bằng điểm kỹ năng (game nguồn dùng sách/kinh nghiệm chiêu). Đây là khác biệt có chủ đích, không phải thông số nhập sai. Không bổ sung hệ thống PK của nguồn.

## Kiểm tra

node tools/verify-skills120-v366.cjs: so sánh toàn bộ 200 cấp và dựng HTML thật của bảng chiêu; chạy hàm nguồn đối chiếu kích hoạt, thời hạn, hồi chiêu, sát thương, khiên, độc, giảm kháng, thuộc tính và cấp hỗ trợ. Kiểm thử riêng đường sát thương boss và giữ hồi chiêu qua bản đồ.
node tools/verify-support-range-v339.cjs: giữ nguyên các biên tầm hỗ trợ riêng.
