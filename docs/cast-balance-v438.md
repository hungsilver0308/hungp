# Cân bằng tổng sát thương một lần thi triển — v438

Theo chuẩn đã thống nhất: so trên **một mục tiêu**, trúng đủ các đòn/nhịp/tia có thể gây sát thương, chiêu phụ xuất hiện và nhận hết thời gian độc; nhân vật có cùng chỉ số tấn công và cùng mức cộng kỹ năng. Né tránh, chí mạng, dao động sát thương, kháng, khắc hệ, trang bị và buff riêng vẫn tác động bình thường trong trận thực tế.

Mỗi bậc chiêu và mỗi cấp kỹ năng 1–25 có một mức tổng sát thương chuẩn dùng chung cho tất cả các phái. Phần tổng đó được phân bổ giữa các va chạm thật, chiêu phụ và độc; không cộng thêm một gói sát thương đầy đủ cho từng tia hay từng frame. Chiêu nhiều tia hoặc có độc nhận phần nhỏ hơn ở từng lần gây sát thương để khi nhận đủ cả lần thi triển, tổng bằng chiêu đánh một lần cùng bậc/cùng điểm kỹ năng. Tia trượt, quái rời điểm nổ hoặc độc chưa chạy hết không được bù sát thương.

Các chiêu phụ riêng của chiêu 150 được gây thêm một lần sát thương cho mỗi nhóm kích hoạt thật; phần này nằm trong tổng của cả lần thi triển. Các lớp trang trí và frame lặp của cùng va chạm không gọi thêm sát thương.

- **Vô Ảnh Xuyên:** giữ va chạm hiện có, khôi phục chuỗi nổ gốc 1097 → 340 tại đúng cấp kích hoạt từ dữ liệu gốc (từ cấp kỹ năng 11). Chuỗi nổ dùng ảnh `da0d555d.webp` và `n350-57f17ae75b.webp`.
- **Càn Khôn Nhất Trịch:** khôi phục ảnh nổ `d496a5b5.webp` ở cuối từng đường bay; cả 5 đường bay diễn đủ hiệu ứng kết thúc, kể cả khi không có quái tại điểm nổ. Quái thực sự nằm trong vùng nổ mới nhận sát thương của nhóm kết thúc, tối đa một lần cho nhóm đó trong một lần thi triển.
- Giữ nguyên dữ liệu cấu hình chiêu, số tia, tầm đánh, tốc độ/thời lượng hoạt ảnh và tiêu hao. Công thức giải quyết đánh trúng, né, kháng và chí mạng không đổi.
- Bảng Võ công và Nhân vật hiển thị tổng của một lần thi triển thay cho giá trị chỉ của một va chạm. DPS/lực chiến tính lại theo phần sát thương đã phân bổ, tính đủ phần độc.

Kiểm thử thực trong trình duyệt: **115 chiêu tấn công / 10 phái / cấp kỹ năng 1–25**, trên hai bộ chỉ số ngoại công/nội công ở desktop và một lượt mobile mô phỏng, tổng **9.545 trường hợp**, gồm các lượt ở 15/30/60 FPS. Mỗi trường hợp kiểm tra sát thương tức thời cộng toàn bộ độc được áp dụng và chiêu phụ, rồi so với mức chuẩn chung của bậc/cấp kỹ năng; sai số tương đối dưới `1e-6`.

Định danh va chạm được gắn với nhịp phát chiêu gốc, không phụ thuộc thời gian ảnh còn hiển thị. Bản sao của cùng va chạm không được tính thêm sát thương sau khi hiệu ứng cũ hết hạn; đợt phát riêng, pha quay về và lần thi triển mới vẫn độc lập. Giữ các lớp hình ảnh gốc khi gộp sát thương.

Kiểm tra thêm 460 trường hợp vẽ hiệu ứng. Kiểm tra độc qua hàm cập nhật quái thật ở bước thời gian 1/60 giây, 1/15 giây và 0,2 giây: 300 lượt tích phân độc, sai số tuyệt đối dưới 0,001 điểm HP. Mobile là mô phỏng trình duyệt, không phải chứng nhận hiệu năng trên mọi máy thật.

Hiệu chỉnh dùng bảng số va chạm đã kiểm chứng, không chạy mô phỏng chiến đấu để cân bằng khi chơi. Bộ nhớ đệm theo chỉ số tấn công được giới hạn 256 nhóm dùng chung; không có timer hay ghi mạng mới. Bản lưu và chính sách chỉ lưu đám mây khi bấm Lưu/thoát giữ nguyên.

Số liệu từng chiêu, từng nhóm cấp và bằng chứng kiểm thử nằm trong `cast-balance-v438.json`; bảng số va chạm nằm trong `cast-profiles-v438.json`.
