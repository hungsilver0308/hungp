# Rà soát hoạt ảnh 10 môn phái — v239

Đối chiếu 170 kỹ năng (91 kỹ năng tấn công), 13 kỹ năng có chiêu phụ, toàn bộ bản đồ FX gắn lên nhân vật và các pha bay/va chạm/kết thúc được kỹ năng tham chiếu. Nguồn: thư mục offline do người dùng cung cấp, PC_SKILL_LIBRARY/SPR_PC.

## Kết quả sửa

- 254 mô tả tài nguyên được kiểm kê; 196 mô tả cần sửa khung hoặc nhịp phát.
- 74 mô tả được thay bằng 58 atlas dùng chung, chứa đủ 3090 khung gốc theo mọi hướng. Các tài nguyên đã đủ khung giữ nguyên ảnh và chỉnh nhịp khi cần.
- Phục hồi cả khung cuối và khung trong suốt của bản gốc; không chèn lặp khung để tăng số lượng. Giữ offset/điểm neo của từng frame.
- Bổ sung pha mở đầu bị nhánh cận chiến bỏ qua của Thừa Long Quyết và Truy Phong Quyết; bổ sung pha va chạm kết thúc của Bình Địa Hám Lôi.
- Hiệu ứng một lần phát đủ chu kỳ; hiệu ứng rơi phát liên tục đến va chạm, tránh đứng ở khung cuối. Đạn bay ngắn hoàn tất chu kỳ trong thời gian bay hiện có, không đổi quỹ đạo/tốc độ vật lý.
- Tên chiêu phụ chỉ hiện khi khung nhìn thấy đầu tiên thực sự được vẽ; renderer dùng cache cũng thông báo đúng thời điểm này. Khung gốc trong suốt không kích hoạt thông báo sớm.

## Nhịp gốc và những giá trị cần giữ riêng

Đọc interval từ header SPR khi interval > 2 ms. Có 33 mô tả dùng nguồn SPR có interval 1–2 ms, không đủ căn cứ để coi là nhịp diễn hoạt thực tế: giữ nhịp tham chiếu hiện có nếu đã đủ ảnh; bộ thiếu ảnh dùng nhịp 56 ms/khung. Những trường hợp này được ghi trong ten-factions-native-audit.json, không tuyên bố là đã xác minh nhịp PC tuyệt đối.

Giữ các yêu cầu riêng: FX Cái Bang 5 khung/280 ms; Thiên Địa Vô Cực ×2; đường bay, điểm sinh rồng, số gậy, số lần trúng và sát thương mỗi lần. Không bật lại sát thương theo va chạm FX hay nhịp 0,25 giây.

Ba sprite H5 dự phòng của kỹ năng thụ động Nga Mi (m281_fly, m333_fly, m333_hit) không có đối chiếu SPR đủ chắc chắn: giữ bộ 8 khung tham chiếu offline đã được sửa ô ảnh; các đường dùng thực tế là FX trạng thái đã được đối chiếu. Long Chiến Vu Dã giữ bộ chuyên biệt v247: 26 khung vòng và 1 khung ×16 hướng đầu rồng, khớp cấu trúc ảnh gốc của bộ này.

## Tối ưu

- Đóng gói từng frame theo vùng có alpha, thêm viền trong suốt để nội suy; giữ nguyên pixel RGBA hiển thị, độ phân giải và điểm neo.
- Dung lượng giải mã của nhóm atlas phục hồi: 360.85 MiB dạng ô lớn → 133.61 MiB dạng atlas đóng gói. Đây là nhóm ảnh mới, không phải tổng RAM của game.
- Một atlas cho mỗi nguồn dùng chung; tải theo kỹ năng đang dùng. Cache raster LRU giới hạn 16 MiB trên thiết bị bộ nhớ thấp, 32 MiB trên thiết bị khác; tra cache trước khi yêu cầu tải lại ảnh nguồn.
- Bốn khung có sai số nội suy lớn khi qua canvas trung gian dùng đường vẽ trực tiếp để giữ chất lượng. Culling và vùng đệm camera hiện có được giữ lại.

## Kiểm tra

- Đối chiếu độc lập bằng Python: toàn bộ 3090 khung mới trùng pixel alpha/RGB hiển thị với SPR gốc; SHA-256 nguồn và điểm neo được kiểm tra.
- 5440 lượt xuất chiêu, 241680 khung FX và 956 khung gắn lên người: không thiếu file, không cắt vượt atlas, không đứng/bỏ khung trong các ca kiểm thử.
- 13 kỹ năng chiêu phụ, 52 biến thể cấp kỹ năng: đủ pha đi kèm; tên chiêu đúng lúc, không trùng, khói Côn Lôn chỉ xuất hiện khi va chạm. Kiểm tra cả bật/tắt cache.
- 91 kỹ năng tấn công: giữ sát thương đầy đủ mỗi lần đánh và số lần trúng theo baseline.
- So sánh từng khung ở 16/32 hướng, DPR 1/2 và alpha 1/0,55; sai số raster trung bình dưới 0,05/255 mỗi kênh (ảnh nguồn lossless được kiểm tra riêng, sai số 0).

