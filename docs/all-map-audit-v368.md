# Rà soát lưới map v368

Đã đọc 46 bản ghi vật cản; so ảnh native tại vùng tọa độ tương ứng cho 39 map trường/thành đang cấu hình. Kiểm tra toàn bộ hơn 4 triệu ô đi liên thông của 45 lưới gốc 8px. Ảnh so sánh là mẫu 128×128 tại vùng trung tâm; đây không phải bằng chứng xác thực từng pixel của toàn bộ bản đồ.

Phát hiện ảnh Sa Mạc 2/3 đang là bản sao ảnh Sa Mạc 1, Trường Bạch Sơn Nam đang là ảnh Trường Bạch Sơn Bắc. Đã ghép đúng ảnh từ các lát gốc, đúng offset lưới. Bổ sung lưới gốc 8px cho ba map đó.

Đã giải nén Region_C từ gói tài nguyên công khai jxweb.online để kiểm tra Tần Lăng 2, Hoa Sơn tuyệt đỉnh, Bến thuyền 1. Hai map đầu khớp chính xác vùng lưới cũ; mở rộng ô tam giác gốc sang 8px. Bến thuyền có phạm vi nguồn khác lưới đang dùng nên chưa thay, tránh đoán tọa độ.

Điểm Thương: bỏ bản lấp texture của v367; phục hồi đúng ảnh gốc, dùng terrain mask gốc để khóa các khoảng không có nền. Hai góc nguồn vốn chứa RegionTileDefault.spr thiếu tài nguyên; không tuyên bố phục hồi cảnh chưa tồn tại trong nguồn. Giữ cây/đá và lớp che khuất hiện hữu.

## Phạm vi còn chưa xác thực

Bến thuyền 1 (337): nguồn công khai có world rect/kích thước khác bản 4096×4096 hiện tại. Đã kiểm tra .wor và 21 Region_C nhưng chưa xác định được vùng cắt đáng tin cậy. Vẫn dùng lưới cũ; không nội suy và gắn nhãn lưới gốc.

## Danh sách

| ID | Map | Lưới |
|---|---|---|
| 2 | Hoa Sơn | 8×8 gốc |
| 3 | Kiếm Các Tây Bắc | 8×8 gốc |
| 4 | Kim Quang động | 8×8 gốc |
| 7 | Tần Lăng | 8×8 gốc |
| 8 | Lăng Tần Thủy Hoàng | 8×8 gốc |
| 19 | Kiếm Các Tây Nam | 8×8 gốc |
| 21 | Thanh Thành sơn | 8×8 gốc |
| 37 | Biện Kinh | 8×8 gốc |
| 41 | Phục Ngưu Sơn Tây | 8×8 gốc |
| 42 | Thiên Tâm động | 8×8 gốc |
| 43 | Kiếm Các Trung Nguyên | 8×8 gốc |
| 50 | Thất Sát động | 8×8 gốc |
| 56 | Hoành Sơn Phái | 8×8 gốc |
| 68 | Thanh Loa đảo | 8×8 gốc |
| 70 | Vũ Lăng sơn | 8×8 gốc |
| 74 | Miêu Lĩnh | 8×8 gốc |
| 75 | Khoả Lang động | 8×8 gốc |
| 90 | Phục Ngưu Sơn Đông | 8×8 gốc |
| 92 | Thục Cương sơn | 8×8 gốc |
| 93 | Tiến Cúc động | 8×8 gốc |
| 122 | Hoàng Hà Nguyên Đầu | 8×8 gốc |
| 123 | Lão Hổ động | 8×8 gốc |
| 140 | Dược Vương Cốc | 8×8 gốc |
| 141 | Dược Vương động tầng 1 | 8×8 gốc |
| 145 | Tuyết Báo động tầng 1 | 8×8 gốc |
| 167 | Điểm Thương sơn | 8×8 gốc |
| 179 | La Tiêu sơn | 8×8 gốc |
| 193 | Vũ Di sơn | 8×8 gốc |
| 195 | Nhạn Đãng sơn | 8×8 gốc |
| 201 | Băng Hà động | 8×8 gốc |
| 205 | Dương Trung động | 8×8 gốc |
| 206 | Tần Lăng tầng 2 | 8×8 gốc |
| 212 | Hoa Sơn tuyệt đỉnh | 8×8 gốc |
| 224 | Sa mạc địa biểu | 8×8 gốc |
| 225 | Sa Mạc 1 | 8×8 gốc |
| 226 | Sa Mạc 2 | 8×8 gốc |
| 227 | Sa Mạc 3 | 8×8 gốc |
| 319 | Lâm Du Quan | 8×8 gốc |
| 320 | Chân núi Trường Bạch | 8×8 gốc |
| 321 | Trường Bạch sơn Nam | 8×8 gốc |
| 322 | Trường Bạch sơn Bắc | 8×8 gốc |
| 336 | Phong Lăng độ | 8×8 gốc |
| 337 | Bến thuyền 1 | Giữ 32×16 — chưa xác thực nguồn |
| 340 | Mạc Cao Quật | 8×8 gốc |
| 341 | Mạc Bắc Thảo Nguyên | 8×8 gốc |
| 342 | Vi sơn đảo | 8×8 gốc |

Dữ liệu kiểm tra và checksum: tools/maps-v368/audit.json. Kiểm thử: node tools/verify-all-map-audit-v368.cjs. Các file authoring cần cache nguồn audit-maps-v368 ở thư mục làm việc mẹ; không chạy trong CI.
