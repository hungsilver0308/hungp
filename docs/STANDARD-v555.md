# CHUẨN CÂN BẰNG CHIÊU THỨC & HIỆU ỨNG SÁT THƯƠNG — v555

> **Bắt buộc:** Từ bản v555, toàn bộ cân bằng sát thương và hiệu ứng chiêu thức (làm chậm, làm choáng, thiêu đốt, trúng độc, thọ thương, hút sinh lực/nội lực, kháng hiệu ứng, chí mạng, giới hạn Tỷ Võ, hiệu ứng chiêu 150, hoạt ảnh/tia phụ có sát thương) lấy **bản v555** làm chuẩn. Mọi bản sau đều căn cứ theo sát thương và hiệu ứng chiêu thức của bản này. Không đổi các nguyên tắc/công thức dưới đây nếu chủ dự án chưa yêu cầu rõ ràng.
>
> - Sát thương 1 lần xuất chiêu của v555 là mốc: mọi thay đổi hoạt ảnh, hiển thị hay hiệu ứng phải giữ nguyên các con số ở mục 1 (kiểm tra bằng đo 1 lần xuất chiêu trước và sau khi sửa).
> - Mã nguồn chuẩn: các patch v517–v555 trong `tools/build-maps-v459.cjs`, `js/ai-players.extension.js`, `js/advanced-renderer-v330.extension.js` (bản v555, commit 481c05dd trên `main`). Ghi chú từng bản: `docs/v517.md` … `docs/v555.md`.
> - Lịch sử: v533 → v535 (làm chậm theo băng sát thực tế) → **v555** (thêm v536–v555: hút máu/nội lực theo % tối đa, kháng hiệu ứng tối đa 50%, dòng nội công riêng trên trang bị, chí mạng nội công, luật chiêu 150, Tỷ Võ 15%/đòn 30%/3 s, bảng Võ công hiển thị hiệu ứng 150, hoạt ảnh Thúy Yên/Nga My theo dữ liệu gốc, tia phụ Hào Hùng Trảm).

> **Mốc cấu hình & hiệu ứng chiêu thức: v626** (commit d080b1bd trên `main`). Bản v626 là mốc cho mọi thay đổi sau này về cấu hình và hiệu ứng chiêu thức: đợt sát thương, khung hoạt ảnh, va chạm, quỹ sát thương mỗi lần xuất chiêu, tầm đánh, hiệu ứng bất lợi. Nếu thay đổi về sau làm cân bằng chiêu thức không tốt, sửa lại về đúng như v626 (`git show d080b1bd:<file>`, đo 1 lần xuất chiêu trước/sau). Con số sát thương 1 lần xuất chiêu vẫn theo chuẩn v555 bên dưới.

## 1. Cân bằng sát thương một lần xuất chiêu (v517–v519, v532)

- **Đơn vị đo:** sát thương của **1 lần xuất chiêu** lên **1 đối tượng trung tính**: không kháng, không né, không chí mạng, không khắc hệ. Không đo theo thời gian hay DPS.
- **Phái và nội/ngoại công cân bằng nhau:** các chiêu cùng bậc gây sát thương một lần xuất chiêu **bằng nhau** ở mọi phái, dù là nội công hay ngoại công.
- **Chỉ dùng chỉ số cơ bản:** điểm tiềm năng vào chỉ số chính + 20, cấp nhân vật, cấp kỹ năng.
  - Đường Môn dùng **thân pháp (dex)**, quy đổi giống sức mạnh (v513).
  - Không tính trang bị, thú cưỡi hay vật phẩm hỗ trợ vào mức cân bằng.
- **Trang bị là tỉ lệ cộng thêm** trên mức cân bằng:
  - (v543) nội công và ngoại công tách biệt: các dòng có chữ "- ngoại công" (vd. Sát thương vật lý - ngoại công %, Băng/Hỏa/Lôi/Độc sát - ngoại công) chỉ tăng chiêu ngoại công; chiêu nội công chỉ nhận dòng chung "Tăng sát thương" % và % tăng sát thương hệ tương ứng;
  - (v545) mỗi dòng ngoại công trên trang bị có dòng nội công tương ứng: Tăng hiệu quả sát thương %, Tốc độ công kích, Vật lý/Độc/Băng/Hỏa/Lôi sát, Hút sinh lực, Hút nội lực; dòng nào chỉ tăng cho loại chiêu đó. Chiêu nội công được chí mạng/trọng kích trên mọi phần sát thương (trừ độc).
  - tỉ lệ sát thương vũ khí, tăng cho cả nội công lẫn ngoại công;
  - tỉ lệ thô riêng của chiêu, đến từ bị động, buff hay % trang bị.
  - **(v570) % từ kỹ năng bị động / hỗ trợ / vòng sáng** (% sát thương vật lý của ngoại công, % tăng hệ của nội công) không còn nhân trực tiếp vào sát thương chiêu. Mọi phái nhận cùng một hệ số `1 + q`, tối đa **×2** ở cấp max:
    - q = trung bình tỷ lệ cấp (cấp hiện tại / cấp tối đa) của các kỹ năng bị động/hỗ trợ tăng sát thương của phái;
    - các kỹ năng theo loại vũ khí (Quyền/Côn/Đao/Kiếm… pháp) tính chung một nhóm, lấy mức cao nhất;
    - bùa lợi và vòng sáng chỉ tính khi đang bật.
  - Dòng % trên trang bị (ngoại công: Tăng hiệu quả sát thương - ngoại công, tỉ lệ sát thương vũ khí; nội công: dòng nội công tương ứng) vẫn cộng như cũ và cân nhau giữa nội/ngoại.
