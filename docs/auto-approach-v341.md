# Auto tiếp cận mục tiêu v341

Auto dùng chiêu tầm xa khi đã vào sâu 50 px bên trong tầm đánh hiện hành. Ví dụ tầm đánh 200 px thì bắt đầu đánh ở khoảng cách không quá 150 px. Điều kiện áp dụng cả khi mới tìm được quái đang trong tầm cũ. Điểm dừng di chuyển và điều kiện xuất chiêu dùng cùng khoảng đệm; dữ liệu phạm vi của chiêu được đọc lại khi thay đổi.

Chiêu cận chiến giữ khoảng cách của luồng cũ, không thêm đệm 50 px. Điều khiển thủ công và phạm vi quét tìm mục tiêu giữ nguyên. Phạm vi chiêu/bùa vẫn là hệ số 0,65 của v339.

Trước khi Auto bắt đầu thi triển, hành lang va chạm tới mục tiêu phải thông. Khi có tường, tiếp tục dùng A* hiện có kể cả lúc khoảng cách thẳng đã đủ tầm; chỉ dừng để đánh sau khi đi vòng qua tường. Không cho ngoại lệ “đã trong tầm” bỏ qua vật cản hoặc đệm 50 px. Đường không tồn tại, khu vực không nối nhau hoặc chờ không tiến triển quá 0,3 giây sẽ tạm loại mục tiêu và chọn mục tiêu khác. Đường vòng có tiến triển không bị loại. Kết quả kiểm tra đường thông được tái sử dụng trong cùng bước mô phỏng, có xét vị trí nhân vật/mục tiêu, bản đồ và thời gian.

Kiểm tra: biên 50 px, cận chiến, điều khiển thủ công, đổi phạm vi khi đang tiếp cận, tường trong tầm, thất bại/chờ ngân sách tìm đường, khu vực rời nhau và vòng đời cache. Trình duyệt thử trên viewport desktop/mobile với lưới va chạm và A* thật: nhân vật đi vòng qua cuối tường rồi đánh ở 150 px cho chiêu 200 px; không đi xuyên ô cản. Các kiểm tra phạm vi 0,65, bùa, hiệu ứng và tốc độ bay v338 vẫn qua.