Bài đo tổng hợp 48 lượt xuất chiêu, 251 FX cùng lúc, 1920×1080 DPR 2: nhịp hiển thị trung bình 21,60 → 17,94 ms, p95 36,0 → 18,2 ms trên máy kiểm thử. Đây là bài đo tổng hợp, không bảo đảm 60 FPS trên mọi máy hoặc mọi tình huống.

## Theo từng môn phái

| Môn phái | Kỹ năng kiểm kê | Tấn công | Có chiêu phụ |
|---|---:|---:|---:|
| shaolin | 16 | 9 | 0 |
| tianwang | 19 | 13 | 0 |
| tangmen | 18 | 16 | 2 |
| wudu | 20 | 8 | 2 |
| emei | 17 | 8 | 2 |
| cuiyan | 14 | 8 | 2 |
| gaibang | 14 | 6 | 1 |
| tianren | 17 | 8 | 1 |
| wudang | 14 | 8 | 1 |
| kunlun | 21 | 7 | 2 |

## Các bộ thay khung

| Tệp trước | Khung/hướng trước → gốc | Nhịp gốc (ms) | Nguồn SPR |
|---|---:|---:|---|
| fx/pc-hq-v194/E03B4814_m66_fly.webp | 8×1 → 15×1 | 50 | E03B4814 |
| fx/frame-fix-v195/m79_fly.webp | 5×16 → 10×32 | 50 | 57B117B0 |
| fx/c9.webp | 7×1 → 20×1 | 40 | DD035109 |
| fx/frame-fix-v195/m59_fly.webp | 5×16 → 10×32 | 50 | BD017BD3 |
| fx/frame-fix-v195/m140_fly.webp | 5×16 → 10×32 | 50 | BD017BD3 |
| fx/frame-fix-v195/m141_fly.webp | 5×16 → 10×32 | 50 | BD017BD3 |
| fx/frame-fix-v195/m211_fly.webp | 5×16 → 10×32 | 50 | BD017BD3 |
| fx/pc-hq-v194/65707ACF_c1.webp | 5×1 → 10×1 | 50 | 65707ACF |
| fx/pc-hq-v194/C7429DA3_m134_fly.webp | 5×16 → 10×16 | không hợp lệ; tham chiếu 56 | C7429DA3 |
| fx/frame-fix-v195/m136_fly.webp | 8×16 → 8×16 | 50 | 4CE710E5 |
| fx/frame-fix-v195/m136_hit.webp | 7×1 → 20×1 | 30 | AFE532E2 |
| fx/pc-hq-v194/7DE81357_m138_hit.webp | 8×1 → 8×1 | 50 | 7DE81357 |
| fx/m204_fly.webp | 8×1 → 16×1 | không hợp lệ; tham chiếu 56 | A5FB2719 |
| fx/m204_hit.webp | 8×1 → 16×1 | không hợp lệ; tham chiếu 56 | A5FB2719 |
| fx/m206_hit.webp | 7×1 → 27×1 | 50 | C4822EB4 |
| fx/m30_hit.webp | 7×1 → 13×1 | không hợp lệ; tham chiếu 56 | 1FFFED7E |
| fx/m31_hit.webp | 7×1 → 13×1 | không hợp lệ; tham chiếu 56 | 1FFFED7E |
| fx/m30_fly.webp | 8×16 → 8×16 | 50 | 40A1C4FF |
| fx/m165_fly.webp | 8×16 → 8×16 | 50 | 40A1C4FF |
| fx/m31_fly.webp | 5×1 → 10×1 | 50 | 6A7B3A05 |
| fx/m190_fly.webp | 5×1 → 10×1 | 50 | 6A7B3A05 |
| fx/frame-fix-v195/m33_hit.webp | 7×1 → 13×1 | 200 | 75DFF2B1 |
| fx/frame-fix-v195/m34_fly.webp | 5×16 → 10×16 | 50 | F425B11D |
| fx/m163_fly.webp | 7×1 → 20×1 | 50 | 94026F3A |
| fx/m207_hit.webp | 7×1 → 20×1 | 50 | 94026F3A |
| fx/m68_fly.webp | 4×16 → 4×16 | 50 | 5698379E |
| fx/m5_fly.webp | 7×1 → 20×1 | 40 | 976B73AD |
| fx/frame-fix-v195/m5_hit.webp | 6×1 → 18×1 | 100 | E8178D06 |
| fx/frame-fix-v195/m101_hit.webp | 6×1 → 18×1 | 100 | E8178D06 |
| fx/frame-fix-v195/m9_hit.webp | 6×1 → 18×1 | 100 | E8178D06 |
| fx/frame-fix-v195/m191_fly.webp | 6×16 → 6×16 | không hợp lệ; tham chiếu 56 | FF5045D9 |
| fx/m3_fly.webp | 4×16 → 4×16 | 50 | 7BCEFAE7 |
| fx/m142_fly.webp | 4×16 → 4×16 | 50 | 7BCEFAE7 |
| fx/m186_fly.webp | 8×1 → 40×1 | không hợp lệ; tham chiếu 56 | 3B41A4A0 |
| fx/frame-fix-v195/m111_fly.webp | 7×1 → 20×1 | 30 | 461B0B4A |
| fx/frame-fix-v195/m8_hit.webp | 7×1 → 19×1 | 80 | 3CB53EA0 |
| fx/m12_fly.webp | 8×1 → 16×1 | 50 | 25A1382D |
| fx/pc-hq-v194/390B84CC_m147_fly.webp | 8×16 → 8×16 | 50 | 390B84CC |
| fx/m114_hit.webp | 7×1 → 20×1 | 50 | 7770C465 |
| fx/frame-fix-v195/m47_fly.webp | 4×16 → 4×16 | 50 | 04E27976 |
| fx/frame-fix-v195/m168_fly.webp | 4×16 → 4×16 | 50 | 04E27976 |
| fx/m48_fly.webp | 5×16 → 5×16 | 50 | A31B9F04 |
| fx/m166_fly.webp | 5×16 → 5×16 | 50 | A31B9F04 |
| fx/m54_fly.webp | 3×16 → 3×16 | 50 | 0B42100E |
| fx/m56_fly.webp | 3×16 → 3×16 | 50 | 0B42100E |
| fx/m55_fly.webp | 8×1 → 31×1 | 20 | 997B962E |
| fx/m55_hit.webp | 5×1 → 10×1 | 20 | 9A1A74D9 |
| fx/m82_fly.webp | 8×1 → 16×1 | 100 | FD15D482 |
| fx/m171_fly.webp | 6×1 → 18×1 | 50 | 893845D8 |
| fx/m24_fly.webp | 5×16 → 10×16 | không hợp lệ; tham chiếu 56 | C9BA5BF1 |
| fx/c4.webp | 5×1 → 10×1 | 50 | 3DFCABC2 |
| fx/m26_fly.webp | 6×1 → 17×1 | 50 | AA93D577 |
| fx/m28_fly.webp | 6×1 → 12×1 | không hợp lệ; tham chiếu 56 | 3D1EFA48 |
| fx/frame-fix-v195/m29_fly.webp | 6×16 → 6×16 | không hợp lệ; tham chiếu 56 | 01744D1A |
| fx/m173_fly.webp | 7×1 → 20×1 | 50 | 6233BE74 |
| fx/m175_fly.webp | 5×16 → 10×16 | 50 | 151B73B5 |
| fx/frame-fix-v195/m14_fly.webp | 8×1 → 15×1 | 50 | 7E86F383 |
| fx/frame-fix-v195/m19_hit.webp | 8×1 → 40×1 | 40 | 1D6470D8 |
| fx/m21_hit.webp | 7×1 → 20×1 | 40 | 1C0DC57C |
| fx/m22_hit.webp | 7×1 → 20×1 | 40 | E5F3FEF7 |
| fx/m16_fly.webp | 7×1 → 20×1 | 50 | 52525703 |
| fx/m178_fly.webp | 7×1 → 20×1 | 50 | 52525703 |
| fx/m179_fly.webp | 54×1 → 54×1 | 50 | AC0E461D |
| fx/st_2.webp | 10×1 → 10×1 | 80 | 4F371C98 |
| fx/st_4.webp | 24×1 → 30×1 | 30 | AE5FCF0C |
| fx/st_5.webp | 24×1 → 30×1 | 30 | F0D4DBE9 |
| fx/st_6.webp | 24×1 → 30×1 | 30 | DB45C230 |
| fx/st_7.webp | 24×1 → 30×1 | 30 | 9DCDF8A5 |
| fx/st_8.webp | 24×1 → 30×1 | 30 | C9685A7E |
| fx/st_34.webp | 20×1 → 20×1 | 30 | 2C1C1AD0 |
| fx/st2_76.webp | 20×1 → 20×1 | 30 | 2C1C1AD0 |
| fx/st_23.webp | 24×1 → 30×1 | 40 | 7913B91B |
| fx/st_28.webp | 24×1 → 40×1 | 20 | 96966C66 |
| fx/st_22.webp | 24×1 → 36×1 | 30 | D1D99399 |
