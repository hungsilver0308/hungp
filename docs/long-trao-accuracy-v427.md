Long Trảo Hổ Trảo và kiểm tra đánh trúng — v427

Long Trảo Hổ Trảo (271; bí danh cũ 17) dùng chung bộ tạo/vẽ bóng mờ của Thiên Vương. Mỗi lần ra đòn tạo 2 bóng ở phía sau, cách 12/25 px; mờ dần trong 0,42 giây. Giữ tư thế ra đòn, hướng, tốc độ diễn hoạt, giới tính và bộ vẽ nhân vật hiện tại. Bộ đệm vẫn tối đa 24 bóng, không tải thêm ảnh. Các chiêu Thiếu Lâm khác giữ nguyên.

Theo lựa chọn của người dùng, giữ nguyên toàn bộ công thức và đường xử lý đánh trúng của v426:

- Ngoại công cận chiến và skill Đường Môn có kiểm tra độ chính xác với né tránh.
- Quái cùng cấp có mức né tránh cơ bản `8 + 3,2 × cấp`. Chỉ phần né tránh vượt mức này mới làm giảm xác suất đánh trúng (sau khi tính bỏ qua né tránh).
- Quái thường, tinh anh và trùm thông thường đang có né tránh bằng mức cơ bản. Vì vậy, cùng cấp sẽ không có phần né tránh tăng thêm để gây trượt.
- Nếu quái cao cấp hơn, vẫn áp dụng mức phạt chênh cấp hiện có. Nếu né tránh cao hơn cơ bản, ngoại công cận chiến và Đường Môn có thể trượt và hiện chữ “Trượt”.
- Đòn tầm xa các phái khác vẫn đánh trúng chắc chắn; nội công giữ nguyên. Va chạm của đòn bị né vẫn không hiển thị như v426.

Ví dụ: cấp 200 có né tránh cơ bản 648. Chính xác 1000 đánh quái cùng cấp né tránh 648 thì đạt 100%; né tránh 1648, không có bỏ qua né tránh, thì còn 50% đối với đòn cần kiểm tra chính xác.

QA: cast Long Trảo thực tế cho nam/nữ trên desktop/mobile; xác nhận 2 bóng và giải phóng sau hiệu ứng. Kiểm tra thật đường sát thương với Long Trảo, Vô Tướng Trảm, 13 skill ngoại công Đường Môn và Độc Sa Chưởng, ở mức né tránh cơ bản và tăng thêm. Kiểm tra byte/hash công thức chiến đấu không thay đổi bằng verify-contact-v426.cjs.
