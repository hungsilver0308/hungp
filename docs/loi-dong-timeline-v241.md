# Lôi Động Cửu Thiên — sửa thời gian pha, v241

Nguyên nhân: v239 lấy interval 50 ms trong header SPR thay cho thời gian pha được game quy định. Pha sét vốn có đủ 6 khung, không phải bị thiếu khung: nhịp hiển thị đổi từ khoảng 111 ms/khung (12/18 giây cho cả pha) xuống 50 ms/khung (300 ms), nhanh khoảng 2,22 lần. v240 chỉ bỏ hệ số nhân tốc độ riêng nên chưa xử lý thay đổi thời lượng này.

Sửa theo từng instance của kỹ năng 375, không thay interval dùng chung của sprite:

- 16 tia sét: 6 khung/tia, tổng 666,67 ms/tia, đúng thời gian 12/18 giây trước v239.
- Bình Địa Hám Lôi: 27 khung trong 1.512 ms, tương đương 56 ms/khung trước v239.
- Khi chuyển từ pha sét/nổ sang sprite va chạm kết thúc, bỏ áp dụng thời gian pha trước và phát sprite mới theo chu kỳ của chính nó.
- Giữ đủ khung phục hồi, điểm neo, độ lớn, lịch sinh các tia, số lần trúng và sát thương mỗi lần. Thiên Địa Vô Cực vẫn ở tốc độ đã khôi phục trong v240.

Kiểm tra: đủ khung của 10 phái qua 5.440 lượt xuất chiêu; kiểm tra hồi quy 91 kỹ năng tấn công và 52 biến thể chiêu phụ. Bài kiểm tra riêng xác nhận 667 ms/pha sét, 1.512 ms/pha nổ và giữ sprite kết thúc.
