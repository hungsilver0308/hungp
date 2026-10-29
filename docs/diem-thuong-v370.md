# Điểm Thương Sơn v370

Đọc trực tiếp đủ 49 Region_C từ map.pak công khai tại jxweb.online. Bảng barrier gốc là cột trước (16 cột × 32 hàng), ô 32×16 có kiểu tam giác; mở rộng đúng thành 8×8. Region không có section barrier là vùng không vật cản. Không dùng việc thiếu ảnh/terrain mask để suy ra vật cản.

So với v368, dữ liệu gốc mở lại 14262 ô bị khóa nhầm; không mở ô vách nào theo dữ liệu gốc. Dữ liệu nguồn và checksum từng Region_C nằm trong tools/maps-v370/diem-thuong-regions.json.gz. Kiểm thử bằng A* và di chuyển actor thật ở ba tuyến, gồm hai góc map.

Theo yêu cầu tiếp theo của người dùng, tạo cây bằng built-in image_gen, ghép 10 cây trong hai góc. Thêm 75 ô vật cản chân cây và trang alpha che khuất số 1, giữ đường đi thông. Đây là cảnh AI bổ sung, không phải ảnh gốc khôi phục. Scene manifest xác định tọa độ cây, footprint và checksum ảnh.

V369 chưa lên Cloudflare vì kiểm thử checksum nav phụ thuộc CRLF/LF. V370 dùng checksum dữ liệu JSON đã parse thay vì byte xuống dòng; bổ sung kiểm thử trực tiếp nguồn vật cản và đường đi.

Tạo lại lưới gốc: node tools/build-diem-thuong-grid-v370.cjs; sau đó chạy công cụ compose cây. Công cụ compose dùng cache nền bổ sung ở thư mục cha. Kiểm tra: node tools/verify-diem-thuong-grid-v370.cjs.
