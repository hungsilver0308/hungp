# Rà soát thời gian diễn hoạt của 10 phái — v242

## Nguyên nhân

v239 đã dùng nhịp header SPR để thay interval của sprite và ép thời gian sống của các FX một lần về n × interval. Cách này bỏ qua thời gian pha đã được kỹ năng quy định. V241 chỉ sửa riêng Lôi Động Cửu Thiên; đợt này sửa cơ chế chung.

Đối chiếu với bản bde801b/v238 trước nâng khung. Riêng hệ số ×2 cũ của Thiên Địa Vô Cực được bỏ trong bản tham chiếu để so với nhịp ×1 đã được người dùng yêu cầu.

## Chính sách sửa

- Giữ life, sp và lịch sinh FX do kỹ năng tạo ra. Không ghi đè life của mọi FX bằng chu kỳ trong header.
- Sprite đã đủ số khung: giữ interval đã được game sử dụng trước đợt nâng khung.
- Sprite được thêm khung: giữ toàn bộ khung mới; chu kỳ không ngắn hơn chu kỳ trước nâng khung, và không nén interval xuống dưới interval nguồn hợp lệ để ép ảnh chạy nhanh hơn.
- Những pha có thời gian quy định riêng vẫn phát đủ khung trong thời gian pha đó, như cơ chế game trước nâng khung. Hệ số nội bộ có thể khác 1 để phân bổ khung; điều cần so là thời gian phát thực tế.
- Giữ renderer atlas đóng gói, cache LRU, culling, quỹ đạo đạn, số lần trúng và sát thương. Không thêm tài nguyên ảnh.

## Những trường hợp phát nhanh được nhận diện

Trong mẫu kiểm kê cấp 20 trước sửa, có ít nhất 76 kỹ năng có một pha hoặc FX trạng thái bị rút ngắn thời gian (không tính chênh lệch ngẫu nhiên của đường bay). Đây không phải số kỹ năng bị thiếu ảnh.

| Phái | Số kỹ năng trong mẫu | Tên kỹ năng |
|---|---:|---|
| Thiếu Lâm | 8 | Kim Cang Phục Ma; Hàng Long Bất Vũ; Bất động Minh Vương; La Hán Trận; Sư Tử Hống; Hoành Tảo Lục Hợp; Như Lai Thiên Diệp; Hoành Tảo Thiên Quân |
| Thiên Vương | 13 | Trảm Long quyết; Hồi Phong Lạc Nhạn; Kinh Lôi Trảm; Tĩnh Tâm Quyết; Hàng Vân Quyết; Dương Quan Tam Điệp; Bát Phong Trảm; Đoạn Hồn Thích; Kim Chung Tráo; Vô Tâm Trảm; Huyết Chiến Bát Phương; Phá Thiên Trảm; Truy Tinh Trục Nguyệt |
| Đường Môn | 0 | Không thấy trường hợp tăng tốc cùng kiểu |
| Ngũ Độc | 12 | Cửu Thiên Cuồng Lôi; Xích Diệm Thực Thiên; Băng Lam Huyền Tinh; U Minh Khô Lâu; Vô Hình Độc; Vạn Độc Thực Tâm; Xuyên Y Phá Giáp; Xuyên Tâm Độc Thích; Thiên Cương Địa Sát; Chu Cáp Thanh Minh; Âm Phong Thực Cốt; Đoạn Cân Hủ Cốt |
| Nga Mi | 11 | Phiêu Tuyết Xuyên Vân; Tứ Tượng Đồng Quy; Mộng Điệp; Thôi Song Vọng Nguyệt; Lưu Thủy; Phật Tâm Từ Hữu; Bất Diệt Bất Tuyệt; Phật Quang Phổ Chiếu; Tam Nga Tề Tuyết; Phổ Độ Chúng Sinh; Phong Sương Toái ảnh |
| Thúy Yên | 11 | Phong Hoa Tuyết Nguyệt; Phong Quyển Tàn Tuyết; Băng Tâm Trái ảnh; Vũ Đả Lê Hoa; Phù Vân Tán Tuyết; Hộ Thể Hàn Băng; Tuyết ảnh; Mục Dã Lưu Tinh; Bích Hải Triều Sinh; Băng Tung Vô ảnh; Băng Tâm Tiên Tử |
| Cái Bang | 3 | Hoạt Bất Lưu Thủ; Túy Điệp Cuồng Vũ; Thiên Hạ Vô Cẩu |
| Thiên Nhẫn | 8 | Hỏa Liên Phần Hoa; Ảo ảnh Phi Hồ; Phi Hồng Vô Tích; Bi Tô Thanh Phong; Lịch Ma Đoạt Hồn; Thâu Thiên Hoán Nhật; Thiên Ma Giải Thể; Thiên Ngoại Lưu Tinh |
| Võ Đang | 4 | Kiếm Phi Kinh Thiên; Tọa Vọng Vô Ngã; Thiên Địa Vô Cực; Nhân Kiếm Hợp Nhất |
| Côn Lôn | 6 | Thanh Phong phù; Thiên Thanh Địa Trọc; Nhất Khí Tam Thanh; Khi Hàn Ngạo Tuyết; Huyền Thiên Vô Cực; Túy Tiên Tá Cốt |

## Kiểm tra

- 32,640 tình huống cho mỗi phiên bản: 170 kỹ năng, 4 cấp (1/10/16/20), 3 khoảng cách (60/240/600), 16 hướng, cùng chuỗi ngẫu nhiên.
- 86,112 so sánh pha, 50 so sánh FX trạng thái: 0 trường hợp bị rút ngắn chu kỳ/thời gian so với tham chiếu. Các chu kỳ dài hơn chỉ được chấp nhận khi có thêm khung nguồn.
- Thừa Long Quyết và Truy Phong Quyết giữ pha mới đã phục hồi; không so pha mới này với pha trống của bản cũ. Pha kết thúc mới của Bình Địa Hám Lôi được giữ.
- 5440 lượt xuất chiêu, 241680 khung FX: không thiếu file, không cắt sai ô, không bỏ khung trong kiểm thử.
- 91 kỹ năng tấn công: giữ sát thương đầy đủ mỗi hit, số hit theo baseline; sát thương theo va chạm FX vẫn tắt.
- 52 biến thể chiêu phụ: tên đồng bộ với hiệu ứng, không hiện sớm/trùng.
- Full HD/DPR 2, 48 lượt xuất chiêu và 251 FX: nhịp hiển thị trung bình 16.67 ms, p95 16.80 ms; cache 31.99 MiB trong giới hạn 32 MiB. Đây là đo tổng hợp trên máy kiểm thử, không bảo đảm FPS trên mọi máy.

Những phép so sánh trên kiểm tra thời gian phát thực tế; không dùng riêng điều kiện sp = 1 để kết luận tốc độ gốc.