- **(v852) Sàn chỉ số khi đo tỉ lệ cộng thêm:** tỉ lệ sát thương vũ khí (`wr`) và tỉ lệ cộng thêm từ trang bị / bị động (`gs`) trong lớp v519 được đo so với sát thương thô ở chỉ số chính, nhưng không thấp hơn mức chuẩn **20 + 40% tổng điểm tiềm năng của nhân vật** (`ref852`, tính cả điểm chưa cộng nên không đổi khi cộng điểm). Sát thương nền (`b0`) vẫn theo chỉ số chính thật. Nhờ vậy sát thương chỉ tăng khi cộng chỉ số chính (trước đây Võ Đang Nội công 0 → 100 làm sát thương giảm 20%). Chỉ số chính ≥ mức chuẩn: không thay đổi gì (đo 10 phái × cấp 30/60/120/200 với bộ điểm gợi ý: mọi chiêu giữ đúng số).
- **Chiêu hỗ trợ, bị động, bùa lợi/hại** giữ nguyên hiệu quả gốc. Không chuẩn hoá synergy (v519 đã gỡ syn514).
- **Không dao động:** không có biên ±15% trên sát thương chiêu (`roll517`).
- **Mốc chuẩn** ở cấp 1000, 5005 điểm tiềm năng, đối tượng trung tính:

| Bậc | 1x/2x | 3x/4x | 5x | 6x | 7x | 9x | 150 |
|---|---|---|---|---|---|---|---|
| Sát thương/1 lần xuất chiêu | 131,299 | 157,559 | 189,071 | 226,885 | 272,262 | 326,715 | 392,058 |

- **Phạm vi áp dụng:** đánh quái, boss, người chơi, AI và đối thủ Tỷ Võ đều theo chuẩn này. Các giới hạn sát thương trên boss vẫn giữ (Cap505).
  - **Giới hạn sát thương lên trùm (v739, chủ dự án yêu cầu):** trùm cam (trùm ải, `cls==='boss'` không có `goldBoss`) mất tối đa **10%** máu tối đa mỗi lần xuất chiêu/đòn, Trùm Hoàng Kim tối đa **2,5%** (trước: 25% / 10%, chỉ khi sát thương trên 1.000.000 và trùm từ 90% cấp người chơi). Quỹ lần xuất chiêu (`CP533`) dùng chung giới hạn cho các đòn của một lần xuất chiêu. Trùm thế giới và trùm Tống Kim / Đua Thuyền giữ giới hạn riêng (`Cap505` gốc, được gán lại trong khối TK643).

## 2. Quỹ sát thương theo lần xuất chiêu (v533)

- **Mở quỹ:** mỗi lần xuất chiêu mở **một quỹ cho mỗi mục tiêu**. Quỹ bằng tổng sát thương một lần xuất chiêu (`castBudget437`).
- **Chia quỹ cho các va chạm:** tia, đòn, chiêu con/sự kiện, đạn va chạm hình ảnh. Mỗi va chạm lấy phần tự nhiên của nó.
  - Khi quỹ đã hết, va chạm thừa gây 0 sát thương và không hiện số.
  - Phần còn dư được chốt thành một số cuối sau khi lần xuất chiêu kết thúc: 1,5 giây không có va chạm, tối đa 5 giây (`ST533`/`SW533`).
  - Quỹ đã chốt (`t.__done533`) không gây thêm sát thương lên mục tiêu đó.
- **Khoá của lần xuất chiêu:**

| Đối tượng | Khoá |
|---|---|
| Người chơi | `s`+castSerial322 |
| AI | `a`+bộ đếm riêng của từng AI |
| Dự phòng | `c`+`__c517` |

- **Xác suất:**
  - đánh trúng: tính một lần cho mỗi lần xuất chiêu; trượt ở va chạm đầu tiên thì mất cả quỹ;
  - độ chính xác (v581): `attackrating_p` của chính chiêu tấn công cộng vào % độ chính xác khi chiêu đó đánh (`AR581`: AR + AR gốc × %chiêu); bị động/bùa/vòng sáng cộng vào AR nhân vật như trước. Chỉ chiêu ngoại công và đánh thường tính trúng/trượt;
  - choáng, thọ thương, thiêu đốt (và làm chậm, trúng độc vốn đã như vậy): **tung xác suất ở mọi đòn trúng** của mọi chiêu (v579); chỉ lần quyết toán phần quỹ còn lại (`__settle533`) không tung. Người chơi bị AI/đối thủ đánh trúng cũng tung ở mọi đòn (bỏ cổng mỗi lần xuất chiêu của `PE537`). Miễn 1 giây sau hiệu ứng (v564) và miễn choáng gốc của tinh anh/boss vẫn giữ.
- **Boss:** giới hạn sát thương áp lên tổng quỹ (`CP533`).
- **Kiểm chứng:** khi tắt cộng dồn độc và thưởng thiêu đốt, tổng sát thương mọi chiêu 1x–150 phải đúng bằng các mốc ở mục 1.

- **Võ Đang 150 hai đợt (v590–v591):** Tạo Hóa Thái Thanh (1078) và Kiếm Thùy Tinh Hà (1079) gây sát thương làm 2 đợt, mỗi đợt một nửa quỹ (quỹ riêng `w589…`); mỗi đợt tung riêng đánh trúng, chí mạng và **xác suất hiệu ứng bất lợi** (choáng của 1078, thọ thương của 1079). Khớp hoạt ảnh (18 khung/giây tính từ lúc hoạt ảnh bắt đầu): 1078 khung 3 (vòng kiếm xuất hiện) và khung 13 (bát quái hạ xuống đất); 1079 khung 6 (kiếm cắm xuống) và khung 11,5 (vòng sáng trên đầu mục tiêu xuất hiện; v626, trước là khung 26). Áp dụng cho người chơi, AI đồng hành (`Zc`, vẽ từ người xuất chiêu) và đối thủ Tỷ Võ (`WV590`, hoạt ảnh đối thủ bắt đầu ngay khi xuất). Va chạm hoạt ảnh không gây thêm sát thương (`ctx.wave589`). Tổng sát thương không đổi.

