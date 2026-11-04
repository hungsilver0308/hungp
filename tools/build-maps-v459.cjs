// v459: town, village and sect maps from play.htz.vn inserted into the training chain; battlefield, siege and arena maps
// in a separate list (monsters at the player's level, no stage progress). Idempotent string patches of the game bundle.
const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'..'),file=path.join(root,'assets/game.hungp-v294.js');
let code=fs.readFileSync(file,'utf8');const RUN=require.main===module;
const CHAIN=[[53,'Ba Lăng huyện',2],[101,'Đạo Hương thôn',3],[121,'Long Môn trấn',7],[78,'Tương Dương',19],[81,'Võ Đang phái',21],[11,'Thành Đô',41],[131,'Côn Lôn phái',90],[80,'Dương Châu',92],[103,'Thiếu Lâm phái',122],[332,'Thiên Long Tự',224]];
const FREE=[[377,'Chiến trường Tống Kim (cao cấp)',56],[221,'Công thành chiến trường',21],[876,'Cổ thành chiến trường',92],[960,'Lôi đài Hoàng Thành Tư',2],[213,'Lôi đài Bang hội',41]];
function patch(a,b,tag){if(!RUN&&!code.includes(b))throw Error('v459 missing '+tag);if(code.includes(b))return;if(code.split(a).length!==2)throw Error('v459 anchor '+tag);code=code.replace(a,b);}
// 1. chain: insert after the named map, take its monsters and the upper half of its level range; remember old->new indexes.
patch('if(i.length!==a.length)return;',
 'if(i.length!==a.length)return;{const add='+JSON.stringify(CHAIN.map(([id,n,after])=>({id,n,after})))+',old=i.map(e=>e.id);for(const z of add){const k=i.findIndex(e=>e.id===z.after);if(k<0)continue;const p=i[k],r=a[k],mid=Math.round((r[0]+r[1])/2);i.splice(k+1,0,Object.assign(t(p),{id:z.id,n:z.n,bg:`img/z/${z.id}.jpg`,city459:1}));a.splice(k,1,[r[0],mid],[mid,r[1]])}e.zoneRemap459=old.map(v=>i.findIndex(e=>e.id===v))}','chain');
patch('e.zoneStages=5,e.zoneProgressionVersion=2','e.zoneStages=5,e.zoneProgressionVersion=e.zoneRemap459?3:2,e.free459='+JSON.stringify(FREE.map(([id,n,from])=>({id,n,from})))+'.map(z=>{const p=i.find(e=>e.id===z.from)||i[0];return Object.assign(t(p),{id:z.id,n:z.n,bg:`img/z/${z.id}.jpg`,free459:1})})','version');
// 2. saves made with the 38-map layout keep their map: stage indexes are remapped once.
patch('let o=Math.max(2,Math.floor(+a.zoneProgressionVersion)||2);if(!(Math.floor(+e.mapLayoutV)>=o)){',
 'let o=Math.max(2,Math.floor(+a.zoneProgressionVersion)||2);if(Math.floor(+e.mapLayoutV)===2&&o>=3&&a.zoneRemap459){const M=a.zoneRemap459,Z=a.zoneStages||5,R=s=>{s=Tu(s);const k=Math.floor((s-1)/Z);return k<M.length?M[k]*Z+(s-1)%Z+1:s+(nt.length-M.length)*Z};t.stage=R(e.stage),t.maxStage=Math.max(t.stage,R(e.maxStage)),e.lvOpen380&&(t.lvOpen380=R(e.lvOpen380)),t.mapLayoutV=o}else if(!(Math.floor(+e.mapLayoutV)>=o)){','save');
patch('push:!0,mapLayoutV:2,uid:1','push:!0,mapLayoutV:3,uid:1','default');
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
if(RUN){fs.writeFileSync(file,code);
require('child_process').execFileSync(process.execPath,['--input-type=module','--check'],{input:code});
console.log('v459 maps',{chain:CHAIN.length,free:FREE.length});}
module.exports={CHAIN,FREE};
