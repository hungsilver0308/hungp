// v459: town, village and sect maps from play.htz.vn inserted into the training chain; battlefield, siege and arena maps
// in a separate list (monsters at the player's level, no stage progress). Idempotent string patches of the game bundle.
const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'..'),file=path.join(root,'assets/game.hungp-v294.js');
let code=fs.readFileSync(file,'utf8');const RUN=require.main===module;
// v461: all 28 town/village/sect maps (index = position in the 38-map base chain they follow) and every Song-Jin battlefield,
// siege and arena map. Windows are centred on a gate between the built-up area and the open ground.
const ORDER=[[53,'Ba Lăng huyện'],[20,'Giang Tân thôn'],[1,'Phượng Tường'],[99,'Vĩnh Lạc trấn'],[13,'Nga My phái'],[100,'Chu Tiên trấn'],[11,'Thành Đô'],[45,'Thiên Nhẫn giáo'],[54,'Nam Nhạc trấn'],[59,'Thiên Vương bang'],[78,'Tương Dương'],[101,'Đạo Hương thôn'],[25,'Đường Môn'],[121,'Long Môn trấn'],[80,'Dương Châu'],[81,'Võ Đang phái'],[153,'Thạch Cổ trấn'],[103,'Thiếu Lâm phái'],[162,'Đại Lý phủ'],[131,'Côn Lôn phái'],[174,'Long Tuyền thôn'],[115,'Cái Bang'],[176,'Lâm An'],[154,'Thúy Yên môn'],[175,'Tây Sơn thôn'],[183,'Ngũ Độc giáo'],[332,'Thiên Long tự'],[333,'Hoa Sơn phái']];
const CHAIN461=ORDER.map(([id,n],k)=>[id,n,Math.round(k*37/27)]);
// v462: Ba Lăng huyện opens the chain (new characters start there, lowest monsters); the other 27 spread over the 38 base maps.
const CHAIN=ORDER.map(([id,n],k)=>[id,n,k?Math.round((k-1)*37/26):-1]);
const BASE38=[140,2,195,3,7,19,70,43,179,92,90,193,74,145,21,41,122,167,42,56,68,342,341,319,224,320,123,225,226,93,75,227,321,322,336,340,201,205];
const V4=(()=>{const l=BASE38.slice();for(const [id,,at] of CHAIN461.slice().sort((x,y)=>y[2]-x[2]))l.splice(at+1,0,id);return l})();
const FREE=[[377,'Tống Kim · Chiến trường cao cấp',56],[326,'Tống Kim · Bình nguyên',56],[329,'Tống Kim · Hà Tân',56],[344,'Tống Kim · Thành trấn',56],[347,'Tống Kim · Sơn cốc',56],[350,'Tống Kim · Thâm lâm',56],[353,'Tống Kim · Doanh trại',56],[384,'Tống Kim · Cầu ranh giới',56],[378,'Tống Kim · Xung phong',56],[580,'Tống Kim · Phong Hỏa Liên Thành',56],[221,'Công thành · Kiếm Môn Quan',21],[926,'Công thành · Thành Đô',21],[876,'Công thành · Cổ thành',92],[960,'Lôi đài Hoàng Thành Tư',2],[213,'Lôi đài Bang hội',41]];
const V3=[140,2,53,195,3,101,7,121,19,78,70,43,179,92,80,90,131,193,74,145,21,81,41,11,122,103,167,42,56,68,342,341,319,224,332,320,123,225,226,93,75,227,321,322,336,340,201,205];
function patch(a,b,tag){if(!RUN&&!code.includes(b))throw Error('v459 missing '+tag);if(code.includes(b))return;if(code.split(a).length!==2)throw Error('v459 anchor '+tag);code=code.replace(a,b);}
// 1. chain: insert after the named map, take its monsters and the upper half of its level range; remember old->new indexes.
patch('if(i.length!==a.length)return;',
 'if(i.length!==a.length)return;{const add='+JSON.stringify(CHAIN.map(([id,n,at])=>({id,n,at})))+',old=i.map(e=>e.id);for(const z of add.slice().sort((x,y)=>y.at-x.at||1)){const k=Math.max(0,z.at),p=i[k],r=a[k],mid=Math.round((r[0]+r[1])/2),N=Object.assign(t(p),{id:z.id,n:z.n,bg:`img/z/${z.id}.jpg`,city459:1});z.at<0?i.splice(0,0,N):i.splice(k+1,0,N);a.splice(k,1,[r[0],mid],[mid,r[1]])}{const n=a.length,b=Array.from({length:n+1},(e,k)=>k?Math.round(1e3*k/n):1);a.forEach((r,k)=>{r[0]=b[k];r[1]=b[k+1]})}{const H=id=>e.mon&&e.mon[id]&&/^enemy/.test(e.mon[id].anim||``),G=i.map((z,j)=>[z,j]).filter(([z])=>!z.city459&&z.m.length&&z.m.every(H));i.forEach((z,k)=>{if(z.id===53)z.m=z.m.map(m=>m===38&&e.mon[43]?43:m);if([13,25,45,59,81,103,115,131,154,183,332,333].includes(z.id)&&!(z.m.length&&z.m.every(H))&&G.length){const g=G.reduce((x,y)=>Math.abs(y[1]-k)<Math.abs(x[1]-k)?y:x)[0];z.m=g.m.slice();z.boss=H(g.boss)?g.boss:g.m[0]}})}e.zoneLayouts459={2:old,3:'+JSON.stringify(V3)+',4:'+JSON.stringify(V4)+'}}','chain');