- **Chiêu 150 hai đợt theo va chạm (v592–v595, `SP592`):** Tung Hoành Bát Hoang (1059), Ngọc Tuyền Tâm Kinh (1114), Thủy Anh Man Tú (1065), Bổng Huýnh Lược Địa (1074), Cửu Thiên Cương Phong (1080), Băng Tước Hoạt Kỳ (1063, +4 khung — hoa băng nở), Càn Khôn Nhất Trịch (1071, +5 khung — nổ lần hai), Hào Hùng Trảm (1058, +6 khung — 3 lưỡi đao phụ bung ra và nổ), Thiết Liên Tứ Sát (1070, **3 đợt**, mỗi đợt 1/3 quỹ: ô ám khí mở trên đầu mục tiêu, rồi +10 và +28 khung theo 2 nhịp bắn 8 ám khí ra xung quanh): đợt 1 khi chiêu chạm mục tiêu (nửa quỹ), đợt 2 sau đó theo hoạt ảnh nổ/va chạm — 1059 +3 khung (vòng chấn động), 1065 +3 khung (băng vỡ), 1074 +5 khung (bổng nổ), 1080 +5 khung (cầu gió bùng), 1114 +10 khung (mưa kiếm khí đợt sau). Mỗi đợt có quỹ riêng, tung riêng đánh trúng, chí mạng và hiệu ứng bất lợi. Áp dụng cho người chơi, AI và đối thủ Tỷ Võ (`WV590`). Tổng sát thương trực tiếp không đổi (kiểm bằng cách cố định ngẫu nhiên); phần độc cộng dồn theo thời gian có thể lệch nhẹ vì thời điểm trúng thay đổi, đúng như quy ước kiểm chứng ở mục 2 (tắt cộng dồn độc).
- **Bổng Huýnh Lược Địa 3 đợt (v610, `SP610`):** 1074 gây 3 lần, mỗi lần 1/3 tổng: chạm, +5 khung, và lần 3 nổ 0,12 s sau khi bổng chậm biến mất tại mục tiêu và hiện ảnh va chạm ở đó (v611; người chơi, AI). Đối thủ Tỷ Võ: lần 3 theo khoảng cách (trùng lần 2 thì khung 7).
- **Bạo Vũ Lê Hoa 2 đợt (v615, `SP592` 302:30):** 2 lần mỗi lần 1/2 tổng: khi chiêu xuất hiện và khi nổ tầng 2 Truy Tinh Trục Điện (+30 khung); 4 phi tiêu tầng 2 trúng quái khác gây 1 lần/quái.
- **Vũ Đả Lê Hoa (v616):** mỗi giọt chạm đất hiện ảnh va chạm và gây sát thương mọi quái trong 48 px + thân; quái giữa vùng nhận 11/16 số giọt, mỗi giọt mang 16/11 phần → tổng 1 quái nhận mỗi lần thi triển không đổi; bù phần dư sau 3,5 s không trúng (tối đa 12 s).
- **Thôi Sơn Điền Hải (v617):** vùng lửa chỉ chạm quái trong khuôn lửa (~46 px + thân), không còn bán kính bằng tầm chiêu; quái đứng trong lửa bị đốt lại mỗi 0,28 s, tổng mỗi quái mỗi lần thi triển = ngân sách chiêu.
- **Ngũ Lôi Chánh Pháp, Lôi Động Cửu Thiên (v618):** mỗi tia sét rơi trên quái (≤ 22 px + thân) gây 1 lần đúng lúc tia cắm xuống, mỗi tia 1/k ngân sách (k = số tia rơi trên quái đó) → tổng 1 quái mỗi lần thi triển không đổi.
- **Thiên Ngoại Lưu Tinh (v619):** thiên thạch nổ ngay khi chạm mục tiêu (hết lơ lửng); từ cấp 11 tầng 2 Nghiệp Hỏa Phần Thành luôn nổ trên mục tiêu chính, là đợt thứ 2 trong quỹ của lần xuất chiêu (mỗi đợt 1/2) → tổng 1 quái không đổi.
- **Vũ Đả Lê Hoa, Lôi Động Cửu Thiên, Ngũ Lôi Chánh Pháp (v620):** lưới thiên thạch 4×4 của Vũ Đả Lê Hoa căn giữa mục tiêu (±16/±48 px); mọi thiên thạch (≤ r+52 px) và tia sét (≤ r+48 px) rơi quanh mục tiêu đều gây 1 lần, mỗi lần 1/k quỹ → sát thương kéo dài tới hết hoạt ảnh, tổng 1 quái không đổi.
- **Hiệu năng (v621):** nhịp khung hình đều theo chu kỳ màn hình (`__pace621`), lớp che khuất bản đồ đọc trong worker (`__occW621`); không đổi sát thương, hiệu ứng, hoạt ảnh.
- **Quỹ nhiều lần xuất chiêu (v622):** mỗi quái giữ quỹ riêng cho từng lần xuất chiêu đang chạy (`__pm533`); lần mới không chốt lần cũ, lần cũ chỉ chốt khi rảnh/hết hạn → sét/thiên thạch cuối của lần trước vẫn gây sát thương; tổng mỗi lần không đổi.
- **Mưa sét/thiên thạch (v623):** mỗi tia sét/thiên thạch lấy (phần quỹ còn lại) ÷ (số tia/thiên thạch còn sắp rơi trúng quái), tia cuối lấy hết → đòn cuối luôn gây sát thương, kể cả khi có sự kiện tầng 2 dùng chung quỹ; tia sét trúng tại chỗ rơi (bán kính 48); tối đa 16 lần xuất chiêu song song trên 1 quái.
- **NPC về thành (v624):** ở thành dùng mã bản đồ của thành để đặt NPC, vị trí như bản đồ thường; không ảnh hưởng chiến đấu.
- **NPC (v625):** thiếu NPC thì đặt lại đủ theo bản đồ/thành (không còn giới hạn 3 lần thử).

