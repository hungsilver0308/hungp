# v335: tốc độ bay x1,5 so với gốc

- Đặt `SPEED_FACTOR=1.5` cho Phi Long Tại Thiên (357) và Thiên Hạ Vô Cẩu (359), nhân trực tiếp với tốc độ gốc trong dữ liệu FX. Thay các hệ số v334 là 0,78 và 0,96; không cộng dồn lên chúng.
- Mọi đoạn hội tụ, vượt mục tiêu và quay về, lịch hai lượt sát thương và thời điểm hiệu ứng va chạm cùng lấy hệ số này. Đường bay tối thiểu cũng chia 1,5 so với mốc gốc.
- Giữ phạm vi, số đạn, quỹ đạo, sát thương, thời lượng xuất chiêu/nổ và dữ liệu khung sprite. Không sửa thiết lập/chọn chiêu Auto.
- `verify-flight-speed-v335.cjs` đối chiếu với cấu hình tốc độ gốc x1 ở các cự ly, kiểm tra mọi đoạn và lịch sát thương bằng 2/3 thời gian gốc, hình học và sát thương không đổi.
- `test-flight-speed-v335-browser.cjs` bấm chiêu thật, xác nhận hai hệ số đều 1,5, lịch hai lượt trúng đòn khớp hành trình và không còn projectile sau khi kết thúc. Có tùy chọn `--live`.
