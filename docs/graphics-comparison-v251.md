# So sánh và nâng cấp đồ họa v251

Đối chiếu với https://volam.vinarpg.com/ bằng danh mục runtime của hai game, danh sách ảnh hiện có và ảnh thực tế được tải. Hoàn tất 20.805 cặp tài nguyên (20.716 cặp chính và 89 sprite riêng của nguồn), không có lỗi kết nối trong lượt rà soát. 19.953 cặp được so sánh toàn bộ nội dung; các ảnh lớn còn lại dùng kích thước thực, dung lượng và SHA-256 của 128 KiB đầu. Ảnh được chọn nâng cấp luôn được tải đủ, kiểm tra kích thước và lưu SHA-256 toàn file.

| Nhóm | Kết quả | Xử lý |
| --- | --- | --- |
| 11.171 atlas nhân vật ghép lớp | Trùng độ phân giải và dấu vân tay nội dung | Giữ bộ đang dùng |
| 6.996 atlas nhân vật/thú cưỡi JX | 6.946 cặp trùng nội dung; 50 cặp khác 5.768 byte metadata nhưng toàn bộ pixel giải mã giống nhau | Giữ bộ đang dùng |
| 63 đường dẫn bản đồ JPG/WebP | 40 cặp trùng; 5 ảnh cùng độ phân giải 3584 nhưng khác hẳn địa hình; 18 biến thể chỉ có ở game mình | Giữ bố cục và ảnh map hiện có |
| 658 cặp hoạt ảnh cơ bản | 35 atlas của 7 bộ boss cũ có ảnh gốc nét hơn; quái v250 đã dùng ảnh gốc; nhân vật dự phòng tương đương hoặc đã sửa biên khung | Nâng 35 atlas còn lại |
| Hiệu ứng kỹ năng/trạng thái | So sánh cả ảnh đang được đổi sang bộ PC gốc và atlas đóng gói, thay vì kết luận theo kích thước cả tấm ảnh | Nâng 36 atlas tương thích; giữ các bộ gốc đã đủ khung/nét hơn |
| Ảnh giao diện, vật phẩm, NPC và ảnh khác | 5 ảnh vật phẩm có bản vẽ sắc nét hơn; ảnh ani056 của nguồn là nhân vật khác | Nâng 5 ảnh vật phẩm; giữ các hình khác |

76 tệp mới được host trong graphics/hq-v251/, tổng 5.119.345 byte. Các ảnh vật phẩm mới gồm Rương Ngựa/Huyền Tinh (box2), rương đỏ (box3), KNB, Quế Hoa Tửu và Tiên Thảo Lộ. Các hoạt ảnh bổ sung là boss003, boss008, boss013, boss017, boss019, boss022, boss024, mỗi bộ đủ đứng/chạy/đánh/bị đánh/chết.

5 ảnh map khác bố cục: 225, 226, 227, 321, 42. Chúng khác cảnh quan, không phải bản độ phân giải cao hơn của cùng địa hình; giữ bản hiện có để đồng bộ điểm đứng và va chạm.

89 sprite chỉ có ở nguồn được ghi riêng trong reference-extra-decisions.json. Các bộ PC gốc đầy đủ khung trong game mình được giữ. Những lớp/biến thể không có cặp tương đương không được coi là bằng chứng chất lượng tốt hơn để thay tự động.

## Cách tích hợp

Bộ vẽ FX đọc ô ảnh gốc mới nhưng giữ nguyên hình chữ nhật đích, điểm neo, tỷ lệ X/Y, alpha, bộ lọc màu, số khung, hướng, thời gian khung và thời lượng pha hiện tại. Không đổi dữ liệu chiêu thức hoặc thông số chiến đấu. Kiểm tra phần nhìn thấy theo transform canvas, nên hiệu ứng xoay hoặc ở rìa camera vẫn được vẽ đúng. Tên chiêu phụ vẫn nhận thông báo tại khung FX thực sự được vẽ.

35 atlas hoạt ảnh bổ sung dùng cùng bộ vẽ và cache với quái v250. Quái và FX mới chia sẻ một ngân sách ảnh RGBA 64 MiB trên máy báo RAM <=4 GiB, 128 MiB trên máy khác, tối đa hai atlas đang tải/giải mã. Ảnh được tải theo nhu cầu vẽ; khi đang tải hoặc ngân sách bận, bộ ảnh cũ tiếp tục hiển thị. LRU đồng bộ với cache ảnh chung, cập nhật thời điểm dùng cả khi ảnh HQ đã có sẵn để tránh bị thu hồi nhầm khi vẫn hiện trong camera.

Mã nguồn và bundle v250 được giữ nguyên để có thể tái tạo/khôi phục. v251 dùng graphics-residency-v251.extension.js riêng. Hình và cơ chế riêng của nhân vật/thú cưỡi hiện tại được giữ vì không có bộ tương ứng tốt hơn.

## Kiểm tra

- Kiểm tra SHA-256, kích thước và sơ đồ ô của toàn bộ 76 tệp mới.
- 7.552 trường hợp khung/hướng/loop của 36 FX: đúng ô nguồn, kích thước và điểm neo đích không đổi, metadata chiêu không bị sửa.
- 5.440 lần xuất chiêu của đủ 10 phái; 237.040 khung FX và 956 khung FX gắn lên nhân vật: không thiếu ảnh, không cắt vượt atlas, không đứng khung, không thiếu vòng diễn hoạt.
- 52 biến thể chiêu phụ, 1.954 khung: tên xuất hiện đúng lúc, không sớm/trễ/lặp; khói Côn Lôn vẫn chỉ báo tên lúc va chạm.
- 588 atlas hoạt ảnh dùng chung, 32.544 khung/hướng: đúng hình học và kích thước hiển thị. Bộ nhớ và số tải đồng thời nằm trong giới hạn.
- Cảnh thử riêng 240 FX mỗi lượt, 180 lượt, gồm hiệu ứng xoay: 43.200 lượt vẽ HQ, khoảng 8,2 MiB ảnh cư trú; chi phí gọi vẽ trung bình 1,17 ms, p95 6 ms trên trình duyệt thử cục bộ. Đây không phải cam kết FPS trên mọi máy.

Chi tiết dữ liệu: tools/graphics-v251/inventory.json, probes.jsonl, upgrades.json, fx-plan.json, jx-content-difference-check.json và final-coverage.json. Raw summary chỉ so kích thước toàn atlas; quyết định cuối dùng dữ liệu ô, bộ vẽ đóng gói và chất lượng hiện tại, nên atlas đóng gói nhỏ hơn không bị hiểu nhầm là độ phân giải thấp.