- **AI và đối thủ dùng chung cấu hình chiêu của người chơi (v598):** AI trong map xuất chiêu qua cùng đường `Zc` của người chơi (cùng hoạt ảnh, va chạm, chia đợt, quỹ). Đối thủ Tỷ Võ đánh người chơi theo bảng nhịp `P598` đo từ chính chiêu của người chơi (cấp 20, cách 90 px): mỗi chiêu nhiều đòn được chia đúng số đòn, đúng khoảng cách thời gian và đúng tỉ lệ sát thương từng đòn như khi người chơi dùng (kể cả phần quỹ dư cộng sau ~1,5 giây). Tạo Hóa Thái Thanh / Kiếm Thùy Tinh Hà vẫn theo khung hoạt ảnh của đối thủ. Chiêu 1 đòn vẫn 1 đòn. AI scale sát thương theo DPS người chơi thì quỹ sát thương (`castBudget437`) cũng scale cùng tỉ lệ (v599), để các đợt chia đều như người chơi thay vì dồn vào số chốt cuối.

## 3. Khắc hệ (v520)

- **Hệ số cơ bản là 10** cho đòn chiêu thức: `10+(+series5||0)`. Áp vào Tc, Ec và nhịp độc.
- **Phạm vi:** người chơi và AI cũng nhận thêm sát thương khi bị đánh khắc hệ.
- **Kháng giữ nguyên:** quái, boss, AI và đối thủ Tỷ Võ vẫn giữ đầy đủ kháng tính và khắc hệ như cũ.

## 4. Hiệu ứng sát thương

Các hiệu ứng lấy số liệu từ dữ liệu htz gốc. Hiệu ứng nào game hoặc tài nguyên gốc không có thì **không tự ý bổ sung**.

### Tỷ lệ hiệu ứng theo cấp kỹ năng (v556)

Tỷ lệ gây hiệu ứng tăng đều theo cấp kỹ năng: cấp 1 giữ tỷ lệ gốc, cấp 20 đạt mức tối đa; cấp trên 20 (nhờ trang bị) giữ mức tối đa. Công thức `LV556(L, gốc, max) = gốc + (max − gốc) × (min(L,20) − 1) / 19` (gốc ≥ max thì lấy max). Chỉ áp cho chiêu vốn có hiệu ứng đó.

| Hiệu ứng | Gốc ở cấp 1 | Tối đa ở cấp 20 |
|---|---|---|
| Làm choáng (`STN556`) | `stun_p` cấp 1 của chiêu (chiêu 150 nội công không thọ thương +20%; Thổ 150 không có choáng: 30%, thời gian 12 khung ≈ 0,67 giây) | **50%** là trần phần của chiêu; **chiêu 150: 100%** (v580, tăng đều từ mức cấp 1 đến 100% ở cấp 20); xác suất choáng từ trang bị cộng thêm và được vượt trần (v557); mọi chiêu dưới 150 có choáng tối đa **50%** (v603 bỏ mức riêng 35% của Khí Tâm phù, Bác Cấp Nhi Phục, Sư Tử Hống), bùa choáng cũng tính theo `STN556` |
| Thọ thương (`HU556`) | chỉ số `hurt` của chiêu (chiêu 150 theo luật v547: 100%) | **100%** |
| Thiêu đốt (`BU556`) | 50% cho mọi chiêu (v557: Tật Hỏa Liệu Nguyên cũng về 50%, thời gian vẫn ×1,5) | **75%**; **chiêu 150: 100%** ở cấp 20 (v580) |
| Làm chậm | 100% (luôn gây) | **100%** |
| Trúng độc | 100% (luôn gây) | **100%** |

Thời gian hiệu ứng không đổi. Bảng Võ công (FX552) hiện đúng tỷ lệ theo cấp đang xem. Áp dụng như nhau cho chiêu của người chơi, AI và đối thủ Tỷ Võ (cùng bộ dựng đòn `Wr`).

**Đòn thường của quái/boss (v557)** gây đúng hệ ngũ hành của quái và hiệu ứng theo mức gốc (cấp 1) của chiêu người chơi, lên cả người chơi (`ME556`) và AI:

| Hệ quái | Hiệu ứng | Tỷ lệ | Thời gian |
|---|---|---|---|
| Kim | thọ thương | 40% | 12/18 giây, giật lùi 12 px |
| Mộc | trúng độc (toàn bộ đòn thành độc) | 100% | theo trúng độc |
| Thủy | làm chậm | 100% | 2,5 giây |
| Hỏa | thiêu đốt | 50% | 5 giây (v565) |
| Thổ | làm choáng | 30% | 12/18 ≈ 0,67 giây |

Sau mỗi hiệu ứng (choáng, thọ thương, làm chậm, thiêu đốt) có 1 giây miễn hiệu ứng cùng loại (v564). Thời gian giảm theo kháng hiệu ứng (tối đa 50%).

### Miễn hiệu ứng 1 giây (v564)

