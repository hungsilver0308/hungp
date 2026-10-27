# Phạm vi chiêu thức v339

Chiêu tấn công tầm xa dùng 65% phạm vi gốc, thay cho 75% ở v338. Đánh thường tầm xa đổi từ 195 px xuống 169 px trên bán kính gốc 260 px. Chiêu cận chiến, sát thương mỗi lần trúng, số đòn, chi phí và thời gian buff giữ nguyên.

Đạn bay tự do giảm cả quãng đường và thời gian theo hệ số phạm vi, giữ tốc độ bay. So với v338, hai giá trị còn 13/15. Kháng Long Hữu Hối giữ 18 đầu rồng; Thời Thặng Lục Long giữ 3 tia và kiểm tra va chạm theo đường bay mới. Không cắt sprite hoặc đổi kích thước khung hình. Chiêu khóa mục tiêu và chiêu từ trên xuống vẫn đến vị trí mục tiêu; tốc độ Phi Long/Thiên Hạ đang áp dụng từ v338 được giữ nguyên.

Bùa hại có tầm chọn mục tiêu 420 × 0,65 = 273 px và bán kính lan 120 × 0,65 = 78 px. Lọc mục tiêu trong tầm trước khi ưu tiên boss để boss ngoài tầm không chặn mục tiêu hợp lệ. Aura độc 69 có bán kính 200 × 0,65 = 130 px. Vùng kích hoạt của Mê Ảnh Tung và vùng kích hoạt/tác dụng của Ma Âm Phệ Phách cũng nhân 0,65. Bùa lợi tự dùng lên bản thân không có vùng đồng đội; cơ chế tự buff đó giữ nguyên.

Kiểm tra: 424 trường hợp chiêu tầm xa và 236 cận chiến ở các cấp chiêu; biên bùa/aura và buff 120; hình học/thời gian bay/va chạm; hồi quy toàn bộ khung chiêu 150 Côn Lôn và tốc độ v338. Trình duyệt kiểm tra 10 phái ở viewport desktop 1280×900 và mobile 390×844. Đây không phải phép đo trên thiết bị mobile thực.