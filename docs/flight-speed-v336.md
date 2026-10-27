# v336: tốc độ bay tăng 25% so với gốc

Phi Long Tại Thiên (357) và Thiên Hạ Vô Cẩu (359) dùng hệ số 1,25 nhân trực tiếp với tốc độ gốc trong dữ liệu FX, thay hệ số 1,5 của v335. Các đoạn bay đi, hội tụ, vượt mục tiêu và quay lại, lịch sát thương hai lượt, thời điểm va chạm dùng cùng hệ số. Thời gian hành trình còn 80% so với tốc độ gốc.

Giữ phạm vi, số đạn, đường bay, sát thương và dữ liệu khung hình; thời lượng hiệu ứng xuất chiêu/nổ giữ nguyên. Không thay thiết lập Auto.

Kiểm thử: `verify-flight-speed-v336.cjs` đối chiếu mọi đoạn và thời điểm sát thương với cấu hình gốc x1 ở bốn vị trí, gồm cự ly sát người. `test-flight-speed-v336-browser.cjs` bấm chiêu thật, xác nhận hai hệ số bằng 1,25, hai lượt sát thương khớp hành trình và projectile được dọn sau khi kết thúc. Hỗ trợ `--live`.