Áp dụng cho người chơi, AI, đối thủ Tỷ Võ, quái và boss (`G563`), riêng cho từng loại: làm choáng, thọ thương, làm chậm, thiêu đốt.
- Thời gian hiệu ứng khi trúng chiêu giữ như cũ.
- Đang chịu một hiệu ứng thì đòn mới cùng loại không làm mới, không kéo dài.
- Hết hiệu ứng, có 1 giây miễn hiệu ứng đó, sau đó mới bị dính lại.
- Miễn choáng riêng của boss/tinh anh (`stunImm`) vẫn giữ.
- **Trúng độc giữ cách tính cũ, không áp miễn 1 giây** (chủ dự án xác nhận v565) (độc mới cộng dồn vào lượng độc còn lại và đặt lại thời gian). Sát thương độc theo thời gian tăng dần ×1/×2/×3 theo giây trúng độc, nên chặn hay không làm mới thời gian độc sẽ đổi tổng sát thương độc (đo Âm Phong Thực Cốt: 579,386 → 659,186), trái nguyên tắc sát thương không đổi.
- Thiêu đốt có thêm 1 giây nghỉ, nên đòn hỏa trúng mục tiêu đang cháy (+20%) ít hơn. Ví dụ Tật Hỏa Liệu Nguyên trong 14 giây: 431,263 → 392,601. Mức chuẩn của chiêu không tính thưởng thiêu đốt.

### Làm chậm — băng sát (CT529)

| Thông số | Giá trị |
|---|---|
| Thời gian, chiêu có `colddamage_v` | param2 khung hình / 18 giây |
| Thời gian, chiêu ngoại công | min(54, 4×floor(add/10)+10) / 18 giây |
| Quái bị làm chậm | chạy với dt × 0,5 |
| Người chơi bị làm chậm (khi `coldT>0`) | tốc độ và `atkT` giảm một nửa |
| Băng sát cộng thêm thực tế của đòn ngoại công (v535) | trang bị/vũ khí, Như Lai Thiên Diệp, Tâm Nhãn…: min(54, 4×floor(băng sát/10)+10) khung / 18 giây; Thiếu Lâm có Như Lai Thiên Diệp thì mọi chiêu 1x–150 làm chậm theo công thức này; người chơi bị AI đánh cũng vậy (giảm theo kháng băng) |
| Băng sát nội công thực tế của đòn nội công (v550) | cùng công thức với băng sát ngoại công, dùng tổng "Băng sát - nội công" từ chiêu hỗ trợ, buff, trang bị |

### Làm choáng (ST529)

Khi bị choáng, trên đầu quái/boss/đối thủ/người chơi hiện hiệu ứng choáng gốc (mag_spe_眩晕.spr, v539).

Người chơi bị choáng không thể di chuyển (phím, cần điều khiển, bấm chuột), không thể khinh công và không thể xuất chiêu (tự động hay thủ công) (v566). Bị thọ thương thì không di chuyển và không khinh công, nhưng **vẫn xuất chiêu/đánh được** (v582); quái, boss và đối thủ Tỷ Võ bị thọ thương cũng vẫn đánh/xuất chiêu, chỉ không di chuyển.

| Thông số | Giá trị |
|---|---|
| Thời gian | `stun_p` param2 / 18 giây (không có param2: 0,8 giây, boss 0,5 giây); chiêu 150 nội công không thọ thương ×1,5, riêng Thiên Lôi Chấn Nhạc (Côn Lôn) ×1 (v572) và Tạo Hóa Thái Thanh (Võ Đang) gốc 0,5 giây ×2 = 1 giây (v573); Bác Cấp Nhi Phục (Võ Đang) ×1,35, cấp 20: 20/18 × 1,35 = 1,5 giây (v578). (v563 từng ×2 cho mọi chiêu, v569 bỏ theo yêu cầu chủ dự án) |
| Xác suất | theo cấp kỹ năng (v556): `stun_p` cấp 1 → 50% ở cấp 20 (trang bị cộng thêm, được vượt trần); tung ở mọi đòn trúng (v579) |

### Thọ thương (HU529)

Từ v538, người chơi bị AI / đối thủ Tỷ Võ đánh trúng cũng chịu choáng (ST529) và thọ thương (12/18 giây, giật lùi 12 px), tung ở mọi đòn trúng (v579); khi bị choáng thì không di chuyển, không đánh, không xuất chiêu; khi thọ thương thì chỉ không di chuyển, vẫn đánh và xuất chiêu (v582). Băng sát trên người chơi theo CT529 như quái; thiêu đốt 50% (không còn 100% cho đòn chiêu thức hệ hỏa). AI người chơi bị quái hệ băng đánh thì chậm 2,5 giây như người chơi.

| Thông số | Giá trị |
|---|---|
| Xác suất | theo cấp kỹ năng (v556): chỉ số `hurt` ở cấp 1 → 100% ở cấp 20; tung ở mọi đòn trúng (v579) |
| Thời gian (v537, v576) | theo khung thọ thương gốc: quái 10/18 ≈ 0,56 giây, đối thủ Tỷ Võ và người chơi 12/18 ≈ 0,67 giây; **chiêu 150 ×2** (quái 1,11 giây, Tỷ Võ / người chơi 1,33 giây, `HM576`); mục tiêu đứng khựng, giữ hoạt ảnh thọ thương và bị giật lùi 12 px khỏi người đánh |
| Ngoại lệ | không áp lên boss |

### Trúng độc (v531/v532)

Độc sát ngoại công từ trang bị/vũ khí trên chiêu ngoại công gây trúng độc theo cơ chế này. Chiêu nội công không nhận băng sát/độc sát ngoại công (theo gốc).

