# Nghiên cứu hiệu năng Tống Kim / Đua Thuyền (đo trên v789)

**Trạng thái:** mục 1 (kèm mở rộng bộ nhớ; điện thoại 64 MB từ v792), 2 B–C đã triển khai ở v791–v792. Mục 3 (giới hạn A\*) đã thử ở v791 nhưng làm tìm đường tốn hơn (22% lần phải chạy lại đầy đủ) nên bỏ ở v792. Mục 2 A, D chưa làm.

Đo bằng Playwright + swiftshader, `Math.random` cố định, CPU giả lập chậm 4× (điện thoại, 412 px) và 2× (PC, 1366 px), Tống Kim cao cấp.
Lưu ý: swiftshader không có GPU nên **không đo được chi phí tô hình của GPU**; các con số là CPU và số lần vẽ.

## 1. Ngựa của AI chưa kịp tải — nguyên nhân: bộ nhớ đệm luôn đầy

| | Điện thoại | PC |
|---|---|---|
| Bộ nhớ mảnh hình ngựa (giới hạn `MAX_BYTES`) | 48/48 MB, đầy ngay từ đầu | 128/128 MB, đầy |
| Số mảnh hình (`strips`) | 425–567 | 1.200–1.500 |
| Trong đó còn chờ ảnh gốc (`pend736`) | 377–453 (~80%) | 870–1.420 (~85%) |
| Tải ảnh gốc (`loads`) | ~1 tấm/giây (tối đa 12 tấm giữ) | ~1,5 tấm/giây (24 tấm) |
| Dựng mảnh (`builds`) | ~10/giây | ~22/giây |

- Mỗi mảnh (1 phần người/ngựa × 1 động tác × 1 hướng, ở `strip()` trong js/riding-v276.js) **được cấp canvas và tính vào bộ nhớ ngay khi xin**, trước khi ảnh gốc về.
  Phần lớn bộ nhớ vì thế bị giữ bởi mảnh chưa có hình; mảnh mới đẩy mảnh cũ ra (`trim`) liên tục.
- Thử tải sớm toàn bộ (chết + đứng + chạy × 8 hướng) cho 7–9 AI cưỡi ngựa: sau 90 s **chưa xong** (điện thoại thiếu 216/216, PC thiếu 162/168); FPS trong lúc đó giảm 15–30%.
- Động tác cưỡi ngựa của AI: 骑马站立, 骑马跑步, 骑马攻击劈, 骑马魔法, 骑马受伤, 骑马死亡.

**Đề xuất:**
1. Tải sớm ở màn hình chờ vào trận (`load647`): danh sách AI cưỡi ngựa → chết 8 hướng + đứng/chạy 4 hướng; **gom theo tấm ảnh gốc** (tải 1 tấm, cắt hết mảnh cần từ tấm đó, rồi mới bỏ).
2. Không cấp canvas / không tính bộ nhớ cho mảnh đang chờ ảnh; chỉ cấp khi ảnh gốc sẵn sàng.
3. Điện thoại: mảnh ngựa của AI ở 50% (hiện 75%, `__rideAI727` → `ps=.75`) ≈ 45% bộ nhớ hiện tại; ngựa của người chơi giữ 100%.
4. Trong trận chỉ bổ sung hướng còn thiếu cho AI gần.
- Ước tính 3–6 MB / AI ở 50% (cần đo chính xác khi làm).

## 2. Hiệu ứng chiêu

Bật / tắt hiệu ứng (FPS, cửa sổ 8 s): cur 11,6–11,7 PC / 13,6–14,2 ĐT; tắt hết 12,3–12,9 PC / 10,4–11,4 ĐT → trên swiftshader vẽ hiệu ứng không phải nút cổ chai CPU.

Số lần vẽ hiệu ứng mỗi khung (đo 20 s trên v789):

| | Điện thoại (250 px) | PC (500 px) |
|---|---|---|
| Hình chính chiêu AI | 31 | 3,9 |
| Hiệu ứng phụ của người chơi | 10,6 | 14 |
| Hình chính chiêu quái | 7,4 | 12,7 |

Diện tích tô (theo màn hình mỗi khung): phụ của người chơi 0,38 (ĐT) / 0,2 (PC); còn lại ≈ 0–0,05.

**Đề xuất** (hình chính trong vòng 250 px ĐT / 500 px PC giữ nguyên):
- A. Chiêu nhiều mũi của AI ngoài vòng: vẽ tối đa 2–3 mũi.
- B. Hoạt ảnh chiêu AI ngoài vòng đổi khung mỗi 2 khung (~15 hình/s); vị trí bay vẫn mượt.
- C. Hình chiêu AI ngoài vòng bỏ lớp phát sáng / nhỏ hơn chút (giảm tô GPU).
- D. Trần số hình chiêu AI ngoài vòng mỗi khung (vd 12 trên ĐT), ưu tiên AI gần.
- Kèm công tắc trên link (vd `?fx=off`, `?ride=old`) để chủ dự án tự so sánh trên điện thoại thật (GPU thật).

## 3. Hồ sơ CPU (điện thoại 4×, inclusive)

- Vẽ `Kk` 35,8%: hiệu ứng `wf` 4,6%, màu trạng thái `Kf` 8,9% (đã xử lý ở v788 bằng khung tô sẵn: 18–28 ms → 0,03 ms mỗi lần vẽ), che khuất 8%, bóng 4,3%, vẽ nhân vật `Ed`/`yd` 7,5%.
- Cập nhật `ul` 26,5%: `__tk643Unit` 21,4% → di chuyển `mv` 16,9% → `on` → A* `$t`.
- Tìm đường A* (40 s): ĐT 100 lần, tổng 486 ms (~1,2%), p50 0,3 ms, **p95 38,6 ms, max 63,7 ms**, 13 lần > 8 ms; PC p95 5,3 ms, max 18,9 ms.
  → gây khựng lẻ tẻ. Đề xuất: AI Tống Kim / Đua Thuyền giới hạn số nút A* mỗi lần, chưa xong thì đi thẳng tạm và tính tiếp lần sau.
- Đã thử và bỏ: cache đường đi dùng chung (trúng ≈ 0, không tăng FPS); bóng vẽ sẵn theo lô (chậm hơn, v785 đã hoàn tác).

## 4. Chuẩn hiệu năng v784–v787 (đã gỡ khỏi AGENTS.md ở v790, lưu lại để tham khảo)

- Phạm vi chuẩn quanh nhân vật: 500 px PC, 250 px điện thoại; trong phạm vi vẽ đầy đủ, chỉ giảm chi tiết ngoài phạm vi.
- Hình chính của mọi chiêu (cả AI) luôn vẽ ở mọi khoảng cách (v778); chỉ hiệu ứng xung quanh bị lược (`FXB683`).
- v787: hiệu ứng phụ của người chơi luôn đầy đủ (v780); của AI / quái lược theo ngân sách ở mọi khoảng cách.
- Tối ưu ở mức vừa phải.
