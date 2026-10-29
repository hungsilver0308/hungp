# Sửa Điểm Thương Sơn và Thiên Tâm Động — v367

## Thiên Tâm Động (42)

Ảnh web cũ là cảnh ngoài trời (SHA-256 trong manifest), còn lưới vật cản là hang động. Vì vậy đường đi và vách trên ảnh không khớp.

Khôi phục ảnh hang động từ 4 lát ảnh gốc của https://jxhungp.pages.dev/img/jxweb-world-v1/42/. Cắt tại tọa độ [2560,1024], kích thước 3584×3584 trên bản gốc 8192×6656. Không kéo giãn ảnh. Thay cả ảnh đầy đủ và ảnh xem trước để tránh chớp cảnh sai lúc tải.

Lấy lưới hình dạng gốc từ js/nav-world76/42.json, mở rộng các ô tam giác 32×16 thành 8×8, cắt cùng gốc ảnh; giữ thành phần đi lại liên thông lớn nhất theo bộ tìm đường hiện tại. Chặn các ô nằm hẳn trong khoảng đen không có cảnh. Giữ toàn bộ vùng sàn cũ còn hiển thị, tinh chỉnh thêm 1519 ô mép đường.

## Điểm Thương Sơn (167)

Hai góc trên phải/dưới trái cũng trống ở ảnh volam.vinarpg.com và các lát native từ jxhungp.pages.dev. Đã đọc dữ liệu gốc từ https://jxweb.online/ theo yêu cầu người dùng:

- data/paks.idx, chỉ mục công khai của client.
- map.pak: map gốc có rect 66,74,121,102. Hai mẫu Region_C (120,87) và (115,93) tham chiếu system/spr/RegionTileDefault.spr; sprite này không có trong bộ tài nguyên phục vụ.
- resource.pak, file ID 4038801284, offset 13824470, 108167 byte nén / 115280 byte giải nén: texture đất/cỏ đỏ thưa mà chính map sử dụng, gồm 27 frame 64×64.

Bổ sung 856205 pixel nền phẳng khuyết bằng texture gốc đó. Chỉ thay hai thành phần khoảng trống; giữ nguyên mọi pixel cảnh khác trước khi mã hóa JPEG. Không thay đổi vùng cắt, lưới vật cản, cây/đá hay lớp che khuất của Điểm Thương Sơn. Đây là bổ sung texture gốc cho ô mặc định thiếu, không phải khôi phục một phần cảnh cây/đá chưa tồn tại trong nguồn.

## Tệp và cách tái tạo

Provenance, checksum đầu vào/đầu ra: tools/maps-v367/manifest.json. Giữ mẫu Region_C, sprite SPR và lưới nav gốc ở cùng thư mục.

- node tools/import-thien-tam-background-v367.cjs [thư-mục-cache-lát-ảnh]: ghép ảnh Thiên Tâm gốc; chỉ tải 4 lát công khai nếu cache không có.
- node tools/build-map-repairs-v367.cjs [ảnh-167-cũ]: bổ sung nền 167 và sinh lưới 42; chạy lại trên ảnh đã sửa không tô thêm.
- node tools/verify-map-repairs-v367.cjs: kiểm tra dữ liệu/crop, lưới và di chuyển thật, checksum ảnh/preview, nguồn terrain gốc và cache busting.

Đổi phiên bản cache riêng cho cả ảnh 42 và 167, ảnh preview và script nav; cập nhật manifest 38 ảnh preview để CI kiểm tra checksum mới.