| Thông số | Giá trị |
|---|---|
| Cộng dồn trên thanh độc | ×1 → ×2 → ×3 rồi quay lại ×1: `1+Math.floor(stk)%3` (`pStk531`) |
| Đối tượng | quái/boss, người chơi (PP532/PT532) và AI đều chịu sát thương độc theo thời gian |
| Người chơi bị trúng độc (v629) | phần độc của đòn quái/AI đi qua đủ giảm sát thương %, kháng hiệu ứng, giảm cố định, hộ vệ, khiên nội lực, khinh công rồi mới thành độc; chết / hồi sinh / về thành xóa độc, thiêu đốt, làm chậm |

### Thiêu đốt — hỏa sát (v530–v532)

| Thông số | Giá trị |
|---|---|
| Xác suất | theo cấp kỹ năng (v556): 50% ở cấp 1 → 75% ở cấp 20; tung ở mọi đòn trúng (v579) |
| Thời gian (v565) | **5 giây** (gốc 2,5 × 2); chiêu 150 nội công không thọ thương (Tật Hỏa Liệu Nguyên) và Thời Thặng Lục Long (v598, `BX598`) ×1,5 trên thời gian mới (7,5 giây); giảm theo kháng hiệu ứng |
| Khi đang thiêu đốt | phần hỏa sát nhận thêm +20% |
| Đối tượng | quái/boss (`fx530_2`), người chơi (`fb531_*`) và AI |
| Chữ nổi | "Thiêu đốt" (BN532) |

## 5. Các quy định liên quan khác (giữ nguyên)

- **Chiêu 150 (v547):** thọ thương 100% (thời gian ×2 từ v576) cho mọi chiêu 150 ngoại công, chiêu 150 nội công có sẵn thọ thương và chiêu 150 hệ Kim. Chiêu 150 nội công không có thọ thương: +20% tỷ lệ hiệu ứng bất lợi (choáng, thiêu đốt 70%) và ×1,5 thời gian choáng/làm chậm/thiêu đốt/trúng độc. Mọi chiêu 150 theo hệ: Thủy làm chậm (tối thiểu 10/18 giây), Hỏa thiêu đốt, Kim thọ thương, Thổ choáng (30%/12 khung nếu chiêu không có), Mộc trúng độc. Bảng Võ công (v552, FX552) phải hiển thị đúng các mức này; khi đổi luật hiệu ứng 150 thì sửa cả FX552.
- **Tia phụ Hào Hùng Trảm (v555):** 3 tia bắn ra sau va chạm đánh được mọi quái chúng đi qua (mỗi quái 1 lần/lần xuất chiêu), không đánh lại quái đã kích hoạt; sát thương lên mục tiêu chính giữ 392,058.

- **Hút sinh lực (v539):** mỗi đòn hồi tối đa = % hút × min(sát thương, máu tối đa của người hút).
- **Hút nội lực (v540):** mỗi đòn hồi tối đa = % hút × min(sát thương, nội lực tối đa). Áp dụng cho cả vũ khí và chiêu thức (Thiên Nhẫn, Nhân Kiếm Hợp Nhất…).
- **Kháng hiệu ứng bất lợi (v541):** giảm thời gian choáng/làm chậm/thiêu đốt/trúng độc tối đa 50% (kháng max vẫn chịu 50% thời gian). Không có yếu tố nào giảm xác suất bị hiệu ứng.
- **Dòng thời gian hiệu ứng trên trang bị (v716, chủ dự án yêu cầu):**
  - Dòng **giảm**:
    - Các dòng: Thời gian choáng (`stuntimereduce_p`), Thời gian làm chậm (`freezetimereduce_p`), Thời gian trúng độc (`poisontimereduce_p`), Thời gian thiêu đốt (`burntimereduce_p`), Thời gian thọ thương (`hurttimereduce_p`, mới).
    - **Chỉ giảm thời gian** hiệu ứng mà người mặc phải chịu: nửa tỉ lệ, tối đa 50% (`statusDur539`; thọ thương áp trong `G563`).
    - **Không giảm sát thương.** Phần giảm sát thương theo hệ của bản idle (`statusRes`) đã bỏ.
  - Dòng **tăng**:
    - Các dòng: Tạo thành thời gian choáng / làm chậm / trúng độc / thiêu đốt / thọ thương (`anti_*timereduce_p`; làm chậm, thiêu đốt, thọ thương là dòng mới).
    - Kéo dài hiệu ứng người mặc gây ra giống bùa hại: thời gian × (1 + giá trị %). Choáng, làm chậm, thiêu đốt, thọ thương áp trong `G563`; trúng độc áp trong `uc` (quái) và `PP532` (người chơi).
    - Người đánh được xác định qua `Tc` (đòn lên quái/AI) và `Ec` (đòn lên người chơi).
  - Hai dòng là hai thuộc tính riêng, không gộp. Cả 10 dòng luôn là dòng thường, không bị khoá như dòng ẩn của đồ bộ.
  - Vũ khí Hoàng Kim / Bạch Kim mang cặp giảm/tăng theo hệ môn phái yêu cầu; vũ khí không yêu cầu môn phái thì theo hệ vũ khí:
    | Môn phái | Cặp dòng |
    |---|---|
    | Thiếu Lâm, Thiên Vương | thọ thương |
    | Đường Môn, Ngũ Độc | trúng độc |
    | Nga My, Thúy Yên | làm chậm |
    | Cái Bang, Thiên Nhẫn | thiêu đốt |
    | Võ Đang, Côn Lôn | choáng |
  - Dòng lệch hệ được đổi sang đúng hệ, giữ nguyên giá trị.
  - Dòng thêm mới:
    - giảm: dải gốc ở cùng cấp yêu cầu (lấy mức giữa); cấp chưa có dữ liệu thì lấy cấp gần nhất bên dưới;
    - tăng: 5–15% (Hoàng Kim), 6–17% (Bạch Kim).
  - Đồ cũ được chuyển đổi một lần khi tải save (`st716`).
  - Từ v844, đồ Hoàng Kim bộ mới rơi / đổi có dòng thuộc tính ngẫu nhiên (xem mục Đồ Hoàng Kim bộ ngẫu nhiên), nên vũ khí Hoàng Kim mới không còn chắc chắn mang cặp dòng theo hệ; Bạch Kim và đồ cũ giữ nguyên.