patch('e.zoneStages=5,e.zoneProgressionVersion=2','e.zoneStages=5,e.zoneProgressionVersion=e.zoneLayouts459?5:2,e.free459='+JSON.stringify(FREE.map(([id,n,from])=>({id,n,from})))+'.map((z,k,A)=>{const p=i.find(e=>e.id===z.from)||i[0],H=id=>e.mon&&e.mon[id]&&/^enemy/.test(e.mon[id].anim||``),G=i.filter(z=>!z.city459&&z.m.length&&z.m.every(H)),g=G.length?G[Math.floor(k*G.length/A.length)]:p;return Object.assign(t(p),{id:z.id,n:z.n,bg:`img/z/${z.id}.jpg`,free459:1,m:g.m.slice(),boss:H(g.boss)?g.boss:g.m[0]})})','version');
// 2. saves made with the 38-map layout keep their map: stage indexes are remapped once.
patch('let o=Math.max(2,Math.floor(+a.zoneProgressionVersion)||2);if(!(Math.floor(+e.mapLayoutV)>=o)){',
 'let o=Math.max(2,Math.floor(+a.zoneProgressionVersion)||2),L459=a.zoneLayouts459&&a.zoneLayouts459[Math.floor(+e.mapLayoutV)];if(L459&&o>=5){const ids=nt.map(e=>e.id),Z=a.zoneStages||5,R=s=>{s=Tu(s);const k=Math.floor((s-1)/Z);if(k>=L459.length)return s+(nt.length-L459.length)*Z;const n=ids.indexOf(L459[k]);return(n<0?k:n)*Z+(s-1)%Z+1};t.stage=R(e.stage),t.maxStage=Math.max(t.stage,R(e.maxStage)),e.lvOpen380&&(t.lvOpen380=R(e.lvOpen380)),delete t.lvTravel459,t.mapLayoutV=o}else if(!(Math.floor(+e.mapLayoutV)>=o)){','save');
patch('push:!0,mapLayoutV:2,uid:1','push:!0,mapLayoutV:5,uid:1','default');
// 3. separate maps: the zone comes from j.free459, monsters at the player's level, no stage advance or retreat.
patch('ic=e=>nt[rc(e)],','ic=e=>j.free459||nt[rc(e)],','ic');
patch('function sc(e){if(e>ct)','function sc(e){if(j.free459)return u(I.lvl,1,Ee);if(e>ct)','sc');
code=code.replace('I.push&&!j.free459&&__canAdvanceTraining323()&&(I.stage++','I.push&&__canAdvanceTraining323()&&(I.stage++');patch('I.wave<st){I.wave++,j.spawnT=1.2;return}I.wave=1,!I.push&&','I.wave<st){I.wave++,j.spawnT=1.2;return}if(j.free459){I.wave=1;return}I.wave=1,!I.push&&','advance');
code=code.replace('if(pending&&!j.free459&&I.stage>1){I.stage--;','if(pending&&!j.free459&&oc(I.stage)>1&&I.stage>1){I.stage--;');patch('if(pending&&I.stage>1){I.stage--;','if(pending&&!j.free459&&oc(I.stage)>1&&I.stage>1){I.stage--;','retreat')
patch('if(!j.__levelTravel449||!I?.fac||','if(!j.__levelTravel449||j.free459||!I?.fac||','travel');
patch('function _g(e){if(j.dg||j.tower||j.tk||j.tyvo||$.on){K(`Hãy rời trận trước khi đổi bản đồ`);return}if(e=u(e,1,__lvOpen380(!1)),e===I.stage&&!j.town)return;let t=ic(Math.min(I.stage,ct)),n=j.town;',
 'function _g(e,fz){if(j.dg||j.tower||j.tk||j.tyvo||$.on){K(`Hãy rời trận trước khi đổi bản đồ`);return}const was459=j.free459||null;if(e=u(e,1,__lvOpen380(!1)),e===I.stage&&!j.town&&!was459&&!fz)return;if(fz&&was459&&fz.id===was459.id&&!j.town)return;let t=ic(Math.min(I.stage,ct)),n=j.town;j.free459=fz||null;','goto');
