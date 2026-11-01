# v441 — UI nâu gỗ, số sát thương độc và va chạm đạn

Thanh trên/dưới, panel, hộp thoại, nền phụ và các nút dùng tông nâu gỗ. Chuyển màu nền/viền giữ gần mức sáng cũ; giữ màu báo hiệu HP/MP/EXP và màu phân loại vật phẩm. Chỉ thay màu trong stylesheet cũ, không sửa cấu trúc bố cục; bổ sung vân gỗ rất nhẹ bằng CSS, không tải ảnh nền mới. Cả desktop, mobile dọc/ngang và panel đăng nhập được áp dụng. Màu theme của PWA cũng chuyển sang nâu.

Quái mất HP do độc hiện số màu xanh theo nhịp tối đa khoảng 0,5 giây, kèm lần cuối khi hết độc/chết; lượng hiển thị dựa trên HP thực bị mất, không tính phần vượt quá HP còn lại. Dùng lại bộ số nổi và giới hạn hiển thị hiện có, không tạo timer mới. Độc vẫn theo công thức hiện tại, không áp dụng thay đổi cộng tầng độc đã hủy.

Rà 115 chiêu ở cấp kỹ năng 1–25 tìm thấy ba trường hợp tia đang di chuyển có nhánh va chạm con nhưng không có ảnh va chạm riêng, khiến lần trúng trực tiếp bị bỏ qua: **U Hồn Phệ Ảnh, Nhân Kiếm Hợp Nhất, Thời Thặng Lục Long**. Bổ sung va chạm trung tính nhỏ cho tia thiếu ảnh va chạm; ảnh va chạm và nhánh con gốc giữ nguyên. Các tia trang trí và các frame của cùng một va chạm không tạo sát thương bổ sung.

U Hồn Phệ Ảnh ở cấp kỹ năng 11 trở lên ghi nhận hai lần trúng tia và một lần đầu lâu trên cùng quái. Hai tia có khoảng phát riêng nên không gộp nhầm; đầu lâu vẫn chỉ một lần cho cùng quái, không tính theo 19 frame ảnh. Cấp 1–10 giữ hai lần trúng, khi chưa mở nhánh đầu lâu.

**Tổng sát thương một lần thi triển giữ nguyên v438/v440.** Bảng số tiếp xúc mới chỉ dùng để chia lại phần sát thương mỗi tiếp xúc; hàm chọn ngân sách tổng vẫn dùng bảng gốc và giữ nguyên từng dòng mã. Không sửa công thức đánh trúng, né, chí mạng, kháng, độc, lực chiến riêng của trang bị hay dữ liệu chiêu. Tia trượt hoặc quái rời vùng nổ không được bù sát thương.

Kiểm tra 5.750 lần thi triển thực trong trình duyệt: đủ 115 chiêu × 25 cấp kỹ năng, một bộ chỉ số nội công/60 FPS desktop và một bộ ngoại công/15 FPS mobile mô phỏng. Mọi tổng sát thương bằng mức ngân sách cũ, sai số tương đối dưới 1e-6. Kiểm tra thêm 460 trường hợp vẽ hiệu ứng, giải mã 85 atlas, tích phân độc ở các bước thời gian và 5 panel trên ba kích thước màn hình. Mobile là mô phỏng trình duyệt. Báo cáo máy đọc: `release-v441.json`.