- **Đồ Hoàng Kim bộ ngẫu nhiên (v844, chủ dự án yêu cầu, `__gr844`):**
  - Số dòng thuộc tính (`mag`) giữ đúng như món gốc; dòng lẻ vẫn là dòng ẩn như cũ.
  - Thuộc tính mỗi dòng rút ngẫu nhiên, không trùng, từ các dòng mà đồ Hoàng Kim cùng loại ô (`d`) mang: cùng môn phái yêu cầu hoặc không yêu cầu, cấp yêu cầu chênh tối đa 20 (thiếu thì 40, rồi mọi cấp). Giá trị lăn trong khoảng của dòng đó như trước (may mắn áp như cũ).
  - Dòng bộ (`ext`, kích hoạt khi mặc đủ món) không đổi.
  - Món đã lăn mang cờ `rnd844`; bước sửa dữ liệu khi tải save không bù lại dòng gốc cho món này. Đồ đã có từ trước giữ nguyên.

- **Chiêu 90 luyện vượt cấp (v845, chủ dự án yêu cầu):**
  - Chiêu 90 (luyện bằng đánh quái / Kỹ Năng Mật Tịch, trừ các chiêu 90 cộng điểm `Zn`) luyện được quá cấp tối đa gốc, tới cấp nhân vật − 80 + 1 (giống giới hạn vượt cấp của chiêu khác, tính cả cấp trùng sinh; không thấp hơn cấp tối đa gốc) (`__c845`).
  - Tiến độ cần cho mỗi cấp từ cấp tối đa trở lên = tiến độ của bước cuối dưới tối đa (`tr(max−1)`) × ⌈cấp × 0,5⌉ — cùng hệ số với điểm kỹ năng khi nâng chiêu khác vượt cấp (`C505`): 20/20 → 21 cần ×10, 21 → 22 ×11 (`__tr845`). Dưới tối đa giữ `tr(cấp)`.
  - Mỗi Kỹ Năng Mật Tịch bù 50% tiến độ của cấp hiện tại khi dưới tối đa; từ cấp tối đa trở lên bù cố định 50% bước cuối trước tối đa (`tr(max−1)`), nên cấp tối đa 20: 20 → 21 cần 20 cuốn, 21 → 22 cần 22 cuốn (v847). Hiệu quả chiêu ngoại suy như các chiêu vượt cấp khác.
  - Từ v849 chiêu **tấn công** bậc 150 (tối đa 25, yêu cầu cấp 150) dùng cùng cơ chế (`T90`; tiến độ khi hạ quái ghi nhận qua lớp bọc `Tc`, công thức `Tc` gốc không đổi): học cấp đầu bằng 1 Kỹ Năng Mật Tịch (không tốn điểm kỹ năng), luyện bằng đánh quái / sách; cấp 1–25 tiến độ thường `tr(cấp)`, từ 25 trở lên `tr(24)` × ⌈cấp × 0,5⌉ (25 → 26 ×13), sách trên 25 cộng cố định ⌈tr(24) × 0,5⌉ = 925; giới hạn cấp nhân vật − 150 + 1, không thấp hơn 25. Chiêu 150 không tấn công (Ngọc Tuyền Tâm Kinh) vẫn cộng điểm. Điểm kỹ năng đã cộng vào chiêu tấn công 150 được trả lại qua mức sàn điểm khi tải (v506/v799), cấp chiêu giữ nguyên.
  - Vật phẩm `bk90` đổi tên "Võ Lâm Mật Tịch" → **"Kỹ Năng Mật Tịch"**.

- **Chiêu 120:**
  - thời gian hồi cố định bằng mức cấp 1 (`cd525`): 710 = 30 s, 713 = 60 s, 715 = 45 s, 716 = 35 s;
  - khi tăng vượt cấp, hiệu quả ngoại suy theo bước trung bình mỗi cấp (AV526), có trần: xác suất/né/đỡ ≤ 75, ngưỡng % máu ≤ 90, thời gian hồi giảm còn ≥ 25%.
