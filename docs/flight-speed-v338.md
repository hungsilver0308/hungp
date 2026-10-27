# v338: tăng 25% theo cùng mốc tính của v334

Theo xác nhận của người dùng, giữ hai mốc vận tốc đã dùng trước v334: rồng bằng 0,65 và bổng bằng 0,8 vận tốc tài nguyên. Chỉ đổi `SPEED_BOOST` từ 1,2 lên 1,25:

- Phi Long Tại Thiên: 0,65 × 1,25 = 0,8125.
- Thiên Hạ Vô Cẩu: 0,8 × 1,25 = 1,0.

So với v334, vận tốc tăng 1,25/1,2 = 1,0416667 lần (4,17%); mọi thời gian bay và lịch sát thương còn 96% v334. Không dùng 1,25 nhân trực tiếp với vận tốc tài nguyên như v336.

Mọi đoạn bay đi, hội tụ, vượt mục tiêu, quay lại, thời điểm va chạm dùng chung hệ số. Giữ phạm vi, số đạn, đường bay, sát thương, dữ liệu khung và thời lượng xuất chiêu/nổ. Không thay thiết lập Auto.

`verify-flight-speed-v338.cjs` kiểm tra cả cấu hình nền và v334, gồm tỷ lệ thời gian 0,96 ở các cự ly. `test-flight-speed-v338-browser.cjs` bấm chiêu thật, kiểm tra hệ số 0,8125/1,0 và hai lượt sát thương khớp hành trình, hỗ trợ `--live`.
