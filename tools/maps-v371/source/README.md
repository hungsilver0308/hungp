# maps-v366: hungp maps from the original scene of play.htz.vn

Mỗi map của hungp là một khung 3584 × 3584 px, tức 7 × 7 region, cắt từ scene gốc tại `off`.

## Dữ liệu
- Region_C của từng region được đọc qua client play.htz.vn bằng `resload.cjs`.
  - Hàm dùng: `resLoad` của mirror cục bộ.
  - Đường dẫn: `\maps\<MapList path>\v_YYY\XXX_Region_C.dat`, mã hoá GBK.
- `regions.py`: đọc vật cản. Mỗi ô 32 × 16 px; hình dạng vật cản nằm ở nibble cao của byte đầu.
- `scene.py`: đọc tile mặt đất, lớp phủ (cover) và vật thể.
- `render.py`: vẽ khung từ sprite gốc.
  - Đã đối chiếu: ảnh vẽ ra trùng khớp từng điểm với ảnh nền cũ.
  - Tile trống `RegionTileDefault` được thay bằng tile cùng vị trí của region bên cạnh.

## Công cụ
- `make_map.py MAP OX OY OCC`: tạo ảnh nền, ảnh xem trước, lưới đi (ô 8 px) và mặt nạ che khuất.
  - Với `FILL=1`: cũng phủ nền cho region không có file.
- `find_off.py`: tìm `off` của map cũ bằng cách khớp lưới JMO cũ với Region_C.
- `choose.py`: liệt kê các khung có đủ hình.
- `build_nav.py`: so lưới gốc với lưới hiện tại.

Các script dùng đường dẫn cục bộ của phiên làm việc. Chúng được lưu ở đây để có thể lặp lại cách làm.
