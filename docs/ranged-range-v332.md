# v332: tầm xa bằng 75% phạm vi gốc

- Các đòn tầm xa dùng hệ số 0,75 thay 0,5, tức tăng 50% so với v331. Phân loại cận chiến vẫn dựa vào dữ liệu gốc; không thay tầm của đòn cận chiến. Đánh thường tầm xa tăng từ 130 lên 195.
- Tầm tiếp cận Auto/thủ công lấy trực tiếp chỉ số mới. Giữ giới hạn camera của thao tác thủ công và quy tắc tự chọn mục tiêu hiện có.
- Các đường bay tự do được nhân cả vector và thời gian tồn tại với 0,75 thay 0,5. Vận tốc, góc quạt, kích thước sprite, độ trễ xuất chiêu và tốc độ khung hình giữ nguyên. Không nhân thêm lần thứ hai vào hiệu ứng đã xử lý.
- Kháng Long Hữu Hối dùng cùng hệ số cho hình học va chạm, 18 đường bay và thời gian xếp lịch trúng đòn. Thời Thặng Lục Long dùng cùng hệ số cho bốn tia và bộ va chạm xuyên quái; không nhân sát thương vì nhiều tia chồng lên nhau.
- Bổng Đả Ác Cẩu vẫn 24 gậy; các đường bay và vùng va chạm cùng mở rộng. Tán Hoa Tiêu/Cửu Cung Phi Tinh dùng đường bay đi đã mở rộng để quay về; mỗi lượt vẫn giữ quy tắc sát thương riêng.
- Hiệu ứng cấp 150 đang di chuyển tính thời gian sống theo quãng đường/vận tốc, bỏ chặn thời gian khiến đường bay dài bị tăng tốc. Phần bay vòng ở tầng phụ kế thừa hệ số 0,75. Thời gian sống của lớp bay không dùng để đổi tốc độ đọc khung sprite.
- Hiệu ứng xuất chiêu, nổ, lớp đứng tại chỗ, chiêu rơi từ trên xuống giữ thời lượng từng lớp. Thiên Lôi Chấn Nhạc tiếp tục chạy x2 như v330, đủ hai tầng.
- Sát thương mỗi đòn, số lượng đạn và góc quạt không đổi. Không chuyển cách gây sát thương sang cơ chế tính theo FX.

## Kiểm thử

`node tools/verify-ranged-range-v332.cjs`: 424 trường hợp tầm xa và 236 trường hợp cận chiến theo các cấp chiêu; sát thương không đổi; đường bay/thời gian/vận tốc; nhánh Kháng Long và Thời Thặng; lớp chính/phụ kỹ năng 150.

`node tools/test-ranged-range-v332-browser.cjs`: bộ tính thật rà 136 chiêu tấn công của 10 phái (101 tầm xa, 35 cận chiến). Bấm một lần vào chiêu 1073, 128, 125 ở cự ly ngoài tầm cũ, xác nhận xuất chiêu ngay không bước lại, quái trong tầm mới nhận sát thương/FX va chạm, quái ngoài tầm không bị đánh. Các đạn không gây sát thương trước khi bay tới. Dùng `--live` để kiểm tra bản Cloudflare.

Kiểm thử hồi quy: `verify-skill-fx-v330`, `verify-item-speed-v331`, `verify-manual-cast-v322`, `verify-skills-v319` và browser xuyên quái v330.