- **Giới hạn hút sinh lực / nội lực của người chơi trong Tỷ Võ (v567, `LW567`):** hồi từ hút tối đa 10% máu tối đa và 10% nội lực tối đa mỗi 3 giây (ngoài giới hạn mỗi đòn v539). Đối thủ không đổi.
- **Giới hạn mất nội lực trong Tỷ Võ (v557, `aM556`):** khi sát thương bị chuyển vào nội lực (hộ thể bằng nội lực), mỗi đòn mất tối đa 15% nội lực tối đa, mỗi 3 giây tối đa 30%; phần vượt quá chuyển sang máu (rồi bị giới hạn máu v550).
- **Hết giờ Tỷ Võ (v569):** khi hết 5 phút, bên còn % sinh lực cao hơn thắng; đối thủ thua bị hạ ngay, không chịu giới hạn TC568; bằng hoặc thấp hơn thì người chơi thua. Từ v585, nhật ký ghi rõ % sinh lực hai bên (1 chữ số thập phân) cả khi thắng lẫn khi thua lúc hết giờ; bằng nhau thì tính thua.
- **Giới hạn hồi máu của đối thủ Tỷ Võ (v583, `TH583`):** mỗi đối thủ chỉ được hồi máu 10 lần (Ngang sức, kể cả Tỷ Võ đồng môn), 20 lần (Cao thủ), 30 lần (Tông Sư) (v604; v586 là 25/50/100, v583 là 50/100/150). Mỗi lần uống bình máu hoặc dùng chiêu hồi máu tính 1 lần; bình cuối cùng vẫn hồi hết thời gian của nó. Hết lượt thì đối thủ không uống bình máu và không dùng chiêu hồi máu nữa; hồi sinh lực tự nhiên vẫn giữ (v584).
- **Chiêu của đối thủ Tỷ Võ (v605, `PK605`):** mỗi đối thủ bốc ngẫu nhiên 1 chiêu tấn công của phái: đối thủ cấp 150 trở lên chỉ bốc trong chiêu 150, cấp 80–149 bốc trong chiêu 9x (yêu cầu cấp 80) (v607); cấp chiêu theo cấp nhân vật (v607 bỏ cấp tối đa của v606); Thiên Vương/Thiếu Lâm đổi vũ khí theo chiêu. Sức mạnh vẫn quy theo người chơi (`tvDamageScale`).
- **Giới hạn sát thương lên đối thủ Tỷ Võ (v568, `TC568`):** đối thủ (mọi mức Ngang sức / Cao thủ / Tông sư) mỗi đòn mất tối đa 15% máu tối đa, mỗi 3 giây tối đa 30%, giống người chơi; máu đối thủ vẫn = 8 / 12 / 16 lần quỹ một lần xuất chiêu của người chơi (TV515).
  - **AI Tống Kim / Đua Thuyền là AI Tỷ Võ (v737, chủ dự án yêu cầu):** sát thương của người chơi lên AI Tống Kim / Đua Thuyền chịu cùng giới hạn `TC568` (`__tc737`) (15%/đòn, 30%/3 giây, gồm cả độc, thiêu đốt, phản đòn). Đòn giữa các đơn vị (AI ↔ AI, AI ↔ quái/Thủy Tặc, `__tk643Hit`) vẫn trừ theo % máu tối đa cố định, không qua giới hạn này. Máu AI vẫn theo `_S`/TV515 như đối thủ Tỷ Võ.
- **Giới hạn sát thương lên người chơi trong Tỷ Võ (v550):** mỗi đòn tối đa 15% máu tối đa, mỗi 3 giây tối đa 30% (gồm cả trúng độc).
- **Máu đối thủ Tỷ Võ** tính theo sát thương thực tế (TV515). Hệ số độ khó k: Ngang sức 1, Cao thủ 1,5, Tông sư 2. Hệ số k nhân vào:
  - máu và phòng thủ/kháng;
  - sát thương đối thủ gây ra (đòn thường có trần 95% máu người chơi).
- **Đối thủ Tỷ Võ uống bình:**
  - uống khi xuống 60% máu, uống thêm ngay khi dưới 40%;
  - mỗi bình hồi min(25%, bình/máu người chơi) máu tối đa;
  - không phụ thuộc cài đặt Auto của người chơi.
- **Bình HP/MP** hồi ×2 (pot512). Auto bơm theo cài đặt bình thường: hết bình hoặc tắt auto thì không bơm, không có bơm miễn phí.
- **Hoạt ảnh theo dữ liệu gốc (v551–v554), chỉ là hình, không đổi sát thương:**
  - Thúy Yên: Băng Tung Vô Ảnh 5 tia mở góc + Băng Tâm Tuyết Liên; Vũ Đả Lê Hoa cánh hoa rơi từ 450 px; Mục Dã Lưu Tinh rơi từ 320 px (va chạm chỉ tính khi đã chạm đất); Phong Quyển Tàn Tuyết một luồng dừng ở mục tiêu.
  - Nga My: Phật Quang Phổ Chiếu chỉ hiện vòng sáng mới nhất; Tam Nga Tề Tuyết 3 tia song song cách 33 px; Phong Sương Toái Ảnh số tia theo dữ liệu gốc (1 / 2 / 3 tia ở cấp 1–14 / 15–19 / 20+), bay ra rồi vòng vào mục tiêu.
- **Bảng Võ công (v552, FX552)** hiển thị đúng các mức hiệu ứng chiêu 150; đổi luật hiệu ứng thì sửa cả phần hiển thị.

## 6. Quy trình khi sửa đổi sau này

1. **Giữ chuẩn khi sửa:** mọi thay đổi chiêu thức hoặc hiệu ứng phải giữ đúng các nguyên tắc ở mục 1–4. Không thêm hệ số riêng theo phái hay theo chiêu làm lệch mức sát thương của một lần xuất chiêu.
2. **Kiểm thử chiêu tấn công:** sau khi sửa, test một lần xuất chiêu ở cấp max:
   - chỉ học chiêu cần test, không trang bị;
   - mục tiêu trung tính;
   - tắt cộng dồn độc và thưởng thiêu đốt.

   Tổng sát thương phải khớp bảng mốc ở mục 1.
3. **Kiểm thử hiệu ứng mới:** hiệu ứng mới phải có nguồn trong dữ liệu gốc. Thời gian và xác suất tính theo công thức ở mục 4, tung ở mọi đòn trúng (v579).
4. **Ghi lại thay đổi:** ghi `docs/vNNN.md`. Nếu thay đổi được chủ dự án duyệt làm chuẩn mới thì cập nhật file này (bản chuẩn hiện tại: v555, cộng các thay đổi chủ dự án yêu cầu sau đó: v556–v557 tỷ lệ hiệu ứng theo cấp kỹ năng, hiệu ứng đòn thường của quái, giới hạn mất nội lực Tỷ Võ).
