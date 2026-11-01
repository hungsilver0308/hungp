# Sửa tính trùng sát thương và khôi phục hình ảnh v436

Đối chiếu với v434 bằng cùng nhân vật, mục tiêu và số ngẫu nhiên cố định:

| Chiêu | Lỗi v435 | Sửa v436 |
|---|---|---|
| Lôi Động Cửu Thiên | Các điểm rơi sét tạo 8 lần sát thương trong tình huống thử thay vì 1 | Mỗi mục tiêu nhận một va chạm gốc, cụm sét là phần diễn hoạt |
| Ngũ Lôi Chánh Pháp | Cùng lỗi cụm điểm rơi, tăng từ 1 lên 8 | Một va chạm gốc trên mỗi mục tiêu |
| Huyền Âm Trảm | Từ cấp kỹ năng 11, hiệu ứng con gọi thêm sát thương; tình huống thử tăng từ 2 lên 3 | Hiệu ứng con dùng chung kết quả của va chạm sinh ra nó |
| Vô Ảnh Xuyên | Từ cấp 11, nhánh hiệu ứng mới tạo hai lần sát thương và đổi hình ảnh | Một lần trúng, khôi phục ảnh, tỷ lệ và thời lượng của v434 |
| Càn Khôn Nhất Trịch | v435 gộp mất các lớp hình ảnh va chạm vốn có của v434 | Hiển thị lại đầy đủ các lớp hình ảnh, dùng chung một kết quả sát thương |

Quy tắc áp dụng toàn bộ phái: mỗi va chạm có một kết quả sát thương; các lớp hình ảnh, hiệu ứng con và frame hoạt ảnh của va chạm đó không gọi thêm sát thương. Mỗi mục tiêu được xét riêng. Các đòn thi triển riêng, nhịp đánh độc lập và lượt đạn quay về vẫn có thể gây sát thương riêng. Không thay hệ số mỗi đòn, chí mạng, kháng, độc hay công thức đánh trúng.

Kiểm thử 115 chiêu tấn công của 10 phái, cấp kỹ năng 1–25 trên desktop và mobile mô phỏng: 5.750 trường hợp. Chạy thêm 2.875 trường hợp v434 làm mốc; kiểm tra 1.725 trường hợp vị trí/kích thước mục tiêu trên mỗi phiên bản. Không có trường hợp bản sửa tăng số lần sát thương so với v434 trong các ma trận này. 89 mục hỗ trợ, bị động hoặc không học được được phân loại riêng, không tính là chiêu tấn công.

Đối chiếu Vô Ảnh Xuyên và Càn Khôn Nhất Trịch ở cấp 1/20: cùng danh sách ảnh, số lớp hình ảnh, tỷ lệ, tọa độ và thời lượng với v434. Kiểm tra thêm 345 lần thi triển với nhóm 4 quái trùng vị trí (1.380 mục tiêu) trên mỗi phiên bản; không có mục tiêu nào nhận số lần sát thương tăng lên. Kiểm tra riêng mục tiêu trùng danh sách, né tránh, ra ngoài điểm rơi, đòn kế tiếp và chuỗi hiệu ứng con. Mobile là mô phỏng trình duyệt, không phải chứng nhận hiệu năng trên mọi thiết bị thật.

Số liệu theo từng chiêu được lưu trong `storm-damage-v436.json`. Báo cáo v435 được giữ làm mốc lịch sử; kiểm tra hash của báo cáo ấy chỉ áp dụng cho chính v435. v436 có kiểm tra hash riêng để bảo đảm phát hành đúng bundle được kiểm thử.
