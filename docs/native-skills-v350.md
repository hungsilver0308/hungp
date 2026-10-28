# v350 — chiêu thức cấp 10–150 của mọi môn phái theo bản gốc (play.htz.vn)

## Kết quả rà soát

Đã so toàn bộ chiêu tấn công của 10 môn phái (121 chiêu gốc và 208 nút kỹ năng con) với client play.htz.vn, ở cấp 1–25.

Dữ liệu gốc lấy bằng chính module của client đó: `Skills.txt`, script cấp kỹ năng, `Missles.txt` và ảnh SPR.

Bản trước (v349 trở về trước) với các chiêu cấp 10–90 dùng bộ dựng hình gần đúng (`vf`, `JFX`). Các lệch chính:

- **Thiếu hẳn hình** ở nhiều chiêu, ví dụ Long Trảo Hổ Trảo (271).
- **Thiếu sự kiện phụ:**
  - Phong Quyển Tàn Tuyết: dải 16 bông tuyết.
  - Thiên Tế Tấn Lôi: 6 tia sét phụ.
  - Địa Diệm Hỏa, Độc Thích Cốt, Xuyên Tâm Thích, Hàn Băng Thích, Lôi Kích Thuật, Loạn Hoàn Kích: 4 vụ nổ khi bẫy bị kích hoạt.
  - Nhiếp Hồn Nguyệt Ảnh, Ngạo Tuyết Tiêu Phong, Lôi Động Cửu Thiên, Nhân Kiếm Hợp Nhất, Huyền Âm Trảm: hiệu ứng khi trúng.
  - Âm Phong Thực Cốt, Thiên Ngoại Lưu Tinh: hiệu ứng khi biến mất.
  - Sư Tử Hống, Tứ Tượng Đồng Quy, Bích Hải Triều Sinh, Ma Diệm Thất Sát, Tam Nga Tề Tuyết, Phong Sương Toái Ảnh: đợt bắn mở đầu.
- **Sai số lượng / kiểu phóng:** Truy Tinh Trục Nguyệt đâm 5 lần, Phá Thiên Trảm 3 lưỡi hàng ngang, Truy Phong Quyết 3 hướng.
- **Sai đường bay và thời gian:** góc tỏa, hàng ngang, vòng tròn, WaitTime, MslsGenerate.
- **Hình tự chọn thay cho hình gốc:** ví dụ Trảm Long Quyết dùng hình bay; bản gốc chỉ có tia lửa đao kiếm khi chém trúng.

## Thay đổi

- 104 chiêu cấp 10–90 và 20 chiêu 150 chạy bằng bộ máy KSkill/KMissle gốc (`js/native-skills-v350.fragment.js`):
  - Hình học: Wall, Line, Spread, Circle, Zone, 64 hướng.
  - Lặp đòn: ManyAttack.
  - Thời gian: WaitTime và MslsGenerate.
  - Sự kiện start/fly/collide/vanish, bật theo cấp chiêu.
  - Bẫy đứng yên nổ khi có quái.
- **Va chạm với quái:** hình va chạm gốc (AnimFile3 + B3) phát trên từng quái mà missile chạm và bám theo quái. Missile biến mất khi va (ColVanish) thì dừng ở quái đầu tiên.
- **Ảnh:** 131 file SPR gốc (128 ảnh WebP khác nhau) được giải mã thành WebP lossless `fx/htz-v313/n350-*.webp`, khoảng 25 MB.
  - Neo ảnh theo đúng quy tắc của client: tâm SPR, hoặc 160/192 khi tâm bằng 0.
  - Số khung và hướng lấy theo AnimFileInfo trong Missles.txt.
  - Chế độ hoà màu "screen" theo cờ trong SPR.
- **Tải trước:** ảnh của mọi cấp chiêu được tải trước khi ra đòn (`prepare`).
- **Không đổi:** sát thương, tầm (65% cho chiêu tầm xa) và cách đánh xuyên.

## Giữ nguyên (đã được chỉnh theo yêu cầu trước đây)

- Kháng Long Hữu Hối (128): xuyên.
- Phi Long Tại Thiên (357), Thiên Hạ Vô Cẩu (359): bay về.
- Tán Hoa Tiêu (341), Cửu Cung Phi Tinh (342), Băng Tung Vô Ảnh (336), Vô Ngã Vô Kiếm (165): tia quạt xuyên.
- Thời Thặng Lục Long (1073): 3 tia.
- Bổng Huýnh Lược Địa (1074): 6 gậy.
- Cửu Thiên Cương Phong (1080) và Thiên Lôi Chấn Nhạc (1081): nhịp sấm.

Các chiêu này đã khác gốc do chỉnh theo yêu cầu, xem báo cáo cho người dùng.

## Không có trong bản gốc

Một số file SPR không có trên máy chủ play.htz.vn. Client gốc cũng không vẽ được những hình này, nên ở đây cũng để trống:
- `mag_tr_09_偷天换日` (thi triển của Thiên Nhẫn)
- `kl_17` và `kl_18_魔法施放`
- `BZ_棰`
- `mag_npc_短毛`

Các chiêu nguyền rủa và trạng thái (Ngũ Độc, Côn Lôn: missile 20) cũng không có hình bay trong bản gốc.

## Mã

- Dữ liệu: `tools/skills-v350/native.json`, `assets.json`.
- Build: `node tools/build-native-skills-v350.cjs`.
- Kiểm tra: `node tools/verify-native-skills-v350.cjs`, đã thêm vào GitHub Actions.