patch('(n||r.id!==t.id)&&(Ik(r),j.zoneShown=r.id,j.banner={t:2.4,text:r.n,sub:`Đã dịch chuyển đến bản đồ`}),G(`Dịch chuyển đến <b>${y(r.n)}</b> · Ải ${oc(I.stage)}.`)',
 '(n||r.id!==t.id||was459)&&(Ik(r),j.zoneShown=r.id,j.banner={t:2.4,text:r.n,sub:fz?`Bản đồ riêng · quái theo cấp nhân vật`:`Đã dịch chuyển đến bản đồ`}),G(fz?`Dịch chuyển đến <b>${y(r.n)}</b> · quái cấp ${sc(I.stage)}, không tính vượt ải.`:`Dịch chuyển đến <b>${y(r.n)}</b> · Ải ${oc(I.stage)}.`)','banner');
// 4. list of separate maps under the training maps.
patch('<button class="zrow${rc(Math.min(I.stage,ct))===n?` cur`:``}','<button class="zrow${!j.free459&&rc(Math.min(I.stage,ct))===n?` cur`:``}','cur');
patch('<h3>Bản đồ luyện công</h3><div class="zlist">${n}</div>`,',
 '<h3>Bản đồ luyện công</h3><div class="zlist">${n}</div><h3>Chiến trường · Công thành · Lôi đài</h3><div class="zlist">${(a.free459||[]).map((e,n)=>`<button class="zrow free459${j.free459&&j.free459.id===e.id?` cur`:``}" data-free="${n}" ${t?`disabled`:``}><b>${y(e.n)}</b><span>Quái theo cấp nhân vật · không tính vượt ải</span></button>`).join(``)}</div>`,','list');
patch('document.querySelectorAll(`.zrow`).forEach(e=>e.onclick=()=>_g(+e.dataset.z*ot+1))}',
 'document.querySelectorAll(`.zrow:not(.free459)`).forEach(e=>e.onclick=()=>_g(+e.dataset.z*ot+1)),document.querySelectorAll(`.zrow.free459`).forEach(e=>e.onclick=()=>{_g(I.stage,a.free459[+e.dataset.free]);hg()})}','click');
// v460: a map picked by hand is kept; level travel only moves on when the level reaches a map not yet reached or declined.
patch('const stage=index*ot+1;if(rc(I.stage)>=index)return false;','const stage=index*ot+1;if(rc(I.stage)>=index||index<=(I.lvTravel459??-1))return false;I.lvTravel459=index;','travel460');
patch('let t=ic(Math.min(I.stage,ct)),n=j.town;j.free459=fz||null;','let t=ic(Math.min(I.stage,ct)),n=j.town;j.free459=fz||null;{let x=0;for(let k=0;k<nt.length;k++)if(I.lvl>=nt[k].lo&&nt[k].lo>=nt[x].lo)x=k;I.lvTravel459=Math.max(I.lvTravel459??-1,x)}','manual460');
// v462: level cap 1000; unlimited rebirths, every 50 levels from 100 up to 1000, then each needs level 1000; rebirth opens from Giang hồ.
patch('we=1,Te=500,Ee=9999','we=1,Te=1000,Ee=9999','cap');
patch('Pv=25,Fv=10,Iv=5,Lv=e=>Nv+Pv*u(Math.floor(+e||0),0,Fv)','Pv=50,Fv=1e6,Iv=5,Lv=e=>Math.min(1e3,Nv+Pv*Math.max(0,Math.floor(+e||0)))','reborn');
patch('Mốc chuyển sinh: ${Array.from({length:Fv},(e,t)=>Lv(t)).join(` · `)}.','Mốc chuyển sinh: ${Array.from({length:19},(e,t)=>Lv(t)).join(` · `)}, từ lần thứ 19 trở đi mỗi lần cần cấp 1000.','rebornText');
patch('+10% sát thương vĩnh viễn (tối đa ${Fv} lần).','+10% sát thương vĩnh viễn (không giới hạn số lần).','rebornMax');
patch('[`tx`,`Tài Xỉu`],[`reborn`,`Chuyển sinh`]].concat(DS,[[`clan`,`Gia tộc`]]).filter(([e])=>!Eb.has(e));q(`<h3>Phần thưởng <small>Phúc Duyên ${t.fd}</small></h3><div class="dtabs" id="giftTabs">${n.map(([e,t])=>`<button data-g="${e}" class="${e===wb?`on`:``}">${t}</button>`).join(``)}</div>',
 '[`tx`,`Tài Xỉu`]].concat(DS,[[`clan`,`Gia tộc`]]).filter(([e])=>!Eb.has(e));q(`${wb===`reborn`?`<h3>Chuyển sinh <small>Phúc Duyên ${t.fd}</small></h3><div id="giftTabs" hidden></div>`:`<h3>Phần thưởng <small>Phúc Duyên ${t.fd}</small></h3><div class="dtabs" id="giftTabs">${n.map(([e,t])=>`<button data-g="${e}" class="${e===wb?`on`:``}">${t}</button>`).join(``)}</div>`}','rebornTab');
