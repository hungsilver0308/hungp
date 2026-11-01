# Hiệu ứng xuất chiêu bùa trên nhân vật — v440

Ngũ Độc, Côn Lôn và Thiên Nhẫn dùng chung một ảnh xuất chiêu cho nhiều bùa. Khi cast nhiều bùa cùng lúc hoặc liên tiếp trong lúc ảnh cũ chưa kết thúc, bản v438 tạo nhiều lớp ảnh ngay trên cùng nhân vật, khiến hình quá sáng và nhòe.

Bản v440 chỉ vẽ một chu kỳ ảnh xuất chiêu chung đang hoạt động trên mỗi người. Chu kỳ đó diễn đủ, không bị khởi động lại khi cast thêm bùa. Khi chu kỳ kết thúc, lần cast tiếp theo hiển thị bình thường. Hiệu ứng của từng người chơi hoặc AI được giữ riêng, kể cả đứng trùng vị trí.

Chỉ gộp ảnh xuất chiêu trên người cast. Mọi bùa vẫn được thi triển, tiêu hao và áp dụng đầy đủ. Không sửa hiệu ứng trên quái, hoạt ảnh tấn công, tác dụng bùa, sát thương, độc hoặc công thức cân bằng của v438. Không đưa thay đổi cộng tầng độc v439 vào bản phát hành này.

Kiểm thử 20 bùa hại của ba phái trên desktop và mobile mô phỏng: cast đồng thời, cast lại khi ảnh đang chạy, cast sau khi ảnh kết thúc, các nhân vật AI độc lập, hiệu ứng sự kiện đi kèm vẫn phát sinh, auto áp đủ tất cả bùa. Có đối chiếu ảnh trước/sau đã giải mã đầy đủ. Trong tình huống cast hai lượt liên tiếp, số lớp ảnh giảm từ 14/6/12 xuống 1/1/1 cho Ngũ Độc/Côn Lôn/Thiên Nhẫn.

Cổng kiểm thử hoàn nguyên đúng ba thay đổi xử lý ảnh và mã phiên bản, rồi so SHA-256 với bundle v438. Điều này xác nhận toàn bộ công thức chiến đấu, độc, dữ liệu kỹ năng và tài nguyên còn nguyên.
