# Chiêu hình quạt xuyên quái — v243

## Phạm vi rà soát

Rà 91 kỹ năng tấn công của cả 10 phái ở cấp 1/10/16/20. Các chiêu phóng quạt hiện có trong renderer:

| Phái | Chiêu | Tia hiện tại | Góc quạt hiện tại | Xử lý đợt này |
|---|---|---:|---:|---|
| Đường Môn | Tán Hoa Tiêu | 5 | 59,5876° | Thêm xuyên và va chạm động |
| Đường Môn | Cửu Cung Phi Tinh | 5 | 59,5876° | Thêm xuyên và va chạm động |
| Thúy Yên | Băng Tung Vô Ảnh | 5 | 59,5876° | Thêm xuyên và va chạm động |
| Võ Đang | Vô Ngã Vô Kiếm | 16 | 84,375° | Thêm xuyên và va chạm động |
| Cái Bang | Kháng Long Hữu Hối | 18 | 160° | Giữ cơ chế đang có |

Số tia và góc trong bảng là đường phóng thực tế của renderer hiện tại, không thay bằng số lượng khác từ bảng kỹ năng. Không đổi chiêu tỏa tròn, hàng song song hay hiệu ứng nổ tại mục tiêu thành chiêu quạt.

## Hành vi

- Giữ chính xác điểm sinh, hướng từng tia, số tia, độ trễ xuất chiêu, tốc độ bay, sprite và khung hình. Kéo dài phần cuối đường bay thay vì dừng ở vị trí mục tiêu ban đầu.
- Tầm mới dựa trên bán kính kỹ năng và vị trí mục tiêu, mở tới tối đa 650 đơn vị như mốc của Kháng Long; không rút ngắn đường bay vốn đã dài hơn mốc này. Tầm chọn mục tiêu để bắt đầu xuất chiêu giữ nguyên.
- Kiểm tra va chạm quét trên toàn đoạn đạn vừa đi, với bán kính va chạm của quái cộng biên tia 28 đơn vị. Đạn tiếp tục bay sau khi trúng. Không gây sát thương phía sau điểm sinh.
- Một quái nhận một gói đòn chính trong mỗi lượt phóng, dù chạm nhiều tia. Giữ nguyên parts, hệ số, giáp/kháng, chí mạng và các modifier qua resolver sát thương đang có. Nếu kỹ năng vốn có nhiều đòn, giữ số đòn trong gói. Lượt xuất chiêu mới có thể đánh lại quái đó.
- Chỉ gây sát thương khi đạn thật sự đi qua quái; quái né khỏi đường bay không bị trừ máu bởi lịch hẹn từ lúc xuất chiêu. Quái chạy vào đường đạn vẫn trúng.
- Mỗi tiếp xúc hợp lệ tạo FX trên quái, kể cả đòn kết liễu. Không nổ ở cuối tầm khi không va chạm. Giữ cơ chế ẩn FX ngoài camera, chế độ quiet và giới hạn đồ họa; các cơ chế này không tắt vật lý/sát thương.
- Dùng hit sprite của kỹ năng; Vô Ngã Vô Kiếm dùng atlas va chạm Võ Đang có sẵn 361B4525_m24_hit, 8 ô chuẩn 160×154, độ phân giải 2×. Sprite dự phòng cũ rộng 638 px không khớp lưới 8×80 nên không dùng để tránh cắt sai ô cuối. Không thêm ảnh mới.
- Giữ các chiêu phụ hiện có và giữ đường xử lý cũ khi mục tiêu là người chơi. Không bật lại cơ chế gây sát thương theo FX cho toàn bộ kỹ năng.

## Mô phỏng và hiệu năng

Va chạm chạy sau mỗi tick mô phỏng, độc lập việc render; render không xử lý trùng tick. Đạn được dọn khi hết đường bay hoặc khi đổi map/xóa danh sách FX. Có lưới không gian dùng chung trong một tick, bucket và danh sách truy vấn tái sử dụng, WeakSet theo lượt phóng để tránh hit lặp. Ảnh và cache raster hiện có được tái sử dụng.

Bài đo vật lý tổng hợp: 32 lượt phóng, 248 tia, 600 quái, 60 bước; giảm 96.92% lượt xét quái so với quét toàn bộ. CPU trung bình 1.03 ms/bước, p95 2.50 ms. Đây là bài đo vật lý trong chế độ không vẽ FX, không phải cam kết FPS của cả game.

## Kiểm tra

- 768 tình huống, 5952 tia đối chiếu với v242: không đổi góc, số tia, vận tốc, khung, nhịp sprite, điểm sinh và FX xuất chiêu.
- Cả 4 chiêu: xuyên 4 quái trên cùng đường, trúng quái xa, bỏ qua quái ngoài đường/ngoài tầm/phía sau; không nhân damage khi nhiều tia chồng lên nhau.
- Quái chạy vào/né khỏi tia, bước thời gian lớn không xuyên lọt; lượt phóng mới đánh lại được; giữ số đòn nhiều hit, nguồn AI, sát thương khi quiet hoặc vượt ngân sách FX.
- Kiểm tra đủ khung của các FX va chạm bằng canvas, không cắt vượt atlas. Kiểm tra tick thực không render vẫn gây damage và dọn hết đạn.
- 87 kỹ năng ngoài nhóm sửa: giữ sát thương mỗi hit và số hit. Kháng Long Hữu Hối nằm trong nhóm kiểm tra này.
- Toàn bộ 10 phái: 5440 lượt xuất chiêu, 237040 khung; không thiếu file/ô ảnh/khung. 52 biến thể chiêu phụ vẫn đồng bộ text và FX.
