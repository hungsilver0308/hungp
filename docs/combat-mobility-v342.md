# v342: xuyên quái, Auto áp sát theo tầm chiêu, khinh công

## Chiêu 150 bay về phía trước

15 chiêu có lớp đạn đi từ nhân vật về phía trước dùng đường bay xuyên quái; bao gồm các lớp đạn nằm trong nhánh `sk/es`, không chỉ sprite chính: 1055, 1057, 1058, 1059, 1060, 1061, 1063, 1065, 1067, 1069, 1071, 1073, 1074, 1075, 1080.

Đạn đi tới hết tầm hiện hành, giữ tốc độ/thời gian theo đường bay, không dừng ở mục tiêu đầu tiên. Quét đoạn đường đã di chuyển để không bỏ qua quái khi FPS thấp; dùng lưới 128 px và tái sử dụng bucket để giảm kiểm tra. Mỗi quái nhận một lần sát thương chiêu gốc trong một lần xuất chiêu, như Kháng Long; các tia chồng lên nhau không cộng lặp. Có FX va chạm trên từng mục tiêu. Chín chiêu không có đường bay phía trước giữ cơ chế tấn công cũ.

Đường va chạm vẫn hoạt động khi sprite bị giới hạn/ẩn, cùng thời điểm xuất đạn. Đổi map, chết mục tiêu và kết thúc đường bay dọn nhóm va chạm. Giữ giới hạn FX đang có, nguồn atlas và tốc độ khung hình.

## Auto

Theo đính chính của người dùng: chỉ chiêu tầm xa tiến sâu thêm 100 px so với tầm tối đa, ví dụ 384 → 284 px. Không phải áp sát còn 100 px. Auto chỉ bắn khi đường tới quái không bị vật cản chắn; đường bị chắn tiếp tục dùng A* hiện tại để đi vòng, không bắn xuyên tường. Cận chiến giữ bộ chọn tầm/tiếp cận/chặn đường của bản đang phát hành, không áp dụng 100 px. Thao tác bấm chiêu thủ công giữ tầm hiện hành.

## Khinh công và UI

Đối chiếu `https://jxhungp.pages.dev/` theo yêu cầu. Ba nút khinh công/cưỡi ngựa/về thành: 38 × 38 px PC, 40 × 40 px mobile ngang. Có nút và phím Space; 3 lượt, hồi 1 lượt/15 giây, khoảng nhảy tối đa 300 đơn vị, kiểm tra điểm đáp đi được, tự xuống thú cưỡi trước khi nhảy. Theo game mẫu, giảm 80% sát thương trực tiếp khi đang bay. Khinh công hủy ý định di chuyển/cast trước đó, tạm dừng xuất chiêu lúc bay; chết/đổi map hủy chuyển động trên không.

223 atlas gốc (14 hoặc 20 khung, 8 hướng) và icon lưu tại hosting của game; không thay độ phân giải. Chỉ tải các lớp cần cho ngoại hình đang dùng. Cache khung nhân vật ghép giới hạn 96 khung/16 MB, giữ hàng đợi tải ảnh 4/6/8 và giới hạn bộ nhớ hiện có.

## Kiểm thử

- `verify-combat-mobility-v342.cjs`: 15 chiêu xuyên nhiều quái, không lặp sát thương, 9 chiêu đứng tại chỗ, ngân sách FX, đổi map, khinh công/điểm đáp/hồi lượt và Auto/cận chiến cũ.
- `verify-khinh-art-v342.cjs`: 223 ảnh WebP, kích thước và mọi ô khung nằm trong atlas, đầy đủ mọi lớp được metadata tham chiếu.
- `test-combat-mobility-v342-browser.cjs`: cả 15 chiêu chạm ba mục tiêu một lần/mục tiêu, ngoài tầm/phía sau không bị đánh; Auto thực tế 384 → 284; đi vòng tường trước khi bắn; cận chiến trong tầm cũ đánh ngay; nhảy 300 đơn vị, đủ lượt, PC/mobile đồng cỡ nút; render native và cache giới hạn. Có `--live` và `--screenshot`.
- Hồi quy: khung/hiệu ứng v330, v332, v333, sát thương v319, tốc độ v338, thao tác chiêu v322, lớp áo v320, tải tài nguyên v328, chỉ số v331.

## Ghép cập nhật đồng thời

Phát hiện GitHub đã có v339–v341 trong lúc làm: giữ nguyên tầm tấn công/hỗ trợ 65% và các bản sửa hỗ trợ của `872099c48d572ac7064d7f18c375e4b98aedfb83`. Giữ cache kiểm tra vật cản và điều hướng v341, chỉ nâng inset tầm xa 50 → 100 px theo yêu cầu ở chat này. Ví dụ tầm thực tế 332,8 → 232,8 px. Renderer 150 và khinh công được ghép vào đúng bundle v341. Không ghi đè các cập nhật mới bằng snapshot v338.
