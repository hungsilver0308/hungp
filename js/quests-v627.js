/* v627: Nhiệm vụ — Dã Tẩu (giống gốc), nhiệm vụ sư môn 10–90, cốt truyện chính tuyến.
 * Bấm NPC để nói chuyện. Dùng cầu nối window.VLI627b do bundle cung cấp. */
(function(){
'use strict';
let B=null;
const FAC={shaolin:'Thiếu Lâm',tianwang:'Thiên Vương',tangmen:'Đường Môn',wudu:'Ngũ Độc',emei:'Nga My',cuiyan:'Thúy Yên',gaibang:'Cái Bang',tianren:'Thiên Nhẫn',wudang:'Võ Đang',kunlun:'Côn Lôn'};
const ELDER={shaolin:'Phương trượng',tianwang:'Bang chủ',tangmen:'Lão thái thái',wudu:'Giáo chủ',emei:'Chưởng môn sư thái',cuiyan:'Môn chủ',gaibang:'Bang chủ',tianren:'Giáo chủ',wudang:'Chưởng môn chân nhân',kunlun:'Chưởng môn'};
const HUB=[53,'Long Ngũ'];
const ITEMS=['Da thú','Nanh sói','Lệnh bài','Mảnh giáp','Bùa hộ mệnh','Hồ lô rượu','Ngọc bội','Mật hàm'];

/* ---------- Nhiệm vụ sư môn 10–90 ---------- */
const MP=[
 {lv:10,n:'Nhập môn thử luyện',task:{kind:'kill',map:53,mi:0,n:20},
  a:'Đệ tử mới nhập môn phải rèn gân cốt. Hãy tới Ba Lăng huyện hạ {n} {mon} rồi quay về báo lại.',b:'Tốt lắm! Căn cơ đã vững, {E} sẽ rất vui khi nghe tin.'},
 {lv:20,n:'Dược thảo Dược Vương Cốc',task:{kind:'collect',map:140,mi:1,n:10,item:'Dược thảo'},
  a:'Sư môn đang thiếu dược liệu. Vào Dược Vương Cốc, đánh {mon} lấy {n} {item} mang về.',b:'Đủ dược thảo rồi, các sư huynh đệ bị thương sẽ sớm bình phục.'},
 {lv:30,n:'Trừ hại Giang Tân',task:{kind:'boss',map:20},
  a:'{boss} ở Giang Tân thôn quấy nhiễu dân lành, làm tổn danh tiếng {F}. Hãy đi trừ hại.',b:'Dân Giang Tân đều nhắc tên ngươi. Không hổ là đệ tử {F}.'},
 {lv:40,n:'Tuần tra Giang Tân',task:{kind:'kill',map:20,mi:2,n:40},
  a:'Tàn dư bọn {mon} vẫn còn ở Giang Tân thôn. Hạ {n} tên để yên lòng dân.',b:'Giang Tân đã yên. Ngươi tiến bộ rất nhanh.'},
 {lv:50,n:'Bái kiến Hoa Sơn',task:{kind:'talk',npc:[2,'Kim Sơn chưởng môn nhân']},
  a:'{E} có thư gửi Kim Sơn chưởng môn nhân ở Hoa Sơn. Hãy mang thư tới rồi về phục mệnh.',b:'Kim Sơn chưởng môn đã hồi âm, tình giao hảo hai phái càng thêm bền chặt.'},
 {lv:60,n:'Phượng Tường trừ gian',task:{kind:'kill',map:1,mi:0,n:50},
  a:'Ở Phượng Tường có kẻ giả danh {F} làm điều ác, câu kết với bọn {mon}. Hạ {n} tên.',b:'Danh dự sư môn đã được giữ vững.'},
 {lv:70,n:'Thu hồi bí kíp thất lạc',task:{kind:'collect',map:1,mi:1,n:12,item:'Trang bí kíp'},
  a:'Bí kíp của bổn môn bị xé rời, rơi vào tay bọn {mon} ở Phượng Tường. Thu hồi {n} {item}.',b:'Bí kíp đã đủ trang. {E} dặn ngươi chăm chỉ tu luyện.'},
 {lv:80,n:'Tà phái Nhạn Đãng',task:{kind:'boss',map:195},
  a:'{boss} chiếm cứ Nhạn Đãng sơn, tự xưng tà phái. Hãy thay sư môn dẹp loạn.',b:'Nhạn Đãng sơn đã sạch bóng tà phái. Ngươi đủ tư cách xuất sư.'},
 {lv:90,n:'Xuất sư',task:{kind:'boss',map:3},
  a:'Thử thách cuối cùng: hạ {boss} ở Kiếm Các Tây Bắc. Vượt qua thì ngươi chính thức xuất sư, hành tẩu giang hồ.',b:'Từ nay ngươi là cao thủ xuất sư của {F}. Hãy giữ gìn danh tiếng sư môn!'}];

/* ---------- Cốt truyện chính tuyến ---------- */
const CT=[
 {lv:1,t:'Sơ nhập giang hồ',from:[53,'Long Ngũ'],task:{kind:'kill',map:53,mi:0,n:20},to:[53,'Long Ngũ'],
  a:'Giang hồ gần đây không yên. Bọn {mon} quanh Ba Lăng huyện ngày càng hung hăng. Ngươi thử ra tay hạ {n} con xem bản lĩnh thế nào.',b:'Khá lắm! Ta có việc quan trọng hơn muốn nhờ ngươi.'},
 {lv:15,t:'Bóng đen ở Dược Vương Cốc',from:[53,'Long Ngũ'],task:{kind:'boss',map:140},to:[53,'Ngô Thần Y'],
  a:'Có kẻ mặc áo đen lảng vảng ở Dược Vương Cốc, cướp dược liệu của Ngô Thần Y. Hạ {boss} rồi báo cho Ngô Thần Y.',b:'Đa tạ thiếu hiệp! Trên người tên cầm đầu có một mảnh lệnh bài khắc chữ lạ... Ngươi mang tới Giang Tân thôn hỏi La tiên sinh xem.'},
 {lv:29,t:'Mảnh lệnh bài',from:[53,'Ngô Thần Y'],task:{kind:'talk'},to:[20,'La tiên sinh'],
  a:'La tiên sinh ở Giang Tân thôn học rộng biết nhiều. Ngươi mang mảnh lệnh bài tới hỏi ông ấy.',b:'Lệnh bài này... là ám hiệu của Hắc Y Đường! Chúng đang tìm Võ Lâm Mật Lệnh.'},
 {lv:30,t:'Thủy tặc Giang Tân',from:[20,'La tiên sinh'],task:{kind:'kill',map:20,mi:0,n:40},to:[20,'Ngô lão gia'],
  a:'Hắc Y Đường mua chuộc bọn {mon} ở Giang Tân thôn làm tai mắt. Hạ {n} tên rồi gặp Ngô lão gia.',b:'Ngô lão gia: Thật may có thiếu hiệp. Ta nghe nói Hoa Sơn cũng có người của chúng.'},
 {lv:44,t:'Kiếm khách Hoa Sơn',from:[20,'Ngô lão gia'],task:{kind:'boss',map:2},to:[2,'Kim Sơn chưởng môn nhân'],
  a:'{boss} trên Hoa Sơn đã quy thuận Hắc Y Đường. Hãy lên núi hạ hắn và báo cho Kim Sơn chưởng môn nhân.',b:'Kim Sơn chưởng môn nhân: Võ Lâm Mật Lệnh vốn được cất ở Phượng Tường. Ngươi mau tới đó.'},
 {lv:59,t:'Đường tới Phượng Tường',from:[2,'Kim Sơn chưởng môn nhân'],task:{kind:'talk'},to:[1,'Lễ Quan'],
  a:'Mang thư tay của ta tới Lễ Quan ở Phượng Tường, ông ấy biết chỗ cất Mật Lệnh.',b:'Lễ Quan: Muộn rồi... Nha môn vừa báo có kẻ trộm đột nhập.'},
 {lv:60,t:'Nha môn cầu viện',from:[1,'Lễ Quan'],task:{kind:'kill',map:1,mi:0,n:50},to:[1,'Thái đại thúc'],
  a:'Bọn {mon} đang yểm trợ cho kẻ trộm rút khỏi Phượng Tường. Hạ {n} tên rồi tìm Thái đại thúc, người đã thấy chúng.',b:'Thái đại thúc: Ta thấy chúng chạy về phía Nhạn Đãng sơn!'},
 {lv:74,t:'Truy đuổi tới Nhạn Đãng',from:[1,'Thái đại thúc'],task:{kind:'boss',map:195},to:[1,'Dương thư sinh'],
  a:'Đuổi theo tới Nhạn Đãng sơn, hạ {boss}. Dương thư sinh có thể đọc được thư từ trên người hắn.',b:'Dương thư sinh: Thư viết rằng Mật Lệnh đã được chuyển tới Vĩnh Lạc trấn.'},
 {lv:103,t:'Vĩnh Lạc trấn',from:[1,'Dương thư sinh'],task:{kind:'talk'},to:[99,'Âu Dương'],
  a:'Âu Dương ở Vĩnh Lạc trấn là bạn cũ của ta. Ngươi tới đó nhờ ông ấy giúp.',b:'Âu Dương: Hắc Y Đường có một cứ điểm ở Kiếm Các.'},
 {lv:104,t:'Cứ điểm Kiếm Các',from:[99,'Âu Dương'],task:{kind:'boss',map:3},to:[99,'Trình Vô Tâm'],
  a:'Phá cứ điểm ở Kiếm Các Tây Bắc, hạ {boss}. Trình Vô Tâm sẽ tiếp ứng ngươi.',b:'Trình Vô Tâm: Trong cứ điểm có bản đồ dẫn tới Tần Lăng.'},
 {lv:118,t:'Mộ cổ Tần Lăng',from:[99,'Trình Vô Tâm'],task:{kind:'kill',map:7,mi:0,n:60},to:[99,'Hoàng thúc'],
  a:'Hắc Y Đường đang đào bới Tần Lăng. Hạ {n} {mon} để cản đường chúng, rồi báo với Hoàng thúc.',b:'Hoàng thúc: Chúng đã rút về phía nam, tới Chu Tiên trấn.'},
 {lv:176,t:'Chu Tiên trấn',from:[99,'Hoàng thúc'],task:{kind:'talk'},to:[100,'Võ sư'],
  a:'Tới Chu Tiên trấn gặp Võ sư, người canh giữ trấn.',b:'Võ sư: Có một toán người lạ vừa lên Vũ Lăng sơn.'},
 {lv:177,t:'Vũ Lăng sơn',from:[100,'Võ sư'],task:{kind:'boss',map:70},to:[100,'A Mao'],
  a:'Lên Vũ Lăng sơn hạ {boss}, kẻ cầm đầu toán người lạ. A Mao sẽ chờ ngươi ở trấn.',b:'A Mao: Huynh thật giỏi! Võ Lâm Minh ở Thành Đô đang tìm người như huynh.'},
 {lv:206,t:'Võ Lâm Minh',from:[100,'A Mao'],task:{kind:'talk'},to:[11,'Truyền nhân Võ lâm minh'],
  a:'Tới Thành Đô gặp Truyền nhân Võ lâm minh, kể hết những gì đã thấy.',b:'Truyền nhân Võ lâm minh: Võ Lâm Minh cần ngươi điều tra Kiếm Các Trung Nguyên.'},
 {lv:207,t:'Kiếm Các Trung Nguyên',from:[11,'Truyền nhân Võ lâm minh'],task:{kind:'boss',map:43},to:[11,'Thạch Triết'],
  a:'Hạ {boss} ở Kiếm Các Trung Nguyên rồi báo với Thạch Triết.',b:'Thạch Triết: Tin mật cho biết Hắc Y Đường luyện binh ở La Tiêu sơn.'},
 {lv:235,t:'Binh mã La Tiêu',from:[11,'Thạch Triết'],task:{kind:'kill',map:179,mi:0,n:60},to:[11,'Trâu Trường Cửu'],
  a:'Phá trại luyện binh ở La Tiêu sơn, hạ {n} {mon}. Trâu Trường Cửu sẽ ghi công cho ngươi.',b:'Trâu Trường Cửu: Một tên bị bắt khai rằng thủ lĩnh trốn về Nam Nhạc trấn.'},
 {lv:294,t:'Nam Nhạc trấn',from:[11,'Trâu Trường Cửu'],task:{kind:'talk'},to:[54,'Triệu Bách Niên'],
  a:'Tới Nam Nhạc trấn tìm Triệu Bách Niên, người nắm rõ địa thế vùng này.',b:'Triệu Bách Niên: Thủ lĩnh ẩn trong Phục Ngưu Sơn.'},
 {lv:295,t:'Phục Ngưu Sơn',from:[54,'Triệu Bách Niên'],task:{kind:'boss',map:90},to:[54,'Điền thái bà'],
  a:'Lên Phục Ngưu Sơn Đông hạ {boss}. Điền thái bà sẽ lo thuốc men cho ngươi.',b:'Điền thái bà: Trên người hắn có thư gửi tới Tương Dương...'},
 {lv:368,t:'Thư gửi Tương Dương',from:[54,'Điền thái bà'],task:{kind:'talk'},to:[78,'Truyền nhân Võ lâm minh'],
  a:'Mang lá thư tới Truyền nhân Võ lâm minh ở Tương Dương.',b:'Truyền nhân Võ lâm minh: Đây là ám lệnh gửi phân đà Thanh Thành sơn!'},
 {lv:382,t:'Phân đà Thanh Thành',from:[78,'Truyền nhân Võ lâm minh'],task:{kind:'boss',map:21},to:[78,'Đoàn tú tài'],
  a:'Đánh tan phân đà Thanh Thành sơn, hạ {boss}. Đoàn tú tài sẽ chép lại chiến công.',b:'Đoàn tú tài: Phân đà còn liên lạc với một toán ở Hoàng Hà Nguyên Đầu.'},
 {lv:426,t:'Sóng dữ Hoàng Hà',from:[78,'Đoàn tú tài'],task:{kind:'kill',map:122,mi:0,n:70},to:[78,'Giả thần toán'],
  a:'Hạ {n} {mon} ở Hoàng Hà Nguyên Đầu rồi hỏi Giả thần toán bước tiếp theo.',b:'Giả thần toán: Quẻ báo rằng chìa khóa nằm ở Long Môn trấn.'},
 {lv:471,t:'Long Môn trấn',from:[78,'Giả thần toán'],task:{kind:'talk'},to:[121,'Thượng Quan Thu'],
  a:'Tới Long Môn trấn gặp Thượng Quan Thu.',b:'Thượng Quan Thu: Hắc Y Đường giấu nửa Mật Lệnh ở Điểm Thương sơn.'},
 {lv:472,t:'Điểm Thương sơn',from:[121,'Thượng Quan Thu'],task:{kind:'boss',map:167},to:[121,'Trình Đại Vi'],
  a:'Lên Điểm Thương sơn hạ {boss}, đoạt lại nửa Mật Lệnh, rồi giao cho Trình Đại Vi.',b:'Trình Đại Vi: Nửa còn lại đang ở Dương Châu.'},
 {lv:515,t:'Dương Châu',from:[121,'Trình Đại Vi'],task:{kind:'talk'},to:[80,'Nhậm Thiên Nhai'],
  a:'Tới Dương Châu gặp Nhậm Thiên Nhai.',b:'Nhậm Thiên Nhai: Nửa Mật Lệnh bị đưa ra Thanh Loa đảo.'},
 {lv:529,t:'Thanh Loa đảo',from:[80,'Nhậm Thiên Nhai'],task:{kind:'boss',map:68},to:[80,'Túy Bán Tiên'],
  a:'Ra Thanh Loa đảo hạ {boss}, rồi về gặp Túy Bán Tiên.',b:'Túy Bán Tiên: Mật Lệnh đã đủ hai nửa, nhưng chủ mưu vẫn chưa lộ mặt.'},
 {lv:574,t:'Thạch Cổ trấn',from:[80,'Túy Bán Tiên'],task:{kind:'talk'},to:[153,'Liễu Diệp Nhi'],
  a:'Liễu Diệp Nhi ở Thạch Cổ trấn từng thấy chủ mưu. Hãy tới hỏi.',b:'Liễu Diệp Nhi: Hắn mang quân ra Mạc Bắc!'},
 {lv:588,t:'Thảo nguyên Mạc Bắc',from:[153,'Liễu Diệp Nhi'],task:{kind:'kill',map:341,mi:0,n:80},to:[153,'Thẩm gia'],
  a:'Chặn đường quân Hắc Y ở Mạc Bắc Thảo Nguyên, hạ {n} {mon}. Thẩm gia sẽ tiếp tế cho ngươi.',b:'Thẩm gia: Chủ mưu đã trốn về Đại Lý.'},
 {lv:647,t:'Đại Lý',from:[153,'Thẩm gia'],task:{kind:'talk'},to:[162,'Truyền nhân Võ lâm minh'],
  a:'Tới Đại Lý báo tin cho Truyền nhân Võ lâm minh.',b:'Truyền nhân Võ lâm minh: Võ Lâm Minh đã bao vây Trường Bạch sơn.'},
 {lv:662,t:'Chân núi Trường Bạch',from:[162,'Truyền nhân Võ lâm minh'],task:{kind:'boss',map:320},to:[162,'Đao Liên Anh'],
  a:'Hạ {boss} ở Chân núi Trường Bạch rồi về báo với Đao Liên Anh.',b:'Đao Liên Anh: Chủ mưu lại thoát, hướng về Long Tuyền thôn.'},
 {lv:721,t:'Long Tuyền thôn',from:[162,'Đao Liên Anh'],task:{kind:'talk'},to:[174,'Thích Doãn Chân'],
  a:'Tới Long Tuyền thôn gặp Thích Doãn Chân.',b:'Thích Doãn Chân: Hắn ẩn trong sa mạc phía tây.'},
 {lv:735,t:'Sa mạc phía tây',from:[174,'Thích Doãn Chân'],task:{kind:'boss',map:226},to:[174,'Chung Ly'],
  a:'Vào Sa Mạc 2 hạ {boss}, rồi tìm Chung Ly.',b:'Chung Ly: Tên chủ mưu tự xưng Hắc Y Đường chủ, hẹn quyết chiến ở Tây Sơn thôn.'},
 {lv:868,t:'Tây Sơn thôn',from:[174,'Chung Ly'],task:{kind:'talk'},to:[175,'Tĩnh Sư'],
  a:'Tới Tây Sơn thôn gặp Tĩnh Sư chuẩn bị quyết chiến.',b:'Tĩnh Sư: Đường chủ phục binh ở Phong Lăng độ.'},
 {lv:882,t:'Phong Lăng độ',from:[175,'Tĩnh Sư'],task:{kind:'boss',map:336},to:[175,'Giáo luyện Trần Lộ Sanh'],
  a:'Phá phục binh ở Phong Lăng độ, hạ {boss}.',b:'Trần Lộ Sanh: Đường chủ bỏ chạy lên Thiên Long tự cầu che chở.'},
 {lv:956,t:'Thiên Long tự',from:[175,'Giáo luyện Trần Lộ Sanh'],task:{kind:'talk'},to:[332,'Si Tăng'],
  a:'Tới Thiên Long tự gặp Si Tăng.',b:'Si Tăng: A di đà Phật... Đường chủ đã lên Hoa Sơn phái, nơi luận kiếm.'},
 {lv:985,t:'Hoa Sơn luận kiếm',from:[332,'Si Tăng'],task:{kind:'boss',map:333},to:[332,'Si Tăng'],
  a:'Trận chiến cuối cùng: lên Hoa Sơn phái hạ {boss}, kết thúc Hắc Y Đường.',b:'Si Tăng: Võ Lâm Mật Lệnh trở về Võ Lâm Minh. Giang hồ nhờ ngươi mà yên ổn. Thiện tai!'}];

/* ---------- tiện ích ---------- */
const st=()=>{const z=B.Z();const s=z.q627||(z.q627={});s.yt=s.yt||{q:null,chain:0,best:0};s.mp=s.mp||{tier:0,st:0,q:null};s.ct=s.ct||{ch:0,st:0,q:null};return s};
const esc=s=>B.esc(String(s));
const idxOf=id=>B.nt.findIndex(e=>e&&e.id===id);
const mapOf=id=>B.nt[idxOf(id)];
const mapName=id=>(mapOf(id)||{}).n||('bản đồ '+id);
const stageOf=id=>idxOf(id)*B.ot+1;
const reach=id=>{const i=idxOf(id);return i>=0&&i*B.ot+1<=B.open()};
const monName=t=>(B.T[t]&&B.T[t].n)||'quái';
const bossOf=id=>{const m=mapOf(id);return m?m.boss:null};
const monOf=(id,mi)=>{const m=mapOf(id);if(!m)return null;const l=(m.m||[]).filter(t=>B.T[t]);return l.length?l[Math.min(mi||0,l.length-1)]:null};
const fill=(s,o)=>String(s||'').replace(/\{(\w+)\}/g,(x,k)=>o[k]!=null?o[k]:x);
const fac=()=>B.I&&B.I.fac;
const lvl=()=>(B.I&&B.I.lvl)||1;
let ver=0;const bump=()=>{ver++;try{B.L()}catch(e){}};

function build(task){
  const q={kind:task.kind,n:task.n||1,have:0};
  if(task.kind==='kill'||task.kind==='collect'){q.map=task.map;q.tid=task.tid!=null?task.tid:monOf(task.map,task.mi);if(task.kind==='collect')q.item=task.item}
  if(task.kind==='boss'){q.map=task.map;q.tid=bossOf(task.map);q.n=1}
  if(task.kind==='talk'){q.npc=task.npc}
  return q;
}
function words(q){return{n:q.n,mon:esc(monName(q.tid)),boss:esc(monName(q.tid)),item:esc(q.item||''),map:esc(mapName(q.map))}}
function goal(q){
  if(!q)return'';
  const w=words(q);
  if(q.kind==='kill')return`Hạ ${w.n} ${w.mon} ở ${w.map} (${Math.min(q.have,q.n)}/${q.n})`;
  if(q.kind==='boss')return`Hạ trùm ${w.boss} ở ${w.map} (${Math.min(q.have,q.n)}/${q.n})`;
  if(q.kind==='collect')return`Thu thập ${w.n} ${w.item} từ ${w.mon} ở ${w.map} (${Math.min(q.have,q.n)}/${q.n})`;
  if(q.kind==='talk')return`Gặp ${esc(q.npc[1])} ở ${esc(mapName(q.npc[0]))}`;
  if(q.kind==='equip')return`Nộp ${q.n} món trang bị Xanh trở lên (không phải đồ bộ, chưa mặc)`;
  if(q.kind==='gold')return`Nộp ${B.fmt(q.gold)} lượng`;
  return'';
}
const met=q=>q&&(q.kind==='equip'||q.kind==='gold'||q.kind==='talk'?!!q.done:q.have>=q.n);

/* ---------- NPC sư môn ---------- */
function recruiterTitle(){return fac()?'Chiêu mộ '+FAC[fac()]:''}
function masters(){
  const t=recruiterTitle();const l=B.npcs().filter(n=>n.t===t&&reach(n.m)).sort((a,b)=>idxOf(a.m)-idxOf(b.m));
  return l.length?l.map(n=>[n.m,n.n]):[HUB];
}
const isMaster=(m,name,title)=>{const t=recruiterTitle();if(t&&title===t)return true;const l=masters();return l.length===1&&l[0][0]===m&&l[0][1]===name};

/* ---------- Dã Tẩu ---------- */
function genYt(){
  const L=lvl(),open=[];for(let i=0;i<B.nt.length;i++){const e=B.nt[i];if(e&&i*B.ot+1<=B.open())open.push(e)}
  const pool=open.slice(-4);const mp=pool[Math.floor(Math.random()*pool.length)]||B.nt[0];
  const r=Math.random();let q;
  if(r<.3)q=build({kind:'kill',map:mp.id,mi:Math.floor(Math.random()*4),n:30+Math.floor(Math.random()*31)});
  else if(r<.45)q=build({kind:'boss',map:mp.id});
  else if(r<.65)q=build({kind:'collect',map:mp.id,mi:Math.floor(Math.random()*4),n:8+Math.floor(Math.random()*8),item:ITEMS[Math.floor(Math.random()*ITEMS.length)]});
  else if(r<.8){const cand=B.npcs().filter(n=>reach(n.m)&&n.n!=='Dã Tẩu'&&n.n!=='Rương chứa đồ'&&!/^Con bạc|Khách trọ|Quan sai|Tay chân/.test(n.n));const c=cand[Math.floor(Math.random()*cand.length)];q=c?build({kind:'talk',npc:[c.m,c.n]}):build({kind:'kill',map:mp.id,mi:0,n:40})}
  else if(r<.9){q={kind:'equip',n:2,have:0}}
  else{q={kind:'gold',n:1,have:0,gold:Math.round(1500*(1+L/10))}}
  return q;
}
function ytReward(){const s=st().yt,i=(B.Z().yt&&B.Z().yt.i)||0;const rw={pts:1,fd:5+Math.floor(i/5),xpp:.1};let extra=null;
  if(s.chain>0&&s.chain%50===0)extra={fd:50,gold:5000,xpp:1};else if(s.chain>0&&s.chain%10===0)extra={fd:20,gold:1500,xpp:.3};
  return[rw,extra]}
function ytFinish(){
  const s=st().yt;const z=B.Z();z.yt=z.yt||{i:0,have:0,done:!1,lvl:lvl()};z.yt.i=(z.yt.i||0)+1;s.chain++;s.best=Math.max(s.best,s.chain);s.q=null;
  const[rw,ex]=ytReward();B.zv(rw,`Dã Tẩu · lần ${z.yt.i}`);ex&&B.zv(ex,`Dã Tẩu · chuỗi ${s.chain}`);
  B.K(`Hoàn thành nhiệm vụ Dã Tẩu (chuỗi ${s.chain})`);bump();
}

/* ---------- tiến độ khi hạ quái ---------- */
function active(){const s=st(),a=[];s.yt.q&&a.push(['yt',s.yt.q]);s.mp.st===1&&s.mp.q&&a.push(['mp',s.mp.q]);s.ct.st===1&&s.ct.q&&a.push(['ct',s.ct.q]);return a}
function progress(key,q){
  if(q.have<q.n)return;const s=st();
  if(key==='mp')s.mp.st=2;if(key==='ct')s.ct.st=2;
  const back=key==='yt'?'Dã Tẩu':key==='mp'?masters()[0][1]:CT[s.ct.ch].to[1];
  B.K(`Đã xong mục tiêu, hãy về gặp ${back}`);B.G(`📜 Đã xong: ${goal(q)} — về gặp <b>${esc(back)}</b>.`);
  autoRun(key,900);
}
/* v636: Dã Tẩu tự chạy — nhận nhiệm vụ xong tự đi tới nơi làm, xong mục tiêu tự quay về Dã Tẩu */
/* v638: cũng tự chạy cho nhiệm vụ sư môn và cốt truyện (chính tuyến) */
const autoT={};const NAME={yt:'Dã Tẩu',mp:'sư môn',ct:'chính tuyến'};
function autoRun(key,ms){clearTimeout(autoT[key]);autoT[key]=setTimeout(()=>{try{const s=st();let q=null;if(key==='yt'){q=s.yt.q;if(!q||q.done)return;if(!met(q)&&(q.kind==='equip'||q.kind==='gold'))return}else if(key==='mp'){if(s.mp.tier>=MP.length||(s.mp.st!==1&&s.mp.st!==2))return;q=s.mp.q}else if(key==='ct'){if(s.ct.ch>=CT.length||(s.ct.st!==1&&s.ct.st!==2))return;q=s.ct.q}if(B.busy())return;const t=target(key);if(!t)return;if(t.map&&!B.j.town&&(B.cur()||{}).id===t.map)return;if(t.npc&&B.mapId()===t.npc[0]&&pending&&pending.name===t.npc[1])return;B.G(`📜 Tự động đi làm nhiệm vụ ${NAME[key]}: ${q&&!met(q)?goal(q):'về báo cáo'}`);go(key)}catch(e){}},ms)}
/* v638: đang mở hội thoại nhiệm vụ với NPC thì không auto đánh quái; tắt hội thoại mới đánh lại */
function pause(){if(!B||B.j.town)return false;const m=document.getElementById('modal');return!!(m&&!m.classList.contains('hidden')&&m.querySelector('#mBody .q627opts'))}
function kill(e){
  if(!B||!fac()||!e||e.isPlayer||B.j.town)return;
  const mid=(B.cur()||{}).id;let ch=false;
  for(const[key,q]of active()){
    if(q.map!==mid||q.have>=q.n)continue;
    if(q.kind==='kill'&&e.tid===q.tid){q.have++;ch=true;progress(key,q)}
    else if(q.kind==='boss'&&(e.tid===q.tid||e.cls==='boss')){q.have++;ch=true;progress(key,q)}
    else if(q.kind==='collect'&&e.tid===q.tid&&Math.random()<.4){q.have++;ch=true;try{B.rf(e.x,e.y-60,`+1 ${q.item}`,'#ffd34d')}catch(x){}progress(key,q)}
  }
  if(ch){ver++;saveSoon()}
}
let saveT=0;function saveSoon(){clearTimeout(saveT);saveT=setTimeout(()=>{try{B.L()}catch(e){}},1500)}

function hold(){if(!B||B.j.town)return false;const mid=(B.cur()||{}).id;return active().some(([,q])=>q.map===mid&&q.have<q.n&&(q.kind==='kill'||q.kind==='boss'||q.kind==='collect'))}
/* ---------- hội thoại ---------- */
const GREET=['Thiếu hiệp đi đường cẩn thận.','Dạo này giang hồ không được yên ổn.','Có việc gì không, khách quan?','Trời hôm nay đẹp thật.','Nghe nói Hắc Y Đường đang hoạt động ráo riết.'];
function opts(m,name,title){
  const s=st(),o=[];if(!fac())return o;
  // giao thư / gặp người
  for(const[key,q]of active())if(q.kind==='talk'&&q.npc&&q.npc[0]===m&&q.npc[1]===name&&!q.done)o.push(['Truyền lời / giao thư',()=>talk(m,name,title,talkDone(key))]);
  // Dã Tẩu
  if(name==='Dã Tẩu'){
    const q=s.yt.q;
    if(!q)o.push(['Nhận nhiệm vụ Dã Tẩu',()=>{s.yt.q=genYt();bump();talk(m,name,title,`Dã Tẩu: Có việc cho ngươi đây — ${goal(s.yt.q)}.`);autoRun('yt',1400)}]);
    else{
      if(q.kind==='equip'&&!q.done)o.push(['Nộp trang bị',()=>{const l=B.equips().slice(0,q.n);if(l.length<q.n){B.K('Chưa đủ trang bị phù hợp');return}B.take(l);q.done=true;ytFinish();talk(m,name,title,'Dã Tẩu: Đồ tốt đấy. Đây là phần thưởng của ngươi.')}]);
      if(q.kind==='gold'&&!q.done)o.push([`Nộp ${B.fmt(q.gold)} lượng`,()=>{if(B.I.gold<q.gold){B.K('Không đủ ngân lượng');return}B.I.gold-=q.gold;q.done=true;ytFinish();talk(m,name,title,'Dã Tẩu: Tốt, tốt. Cầm lấy phần thưởng.')}]);
      if(met(q)&&q.kind!=='equip'&&q.kind!=='gold')o.push(['Hoàn thành nhiệm vụ',()=>{ytFinish();talk(m,name,title,'Dã Tẩu: Làm tốt lắm! Muốn nhận việc nữa thì cứ nói.')}]);
      o.push(['Hủy nhiệm vụ (mất chuỗi)',()=>{s.yt.q=null;s.yt.chain=0;bump();talk(m,name,title,'Dã Tẩu: Không làm được thì thôi, chuỗi nhiệm vụ của ngươi bắt đầu lại từ đầu.')}]);
    }
  }
  // sư môn
  if(isMaster(m,name,title)&&s.mp.tier<MP.length){
    const T=MP[s.mp.tier],ctx={F:esc(FAC[fac()]),E:ELDER[fac()]};
    if(s.mp.st===0&&lvl()>=T.lv)o.push([`Sư môn: ${T.n} (cấp ${T.lv})`,()=>{s.mp.q=build(T.task);s.mp.st=1;bump();talk(m,name,title,fill(T.a,{...ctx,...words(s.mp.q)}));autoRun('mp',1600)}]);
    if(s.mp.st===2)o.push([`Báo cáo sư môn: ${T.n}`,()=>{const k=s.mp.tier;B.zv({xpp:.5,gold:300+k*200,fd:10+k*2},`Sư môn · ${T.n}`);s.mp.tier++;s.mp.st=0;s.mp.q=null;bump();B.K(`Hoàn thành nhiệm vụ sư môn: ${T.n}`);talk(m,name,title,fill(T.b,ctx))}]);
  }
  // cốt truyện
  if(s.ct.ch<CT.length){
    const C=CT[s.ct.ch];
    if(s.ct.st===0&&C.from[0]===m&&C.from[1]===name&&lvl()>=C.lv)o.push([`Cốt truyện ${s.ct.ch+1}: ${C.t}`,()=>{s.ct.q=build(C.task.kind==='talk'?{kind:'talk',npc:C.to}:C.task);s.ct.st=1;bump();talk(m,name,title,fill(C.a,words(s.ct.q)));autoRun('ct',1600)}]);
    if(s.ct.st===2&&C.to[0]===m&&C.to[1]===name)o.push([`Báo cáo: ${C.t}`,()=>ctFinish(m,name,title)]);
  }
  return o;
}
function ctFinish(m,name,title){const s=st(),C=CT[s.ct.ch];B.zv({xpp:.3,gold:400+s.ct.ch*60,fd:8},`Cốt truyện · ${C.t}`);s.ct.ch++;s.ct.st=0;s.ct.q=null;bump();B.K(`Hoàn thành chương: ${C.t}`);m!=null&&talk(m,name,title,C.b);return C.b}
function talkDone(key){
  const s=st();
  if(key==='yt'){const n=s.yt.q.npc[1];s.yt.q.done=true;ytFinish();return`${n}: Thư của Dã Tẩu à? Đa tạ thiếu hiệp. (Đã hoàn thành nhiệm vụ Dã Tẩu)`}
  if(key==='mp'){s.mp.q.done=true;s.mp.st=2;bump();autoRun('mp',1800);B.K('Đã giao thư, hãy về báo cáo sư môn');return'Thư đã tới tay. Thiếu hiệp hãy về báo cáo sư môn.'}
  if(key==='ct'){const C=CT[s.ct.ch];s.ct.q.done=true;if(C.task.kind==='talk')return ctFinish(null);s.ct.st=2;bump();autoRun('ct',1800);return''}
  return'';
}
function talk(m,name,title,text){
  const o=opts(m,name,title);
  const line=text||(o.length?'':GREET[(name.length+m)%GREET.length]);
  const html=`<h3>${esc(name)}${title?` <small>${esc(title)}</small>`:''}</h3><p class="desc">${line||'Thiếu hiệp cần gì?'}</p>`+
   `<div class="q627opts">${o.map((x,i)=>`<button class="btn" data-q627="${i}">${esc(x[0])}</button>`).join('')}<button class="btn" data-q627="x">Rời đi</button></div>`;
  B.q(html,()=>{document.querySelectorAll('#mBody [data-q627]').forEach(b=>b.onclick=()=>{const k=b.dataset.q627;if(k==='x'){B.close();return}const f=o[+k];f&&f[1]()})});
  ver++;
}
function npcAt(wx,wy){
  const l=(B.j.aiPlayers||[]).filter(a=>a.npc);let best=null,bd=1e9;
  for(const a of l){const dx=Math.abs(wx-a.x),top=a.y-95;if(dx>30||wy<top||wy>a.y+14)continue;const d=dx+Math.abs(wy-(a.y-40))*.5;if(d<bd){bd=d;best=a}}
  return best;
}
function click(wx,wy){
  if(!B||!fac())return false;
  const a=npcAt(wx,wy);if(!a)return false;
  talk(B.mapId(),a.name,a.title||'');return true;
}

/* ---------- chỉ đường ---------- */
let pending=null;
function goNpc(m,name){
  if(B.busy()){B.K('Hãy rời hoạt động hiện tại trước');return}
  const here=B.mapId()===m;
  if(!here){if(!reach(m)){B.K(`Chưa đủ cấp để tới ${mapName(m)}`);return}B.go(stageOf(m))}
  pending={m,name,t:performance.now()};B.close();
}
function goMap(m){
  if(B.busy()){B.K('Hãy rời hoạt động hiện tại trước');return}
  if(!B.j.town&&(B.cur()||{}).id===m){B.close();return}
  if(!reach(m)){B.K(`Chưa đủ cấp để tới ${mapName(m)}`);return}
  B.go(stageOf(m));B.close();
}
function target(key){
  const s=st();
  if(key==='yt'){const q=s.yt.q;if(!q||met(q)||q.kind==='equip'||q.kind==='gold')return{npc:nearestYt()};if(q.kind==='talk')return{npc:q.npc};return{map:q.map}}
  if(key==='mp'){if(s.mp.tier>=MP.length)return null;if(s.mp.st!==1)return{npc:masters()[0]};const q=s.mp.q;return q.kind==='talk'?{npc:q.npc}:{map:q.map}}
  if(key==='ct'){if(s.ct.ch>=CT.length)return null;const C=CT[s.ct.ch];if(s.ct.st===0)return{npc:C.from};if(s.ct.st===2)return{npc:C.to};const q=s.ct.q;return q.kind==='talk'?{npc:q.npc}:{map:q.map}}
}
function nearestYt(){const l=B.npcs().filter(n=>n.n==='Dã Tẩu'&&reach(n.m));const here=l.find(n=>n.m===B.mapId());return here?[here.m,here.n]:l.length?[l[l.length-1].m,'Dã Tẩu']:HUB}
function go(key){const t=target(key);if(!t)return;t.npc?goNpc(t.npc[0],t.npc[1]):goMap(t.map)}
function tick(){
  if(!B||!pending)return;
  if(performance.now()-pending.t>180000){pending=null;return}
  if(B.mapId()!==pending.m)return;
  const a=(B.j.aiPlayers||[]).find(x=>x.npc&&x.name===pending.name);if(!a)return;
  const N=B.N,d=Math.hypot(a.x-N.x,a.y-N.y);
  if(d<=70||(pending.fail||0)>120&&d<=180){const p=pending;pending=null;B.X.target=null;talk(p.m,a.name,a.title||'');return}
  if(pending.px!=null&&Math.hypot(N.x-pending.px,N.y-pending.py)>3&&(pending.fail||0)<=240)pending.fail=0;pending.px=N.x;pending.py=N.y;
  if(pending.fail>240&&(!pending.walk||performance.now()-pending.walk>1500)){pending.walk=performance.now();B.walk(a.x,a.y+20)}
}
/* v636: ưu tiên tìm đường — khi đang đi tới NPC nhiệm vụ, nhân vật đi theo đường A* và không dừng lại đánh quái */
function travel(){if(!B||!pending||B.busy()||pending.fail>240)return null;if(B.mapId()!==pending.m)return null;const a=(B.j.aiPlayers||[]).find(x=>x.npc&&x.name===pending.name);if(!a)return null;const N=B.N;if(Math.hypot(a.x-N.x,a.y-N.y)<=60)return null;return{x:a.x,y:a.y+20}}
function travelStop(){if(pending){pending=null;B.K('Đã dừng tự động đi tới NPC')}}
function travelFail(){pending&&(pending.fail=(pending.fail||0)+1)}
function pref(list){if(!B||B.j.town||!list||!list.length)return null;const mid=(B.cur()||{}).id;const qs=active().map(x=>x[1]).filter(q=>q.map===mid&&q.have<q.n&&(q.kind==='kill'||q.kind==='collect'||q.kind==='boss'));if(!qs.length)return null;return list.filter(e=>qs.some(q=>e.tid===q.tid||q.kind==='boss'&&e.cls==='boss'))}

/* ---------- sổ nhiệm vụ / theo dõi ---------- */
function lines(){
  const s=st(),out=[];if(!fac())return out;
  const yq=s.yt.q;
  out.push(['yt','Dã Tẩu',yq?(met(yq)?'Về gặp Dã Tẩu nhận thưởng':goal(yq)):'Gặp Dã Tẩu để nhận nhiệm vụ',`Chuỗi ${s.yt.chain} · cao nhất ${s.yt.best}`]);
  if(s.mp.tier<MP.length){const T=MP[s.mp.tier];out.push(['mp',`Sư môn: ${T.n}`,lvl()<T.lv?`Cần cấp ${T.lv}`:s.mp.st===0?`Gặp ${masters()[0][1]} ở ${mapName(masters()[0][0])}`:s.mp.st===2?`Về báo cáo ${masters()[0][1]}`:goal(s.mp.q),`${s.mp.tier}/${MP.length}`])}
  else out.push(['mp','Sư môn','Đã xuất sư','9/9']);
  if(s.ct.ch<CT.length){const C=CT[s.ct.ch];out.push(['ct',`Chương ${s.ct.ch+1}: ${C.t}`,lvl()<C.lv&&s.ct.st===0?`Cần cấp ${C.lv}`:s.ct.st===0?`Gặp ${C.from[1]} ở ${mapName(C.from[0])}`:s.ct.st===2?`Về gặp ${C.to[1]} ở ${mapName(C.to[0])}`:goal(s.ct.q),`${s.ct.ch}/${CT.length}`])}
  else out.push(['ct','Cốt truyện','Đã hoàn thành',`${CT.length}/${CT.length}`]);
  return out;
}
function canGo(key){const s=st();if(key==='mp'&&(s.mp.tier>=MP.length||lvl()<MP[s.mp.tier].lv&&s.mp.st===0))return false;if(key==='ct'&&(s.ct.ch>=CT.length||lvl()<CT[s.ct.ch].lv&&s.ct.st===0))return false;return true}
function journal(){
  if(!B||!fac())return;
  const html=`<h3>Nhiệm vụ</h3><p class="desc">Bấm vào NPC để nói chuyện. Dã Tẩu đứng ở các thành thị; nhiệm vụ sư môn nhận ở sứ giả chiêu mộ của môn phái; cốt truyện bắt đầu từ Long Ngũ ở Ba Lăng huyện.</p>`+
   lines().map(([k,t,g,x])=>`<div class="qrow q627row"><span><b>${esc(t)}</b><small>${g}</small><small class="dim">${esc(x)}</small></span>${canGo(k)?`<button class="btn sm" data-q627go="${k}">Đi tới</button>`:''}</div>`).join('');
  B.q(html,()=>document.querySelectorAll('#mBody [data-q627go]').forEach(b=>b.onclick=()=>go(b.dataset.q627go)));
}
function badge(){
  if(!B||!fac())return'';const s=st();
  if(s.yt.q&&met(s.yt.q)||s.mp.st===2||s.ct.st===2)return'?';
  if(!s.yt.q||s.mp.st===0&&s.mp.tier<MP.length&&lvl()>=MP[s.mp.tier].lv||s.ct.st===0&&s.ct.ch<CT.length&&lvl()>=CT[s.ct.ch].lv)return'!';
  return'';
}
let trk=null,trkHtml='',collapsed=null;
function tracker(){
  if(!B)return;
  const show=!!fac()&&!B.j.tower&&!B.j.tyvo&&!B.j.tk&&!B.j.dg;
  if(!trk){trk=document.createElement('div');trk.id='q627trk';document.body.appendChild(trk);
    let v=null;try{v=localStorage.getItem('q627c')}catch(e){}collapsed=v==null?innerWidth<700:v==='1'
    trk.addEventListener('click',e=>{const g=e.target.closest('[data-q627go]');if(g){go(g.dataset.q627go);return}if(e.target.closest('.q627h')){collapsed=!collapsed;try{localStorage.setItem('q627c',collapsed?'1':'0')}catch(x){}trkHtml='';tracker()}})}
  trk.style.display=show?'':'none';if(!show)return;
  const h=`<div class="q627h" title="${collapsed?'Mở bảng nhiệm vụ':'Thu gọn bảng nhiệm vụ'}"><span>📜 Nhiệm vụ</span><button type="button" class="q627t" aria-label="${collapsed?'Mở':'Thu gọn'}">${collapsed?'+':'−'}</button></div>`+(collapsed?'':lines().map(([k,t,g])=>`<div class="q627l"${canGo(k)?` data-q627go="${k}" title="Đi tới"`:''}><b>${esc(t)}</b><span>${g}</span></div>`).join(''));
  if(h!==trkHtml){trkHtml=h;trk.innerHTML=h}
}
const MCOL={'!':'#ffd34d','?':'#7cf27c'};
function markOf(m,name,title){
  if(!fac())return'';const s=st();
  for(const[,q]of active())if(q.kind==='talk'&&q.npc&&q.npc[0]===m&&q.npc[1]===name&&!q.done)return'?';
  if(name==='Dã Tẩu')return s.yt.q?(met(s.yt.q)||s.yt.q.kind==='equip'||s.yt.q.kind==='gold'?'?':''):'!';
  if(isMaster(m,name,title)&&s.mp.tier<MP.length){if(s.mp.st===2)return'?';if(s.mp.st===0&&lvl()>=MP[s.mp.tier].lv)return'!'}
  if(s.ct.ch<CT.length){const C=CT[s.ct.ch];if(s.ct.st===2&&C.to[0]===m&&C.to[1]===name)return'?';if(s.ct.st===0&&C.from[0]===m&&C.from[1]===name&&lvl()>=C.lv)return'!'}
  return'';
}
let mk={k:'',map:new Map};
function mark(ctx,ai,y){
  if(!B)return;const m=B.mapId(),key=m+'|'+ver+'|'+lvl();
  if(mk.k!==key){mk={k:key,map:new Map}}
  let c=mk.map.get(ai.name+'|'+(ai.title||''));if(c===undefined){c=markOf(m,ai.name,ai.title||'');mk.map.set(ai.name+'|'+(ai.title||''),c)}
  if(!c)return;
  const t=performance.now()/300,yy=y-(ai.title?30:18)-Math.abs(Math.sin(t))*3;
  ctx.save();ctx.font='bold 20px serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#000';ctx.strokeText(c,ai.x,yy);ctx.fillStyle=MCOL[c];ctx.fillText(c,ai.x,yy);ctx.restore();
}
const css=`#q627trk{position:fixed;left:8px;top:132px;z-index:30;max-width:220px;font-size:11.5px;line-height:1.35;font-family:inherit;color:#e9dcb8;background:rgba(14,10,4,.62);border:1px solid #6b5a33;border-radius:6px;padding:4px 7px;pointer-events:auto;user-select:none}
body:has(#modal:not(.hidden)) #q627trk{display:none}
#q627trk .q627h{cursor:pointer;color:#ffd34d;font-weight:600;display:flex;align-items:center;justify-content:space-between;gap:8px}
#q627trk .q627t{flex:none;width:22px;height:20px;padding:0;border:1px solid #8a7440;border-radius:4px;background:#2a2010;color:#ffd34d;font:700 14px/18px sans-serif;cursor:pointer}#q627trk .q627t:hover{background:#3d2f15}
#q627trk .q627l{margin-top:3px;cursor:pointer}#q627trk .q627l b{display:block;color:#f3e4b5;font-weight:600}#q627trk .q627l span{color:#cfc3a0}
#q627trk .q627l:hover span{color:#fff}
.q627opts{display:flex;flex-direction:column;gap:6px;margin-top:10px}.q627opts .btn{text-align:left}
.q627row small{display:block}
@media (max-width:700px){#q627trk{top:190px;max-width:180px;font-size:10.5px;padding:3px 6px}}`;
function init(){
  B=window.VLI627b;if(!B){setTimeout(init,300);return}
  const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
  window.VLI627={kill,click,mark,journal,badge,go,hold,pause,autoRun,travel,travelStop,travelFail,pref,state:()=>st(),_MP:MP,_CT:CT,_talk:talk,_gen:genYt};
  setInterval(()=>{try{tick()}catch(e){}},150);
  setInterval(()=>{try{tracker()}catch(e){}},600);
}
init();
})();
