# Khôi phục tốc độ v334

Khôi phục nguyên hai file `js/phi-long-return.js` và `js/thien-ha-vo-cau-return.js` từ commit v334 cục bộ `d8b2f25` (nội dung tương ứng commit GitHub `16c64442ffc9d9b9c8bbbc6848cba67804358756`). Hệ số vận tốc và mốc thời gian tối thiểu, toàn bộ đoạn bay/va chạm trở lại đúng v334.

Chênh lệch trước đó do đổi mốc tính: v334 là 0,65 × 1,2 = 0,78 và 0,8 × 1,2 = 0,96 theo vận tốc tài nguyên; v336 là 1,25 trực tiếp theo vận tốc tài nguyên. Vì vậy v336 nhanh hơn v334 khoảng 60,26% với Phi Long và 30,21% với Thiên Hạ.

Phát hành lại dưới mã v337 để bộ cập nhật và cache nhận biết đây là bản mới. Nội dung vận hành hai chiêu là v334. Workflow dùng lại `verify-flight-speed-v334.cjs`; browser kiểm thử `test-flight-speed-v334-browser.cjs` xác nhận hệ số 0,78/0,96, hai lượt sát thương khớp hành trình và dọn projectile.
