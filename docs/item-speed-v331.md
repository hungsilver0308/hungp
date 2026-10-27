# v331: giới hạn tốc độ riêng từng món

- Tốc độ di chuyển trên giày (`d=5`) và thú cưỡi (`d=10`): tối đa 100%/món.
- Tốc độ đánh ngoại công và nội công trên từng trang bị, vũ khí, thú cưỡi (`d=0..10`): mỗi loại tối đa 100%/món.
- Cộng chung các dòng cùng loại, gồm dòng Dương, dòng ẩn đang mở và thưởng bộ đang hiệu lực. Áp trần sau công thức thuần dưỡng, cường hóa, Bạch Kim vốn có. Dòng chưa mở không cộng vào chỉ số.
- Không áp trần tổng nhân vật; hai món cùng +100% vẫn cộng +200%. Kỹ năng, danh hiệu, Sổ Thần Mã giữ nguyên.
- Không ghi đè giá trị gốc trong bản lưu. Các món cũ được áp dụng ngay qua tính chỉ số. Tăng trưởng thuộc tính khác giữ nguyên.
- Mô tả trang bị gom các dòng tốc độ đang hiệu lực thành chỉ số thực nhận, ghi rõ trần 100%/món. Dòng ẩn chưa mở vẫn hiển thị điều kiện kích hoạt.

## Kiểm thử

`node tools/verify-item-speed-v331.cjs`: trần từng loại, 11 loại trang bị, cộng dòng Dương, dòng ẩn/bộ, thuần dưỡng/cường hóa/Bạch Kim, dòng phạt và dữ liệu gốc không bị sửa.

`node tools/test-item-speed-v331-browser.cjs`: chạy bộ tính thật trong Edge, so với v330 (`af4503a`), xác nhận tất cả thuộc tính ngoài tốc độ giống hệt; ngựa thuần dưỡng cấp 20; hai món +100% cộng +200%; xuống ngựa còn phần tốc độ giày; thưởng ngoài trang bị không bị áp trần; tooltip đúng chỉ số thực nhận.

Thêm `--live` để kiểm tra bản đã triển khai trên Cloudflare. Mỗi lần dùng browser context riêng, không tác động bản lưu của người chơi.
