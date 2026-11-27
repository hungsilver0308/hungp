# Quy định cho mọi phiên làm việc (Claude, Codex, …)

**Chuẩn cân bằng chiêu thức & hiệu ứng sát thương: v555** (thay cho v535, v533).
Bản v555 là gốc cho sát thương và hiệu ứng chiêu thức; mọi bản sau đều căn cứ theo sát thương và hiệu ứng chiêu thức của bản này. Trước khi sửa bất kỳ thứ gì liên quan đến sát thương chiêu thức, làm chậm, làm choáng, thiêu đốt, trúng độc, thọ thương, khắc hệ, hút sinh lực/nội lực, kháng hiệu ứng, Tỷ Võ, hoạt ảnh chiêu, đọc và tuân thủ `docs/STANDARD-v555.md`.
Không thay đổi các nguyên tắc/công thức trong đó nếu chủ dự án chưa yêu cầu rõ ràng.

**Mốc cấu hình & hiệu ứng chiêu thức: v626** (commit d080b1bd trên `main`).
Bản v626 là mốc cho cấu hình chiêu (đợt sát thương, khung hoạt ảnh, va chạm, quỹ sát thương mỗi lần xuất chiêu, tầm đánh, hiệu ứng). Mọi thay đổi sau này về cấu hình/hiệu ứng chiêu thức căn cứ theo bản này. Nếu một thay đổi về sau làm cân bằng chiêu thức không tốt thì sửa lại về đúng như v626 (so với `git show d080b1bd:<file>`). Sát thương 1 lần xuất chiêu vẫn theo chuẩn v555 (`docs/STANDARD-v555.md`).

**Thuật ngữ trùm (chủ dự án quy định):**
- **Trùm cam = trùm ải**: quái `cls==='boss'` (không có `goldBoss`), tên màu cam nhạt `#ffb070` (`lp.boss`); chỉ có ở ải cuối của mỗi bản đồ (`cc(stage)`: `oc(stage)===ot`) và ở đợt cuối (`I.wave===st`), dựng trong `Gs()`.
- **Trùm vàng = Trùm Hoàng Kim**: `goldBoss:true`, tên "Trùm Hoàng Kim · …" màu vàng `#ffd24a` (`lp.gold`); xuất hiện theo thời gian luyện công ngoài thành (`Z().gbT`, mỗi `jv`=1800 giây), dựng trong `dy()`.
- **Luật AI (v642):** người chơi AI không chọn trùm cam làm mục tiêu (lọc trong `aiStep`), nhưng chiêu của AI trúng trùm cam vẫn gây sát thương bình thường; AI vẫn chọn đánh Trùm Hoàng Kim. Máu Trùm Hoàng Kim = 20× trùm ải cùng cấp (trước v641 là 2×).

**Chuẩn hiệu năng (chủ dự án quy định, v784):**
- **Phạm vi chuẩn quanh nhân vật: 500 px trên PC, 250 px trên điện thoại.** Trong phạm vi này mọi thứ vẽ đầy đủ (hình nhân vật, quái, AI, hiệu ứng chiêu và hiệu ứng phụ, bùa chú / trạng thái, màu trạng thái). Các tối ưu hiệu năng chỉ được giảm chi tiết **ngoài** phạm vi này.
- Hình chính của mọi chiêu (cả AI) luôn được vẽ ở mọi khoảng cách (v778); chỉ hiệu ứng xung quanh mới bị lược ngoài phạm vi (`FXB683`).
- Hiệu ứng phụ của chiêu (v786): PC vẽ đầy đủ mọi hiệu ứng trong 500 px; điện thoại trong 250 px chỉ vẽ đầy đủ hiệu ứng phụ của người chơi (luôn đầy đủ từ v780), hiệu ứng phụ của AI vẫn lược theo ngân sách.
- Mã: `__R784()` trong tools/tk643-block.js (`__far782`); vòng vẽ đầy đủ hiệu ứng PC trong `FXB683` (`25e4` = 500²).
- Tối ưu ở mức vừa phải, không hy sinh rõ hình ảnh.
