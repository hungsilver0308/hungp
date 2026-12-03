# v825 — Đua Thuyền dựng lại từ cảnh gốc

- `get.py` + `dec.cjs`: tải và giải mã tài nguyên play.htz.vn (cùng cách client của trang làm) — region `\maps\中原北区\渡船\v_YYY\XXX_Region_C.dat` (rect 97,98–104,101) và sprite.
- `build825.py`: vẽ toàn bộ thuyền từ sprite gốc (sàn, viền, thảm, tường, xà, rèm, tranh, bàn ghế). Đoạn lặp 480 px (thuyền ngắn 25% như v823) ghép bằng các mảnh nguyên vẹn; mỗi dãy mảnh lặp nối ở đúng chỗ nhịp của nó tiếp tục (`fam3.py`), bù độ nghiêng nhỏ của dãy tường gốc nên không lệch hàng.
- Thứ tự vẽ: như game gốc (theo y điểm neo), riêng tranh treo vẽ sau tường, bàn ghế / kệ vẽ sau tường và tranh khi đứng trước chúng (`ord.py`).
- Nước lấy từ ảnh cũ, phần không phải nước (chậu, mảnh viền cũ) thay bằng nước bên cạnh.
- Cần các công cụ bản đồ (render.py, scene.py, sprsafe.py) ở /home/claude/work/maps/src.
