Va chạm và Long Trảo Hổ Trảo — v426

Kết quả chiến đấu quyết định hiệu ứng: chỉ tạo ảnh va chạm sau khi HP giảm hoặc độc sát được áp dụng thành công. Đòn bị né không tạo ảnh va chạm. Không dùng đường bay/ảnh va chạm để tạo thêm lần tính sát thương; số lượt đánh, danh sách mục tiêu, thời gian tính sát thương và công thức giữ nguyên. Nhánh đánh trúng chắc chắn của đòn tầm xa giữ nguyên từng byte so với v425.

Lỗi trước đây: bộ vẽ đồ thị native tự phát va chạm cho mọi quái đi qua đường đạn; sát thương chỉ áp dụng cho danh sách mục tiêu lúc xuất chiêu. Bản này gắn biên nhận sát thương vào từng lượt cast và từng quái, tiêu thụ một lần khi tạo va chạm. Va chạm đồ họa không có sát thương được bỏ. Không tạo sát thương mới cho quái ngoài danh sách mục tiêu. Chiêu 150 dùng kết quả sát thương cùng thời điểm để chặn ảnh va chạm của đòn bị né.

Long Trảo Hổ Trảo đi theo skill 271 → 272 → missile 113. Cấu hình hai nguồn khai báo lớp chính `\spr\skill\补充\BZ_棰.spr` (6 khung), nhưng file này trả 404 ở play.htz.vn và không có trong danh mục PAK công khai đã đối chiếu của jxweb.online. Lớp sau là `wd_04_玄一无象.spr`; trước đây chỉ lớp sau được nhập, nên nhìn giống chiêu Võ Đang.

Đã bỏ lớp Võ Đang và dùng biến thể va chạm vật lý native cùng bộ `BZ_棰1.spr`, đủ 6 khung, lấy được từ cả hai nguồn với SHA-256 giống nhau. Đây là biến thể gốc cùng bộ, không khẳng định là file `BZ_棰.spr` đang thiếu. Tài nguyên được đóng gói lossless và phục vụ từ Cloudflare của game; không mượn ảnh từ máy chủ mẫu lúc chơi. Nguồn và checksum trong contact-v426.json.

Kiểm thử: đòn trúng, né cận chiến, tầm xa vẫn trúng chắc chắn dù né tránh cao, quái ngoài danh sách chỉ đi qua ảnh đạn, không cộng sát thương lặp, độc sát, đòn kết liễu, hoàn tất và giải phóng hiệu ứng; desktop và mobile. Bộ kiểm tra so sánh hash hàm chiến đấu và độ chính xác với v425.