patch('o(`#giftBtn`).onclick=()=>{I.fac&&(Pm(`click`),Gb())}','o(`#giftBtn`).onclick=()=>{I.fac&&(Pm(`click`),wb===`reborn`&&(wb=`login`),Gb())}','giftBtn');
patch('Sb()&&e.push({k:`gift`,t:`Có quà chờ nhận`,go:()=>Gb()})','Sb()&&e.push({k:`gift`,t:`Có quà chờ nhận`,go:()=>(wb===`reborn`&&(wb=`login`),Gb())})','giftHint');
patch('[`graphics/hq-v251/img/ep/knb.png`,`Kỳ Trân Các`,()=>zs(),``]]','[`graphics/hq-v251/img/ep/knb.png`,`Kỳ Trân Các`,()=>zs(),``],[`ui/quick/reborn.png`,`Chuyển sinh`,()=>Xw(`reborn`),I.lvl>=Lv(Z().stat.reborn)?`!`:``]]','quick');
patch('rồi vào Phần thưởng → Chuyển sinh','rồi vào Giang hồ → Chuyển sinh','achText');
// v467: backgrounds of the new and repaired maps carry the release version, so a changed image is fetched again.
{const ids=[...new Set([...CHAIN,...FREE].map(m=>m[0]).concat([100,101,121,13,154,162,183,19,3,320,329,332,333,350,377,7,78,960,99]))],r=(code.match(/occlusion-v278\/'\+id\+'\.json\?v=(20\d{6}-v\d{3})/)||[,'x'])[1];patch("Qd=new Map([['img/z/226.jpg','20261029-v368'],","Qd=new Map([..."+JSON.stringify(ids)+".map(e=>[`img/z/`+e+`.jpg`,`"+r+"`]),[`img/z/`+`town.jpg`,`"+r+"`],['img/z/226.jpg','20261029-v368'],",'bgver')}
// v468: map background JPEGs were requested without any version (only .webp got ?v=), so browsers and the Pages cache kept old
// images while the walk grid was already new. Backgrounds now get ?v= (per-map release version from Qd, else the release).
{const r=(code.match(/occlusion-v278\/'\+id\+'\.json\?v=(20\d{6}-v\d{3})/)||[,'x'])[1];patch("function $d(e){if(/\\.png(?=$|[?#])/i.test(e))return r(e);if(!/\\.webp(?=$|[?#])/i.test(e)||","function $d(e){if(/\\.png(?=$|[?#])/i.test(e))return r(e);if(/^img\\/z\\/[^?#]+\\.(?:jpg|webp)$/i.test(e)){let i=e.replace(/\\.webp$/i,`.jpg`);return`${e}?v=${Qd.get(i)||`"+r+"`}`}if(!/\\.webp(?=$|[?#])/i.test(e)||",'jpgver')}
patch('r.fallbackTried=!0,n.src=e.replace(/\\.webp$/i,`.jpg`);return}','r.fallbackTried=!0,n.src=$d(e.replace(/\\.webp$/i,`.jpg`));return}','jpgfallback');
if(RUN){fs.writeFileSync(file,code);
require('child_process').execFileSync(process.execPath,['--input-type=module','--check'],{input:code});
console.log('v459 maps',{chain:CHAIN.length,free:FREE.length});}
module.exports={CHAIN,FREE};
