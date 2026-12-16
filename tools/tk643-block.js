/* v643: Tống Kim hai phe (Tống / Kim).
 * Mỗi phe: 40 quái (v662: Binh sĩ / Hiệu úy / Thống Lĩnh, đứng ở nửa bản đồ của phe mình) + 20 AI Tống Kim (cấu hình đối thủ Tỷ Võ "ngang sức").
 * Người chơi vào ngẫu nhiên 1 phe. Mọi đơn vị (quái, AI, Nguyên Soái) nằm trong j.enemies, có tkSide; đơn vị
 * cùng phe với người chơi có tkAlly (người chơi không chọn / không gây sát thương). Đơn vị đánh đơn vị: __tk643Unit
 * (ở ngoài màn hình chỉ tính toán, không vẽ hiệu ứng). Đơn vị phe địch nhắm người chơi thì dùng code gốc (ll / tvFighter).
 * Điểm: quái 10, AI 50 (v757), Nguyên Soái 1000 (xuất hiện phút 10, mỗi phe 1), hạ người chơi 100. 20 phút, phe nhiều điểm thắng. */
const TK643={dur:1200,marshalAt:600,mobs:50,ais:20/* v662: 20 AI per side (player side 19); v686: 50 mobs per side */,pts:{mob:10,ai:50/* v757: was 20 */,marshal:1000,player:100,chief:300,lord:1000},name:{song:`Tống`,kim:`Kim`,chinh:`Chính Phái`,ta:`Tà Phái`,thuy:`Thủy Tặc`}};
/* v657: Đua Thuyền (Đi thuyền) runs on the same engine: j.tk.boat, sides Chính Phái / Tà Phái (10 per side incl. the player),
 * neutral Thủy Tặc (tkSide thuy) in 9 waves of 20, every 2 minutes; Đầu Mục (waves 3, 6: HP 5x trùm cam), Thủ Lĩnh (wave 9: HP 10x trùm cam, Hoàng Kim). */
/* v661: monsters, Nguyên Soái, Đầu Mục, Thủ Lĩnh find targets twice as far (mob 320 -> 640, bosses 420 -> 840); their home leash doubles too (480 -> 960, chase 520 -> 1040) */
const TK661={mob:640,big:840,home:960,back:1040,rally:10,rallyR:300};
const TK657={dur:600,ais:15/* v664: 20 / 19 AI Đua Thuyền; v821 (owner): 10 / 9; v822 (owner): 15 / 14 */,waves:6,gap:90/* v720: 10 min, 6 waves 90 s apart; Đầu Mục at wave 3, Thủ Lĩnh at wave 6 */,per:25/* v821 (owner): 25 pirates per wave */,cap:75/* v822 (owner): at most 75 ordinary pirates alive */ /* v668: 50 pirates per wave; v686: at most 150 ordinary pirates alive, so every wave brings its full 50 */};
function __tkSides(){return j.tk&&j.tk.boat?[`chinh`,`ta`]:[`song`,`kim`]}
/* v644: AI Tống Kim hurt the player under the Tỷ Võ rule (aS): per hit at most 15% max life, at most 30% per 3 s — counted per AI; poison and mana-shield drain share one window */function __tk643Cap(o,k,v,mx){const now=performance.now()/1e3;let w=o[`__w`+k];(!w||now-w.t>=3)&&(w=o[`__w`+k]={t:now,spent:0});const c=Math.max(0,Math.min(mx*.15,mx*.3-w.spent)),a=Math.min(Math.max(0,v),c);return w.spent+=a,a}
function __tk643Opp(s){return s===`song`?`kim`:s===`kim`?`song`:s===`chinh`?`ta`:`chinh`}
function __tk643Zones(){
 const g=Ht.g;if(!g||!g.ok)return null;
 const W=g.gw,H=g.gh,tr=[],bl=[];let v=k=>(k%W+.5)/W-((k/W|0)+.5)/H;
 /* v648: only the largest connected walkable area — cells in closed pockets (fenced corners, islands) trapped AI that spawned or patrolled there */
 const lab=new Int32Array(W*H),qq=new Int32Array(W*H);let best=0,bestN=0,id=0;
 for(let k=0;k<W*H;k++){if(!g.ok[k]||lab[k])continue;id++;let h=0,t=0,n=0;qq[t++]=k;lab[k]=id;while(h<t){const c=qq[h++];n++;const cx=c%W,cy=c/W|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const f=ny*W+nx;if(lab[f]||!g.ok[f])continue;if(dx&&dy&&!(g.ok[cy*W+nx]&&g.ok[ny*W+cx]))continue;lab[f]=id;qq[t++]=f}}n>bestN&&(bestN=n,best=id)}
 const all=[];for(let k=0;k<W*H;k++)lab[k]===best&&all.push(k);
 /* v657: the boat deck lies along its own long axis — split it across that axis (principal axis of the walkable cells, cut at the median) */
 if(j.tk&&j.tk.boat&&all.length>60){let mx=0,my=0;const X=k=>(k%W+.5)*g.cw,Y=k=>((k/W|0)+.5)*g.ch;for(const k of all){mx+=X(k);my+=Y(k)}mx/=all.length;my/=all.length;let a=0,b=0,c=0;for(const k of all){const dx=X(k)-mx,dy=Y(k)-my;a+=dx*dx;b+=dy*dy;c+=dx*dy}
  const th=.5*Math.atan2(2*c,a-b),cs=Math.cos(th),sn=Math.sin(th),pr=new Float32Array(W*H);for(const k of all)pr[k]=(X(k)-mx)*cs+(Y(k)-my)*sn;
  const sv=all.map(k=>pr[k]).sort((p,q)=>p-q),md=sv[sv.length>>1],rg=Math.max(1,sv[sv.length-1]-sv[0]);v=k=>(pr[k]-md)/rg;all.sort((p,q)=>pr[p]-pr[q])}
 for(const k of all){const q=v(k);q>.04?tr.push(k):q<-.04&&bl.push(k)}
 if(tr.length<30||bl.length<30)return null;
 const side=(L,sg)=>{
  const sc=L.map(k=>sg*v(k)).sort((a,b)=>b-a),cut=sc[Math.floor(sc.length*.2)];let sx=0,sy=0,n=0;
  for(const k of L)if(sg*v(k)>=cut){sx+=(k%W+.5)*g.cw;sy+=((k/W|0)+.5)*g.ch;n++}
  sx/=n;sy/=n;let best=L[0],bd=1/0;for(const k of L)if(sg*v(k)>=cut){const d=((k%W+.5)*g.cw-sx)**2+(((k/W|0)+.5)*g.ch-sy)**2;d<bd&&(bd=d,best=k)}
  const [bx,by]=__spawn379((best%W+.5)*g.cw,((best/W|0)+.5)*g.ch),base={x:bx,y:by};
  const near=L.filter(k=>Math.hypot((k%W+.5)*g.cw-bx,((k/W|0)+.5)*g.ch-by)<=420),deep=L.filter(k=>sg*v(k)>.12);
  return{cells:L,deep:deep.length>100?deep:L,near:near.length?near:L,base}};
 return{tr:side(tr,1),bl:side(bl,-1),g,all};
}
function __tk643Pt(list){const g=Ht.g,k=list[Math.random()*list.length|0];return[(k%g.gw+.2+Math.random()*.6)*g.cw,((k/g.gw|0)+.2+Math.random()*.6)*g.ch]}
function __tk643Near(side){const z=j.tk.zone[side];return __tk643Pt(z.near)}
/* v662: every Tống Kim monster is named by rank whatever its look: Binh sĩ; Hiệu úy (elite, 10% like the elite slots of a training map); Thống Lĩnh (stage boss = trùm cam, 2%) */
const TK662={elite:.1,boss:.02,name:{normal:`Binh sĩ`,elite:`Hiệu úy`,boss:`Thống Lĩnh`},pts:{normal:10,elite:20,boss:50}};
function __tk662Pts(e){if(e.tkKind===`marshal`&&j.tk&&j.tk.ct)return CT834.marshal;return e.tkKind===`mob`&&!(j.tk&&j.tk.boat)?TK662.pts[e.cls]||10:TK643.pts[e.tkKind]||10}
function __tk643Mob(side,x,y,tid){const tk=j.tk,L=Math.max(10,I.lvl),t=tid!=null?tid:l(tk.map.m),q=Math.random(),cls=q<TK662.boss?`boss`:q<TK662.boss+TK662.elite?`elite`:`normal`,o=xc(t,cls===`boss`?L+2:L,cls,x,y);o.tk=!0;o.tkSide=side;o.tkAlly=side===tk.side;o.tkKind=`mob`;o.__tkTid=t;o.homeX=x;o.homeY=y;o.aggro=!1;o.n=`${TK643.name[side]} ${TK662.name[cls]}`;return o}
function __tk643Marshal(side){const tk=j.tk,b=tk.zone[side].base,L=Math.max(10,I.lvl)+5,o=xc(tk.map.boss!=null?tk.map.boss:l(tk.map.m),L,`boss`,b.x,b.y);o.hp=o.max*=480/* v649: x20 of v647 */;o.dmg*=1.4;o.tk=!0;o.tkSide=side;o.tkAlly=side===tk.side;o.tkKind=`marshal`;o.homeX=b.x;o.homeY=b.y;o.aggro=!1;o.n=`Nguyên Soái ${TK643.name[side]}`;__tk649Look(o,side);return o}
function __tk643AI(side,prof,build){
 const tk=j.tk,[x,y]=__tk643Pt(tk.Z.all)/* v644: AI spawn at a random point anywhere on the map */,L=Math.max(1,I.lvl),base=xc(l(tk.map.m),L,`elite`,x,y),old=j.tyvo;let a;
 const df=__tkDiff686(side);try{j.tyvo={mode:`jianghu`,difficulty:df,streak:0,powerScale:1};a=_S(prof,1,base,build)}catch(e){console.error(e);return null}finally{j.tyvo=old}a.tvDiff686=df;
 a.tk=!0;a.tkSide=side;a.tkAlly=side===tk.side;a.tkKind=`ai`;a.__tkProf=prof;a.__tkBuild=build;a.tvTitle=`${TK643.name[side]} · ${prof.factionName||``}`;
 a.tvAvatar&&(a.tvAvatar={...a.tvAvatar});a.x=x;a.y=y;__tk649Title(a);__tc737(a);return __tvRide644(a)}
/* v647: AI Tống Kim are built before the battle starts (behind the loading screen) in 40 ms slices, and builds are kept
 * for later matches (per level / faction / sex), so they no longer trickle in over several minutes. */
const TK647B=new Map;
function __tk643Pump(){
 const tk=j.tk;if(!tk||!tk.v2||!tk.prep||tk.ready||tk.fail||j.tk!==tk)return;
 const t0=performance.now();
 while(tk.aiQ.length&&performance.now()-t0<40){
  const it=tk.aiQ[0];PK605(it.prof,I.lvl)/* v775: every AI draws its own skill among the faction's top allowed ones (Sơ cấp: 6x, Trung cấp: 8x; v777: Cao cấp too: 150 skills, 8x below level 150) */;const key=I.lvl+`:`+it.prof.factionKey+`:`+(it.prof.sex||0)+`:`+__cap773()/* v773 */+`:`+(it.prof.tvPick605||0);let b=TK647B.get(key);
  if(!b){
   if(!tk.job||tk.jobKey!==key){const old=j.tyvo;try{j.tyvo={mode:`jianghu`,difficulty:0,streak:0,botBuildCache:tk.cache};tk.job=pS(it.prof,I.lvl);tk.jobKey=key;tk.jobProf=it.prof}catch(e){console.error(e);tk.aiQ.shift();tk.job=null;continue}finally{j.tyvo=old}}
   let r;try{do r=tk.job.next();while(!r.done&&performance.now()-t0<40)}catch(e){console.error(e);r={done:!0,value:null}}
   if(!r.done)break;tk.job=null;if(!r.value){tk.aiQ.shift();continue}
   b={build:r.value,prof:tk.jobProf};TK647B.set(key,b)}
  tk.aiQ.shift();
  const prof={...it.prof,weaponCode:b.prof.weaponCode,weaponName:b.prof.weaponName,tvPick605:b.prof.tvPick605},a=__tk643AI(it.side,prof,b.build);a&&tk.pend.push(a)}
 if(tk.aiQ.length){setTimeout(__tk643Pump,0);return}
 __tk643Go()}
function __tk643Spawn(){
 const tk=j.tk;if(!tk||tk.ready||tk.prep||tk.fail)return;
 if(!Ht.g||String(Ht.key)!==String(tk.map.id))return;
 const Z=__tk643Zones();if(!Z){tk.fail=1;G(`<span class="bad">Không chia được ${tk.boat?`thuyền`:`chiến trường Tống Kim`}.</span>`);Ax(!1);return}
 const flip=Math.random()<.5,[A,B]=__tkSides();tk.zone={[A]:flip?Z.tr:Z.bl,[B]:flip?Z.bl:Z.tr};tk.Z=Z;tk.side=Math.random()<.5?A:B;
 typeof P==`function`&&P();j.enemies=[];j.corpses=[];tk.pend=[];
 for(const side of[A,B])for(let n=0;n<(tk.boat?TK657.ais:TK643.ais)-(side===tk.side?1:0)/* the player's side has one AI less (Tống Kim v662: 19 / 20, Đua Thuyền v664: 19 / 20) */;n++)tk.aiQ.push({side,prof:tS(`jianghu`)});
 for(let k=tk.aiQ.length-1;k>0;k--){const r=Math.random()*(k+1)|0;[tk.aiQ[k],tk.aiQ[r]]=[tk.aiQ[r],tk.aiQ[k]]}
 tk.total=tk.aiQ.length;[N.x,N.y]=__tk643Near(tk.side);j.moveTo=null;j.pickTarget=null;X.target=null;tk.prep=1;__tk643Pump()}
function __tk643Go(){
 const tk=j.tk;if(!tk||tk.ready)return;
 /* v839 (owner): Công Thành — 25 mobs per side, none within 1000 px of the Long Trụ (the farthest try is kept if a camp lies that close) */
 if(tk.ct&&!tk.ctSpot)tk.ctSpot=__ct834Spot();const sp839=tk.ct?tk.ctSpot:null,far839=q=>sp839?Math.hypot(q[0]-sp839[0],q[1]-sp839[1]):1e9;
 if(!tk.boat)for(const side of[`song`,`kim`]){const z=tk.zone[side],homes=[];
  for(let n=0;n<(tk.ct?CT834.mobs:TK643.mobs);n++){let p=null,bf=null;for(let t=0;t<(sp839?40:14);t++){const q=__tk643Pt(z.deep),f=far839(q);if(f<CT834.clear){(!bf||f>far839(bf))&&(bf=q);continue}if(!homes.some(h=>Math.hypot(h[0]-q[0],h[1]-q[1])<70)){p=q;break}p=q}p=p||bf;homes.push(p);j.enemies.push(__tk643Mob(side,p[0],p[1]))}}
 j.enemies.push(...tk.pend);tk.pend=[];
 [N.x,N.y]=__tk643Near(tk.side);j.life=j.P.life;j.mana=j.P.mana;
 tk.ready=1;tk.left=tk.boat?TK657.dur:TK643.dur;tk.el=0;j.stall=0;
 const me=TK643.name[tk.side],op=TK643.name[__tk643Opp(tk.side)];
 if(tk.boat){__boat657Wave();const o2=tk.zone[__tk643Opp(tk.side)].base,b=tk.zone[tk.side].base;
  j.banner={t:3,text:`Bạn thuộc ${me}`,sub:`Hạ ${op} và Thủy Tặc · 6 đợt Thủy Tặc, mỗi đợt cách 1,5 phút`};
  G(`⛵ Đua Thuyền: bạn thuộc <b>${me}</b> (bạn + ${TK657.ais-1} AI Đua Thuyền) đấu <b>${op}</b> (${TK657.ais} AI). Khu vực ${me} ở phía ${b.x>=o2.x?`bên phải`:`bên trái`} thuyền. Thủy Tặc lên thuyền 6 đợt, đợt 3 có <b class="boss">Đầu Mục Thủy Tặc</b>, đợt 6 có <b style="color:#ffd24a">Thủ Lĩnh Thủy Tặc</b>. 10 phút, phe nhiều điểm hơn thắng.`);
  __tk643Hud();return}
 if(tk.ct){j.enemies.push(__ct834Pillar());j.banner={t:3,text:`Bạn thuộc phe ${me}`,sub:`Chiếm Long Trụ: +${CT834.pts} điểm mỗi ${CT834.tick} giây · Nguyên Soái ${CT834.marshal} điểm`};G(`Công Thành Chiến: bạn thuộc <b>phe ${me}</b>. Doanh trại phe ${me} ở ${tk.zone[tk.side]===tk.Z.tr?`góc trên bên phải`:`góc dưới bên trái`} bản đồ, <b style="color:#ffd24a">Long Trụ</b> ở khoảng trống giữa bản đồ: phá Long Trụ để chiếm, phe giữ Long Trụ được ${CT834.pts} điểm mỗi ${CT834.tick} giây. Trận đấu 20 phút, phe nhiều điểm hơn thắng.`);__tk643Hud();return}
 j.banner={t:3,text:`Bạn thuộc phe ${me}`,sub:`Hạ quân ${op}: Binh sĩ 10 · Hiệu úy 20 · Thống Lĩnh 50 · AI 50 · Nguyên Soái 1000 · người chơi 100 điểm`};
 G(`Tống Kim: bạn thuộc <b>phe ${me}</b>. Doanh trại phe ${me} ở ${tk.zone[tk.side]===tk.Z.tr?`góc trên bên phải`:`góc dưới bên trái`} bản đồ. Trận đấu 20 phút, phe nhiều điểm hơn thắng.`);
 __tk643Hud()}
/* v647: loading screen when the map or the game mode changes — the simulation waits until the map grid, background and
 * queued images are loaded (Tống Kim: also until every AI Tống Kim is built; Tỷ Võ: until the opponent is built). */
/* v719: the map loading screen is its own scene: a full-screen picture taken from the game's own map art (6 views, one per load,
   rotating; still since v721), a dark edge, the game title and the progress bar in a framed panel. It is opaque, so the half-built map
   under it is not seen. */
const LD719=[1,2,3,4,5,6].map(n=>`img/loading-v719/${n}.webp`);let __ld719i=Number.isInteger(window.__boot722bg)?window.__boot722bg:Math.floor(Math.random()*LD719.length);/* v722: the first map loading shows the picture of the game's boot screen */
try{const im=new Image();im.decoding=`async`;im.src=LD719[__ld719i]}catch(e){}
function __ld719Make(){
 if(!document.getElementById(`ld719css`)){const st=document.createElement(`style`);st.id=`ld719css`;st.textContent=`
#load647{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;background:#0d0a07;color:#e8dcc8;font:14px "IBM Plex Mono",monospace;pointer-events:auto;overflow:hidden}
#load647 .l719bg{position:absolute;inset:0;background:#0d0a07 center/cover no-repeat;opacity:0;transition:opacity .5s}/* v721: still picture (no pan / zoom) */
#load647 .l719bg.on{opacity:1}
#load647 .l719sh{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 42%,rgba(0,0,0,0) 35%,rgba(8,5,2,.55) 75%,rgba(8,5,2,.85) 100%),linear-gradient(180deg,rgba(8,5,2,.55) 0,rgba(8,5,2,0) 22%,rgba(8,5,2,0) 55%,rgba(8,5,2,.9) 100%)}
#load647 .l719ti{position:absolute;top:9%;left:0;right:0;text-align:center;font:700 clamp(26px,5.2vw,54px)/1.1 "Noto Serif","Times New Roman",serif;letter-spacing:.08em;color:#ffe2a0;text-shadow:0 0 2px #000,0 2px 0 #5a3a12,0 0 18px rgba(255,190,90,.45),0 3px 10px #000}
#load647 .l719ti small{display:block;margin-top:.45em;font:400 clamp(11px,1.6vw,15px)/1.2 "Noto Serif","Times New Roman",serif;letter-spacing:.32em;color:#e6cf9c;text-shadow:0 1px 3px #000}
#load647 .l719pn{position:relative;margin:0 0 max(7vh,40px);display:flex;flex-direction:column;align-items:center;gap:9px;padding:14px 26px 12px;min-width:min(420px,82vw);background:linear-gradient(180deg,rgba(28,20,12,.82),rgba(14,10,6,.9));border:1px solid #8a6a36;border-radius:6px;box-shadow:0 0 0 1px rgba(0,0,0,.7),inset 0 0 12px rgba(255,200,120,.08),0 6px 24px rgba(0,0,0,.6)}
#load647 .l719pn:before,#load647 .l719pn:after{content:"";position:absolute;top:50%;width:18px;height:18px;margin-top:-9px;border:1px solid #c89a4a;background:#2a1d10;transform:rotate(45deg)}
#load647 .l719pn:before{left:-10px}#load647 .l719pn:after{right:-10px}
`;document.head.appendChild(st)}
 const o=document.createElement(`div`);o.id=`load647`;
 o.innerHTML=`<div class="l719bg"></div><div class="l719sh"></div><div class="l719ti">Võ Lâm Idle<small>— KIẾM HIỆP GIANG HỒ —</small></div><div class="l719pn"><b class="l647t" style="color:#ffd98a;font-size:16px"></b><div style="width:min(340px,70vw);height:7px;background:#20180f;border:1px solid #6b5a3a;border-radius:4px;overflow:hidden"><i class="l647b" style="display:block;height:100%;width:0;background:linear-gradient(90deg,#a8752a,#f0c060);transition:width .2s"></i></div><small class="l647s" style="color:#bfae8c;min-height:1.2em"></small></div>`;
 document.body.appendChild(o);return o}
function __ld719Show(o){
 const bg=o.querySelector(`.l719bg`);if(!bg)return;const src=LD719[__ld719i];__ld719i=(__ld719i+1)%LD719.length;
 bg.classList.remove(`on`);const im=new Image();im.onload=()=>{bg.style.backgroundImage=`url("${src}")`;bg.classList.add(`on`)};im.src=src;
 try{const nx=new Image();nx.src=LD719[__ld719i]}catch(e){}}
function __load647(){
 const S=__load647,now=performance.now(),key=(j.town?`t`+(a.town&&a.town.id):String(Ht.key))+`|${j.tk?1:0}|${j.dg?j.dg.kind:``}|${j.tyvo?1:0}|${j.tower?1:0}`;
 if(S.key!==key){S.key=key;S.t0=now;S.on=1;S.qt=0;S.w688=null}
 if(!S.on)return!1;
 const tk=j.tk&&j.tk.v2?j.tk:null;tk&&!tk.ready&&!tk.prep&&!tk.fail&&__tk643Spawn();
 if(now-S.qt>200){S.qt=now;try{const q=window.VLI_IMAGE_QUEUE&&window.VLI_IMAGE_QUEUE.status();S.busy=q?(q.active||0)+(q.queued||0):0}catch(e){S.busy=0}}
 const el=now-S.t0,tkWait=!!(tk&&!tk.ready&&!tk.fail),tvWait=!!(j.tyvo&&j.tyvo.buildJob),
  base688=!!Ht.g&&(!j.bgImg||j.bgImg.complete)&&(S.busy<4||el>8000)&&!tkWait&&!tvWait&&el>150,ready=el>(tkWait?90000:12000)&&!base688&&!S.w688||base688&&__warm688(S)||el>(tkWait?110000:32000);
 let o2=document.getElementById(`load647`);
 if(ready){S.on=0;o2&&(o2.style.display=`none`);return!1}
 if(el>120){if(!o2){o2=__ld719Make()}
  o2.style.display!==`flex`&&__ld719Show(o2);o2.style.display=`flex`;
  const done=tk&&tk.total?tk.total-tk.aiQ.length:0,pct=tkWait&&tk.total?done/tk.total:Math.min(.95,el/3000);
  o2.querySelector(`.l647t`).textContent=tkWait?(tk.boat?`Đang chuẩn bị Đua Thuyền…`:`Đang chuẩn bị chiến trường Tống Kim…`):tvWait?`Đang chuẩn bị đối thủ Tỷ Võ…`:`Đang tải bản đồ…`;
  o2.querySelector(`.l647b`).style.width=Math.round(pct*100)+`%`;
  o2.querySelector(`.l647s`).textContent=tkWait&&tk.total?`${tk.boat?`AI Đua Thuyền`:`AI Tống Kim`} ${done}/${tk.total}`:S.w688?`Hình nhân vật & chiêu thức ${S.w688.done}/${S.w688.c.length}`:S.busy?`Tài nguyên còn ${S.busy}`:``;S.w688&&!tkWait&&(o2.querySelector(`.l647b`).style.width=Math.round(S.w688.done/Math.max(1,S.w688.c.length)*100)+`%`)}
 return!0}
function __tk643Pick(e){
 const tk=j.tk,me=e.tkSide,ai=!!e.tvFighter,home=e.homeX!==void 0,tc=tk.tc;let best=null,bd=1/0;
 for(const u of j.enemies){if(u.dead||!(u.hp>0)||!u.tkSide||u.tkSide===me)continue;/* v657: any other side is hostile (Thủy Tặc fight both factions) */if(home&&!ai&&Math.hypot(u.x-e.homeX,u.y-e.homeY)>TK661.home)continue;let d=(u.x-e.x)**2+(u.y-e.y)**2;if(ai){if(d>520*520||e.__ban794&&__ban794(e,u))continue;const c=tc&&u!==e.__tkTarget?tc.get(u)||0:0;if(c>=(u.tkKind===`pillar`?6:2))continue;/* v834: several AI on the Long Trụ; v837 (owner): at most 6 */d*=1+c*1.5}d<bd&&(bd=d,best=u)}
 if(me!==tk.side&&j.deadT<=0&&j.life>0&&!(home&&!ai&&Math.hypot(N.x-e.homeX,N.y-e.homeY)>TK661.home)){const d=(N.x-e.x)**2+(N.y-e.y)**2;d<=bd&&(bd=d,best=N)}
 if(bd>(ai?520:e.tkKind===`mob`?TK661.mob:TK661.big)**2)return null;return best}
function __tk643Hit(a,t){
 const bg=k=>k===`marshal`||k===`lord`||k===`chief`,fr=bg(a.tkKind)?(t.tvFighter?.12:.4):a.tvFighter?(t.tkKind===`pillar`?.0085/* v834: Long Trụ; v836: ≈0.85%, at most 1% */:t.tkKind===`marshal`||t.tkKind===`lord`?.0085/* <=1% with the random spread */:t.tkKind===`chief`?.017/* v657: <=2% on Đầu Mục */:t.tvFighter?.05:t.tkSide===`thuy`?.12/* v657: pirates last longer so the player gets kills */:t.cls===`boss`?.045:t.cls===`elite`?.15/* v662: Hiệu úy / Thống Lĩnh last longer */:.3):(t.tkKind===`pillar`?.0015:bg(t.tkKind)?.003:(t.tvFighter?.012:.1)*(a.cls===`boss`?3:a.cls===`elite`?1.6:1));
 a.__tkHitAt=performance.now();const dm672=t.max*fr*(.8+Math.random()*.4);t.__unit736=1;t.hp-=dm672;t.__unit736=0;/* v737: unit-vs-unit hits stay a fixed % of max life; only the player's damage takes the Tỷ Võ cap (TC568) */t.tvFighter&&a.hp>0&&__rf672u(a,t,dm672);t.hitT=.12;t.tkKind===`mob`&&t.homeX!==void 0&&(t.aggro=!0);
 t.hp<=0&&(t.hp=0,t.__tkKiller=a.tkSide,t.__killOwner452=`ai`,a.__tkProf&&(a.__tkProf.__pts=(a.__tkProf.__pts||0)+__tk662Pts(t),__tk649Title(a)));
 const cam=window.VLI_VIEWPORT_BUDGET?window.VLI_VIEWPORT_BUDGET.inCamera(a.x,a.y):!0;if(!cam||j.quiet)return;
 a.act=`at`;a.actT=0;
 const nfx=(j.fx||[]).length;if(a.tvFighter&&a.tvSkills&&a.tvSkills[0]&&typeof vf==`function`&&(j.tk.boat?nfx<24&&!(nfx>10&&Math.random()<.6)&&Math.hypot(a.x-N.x,a.y-N.y)<650/* v658: the whole boat is on screen — far fewer AI-vs-unit skill effects */:!(nfx>50&&Math.random()<.7)&&Math.hypot(a.x-N.x,a.y-N.y)<900)/* v648: fewer AI-vs-AI skill effects when the screen is already busy */&&(__aiArt720(a,a.tvSkills[0])||(__aiRanged720(a)&&__uf720(a,t),!1))/* v720: skill art only when ready; v721: a ranged skill still loading shows a ranged basic shot */){const n=I,cs666=j.aiCastSource;try{a.tvFxState&&(I=a.tvFxState),j.aiCastSource=a/* v666 */,vf(a,t,a.tvSkills[0])}catch(e){}finally{I=n,j.aiCastSource=cs666}}}
function __tk643Unit(e,dt){
 const tk=j.tk;if(!tk||!tk.ready)return!0;if(e.tkKind===`pillar`){e.moving=!1;return!0}
 e.__tkT=(e.__tkT||0)-dt;/* v648: watchdog — an AI that has not moved 30 px in 4 s while not fighting in range gets a new goal; 3 times in a row -> moved to an open spot */if(e.tvFighter){const w=e.__tkW||(e.__tkW={x:e.x,y:e.y,t:0,n:0});w.t+=dt;if(w.t>=4){const still=Math.hypot(e.x-w.x,e.y-w.y)<30,fighting=e.__tkTarget===N||performance.now()-(e.__tkHitAt||0)<2500;if(still&&!fighting){w.n++;e.__tkWp=null;e.__tkTarget=null;e.__tkT=1.5;e._pp=null;e._pk=null;if(w.n>=3){const[x,y]=__tk643Pt(tk.boat&&e.__slice664!=null?__boat664Cells(e.__slice664,0):tk.Z.all);e.x=x;e.y=y;w.n=0}}else w.n=0;w.x=e.x;w.y=e.y;w.t=0}}let tg=e.__tkTarget;
 if(!tg||e.__tkT<=0||(tg===N?j.deadT>0||j.life<=0:tg.dead||!(tg.hp>0))){e.__tkT=.6+Math.random()*.4;const old=tg&&(tg===N?j.deadT<=0&&j.life>0:!tg.dead&&tg.hp>0)?tg:null,nw=__tk643Pick(e);/* v644: keep the current target unless the new one is clearly closer (no zig-zag) */tg=e.__tkTarget=old&&nw&&nw!==old&&Math.hypot(nw.x-e.x,nw.y-e.y)>Math.hypot(old.x-e.x,old.y-e.y)*.6&&Math.hypot(old.x-e.x,old.y-e.y)<600?old:nw;tg!==old&&(e.__tkMv=!0)}
 const cm670=typeof Kl==`function`?Kl(e):null,pet670=(e.petSlowT>0?e.petSlowFactor||.55:1),slow=pet670*(cm670?Math.max(.1,1-Math.max(0,cm670.move)/100):1)/* v670: Ki Bán phù on Tống Kim / Đua Thuyền units */,mv=(x,y,sp)=>{const px=e.x,py=e.y,far=Math.hypot(x-e.x,y-e.y);/* v644: far goals snap to a 128 px grid so the A* path is not recomputed every step (path budget starvation = stutter); no path yet -> step straight */const gx=far>260?(Math.floor(x/192)+.5)*192:x,gy=far>260?(Math.floor(y/192)+.5)*192:y,now=performance.now();/* v648: A* ($t) was 12% of the frame in Tống Kim: a unit that already follows a path re-plans at most every 0.9 s (moving targets) */if(e._pp&&now-(e.__pathT||0)<900&&Ht.g){const[ci,cj]=Gt(gx,gy);e._pk=Ht.g.native?(ci>>2)+`,`+(cj>>2):ci+`,`+cj}/* v836: after a failed search (long detours on walled Công Thành maps such as Thành Đô) the unit walks straight and searches again only after 1.2 s, doubling up to 6 s while it keeps failing, instead of on every goal change (a failing A* costs ~10–25 ms) */if(!e._pp&&e.__npT&&Ht.g){if(now-e.__npT<Math.min(6e3,1200*2**(e.__npN||0))){const[ci,cj]=Gt(gx,gy);e._pk=Ht.g.native?(ci>>2)+`,`+(cj>>2):ci+`,`+cj;e._pr=99}else{e.__npT=now;e._pr=0;e.__npN=(e.__npN||0)+1}}const pp0=e._pp,rr=on(e,gx,gy,sp);e._pp&&e._pp!==pp0&&(e.__pathT=now);rr===null?e.__npT||(e.__npT=now):e._pp&&(e.__npT=0,e.__npN=0);if(rr===null){e.__tkNp=(e.__tkNp||0)+1;const L=far||1;Xt(e,e.x+(x-e.x)/L*Math.min(sp,L),e.y+(y-e.y)/L*Math.min(sp,L))}else e.__tkNp=0;const dx=e.x-px,dy=e.y-py;Math.hypot(dx,dy)>.6&&(e.dir=qf(dx,dy),e.face=dx>=0?1:-1);e.moving=!0};
 if(tg===N){if(e.tkAlly)return!0;const cam=window.VLI_VIEWPORT_BUDGET?window.VLI_VIEWPORT_BUDGET.inCamera(e.x,e.y):!0,sk0=e.tvFighter&&e.tvSkills&&e.tvSkills[0],rg=sk0?Math.max(e.r+24,Number(sk0.rad)||0):e.ranged?200:e.r+24;/* v644: walk to the player with our own A* path (the shared flow field stalls); the original code only attacks once in range */if(!e.tvFighter&&cam&&Math.hypot(N.x-e.x,N.y-e.y)<=rg+30)return!1;/* v661: on screen too, walk to the player with our path (the native leash would turn back at 520) */if(!cam||Math.hypot(N.x-e.x,N.y-e.y)>rg+30){mv(N.x,N.y,e.spd*slow*dt);return!0}e.moving=!1;return!1}
 if(!tg){
  if(e.homeX!==void 0){const d=Math.hypot(e.x-e.homeX,e.y-e.homeY);if(d>14){mv(e.homeX,e.homeY,e.spd*1.4*dt);return!0}e.aggro=!1}
  else if(e.tvFighter){/* v644: each AI patrols its own random point 400–1000 px away (anywhere on the map), so they spread out; no path for ~1 s -> pick another point */let w=e.__tkWp;if(!w||(e.__tkWpT=(e.__tkWpT||0)-dt)<=0||Math.hypot(e.x-w[0],e.y-w[1])<50||(e.__tkNp||0)>20||e._stuck>30){let p=null;const pl834=tk.ct&&tk.pillar;if(pl834&&Math.random()<(pl834.tkSide===e.tkSide?.3:.55)){const a=Math.random()*6.283,r=60+Math.random()*160;p=kt(pl834.__px+Math.cos(a)*r,pl834.__py+Math.sin(a)*r*.6)}if(!p)for(let t=0;t<24;t++){const q=__tk643Pt(tk.boat&&e.__slice664!=null?__boat664Cells(e.__slice664,1):tk.Z.all),d=Math.hypot(q[0]-e.x,q[1]-e.y);if(d>=400&&d<=1000){p=q;break}p=p||q}w=e.__tkWp=p;e.__tkWpT=15+Math.random()*12;e._stuck=0;e.__tkNp=0}mv(w[0],w[1],e.spd*slow*dt);return!0}
  e.moving=!1;return!0}
 if(e.homeX!==void 0&&!e.tvFighter&&Math.hypot(e.x-e.homeX,e.y-e.homeY)>TK661.back){e.__tkTarget=null;e.__tkT=1.5;mv(e.homeX,e.homeY,e.spd*1.4*dt);return!0}
 const sk=e.tvFighter&&e.tvSkills&&e.tvSkills[0],range=sk?Math.max(e.r+24,Math.min(260,+sk.rad||0)):(e.ranged?200:e.r+24)+(tg.r||12)*.5,d=Math.hypot(tg.x-e.x,tg.y-e.y);
 e.dir=qf(tg.x-e.x,tg.y-e.y);e.face=tg.x>=e.x?1:-1;
 if(e.tvFighter&&__stk794(e,tg,d<=range+14?performance.now():e.__tkHitAt)){e.__tkTarget=null;e.__tkT=0;e._pp=null;e._pk=null;e.moving=!1;return!0}/* v794: in range a Tống Kim hit always lands (counts as progress); out of range and not closer for 3 s -> another target */
 if(e.__tkMv?d>range-6:d>range+14){e.__tkMv=!0;mv(tg.x,tg.y,e.spd*slow*dt);return!0}e.__tkMv=!1;
 e.moving=!1;e.__tkCd=(e.__tkCd==null?(e.tvFighter?e.tvSkillCd||.4:e.atkCd||.8):e.__tkCd)-dt*pet670/(1+(cm670?Math.max(0,cm670.slow):0)/100)*(cm670&&cm670.cast>0&&(e.tvFighter?sk&&!(w[sk.id]||{}).phys:e.ranged)?Math.max(.1,1-cm670.cast/100):1)/* v670: attack pace with Bi Tô Thanh Phong / Khi Hàn Ngạo Tuyết (movement curse no longer slows attacks) */;
 if(e.__tkCd<=0){e.__tkCd=e.tvFighter?Math.max(.7,sk&&typeof cl==`function`?cl(sk):1):Math.max(.8,e.cd||1.2);__tk643Hit(e,tg)}
 return!0}
function __tk643Kill(e){
 const tk=j.tk;if(!tk||!e.tkSide)return;
 if(tk.boat){const ks=e.__tkKiller||(e.tkSide===tk.side?null:tk.side),pts=TK643.pts[e.tkKind]||10,mine=!e.__tkKiller&&ks===tk.side;
  ks&&tk.score[ks]!=null&&(tk.score[ks]+=pts);
  if(mine){tk.mine+=pts;tk.kills++;j.kills++;I.totalKills=(I.totalKills||0)+1;typeof qw==`function`&&qw(`kills`,1)}
  if(e.tkSide===`thuy`){(mine||e.tkKind!==`mob`&&e.__me657)&&__boat657Loot(e);
   if(e.tkKind!==`mob`){const who=ks&&tk.score[ks]!=null?`${TK643.name[ks]} +${pts} điểm`:`không phe nào được điểm`;G(`<b class="boss">${y(e.n)}</b> đã bị hạ · ${who}.`);j.banner={t:2.2,text:`${e.n} bị hạ`,sub:who}}}
  else if(e.tkKind===`ai`)tk.respawn.push({kind:`ai`,t:5/* v735: AI back after 5 s in Tống Kim and Đua Thuyền */,side:e.tkSide,prof:e.__tkProf,build:e.__tkBuild});
  return}const ks=__tk643Opp(e.tkSide),pts=__tk662Pts(e);tk.score[ks]+=pts;
 if(!e.__tkKiller&&ks===tk.side){tk.mine+=pts;tk.kills++;j.kills++;I.totalKills=(I.totalKills||0)+1;typeof qw==`function`&&qw(`kills`,1)}
 if(e.tkKind===`mob`)tk.respawn.push({kind:`mob`,t:12,side:e.tkSide,x:e.homeX,y:e.homeY,tid:e.__tkTid});
 else if(e.tkKind===`ai`)tk.respawn.push({kind:`ai`,t:5/* v735: AI back after 5 s in Tống Kim and Đua Thuyền */,side:e.tkSide,prof:e.__tkProf,build:e.__tkBuild});
 else if(e.tkKind===`marshal`){tk.ct&&tk.respawn.push({kind:`marshal`,t:12,side:e.tkSide});G(`<b class="boss">Nguyên Soái ${TK643.name[e.tkSide]}</b> đã bị hạ · phe ${TK643.name[ks]} +${pts} điểm.`);j.banner={t:2.2,text:`Nguyên Soái ${TK643.name[e.tkSide]} bị hạ`,sub:`Phe ${TK643.name[ks]} +${pts} điểm`}}}
function __tk643Down(){
 const tk=j.tk;if(tk.boat){const by=tk.lastBy,os=by&&by!==`thuy`&&by!==tk.side&&tk.score[by]!=null?by:null;os&&(tk.score[os]+=TK643.pts.player);tk.deaths=(tk.deaths||0)+1;
  j.deadT=5;j.life=0;N.poisonT=N.burnT=N.coldT=0;N.poisonDmg=0;N.pStk532=0;N.stun537=0;N.hurt537=0;j.manualCast296=null;j.autoApproach296=null;j.moveTo=null;j.pickTarget=null;X.target=null;j.hitSeq=[];
  G(`<span class="bad">Bạn bị ${os?TK643.name[os]:`Thủy Tặc`} hạ</span>${os?` · ${TK643.name[os]} +${TK643.pts.player} điểm`:``}. Hồi sinh sau 5 giây.`);return}
 const os=__tk643Opp(tk.side);tk.score[os]+=TK643.pts.player;tk.deaths=(tk.deaths||0)+1;
 j.deadT=5;j.life=0;N.poisonT=N.burnT=N.coldT=0;N.poisonDmg=0;N.pStk532=0;N.stun537=0;N.hurt537=0;j.manualCast296=null;j.autoApproach296=null;j.moveTo=null;j.pickTarget=null;X.target=null;j.hitSeq=[];
 G(`<span class="bad">Bạn bị hạ trong Tống Kim</span> · phe ${TK643.name[os]} +${TK643.pts.player} điểm. Hồi sinh ở doanh trại sau 5 giây.`)}
function __tk643Respawn(){const tk=j.tk;[N.x,N.y]=tk.boat?__tk643Pt(tk.Z.all)/* v700: random spot like the AI */:__tk643Near(tk.side);j.moveTo=null;j.pickTarget=null;X.target=null;N._pp=null;G(tk.boat?`Hồi sinh ở một chỗ ngẫu nhiên trên thuyền.`:`Hồi sinh ở doanh trại phe ${TK643.name[tk.side]}.`)}
function __tk643Tick(e){
 const tk=j.tk;if(!tk||!tk.v2)return!1;j.stall=0;
 if(!tk.ready){(tk.hudT=(tk.hudT||0)-e)<=0&&(tk.hudT=.5,__tk643Hud());return!1}
 tk.pot686||(tk.pot686=1,__pot686());tk.left-=e;tk.el+=e;(tk.dw680=(tk.dw680||0)-e)<=0&&(tk.dw680=1,__die680());
 if(tk.boat){for(;tk.wave<TK657.waves&&tk.el>=tk.wave*TK657.gap;)__boat657Wave();if(tk.wave>=TK657.waves&&!j.enemies.some(u=>u.tkSide===`thuy`&&!u.dead&&u.hp>0)){__tk643End(`clear`);return!0}}
 else if(!tk.marshal&&tk.el>=TK643.marshalAt){tk.marshal=1;const mp834=tk.ct?CT834.marshal:TK643.pts.marshal;for(const s of[`song`,`kim`])j.enemies.push(__tk643Marshal(s));G(`<b class="boss">Nguyên Soái</b> hai phe đã xuất hiện ở doanh trại · hạ Nguyên Soái được ${mp834} điểm${tk.ct?` (Nguyên Soái hồi sinh như quái thường)`:``}.`);j.banner={t:2.4,text:`Nguyên Soái xuất trận`,sub:`Hạ Nguyên Soái phe địch: +${mp834} điểm`}}
 tk.ct&&__ct834Tick(e);
 j.enemies.some(u=>u.dead)&&(j.enemies=j.enemies.filter(u=>!u.dead));j.corpses.length>(tk.boat?16:30)&&j.corpses.splice(0,j.corpses.length-(tk.boat?16:30))/* v658: cap the dying bodies drawn at once */;
 if(tk.marshal&&!tk.boat)for(const u of j.enemies)u.tkKind===`marshal`&&(u.hp<(u.__lhp661??u.hp)&&(u.__atk661=tk.el),u.__lhp661=u.hp);
 const tc=tk.tc=new Map;for(const u of j.enemies){const g=u.tvFighter&&u.__tkTarget;g&&g!==N&&tc.set(g,(tc.get(g)||0)+1)}
 for(let k=tk.respawn.length-1;k>=0;k--){const r=tk.respawn[k];if((r.t-=e)>0)continue;tk.respawn.splice(k,1);const u=r.kind===`mob`?__tk643Mob(r.side,r.x,r.y,r.tid):r.kind===`marshal`?__tk643Marshal(r.side)/* v834 */:__tk643AI(r.side,r.prof,r.build);if(u&&r.kind===`ai`){const p=__tk661Rally(r.side);p&&(u.x=p[0],u.y=p[1],u.__tkWp=null,u._pp=null,u.__rally686=r.side)}u&&j.enemies.push(u)}
 if(j.deadT>0){for(const u of j.enemies)u.hp>0&&ll(u,e);gl()}
 (tk.hudT=(tk.hudT||0)-e)<=0&&(tk.hudT=.25,__tk643Hud());
 if(tk.left<=0){__tk643End(`time`);return!0}return!1}
function __tk643Clock(){const t=Math.max(0,Math.ceil(j.tk.left));return`${String(t/60|0).padStart(2,`0`)}:${String(t%60).padStart(2,`0`)}`}
function __tk643Label(){const tk=j.tk;if(tk.boat)return tk.ready?`Đua Thuyền ${__tier773Name()} · ${TK643.name[tk.side]} · Chính ${tk.score.chinh} – Tà ${tk.score.ta} · đợt ${tk.wave}/${TK657.waves} · còn ${__tk643Clock()}`:`Đua Thuyền · đang chuẩn bị…`;return tk.ready?`${tk.ct?`Công Thành`:`Tống Kim`} ${__tier773Name()} · phe ${TK643.name[tk.side]} · Tống ${tk.score.song} – Kim ${tk.score.kim} · còn ${__tk643Clock()}`:`${tk.ct?`Công Thành`:`Tống Kim`} ${__tier773Name()} · đang chuẩn bị chiến trường…`}
function __tk643Hud(){
 /* v646: compact bar — score + clock on one line; "+" shows details (side, own points, deaths, AI alive, Nguyên Soái) */
 let h=o(`#tk643Hud`);const tk=j.tk;if(!tk||!tk.v2){h&&h.remove();return}
 if(!h){h=document.createElement(`section`);h.id=`tk643Hud`;h.style.cssText=`position:absolute;top:6px;left:50%;transform:translateX(-50%);z-index:30;max-width:calc(100% - 24px);background:rgba(16,13,10,.84);border:1px solid #6b5a3a;border-radius:8px;padding:3px 6px 3px 10px;font:12px "IBM Plex Mono",monospace;color:#e8dcc8;display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;justify-content:center;pointer-events:auto;box-shadow:0 2px 8px #0008`;
  h.innerHTML=`<span class="tk-s"></span><b class="tk-t" style="color:#ffd98a"></b><button class="tk-tg" type="button" title="Chi tiết" style="font:inherit;line-height:1;padding:1px 6px;border-radius:5px;border:1px solid #6b5a3a;background:#2a2218;color:#e8dcc8;cursor:pointer">+</button><button class="tk-q" type="button" title="Rời trận" style="font:inherit;line-height:1;padding:1px 6px;border-radius:5px;border:1px solid #7a3a2a;background:#3a1a14;color:#ffb0a0;cursor:pointer">Rời</button><div class="tk-x" style="position:absolute;top:calc(100% + 6px);left:50%;transform:translateX(-50%);width:min(380px,calc(100vw - 24px));box-sizing:border-box;font-size:11px;line-height:1.45;color:#cbbd9f;text-align:center;display:none;background:linear-gradient(180deg,rgba(28,20,12,.94),rgba(14,10,6,.95));border:1px solid #8a6a36;border-radius:6px;padding:8px 12px;box-shadow:0 0 0 1px rgba(0,0,0,.7),0 6px 18px rgba(0,0,0,.6)"></div>`;
  const bt=o(`#battle`);if(!bt)return;bt.appendChild(h);h.querySelector(`.tk-q`).onclick=()=>Ax(!1);
  h.querySelector(`.tk-tg`).onclick=()=>{__tk643Hud.open=!__tk643Hud.open;__tk643Hud()}}
 const set=(s,t,html)=>{const x=h.querySelector(s);x&&(html?x.innerHTML!==t&&(x.innerHTML=t):x.textContent!==t&&(x.textContent=t))},op=!!__tk643Hud.open,x=h.querySelector(`.tk-x`);
 x.style.display=op?``:`none`;set(`.tk-tg`,op?`−`:`+`);
 if(!tk.ready){set(`.tk-s`,tk.boat?`Đua Thuyền · chuẩn bị…`:tk.ct?`Công Thành · chuẩn bị…`:`Tống Kim · chuẩn bị…`);set(`.tk-t`,``);return}
 const c=s=>s===tk.side?`#7dff8a`:`#ff7a6a`;
 if(tk.boat){set(`.tk-s`,`<span style="color:${c(`chinh`)}">Chính ${tk.score.chinh}</span> – <span style="color:${c(`ta`)}">Tà ${tk.score.ta}</span> · đợt ${tk.wave}/${TK657.waves}`,1);set(`.tk-t`,__tk643Clock());
  if(op){const al=j.enemies.reduce((q,u)=>(!u.dead&&u.hp>0&&(u.tvFighter?q[u.tkSide]++:u.tkSide===`thuy`&&q.thuy++),q),{chinh:0,ta:0,thuy:0}),bs=[[`chief`,`Đầu Mục`],[`lord`,`Thủ Lĩnh`]].map(([k,n])=>j.enemies.some(u=>u.tkKind===k&&!u.dead&&u.hp>0)?n+` còn`:``).filter(Boolean).join(`, `),nx=tk.wave<TK657.waves?` · đợt sau ${Math.max(0,Math.ceil(tk.wave*TK657.gap-tk.el))}s`:``;
   set(`.tk-x`,y(`${TK643.name[tk.side]} · bạn ${tk.mine} điểm · bị hạ ${tk.deaths||0} · AI Chính ${al.chinh}/Tà ${al.ta}${tk.aiQ.length?` (+${tk.aiQ.length})`:``} · Thủy Tặc còn ${al.thuy}${bs?` (${bs})`:``}${nx}`)+__tkTop745(tk),1)}return}
 set(`.tk-s`,`<span style="color:${c(`song`)}">Tống ${tk.score.song}</span> – <span style="color:${c(`kim`)}">Kim ${tk.score.kim}</span>`+(tk.ct&&tk.pillar?` · Long Trụ: ${tk.pillar.tkSide===`song`||tk.pillar.tkSide===`kim`?`<span style="color:${c(tk.pillar.tkSide)}">${TK643.name[tk.pillar.tkSide]}</span>`:`chưa ai chiếm`}`:``),1);
 set(`.tk-t`,__tk643Clock());
 if(op){const al=j.enemies.reduce((q,u)=>(u.tvFighter&&!u.dead&&u.hp>0&&q[u.tkSide]++,q),{song:0,kim:0});
  set(`.tk-x`,y(`Phe ${TK643.name[tk.side]} · bạn ${tk.mine} điểm · bị hạ ${tk.deaths||0} · AI Tống ${al.song}/Kim ${al.kim}${tk.aiQ.length?` (+${tk.aiQ.length})`:``} · `+(tk.marshal?`Nguyên Soái: `+[`song`,`kim`].map(s=>TK643.name[s]+(j.enemies.some(u=>u.tkKind===`marshal`&&u.tkSide===s&&u.hp>0)?` còn`:` hạ`)).join(`, `):`Nguyên Soái sau ${Math.max(0,Math.ceil((TK643.marshalAt-tk.el)/60))} phút`))+__tkTop745(tk),1)}}
/* v646: Tỷ Võ opponents and AI Tống Kim ride a horse half of the time, like training AI (drawn with the AI mounted renderer) */
function __tvRide644(a){if(!a)return a;a.tvAvatar&&(a.tvAvatar.__anim734=__anim734(a.tvSkills&&a.tvSkills[0]),a.tvAvatar.__mag733=a.tvAvatar.__anim734>10)/* v734: pose from the main skill's CharAnimId */;a.tvRide=!(a.tvSkills&&a.tvSkills[0]&&__hl730(a.tvSkills[0].id))/* v731: rides only when the main skill can be used on horseback (was random: v646 half, v730 a quarter) */;if(a.tvRide){/* the mounted look needs a horse item (gm() only switches to riding poses with one) */try{const L=(i.items[10]&&i.items[10].list||[]).filter(h=>h&&h.k!=null),p=L.length?L[Math.random()*L.length|0]:null,hs=p&&Ki(10,p.k,p.lvl,0);hs&&a.tvAvatar?a.tvAvatar={...a.tvAvatar,eq:{...a.tvAvatar.eq,horse:hs}}:a.tvRide=!1}catch(x){a.tvRide=!1}}/* looks only: speed and stats unchanged (STANDARD v555: mounts are not part of the balance) */return a}
function __tvRideDraw644(e,t,n,r){if(!t.tvRide||!t.tvAvatar||typeof xm!=`function`)return 0;if(!t.tvJx){if(t.tvJxTry>3||!window.__prepareAIVisual321)return 0;t.tvJxTry=(t.tvJxTry||0)+1;const q={mounted:!0,avatar:t.tvAvatar,jx:null};t.tvJx=window.__prepareAIVisual321(q)||null;if(!t.tvJx||!t.tvJx.ride||!/骑马/.test(t.tvJx.asc&&t.tvJx.asc.st||``)){t.tvJx=null;t.tvRide=!1;return 0}try{typeof Sm==`function`&&Sm(t.tvJx)}catch(x){}}
 const act=r===`mag`?`at`:r,oj=j.jx,oP=j.P;let a=0;try{j.jx=t.tvJx;t.tvP&&(j.P={...t.tvP,main:t.tvSkills&&t.tvSkills[0]||t.tvP.main});window.__rideNoBuild727=!__rideAllow727(t);window.__rideAI727=!0;a=xm(act,t.dir||0,t.actT||0,t.x,t.y,Jd,n,null,!0,t.actT||0,t.dir||0,!1,t)}catch(x){a=0}finally{window.__rideNoBuild727=!1;window.__rideAI727=!1;j.jx=oj;j.P=oP}return a||0}
function __tk643End(why){
 const tk=j.tk;if(!tk)return;if(tk.boat)return __boat657End(why);const op=__tk643Opp(tk.side||`song`),me=tk.score[tk.side||`song`]||0,them=tk.score[op]||0,leave=why===`leave`||!tk.ready,win=!leave&&me>them,draw=!leave&&me===them;
 const tok=Math.round((10+Math.min(60,tk.mine/25))*(1+I.lvl/100)*KS()*(win?1.5:draw?1.25:1)*(leave&&!tk.ready?0:1)),z=Z();tk.ct?z.ctTok=(z.ctTok||0)+tok/* v835: Công Thành Lệnh */:z.tkTok=(z.tkTok||0)+tok;{const T=tk.ct?__ctTx835():Tx();T.best=Math.max(+T.best||0,tk.mine|0)}/* v774: best points today */win&&(tk.ct?z.stat.ctWins=(z.stat.ctWins||0)+1:z.stat.tkWins=(z.stat.tkWins||0)+1);tk.ct&&__ct836Unblock(tk);
 const n834=tk.ct?`Công Thành`:`Tống Kim`,res=leave?`Rời ${n834}`:win?`<b class="up">Phe ${TK643.name[tk.side]} thắng!</b>`:draw?`Hai phe hòa`:`<b class="bad">Phe ${TK643.name[tk.side]} thua</b>`;
 G(`${res} · Tống ${tk.score.song} – Kim ${tk.score.kim} · điểm của bạn ${tk.mine} · +${tok} ${tk.ct?`Công Thành Lệnh`:`Tống Kim Lệnh`}`);
 leave||__tk841Res(n834,win,draw,tk.score.song|0,tk.score.kim|0,`phe Tống`,`phe Kim`,tk.mine)/* v841: ticker */;
 j.banner={t:5,res710:!0,text:leave?`Rời ${n834}`:win?`Thắng ${n834}`:draw?`${n834} hòa`:`Thua ${n834}`,sub:`Tống ${tk.score.song} – Kim ${tk.score.kim} · +${tok} ${tk.ct?`Công Thành Lệnh`:`Tống Kim Lệnh`}`};
 tk.aiQ=[];tk.job=null;j.tk=null;try{F()}catch(e){}j.field=null;tk.map&&(j.free459=tk.prevFree||null,Ik(ic(Math.min(I.stage,ct))),__safe759());typeof P==`function`&&P();j.enemies=[];j.corpses=[];I.wave=1;j.spawnT=.5;j.zoneShown=null;
 if(j.deadT>0||j.life<=0){j.deadT=0;j.life=j.P.life;j.mana=j.P.mana}
 __tk643Hud();L();Y()}
/* v647: Tống Kim and Đi thuyền have no daily limit; each entry costs the price of 50 of the best life/mana potions the player's level can use (average of the two) */
function __fee647(){/* v648: 50 x the most expensive potion the character's level can use */let m=0;for(const p of i.potions||[])I.lvl>=Nc(p)&&(m=Math.max(m,Fc(p)));return Math.round(50*m)}
/* v649: Tống Kim ranks by points earned in the match (player: own points, AI Tống Kim: points of its kills) */
const TK649R=[[0,`Binh sĩ`],[100,`Hiệu úy`],[300,`Thống lĩnh`],[600,`Phó tướng`],[1000,`Đại tướng`]];
function __tk649Rank(p){let r=TK649R[0][1];for(const[v,n]of TK649R)p>=v&&(r=n);return r}
function __tk649Title(a){const pr=a.__tkProf||{};a.tvTitle=(j.tk&&j.tk.boat?`${TK643.name[a.tkSide]} · ${pr.factionName||``}`:`${TK643.name[a.tkSide]} ${__tk649Rank(pr.__pts||0)} · ${pr.factionName||``}`)+(a.tvDiff686===2?` · Tông sư`:a.tvDiff686===1?` · Cao thủ`:``)}
function __tk649Me(){const tk=j.tk;return tk.boat?TK643.name[tk.side]:`${TK643.name[tk.side]} ${__tk649Rank(tk.mine||0)}`}
/* v649: Nguyên Soái look = the original Tống Kim marshal NPCs (宋军大将军 enemy004 / 金军大将军 enemy006, settings/npcs.txt), sheets built from their .spr */
const TK649A={"enemy004":{"st":{"f":"enemy004_st.webp","n":15,"d":8,"w":62,"h":81,"ax":31,"ay":75,"ms":143,"fixed":1},"run":{"f":"enemy004_run.webp","n":14,"d":8,"w":62,"h":82,"ax":31,"ay":74,"ms":71,"fixed":1},"at":{"f":"enemy004_at.webp","n":19,"d":8,"w":94,"h":99,"ax":47,"ay":80,"ms":62,"fixed":1},"hurt":{"f":"enemy004_hurt.webp","n":6,"d":8,"w":72,"h":82,"ax":36,"ay":76,"ms":83,"fixed":1},"die":{"f":"enemy004_die.webp","n":13,"d":8,"w":156,"h":115,"ax":78,"ay":79,"ms":100,"fixed":1}},"enemy006":{"st":{"f":"enemy006_st.webp","n":12,"d":8,"w":128,"h":98,"ax":64,"ay":75,"ms":143,"fixed":1},"run":{"f":"enemy006_run.webp","n":15,"d":8,"w":130,"h":92,"ax":65,"ay":75,"ms":71,"fixed":1},"at":{"f":"enemy006_at.webp","n":14,"d":8,"w":196,"h":176,"ax":98,"ay":148,"ms":62,"fixed":1},"hurt":{"f":"enemy006_hurt.webp","n":8,"d":8,"w":128,"h":105,"ax":64,"ay":82,"ms":83,"fixed":1},"die":{"f":"enemy006_die.webp","n":15,"d":8,"w":172,"h":148,"ax":86,"ay":107,"ms":100,"fixed":1}}};
function __tk649Look(o,side){try{a.anim&&!a.anim.enemy004&&Object.assign(a.anim,TK649A);const key=side===`song`?`enemy004`:`enemy006`,id=side===`song`?9601:9602;T[id]||(T[id]={...T[o.tid],anim:key,img:null,sz:null,n:`Nguyên Soái`});o.tid=id;o.img=null;o.sz=null}catch(e){}}
/* v657: Đua Thuyền */
function __boat657Start(){
 j.town&&J_();j.tower&&Ly(!1);window.JMO_V278&&!window.JMO_V278[9343]&&(window.JMO_V278[9343]=TK664N)/* v664: the boat lengthened by joining copies of its deck; v819 (owner): 35% shorter, map id 9342 (new file, no cached 9338 picture) */;const id=window.JMO_V278&&window.JMO_V278[9343]?9343:window.JMO&&window.JMO[mw.map]?mw.map:mw.fallback;
 j.field=null;j.moveTo=null;j.pickTarget=null;X.target=null;
 j.tk={wave:0,score:{chinh:0,ta:0},kills:0,v2:!0,boat:!0,mine:0,deaths:0,respawn:[],aiQ:[],builds:new Map,cache:new Map,left:TK657.dur,el:0,need:0,prevFree:j.free459||null,map:{id,n:mw.n,m:[T[pw]?pw:674],boss:T[pw]?pw:674}};__tier773Set(j.tk);
 j.free459=null;typeof P==`function`&&P();j.enemies=[];j.corpses=[];j.ground=[];j.hitSeq=[];j.fx=[];j.spawnT=.5;j.stall=0;
 j.zoneShown=`boat`;Wt(id);[N.x,N.y]=__spawn379(D.w/2,D.h/2);j.bgImg=z(`img/z/${id}.jpg`);jf();Fm(mw.fallback);
 j.life=j.P.life;j.mana=j.P.mana;j.banner={t:2.6,text:`Đua Thuyền · ${mw.n}`,sub:`${__tier773Name()} · Chính Phái – Tà Phái · 6 đợt Thủy Tặc · 10 phút`};j.logDirty=!0;J(!0);Y()}
function __boat657Pirate(kind,x,y){const tk=j.tk,L=Math.max(10,I.lvl),tid=tk.map.m[0],o=xc(tid,kind===`mob`?L:L+2,kind===`mob`?`elite`:`boss`,x,y);
 kind===`chief`?(o.hp=o.max*=5,o.dmg*=1.2,o.n=`Đầu Mục Thủy Tặc`):kind===`lord`?(o.hp=o.max*=10,o.dmg*=1.4,o.goldBoss=!0,o.n=`Thủ Lĩnh Thủy Tặc`):o.n=`Thủy Tặc`;
 o.tk=!0;o.tkSide=`thuy`;o.tkAlly=!1;o.tkKind=kind;o.__tkTid=tid;o.homeX=x;o.homeY=y;o.aggro=!1;return o}
function __boat657Wave(){
 const tk=j.tk,n=++tk.wave,A=tk.Z.all,per=TK657.per;
 /* evenly over the deck: one pirate in each 1/20 slice along the boat, random point inside the slice */
 const alive=j.enemies.reduce((c,u)=>c+(u.tkSide===`thuy`&&u.tkKind===`mob`&&!u.dead&&u.hp>0),0),cnt=Math.max(0,Math.min(per,TK657.cap-alive))/* v658: at most 60 ordinary pirates alive on the boat */;
 for(let q=0;q<cnt;q++){const a=Math.floor(q*A.length/cnt),b=Math.max(a+1,Math.floor((q+1)*A.length/cnt)),[x,y]=__tk643Pt(A.slice(a,b));j.enemies.push(__boat657Pirate(`mob`,x,y))}
 const bk=n===TK657.waves?`lord`:n===3?`chief`:null;if(bk){const[x,y]=__tk643Pt(A.slice(A.length*.3|0,A.length*.7|0));j.enemies.push(__boat657Pirate(bk,x,y))}
 n>1&&(j.banner={t:2,text:`Thủy Tặc đợt ${n}/${TK657.waves}`,sub:bk===`lord`?`Thủ Lĩnh Thủy Tặc xuất hiện!`:bk?`Đầu Mục Thủy Tặc xuất hiện!`:`${cnt} Thủy Tặc nhảy lên thuyền`});
 G(`⛵ Thủy Tặc đợt ${n}/${TK657.waves}: ${cnt} tên lên thuyền${bk===`lord`?` cùng <b style="color:#ffd24a">Thủ Lĩnh Thủy Tặc</b>`:bk?` cùng <b class="boss">Đầu Mục Thủy Tặc</b>`:``}.`)}
/* rewards for the player: ordinary pirates when the player lands the kill, Đầu Mục / Thủ Lĩnh when the player hit them at least once.
 * Big EXP (pirates and Đầu Mục 5x, Thủ Lĩnh 10x of a normal kill of the same class); Đầu Mục drops like trùm cam + 50% one gold item,
 * Thủ Lĩnh like Trùm Hoàng Kim (1 gold set item) */
function __boat657Loot(e){try{vl(e);const m=e.tkKind===`lord`?9:4;j.jrOn=!0;bl(bc(e.L)*dc[e.cls].xp*pc().rew*2*m);j.jrOn=!1;
 typeof xb==`function`&&xb(e);typeof An==`function`&&An(e);
 e.tkKind===`lord`?zv({set:1,fd:10},`Hạ Thủ Lĩnh Thủy Tặc`):e.tkKind===`chief`&&Math.random()<.5&&zv({set:1},`Hạ Đầu Mục Thủy Tặc`)}catch(x){j.jrOn=!1;console.error(x)}}
function __boat657End(why){
 const tk=j.tk,me=tk.side||`chinh`,op=__tk643Opp(me),a=tk.score[me]||0,b=tk.score[op]||0,leave=why===`leave`||!tk.ready,win=!leave&&a>b,draw=!leave&&a===b,sc=`Chính ${tk.score.chinh} – Tà ${tk.score.ta}`;let rw=``;
 if(!leave){try{DC().boat=_s(DC().boat)+1;const o=OC();o.boatN=_s(o.boatN)+1;zv({gold:win?6e3:3e3,fd:win?20:10,item:5,xpp:win?.04:.02},`Đua Thuyền ${mw.n}`);const L=jC(1),n=u(Math.floor(L/15)+1,1,co),h=win?6:draw?4:3;k(`ht`,n,h);rw=`${h} Huyền Tinh cấp ${n}, ${[qC(L),qC(L)].join(`, `)}`;Math.random()<(win?.06:.03)&&(k(`misc`,`wc`),rw+=`, 1 Thủy Tinh Trắng`);iy(`boat`)}catch(x){console.error(x)}}
 const res=leave?`Rời thuyền`:win?`<b class="up">${TK643.name[me]} thắng!</b>`:draw?`Hai phe hòa`:`<b class="bad">${TK643.name[me]} thua</b>`;
 leave||__tk841Res(`Đua Thuyền`,win,draw,tk.score.chinh|0,tk.score.ta|0,`Chính Phái`,`Tà Phái`,tk.mine)/* v841: ticker */;
 G(`⛵ ${res} · ${sc} · điểm của bạn ${tk.mine}${why===`clear`?` · đã quét sạch Thủy Tặc`:``}${rw?` · thưởng: ${rw}`:` · không có thưởng`}`);
 j.banner={t:5,res710:!0,text:leave?`Rời thuyền`:win?`Thắng Đua Thuyền`:draw?`Đua Thuyền hòa`:`Thua Đua Thuyền`,sub:sc};
 tk.aiQ=[];tk.job=null;j.tk=null;try{F()}catch(e){}j.field=null;j.free459=tk.prevFree||null;Ik(ic(Math.min(I.stage,ct)));__safe759();typeof P==`function`&&P();j.enemies=[];j.corpses=[];I.wave=1;j.spawnT=.5;j.zoneShown=null;
 if(j.deadT>0||j.life<=0){j.deadT=0;j.life=j.P.life;j.mana=j.P.mana}
 typeof sy==`function`&&sy();__tk643Hud();L();Y()}
/* v823 (owner): v819-v820 cut 35% and left visible joins (the wall repeats only every 480 px), so the deck is 25% shorter instead: exactly one of the v664 repeats removed (tools/maps-v459/boat823.py), no join at all: 4480 x 2520, walkable 3.50 million px². v824: tables, chairs, stands and the display shelf redrawn in front of the wall (the original picture drew the wall over them), from the original scene of play.htz.vn with objects ordered by their position against wall lines (tools/maps-v459/boat824_sort.py); map id 9342. v825 (owner): the whole picture redrawn from the original scene sprites, whole pieces only, each repeated row joined where its own spacing continues, scrolls hung on the walls and furniture drawn in front (tools/maps-v459/boat825/); map id 9343. */
/* v664: Đua Thuyền map 9342 = the original boat 337 (scene 中原北区\\渡船, unscaled) lengthened: three copies of the picture and of the walk grid
 * shifted by (960,480) px along the boat (a multiple of the 64x32 floor / water tiles), cut along the short axis where the copies match best
 * (tools/maps-v459/boat664.py); the hull rail and walls stay as drawn, the deck is twice as long (walkable 4.66 million px²). */
const TK664N={"w":4480,"h":2520,"gw":560,"gh":315,"cw":8,"ch":8,"native":1,"ok":"AMunAQEGAKgEAQoApAQBDgCgBAESAJ0EARUAmwQBFwCZBAEZAJcEARsAiAQBKgCEBAEuAIAEATEA/QMBMwD7AwE2APgDAToA9AMBPgDwAwFCAOwDAUkA5QMBSwDjAwFOAOADAVIA3QMBVQDbAwFXANgDAVoA1AMBXgDQAwFhAM0DAWMAywMBZgDIAwFqAMUDAW0AwwMBbwDBAwFxAL8DAXMAvQMBdQC7AwF3ALADAYIBAKwDAYYBAKkDAYkBAKcDAYsBAJwDAZYBAJgDAZoBAJQDAaIBAIwDAaYBAIgDAakBAIUDAasBAIMDAa4BAIADAbIBAPwCAboBAPQCAb4BAPACAcIBAOwCAcYBAOgCAcoBAOQCAc4BAOACAdIBANwCAdYBANgCAdoBANQCAd4BANACAeIBAMwCAeYBAMgCAeoBAMQCAe4BAMACAfIBALwCAfYBALgCAf4BALACAYICAKwCAYYCAKgCAYoCAKQCAY4CAKACAZICAJwCAZYCAJgCAZoCAJQCAZ4CAJACAaICAIwCAaYCAIgCAaoCAIUCAawCAIQCAawCAIUCAawCAIYCAawCAIYCAasCAIcCAakCAIkCAagCAIoCAagCAIoCAagCAIoCAagCAIoCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAbACAIICAbACAIICAa4CAIQCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAbACAIICAbACAIICAbACAIICAbACAIICAbACAIICAbACAIICAbACAIICAbACAIICAbACAIICAbACAIICAbACAIICAbACAIICAa8CAIMCAa0CAIUCAawCAIYCAawCAIYCAasCAIcCAakCAIkCAagCAIoCAagCAIoCAagCAIoCAagCAIoCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAbACAIICAbACAIICAbACAIICAbACAIICAbACAIICAbACAIICAa8CAIMCAa0CAIUCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAawCAIYCAaoCAIgCAaYCAIwCAZ4CAJQCAZoCAJgCAZcCAJsCAZUCAJ0CAZMCAJ8CAZECAKECAY4CAKQCAYoCAKgCAYYCAKwCAYICALACAf4BALQCAfoBALgCAfYBALwCAfIBAMACAe4BAMQCAeoBAMgCAeYBAMwCAeIBANACAd4BANQCAdoBANgCAdYBANwCAdIBAOACAcsBAOcCAckBAOkCAcYBAOwCAcIBAPACAb4BAPQCAboBAPgCAaYBAAYBCgD8AgGiAQAKAQYAgAMBngEAlAMBmgEAmAMBlgEAnAMBkgEAoAMBjwEAowMBjQEApQMBiwEApwMBiQEAqQMBiAEAqgMBiAEAqgMBhgEArAMBggEAsAMBfgC0AwF6ALgDAXYAvAMBcgDAAwFuAMQDAWoAyAMBZgDMAwFiANADAV4A1AMBWgDYAwFWANwDAVIA4AMBTgDkAwFKAOgDAUYA7AMBQgDwAwE+APQDAToA+AMBNgD8AwEyAIAEAS4AhAQBKgCIBAEmAIwEASIAkAQBHgCUBAEaAKQEAQoAqAQBBgDzZQ==","boat664":1,"boat823":1};
/* v661: Tống Kim — while a side's Nguyên Soái is under attack (lost HP in the last 10 s), that side's AI that respawn appear on walkable ground near it */
function __tk661Rally(side){const tk=j.tk;if(!tk||tk.boat||!tk.marshal)return null;const m=j.enemies.find(u=>u.tkKind===`marshal`&&u.tkSide===side&&!u.dead&&u.hp>0);
 if(!m||m.__atk661==null||tk.el-m.__atk661>TK661.rally)return null;if(j.enemies.reduce((c,u)=>c+(u.__rally686===side&&u.tkSide===side&&!u.dead&&u.hp>0),0)>=5)return null;/* v686: at most 5 living AI guard their Nguyên Soái at a time */const g=Ht.g,R=TK661.rallyR,L=[];
 for(const k of tk.Z.all){const x=(k%g.gw+.5)*g.cw,y=((k/g.gw|0)+.5)*g.ch,d=Math.hypot(x-m.x,y-m.y);d>=60&&d<=R&&L.push(k)}
 return L.length?__tk643Pt(L):null}
/* v668: no longer used (Đua Thuyền AI spawn and patrol like Tống Kim AI again). v664: Đua Thuyền — AI spread evenly along the boat: the deck is cut into one slice per AI (cells ordered along the boat), each AI starts in its own
 * slice and patrols its slice and the two next to it; a respawned AI takes the slice with the fewest AI. Pirates already come one per 1/20 of the boat. */
function __boat664N(){return TK657.ais*2-1}
function __boat664Cells(i,w){const A=j.tk.Z.all,n=__boat664N(),a=Math.max(0,i-w),b=Math.min(n-1,i+w);return A.slice(Math.floor(a*A.length/n),Math.max(Math.floor(a*A.length/n)+1,Math.floor((b+1)*A.length/n)))}
function __boat664Put(u,i){const n=__boat664N();i=((i%n)+n)%n;u.__slice664=i;const[x,y]=__tk643Pt(__boat664Cells(i,0));u.x=x;u.y=y;u.__tkWp=null;u._pp=null;return u}
function __boat664Free(){const n=__boat664N(),c=new Array(n).fill(0);for(const u of j.enemies)u.tvFighter&&u.__slice664!=null&&!u.dead&&u.hp>0&&c[u.__slice664]++;let b=0;for(let i=1;i<n;i++)c[i]<c[b]&&(b=i);return b}
/* v672/v673: damage return of AI (Tỷ Võ / Tống Kim / Đua Thuyền / training AI) — only the factions that have a return skill, from those skills at the AI level (Thiếu Lâm La Hán Trận + Đại Thừa Như Lai Chú, Cái Bang Hóa Hiểm Vi Di, Thúy Yên Hộ Thể Hàn Băng taken as always on); gear return does not count for AI:
 * melee hits are returned by meleedamagereturn_p, ranged hits by rangedamagereturn_p. Hỏa Liên Phần Hoa (melee) and Thúc Phược Chú / Túy Tiên Tá Cốt (ranged)
 * take their shown % off it (at most 90% of it). Returned to the player it goes through the same caps as AI damage on the player (Tỷ Võ 15% / Tống Kim window). */
function REF673(u){if(!u)return{m:0,r:0};if(u.__ref673)return u.__ref673;const fx=u.tvFxState||null,fac=fx?fx.fac:u.fac,sk=fx?fx.sk673:u.sk,r={m:0,r:0};
 if(sk&&(fac===`shaolin`||fac===`gaibang`||fac===`cuiyan`)){const g=(id,k)=>{const L=+sk[id]||0;if(!L||!w[id])return 0;const v=Xe(w[id],k,L);return v?Math.max(0,+v[0]||0):0};
  if(fac===`shaolin`){r.m=Math.max(g(16,`meleedamagereturn_p`),g(202,`meleedamagereturn_p`));r.r=Math.max(g(16,`rangedamagereturn_p`),g(202,`rangedamagereturn_p`));if(+sk[709]>0&&typeof advancedValues310==`function`){const o=I;let v=null;try{I=Object.assign({},o,{fac,sk});v=advancedValues310(709,+sk[709]||0)}catch(e){}finally{I=o}v&&(r.m+=+v.reflectPct||0,r.r+=+v.reflectPct||0)/* v675: La Hán Trận and Đại Thừa Như Lai Chú stack again (each hit is capped at 5% life) */}}
  else if(fac===`gaibang`)r.m=g(129,`meleedamagereturn_p`);
  else{r.m=g(100,`meleedamagereturn_p`);r.r=g(100,`rangedamagereturn_p`)}}
 return u.__ref673=r}
function RF672(atk,t,c){if(!t||!t.tvFighter||!(c>0)||j.deadT>0||j.life<=0)return;const R=REF673(t),mel=atk&&atk.melee!=null?!!atk.melee:!(atk&&atk.ranged);let pct=mel?R.m:R.r;if(!(pct>0))return;
 const cm=typeof Kl==`function`?Kl(t):null,red=cm?(mel?cm.ret:cm.rret):0;red>0&&(pct*=Math.max(.1,1-red/100));{const rr=(+j.P.retRes675||0)+(+(mel?j.P.retResM675:j.P.retResR675)||0);rr>0&&(pct*=Math.max(.1,1-rr/100))}/* v675: Kháng phản đòn of the player (Huyền Thiên Vô Cực, gear) takes its % off */let v=Math.min(c*pct/100,j.P.life*.05)/* v673: at most 5% of the player's max life */;
 j.tyvo&&typeof aS==`function`&&(v=aS(v));j.tk&&j.tk.v2&&(v=__tk643Cap(t,`d`,v,j.P.life));window.__ln657&&(v=window.__ln657(v));if(!(v>0))return;
 j.life-=v;j.lastHit=`Phản đòn của `+t.n;rf(N.x+s(-10,10),N.y-46,`-`+d(v)+` phản đòn`,`#ff9a5a`,11)}
function __rf672u(a,t,dm){const R=REF673(t),sk=a.tvSkills&&a.tvSkills[0],mel=a.tvFighter&&sk&&sk.melee!=null?!!sk.melee:!a.ranged;let pct=mel?R.m:R.r;if(!(pct>0))return;
 const cm=typeof Kl==`function`?Kl(t):null,red=cm?(mel?cm.ret:cm.rret):0;red>0&&(pct*=Math.max(.1,1-red/100));{const rr=RR675(a);rr>0&&(pct*=Math.max(.1,1-rr/100))}let v=dm*pct/100;a.tvFighter&&(v=Math.min(v,a.max*.05))/* v673: at most 5% of an AI's max life */;a.__unit736=1;a.hp-=v;a.__unit736=0;a.hp<=0&&(a.hp=0,a.__tkKiller=t.tkSide,a.__killOwner452=`ai`)}
/* v675: Kháng phản đòn of an AI attacker: Côn Lôn Huyền Thiên Vô Cực (returnres_p) at the AI level */
/* v676: effective level of a 120 skill = points + all-skill + own-skill bonuses (like other skills), so it keeps growing past 20 */ function LV676(id){let b=0;try{b=+(I&&I.sk&&I.sk[id])||0}catch(e){}if(!(b>0))return 0;const c=LV676.c;if(c)return b+(+c.d||0)+(+(c.s&&c.s[id])||0);let P=null;try{P=j&&j.P}catch(e){}return b+(+(P&&P.plusSkill)||0)+(+(P&&P.skAdd&&P.skAdd[id])||0)} /* v680: keep the player's mounted death pose (current facing) loaded in Tống Kim / Đua Thuyền, so a death plays at once instead of holding the riding pose until respawn */ function __die680(){try{const e=j.jx;if(!e||!e.ride||!window.__jxRiding33||typeof nm!=`object`||!nm||j.deadT>0)return;const g=nm.tabs[e.sx]||{};for(const n in am){const r=e.rows[sm[n]];if(r==null||r<0)continue;const i=((g[n]||{})[r]||{})[`骑马死亡`];if(!i)continue;const k=cm(e.sx,i),m=nm.sheets[k];if(!m||!window.__jxRiding33.has(k))continue;window.__jxRiding33.complete(k,Math.floor((N.dir||0)%8*m[5]/8),1)}}catch(x){}} /* v682: Tống Kim / Đua Thuyền auto — stay on one target until it dies; a new target is the weakest (lowest % HP) in attack range, ties by rank (Nguyên Soái > Thủ Lĩnh > Đầu Mục > AI > Thống Lĩnh > Hiệu úy > Thủy Tặc > Binh sĩ), then distance */ function __tkRank681(u){return u.tkKind===`marshal`?8:u.tkKind===`lord`?7:u.tkKind===`chief`?6:u.tvFighter?5:u.cls===`boss`?4:u.cls===`elite`?3:u.tkSide===`thuy`?2:1} /* v741: Tống Kim / Đua Thuyền auto picks by element first: an AI of the element the player's element overcomes (Thổ -> Thủy) comes first,
   then everything else, and an AI of the element that overcomes the player (Mộc -> Thổ) last; inside a tier the old order (lowest life
   share, rank, distance) holds. */ function __tkTier741(ps,u){if(!u.tvFighter||!(ps>=0)||!(u.series>=0))return 1;return re(ps,u.series)?0:re(u.series,ps)?2:1}
 function __tkPick681(e,t,find,block,range2){const tk=j.tk;if(!tk)return;const ok=u=>u&&!u.dead&&u.hp>0&&!u.tkAlly&&!(block&&Hc(u));const f=tk.focus681;if(ok(f)&&t.includes(f)&&(f.x-N.x)**2+(f.y-N.y)**2<=range2)return f;tk.focus681=null;const ar=Math.max(e.main.rad||0,e.basic.rad||0)+40,ar2=ar*ar;const ps741=e.main&&e.main.series>=0?e.main.series:C[I.fac]&&C[I.fac].series;let best=null,bk=0,bp=0,br=0,bd=0,nearest=null,nd=Infinity;for(const u of t){if(!ok(u))continue;const d=(u.x-N.x)**2+(u.y-N.y)**2;if(d<nd){nd=d;nearest=u}if(d>ar2)continue;const k=__tkTier741(ps741,u),p=u.hp/Math.max(1,u.max||u.hp),r=__tkRank681(u);if(!best||k<bk||k===bk&&(p<bp-.005||Math.abs(p-bp)<=.005&&(r>br||r===br&&d<bd))){best=u;bk=k;bp=p;br=r;bd=d}}if(best){tk.focus681=best;return best}if(find&&nearest&&nd<=range2)return j.moveTo&&ok(j.moveTo)&&t.includes(j.moveTo)?j.moveTo:nearest;return} /* v683: skill-effect budget per frame — when more effects are on screen than the budget (PC 70, phone 35), effects cast by AI or far from the player (> 350 px) are drawn only in part (a fixed share per effect, so nothing flickers); the player's own effects near the character are always drawn. Damage and timing are untouched. */ const FXB683S={t:0,n:0,last:0,skipped:0,near:0,far:0,lastNear:0,lastFar:0,keep:1,limit:0,frames:0}; const FXB703size=new WeakMap; let FXB703mob=null,FXB703cv=null;
/* v703: effect budget by drawn area (canvas pixels), not by count. Effects near the player (500 px since v724), near the player's current target (220 px) or cast by the player are always drawn; when the far AI effects of a frame cover more than the budget, each keeps a fixed share (stable per effect, no flicker) so the screen fills less. Damage, timing and skill setup are untouched. */
function FXB703px(e){const L=e.sprites||(e.s?[e.s]:null);if(!L)return 0;let a=0;for(const s of L){if(!s)continue;let z=FXB703size.get(s);if(z===undefined){z=Math.max(+s.w||0,+s.h||0);if(s.rects)for(let i=0;i<s.rects.length;i+=6)z=Math.max(z,+s.rects[i+2]||0,+s.rects[i+3]||0);FXB703size.set(s,z)}const k=(+e.scale||1)*(e.sprites?5/7*(Number.isFinite(s.scale)&&s.scale>0?s.scale:1):1)*z;a+=k*k}return a}
function FXB683(e){const now=performance.now(),S=FXB683S;if(now-S.t>6){S.lastNear=S.near;S.lastFar=S.far;S.near=S.far=0;S.frames++;
  if(FXB703mob===null||S.frames%120===0)FXB703mob=!!(window.__lite813||window.matchMedia?.('(pointer: coarse)').matches||innerWidth<700)/* v813: light mode */;
  const c=FXB703cv&&FXB703cv.isConnected?FXB703cv:(FXB703cv=document.getElementById('arena')),cw=c&&c.width||1280,ch=c&&c.height||720,cs=c&&c.clientWidth?cw/c.clientWidth:1,zw=typeof Kd!=='undefined'&&Kd>0?Kd:1;
  S.ppw=cs*zw*1.4/* canvas px per world unit (approx.) */;S.limit=cw*ch*(FXB703mob?.32:.55)/* v760: was .2 / .5 (v757), .45 / .8 before */;
  {const k0=S.lastFar>0?Math.max(FXB703mob?.25:.3,Math.min(1,(S.limit-S.lastNear)/S.lastFar)):1;S.keep=S.keep==null?k0:k0<S.keep?S.keep+(k0-S.keep)*.15:S.keep+(k0-S.keep)*.03}/* v760: the share moves slowly, so effects do not switch on and off from frame to frame */}
 S.t=now;S.n++;if(!e)return false;
 const x=e.x??e.x2??e.x1,y=e.y??e.y2??e.y1,px=FXB703px(e)*(S.ppw||1)**2;
 /* v724: always drawn in every mode, and only these: effects within 500 px of the player (a flying effect by where it is now), effects within 220 px of the player's target, and every effect the player casts */
 let cx=x,cy=y;if(e.x==null&&Number.isFinite(e.x1)&&Number.isFinite(e.x2)&&Number.isFinite(e.y1)&&Number.isFinite(e.y2)){const f=e.life>0?Math.min(1,Math.max(0,(+e.t||0)/e.life)):1;cx=e.x1+(e.x2-e.x1)*f;cy=e.y1+(e.y2-e.y1)*f}
 /* v757 (owner): only the player's own skill effects are always drawn in full; every other effect (AI, monsters, near or far) shares the budget, which is smaller (PC 50%, phone 20% of the canvas area, at least 10% / 5% of each kept) */const me=e.__me703||!Number.isFinite(cx)||!Number.isFinite(cy);
 if(me){S.near+=px;return false}
 /* v778 (owner): the main picture of every skill is always drawn - for AI too - so you see which skill each one uses; only what surrounds the hit is budgeted:
    main = a skill's own flying and standing images; surrounding = its trails, what its hits and flight ends spawn, and explosions (boom).
    On PC every effect within 500 px of the player (v779; 700 in v778) is drawn in full (AI too); phones keep the budget everywhere for what surrounds. */
 /* v779: main / surrounding is marked where the effect is made (trails carry __trail333, what a hit or a flight's end spawns carries __advancedImpact339 / __logicalImpact435),
    no longer guessed from depth (some skills fire their real missiles 2 levels down). Both answers are decided once per effect (the 700 px circle too), so nothing flickers. */
 const main=e.__m778??(e.__m778=e.k!==`boom`&&!e.__trail333&&!e.__logicalImpact435&&!e.__advancedImpact339);
 if(main){S.near+=px;return false}
 if(e.__n778===undefined)e.__n778=!FXB703mob&&!!N&&(cx-N.x)**2+(cy-N.y)**2<25e4/* v779 (owner): 500 px (v778: 700) */;
 if(e.__n778){S.near+=px;return false}
 S.far+=px;
 /* v760: each effect is decided once, when it is first drawn, and keeps that answer for its whole life (no flicker) */if(e.__d760===undefined){const k=e.__k683??(e.__k683=Math.random());e.__d760=k>=S.keep}if(!e.__d760)return false;S.skipped++;return true} window.VLI_FX_BUDGET683={status:()=>({...FXB683S})}; /* v686: entering Tống Kim / Đua Thuyền gives 50 of the best recovery potion (sinh lực + nội lực) the character's level can use; they stack with what is already in the bag */ function __pot686(){try{if(typeof TV509pot!==`function`||typeof vv!==`function`)return;const p=TV509pot(`both`);if(!p)return;const s=vv(`both`);s[p.tier]=(s[p.tier]||0)+50;typeof Sv===`function`&&Sv();typeof L===`function`&&L();G(`Nhận <b>50 ${y(p.n)}</b> (bình phục hồi) khi vào ${j.tk&&j.tk.boat?`Đua Thuyền`:`Tống Kim`}.`)}catch(x){}} /* v687: each Tống Kim / Đua Thuyền AI is made Ngang sức 60%, Cao thủ 30%, Tông sư 10% (Tỷ Võ strength levels); living at once (v697): the player's side at most 1 Tông sư + 4 Cao thủ, the other side 2 Tông sư + 6 Cao thủ (over the cap it steps down) */ function __tkDiff686(side){const tk=j.tk,ally=!!tk&&side===tk.side,cap=[99,ally?4:6,ally?1:3/* v703: enemy up to 3 Tông sư, player side 1 */]/* v697: player side ≤ 1 Tông sư + 4 Cao thủ, other side ≤ 2 Tông sư + 6 Cao thủ */,n=[0,0,0];for(const u of[...(j.enemies||[]),...((tk&&tk.pend)||[])])u&&u.tkKind===`ai`&&u.tkSide===side&&!u.dead&&u.hp>0&&n[u.tvDiff686|0]++;const r=Math.random();let d=r<.6?0:r<.9?1:2;while(d>0&&n[d]>=cap[d])d--;return d} /* v688: the loading screen also waits (up to 20 s) for the images used at once: the player's own character (every action; when riding, every facing on PC), the player's skill effects, and the characters of the AI on the map (Tống Kim / Đua Thuyền / Tỷ Võ / training AI), so the game does not load while playing */ function __warmList688(){const L=[],seen=new Set,mob=window.matchMedia?.('(pointer: coarse)').matches||innerWidth<700;const img=f=>{if(!f||seen.has(f))return;seen.add(f);L.push(()=>{const im=z(Xu+f);return!!(im&&im.complete&&im.naturalWidth&&im.__volamDecoded!==!1)})};
 try{if(typeof xd===`function`){for(const s of xd(I)||[])img(s.f);for(const e of j.enemies||[])if(e&&e.tvAvatar&&!e.dead)for(const s of xd(e.tvAvatar)||[]){img(s.f);j.tk&&s.f&&!seen.has(`h`+s.f)&&(seen.add(`h`+s.f),L.push(()=>{const im=z(Xu+s.f);return!im||im.complete&&im.naturalWidth?__lr707Make(im):!1}))/* v707 */}for(const a of j.aiPlayers||[])if(a&&a.avatar)for(const s of xd(a.avatar)||[])img(s.f)}}catch(x){}
 try{const e=j.jx;if(e&&typeof nm===`object`&&nm){const g=nm.tabs[e.sx]||{},R=window.__jxRiding33;for(const act of new Set(Object.values(e.asc||{})))for(const n in am){const r=e.rows[sm[n]];if(r==null||r<0)continue;const i=((g[n]||{})[r]||{})[act];if(!i)continue;const k=cm(e.sx,i),m=nm.sheets[k];if(!m||seen.has(k))continue;seen.add(k);
  if(R&&R.has(k)){const ds=new Set;for(let d=0;d<8;d++)if(!mob||d===(N.dir||0)%8)ds.add(Math.floor(d*m[5]/8));for(const d of ds)L.push(()=>R.complete(k,d,3))}else if(!k.startsWith(`m/vli_pc_k`)&&typeof __jxl282Img===`function`)L.push(()=>{const im=__jxl282Img(k);return!!(im&&nf(im))})}}}catch(x){}
 try{__rideWarm717(f=>L.push(f),seen)/* v717 */}catch(x){}
 try{const ts=new Set;for(const sl of(j.field&&j.field.slots)||[])sl&&ts.add(sl.tid);for(const e of j.enemies||[])e&&e.tid!=null&&ts.add(e.tid);for(const t of(j.tk&&j.tk.map&&j.tk.map.m)||[])ts.add(t);for(const t of ts){const g=T[t]&&a.anim&&a.anim[T[t].anim];if(!g)continue;for(const act of[`st`,`run`,`at`,`hurt`,`die`]){const f=g[act]&&g[act].f;if(!f||seen.has(`a`+f))continue;seen.add(`a`+f);L.push(()=>nf(z(`img/a/`+f)));j.tk&&L.push(()=>{const im=z(`img/a/`+f);return!!(im&&nf(im)&&__lr707Make(im))})/* v707 */}}}catch(x){}
 try{const A=window.VLI_ADVANCED_SKILLS,T=window.VLI_SKILL_TIMING,P=j.P;if(P)for(const a of[P.main,...(P.actives||[])])if(a&&a.id&&!seen.has(`s`+a.id)){seen.add(`s`+a.id);L.push(()=>(!A||A.prepare(a)&&(!A.prepareImpact452||A.prepareImpact452(a)))&&(!T||!T.prepareAttack||T.prepareAttack(a)))}}catch(x){}
 return L}
function __warm688(S){const now=performance.now();if(!S.w688){S.w688={t:now,c:__warmList688(),done:0}}const w=S.w688;let d=0;for(const c of w.c){let ok=!0;try{ok=c()}catch(x){}ok&&d++}w.done=d;return d>=w.c.length||now-w.t>2e4} /* v705: auto watchdog. With auto on and monsters around, if the character neither attacks nor moves for 3 s, the "no path" marks are cleared and (when "find monsters" is on) it heads for the nearest monster. */
function __autoWd704(dt){const W=__autoWd704;try{
 if(I.autoAtk===false||T_()||j.town||j.deadT>0||!(j.life>0)||N.stun537>0||j.manualMove322||__jxLeapFlying()){W.t=0;W.x=null;return}
 const moved=W.x==null||!(N.hurt537>0)&&Math.abs(N.x-W.x)+Math.abs(N.y-W.y)>2/* knock-back is not progress */;W.x=N.x;W.y=N.y;
 if(moved||N.act===`at`){W.t=0;return}
 W.t=(W.t||0)+dt;if(W.t<3)return;W.t=0;if(window.VLI627&&window.VLI627.pause&&window.VLI627.pause())return;const n=Rc();if(!n.length)return;
 j.autoPathBlocks&&j.autoPathBlocks.clear();j.autoPathWatch=null;j.pickTarget=null;j.autoApproach296=null;
 if(I.autoFind!==false){const t=zc(n);t&&(j.moveTo=t)}j.atkT=0;W.n=(W.n||0)+1}catch(e){}}
window.VLI_AUTO_WD704={status:()=>({fires:__autoWd704.n||0,idle:+(__autoWd704.t||0).toFixed(2)})};
/* v705: entering an event mode (Tống Kim, Đua Thuyền, Tỷ Võ, phó bản, tháp, boss thế giới, online) closes the open feature window and popup */
let __ev705=!1;setInterval(()=>{try{const m=!!(j.tk||j.tyvo||j.dg||j.tower||j.wb||typeof $!==`undefined`&&$&&$.on);if(m&&!__ev705){try{const md=document.getElementById(`modal`);md&&!md.classList.contains(`hidden`)&&J(!0)}catch(e){}try{document.body.classList.contains(`compact`)||pA(!0)}catch(e){}}__ev705=m}catch(e){}},250);
/* v707: crowded Tống Kim / Đua Thuyền (more than 25 units on screen) draws far AI and monsters from half-size copies of their sheets.
   The player, the player's target and units within 300 px keep the full-size art. Copies are made on the loading screen for the AI and
   monster sheets of the battle and later, a few ms per frame, for anything new; until a copy exists the full-size image is drawn. */
const __lr707={on:!1,cur:0,n:0,made:0,swaps:0,q:[],qs:new Set,min:131072,near:300};const __lr707H=new WeakMap;
function __lr707Dim(im){return im?[im.naturalWidth||im.videoWidth||im.width||0,im.naturalHeight||im.videoHeight||im.height||0]:[0,0]}
function __lr707Make(im){if(!im)return!0;if(__lr707H.has(im))return!0;const[w,h]=__lr707Dim(im);if(!w||!h)return!1;if(w*h<__lr707.min){__lr707H.set(im,null);return!0}
 if(im.complete===!1)return!1;try{const c=document.createElement(`canvas`);c.width=Math.max(1,Math.ceil(w/2));c.height=Math.max(1,Math.ceil(h/2));const x=c.getContext(`2d`);x.imageSmoothingEnabled=!0;x.imageSmoothingQuality=`high`;x.drawImage(im,0,0,c.width,c.height);c.__rx=c.width/w;c.__ry=c.height/h;__lr707H.set(im,c);__lr707.made++}catch(e){__lr707H.set(im,null)}return!0}
function __lr707Pump(){const t=performance.now();while(__lr707.q.length&&performance.now()-t<4){const im=__lr707.q.shift();__lr707.qs.delete(im);__lr707Make(im)||__lr707.q.length<400&&(__lr707.q.push(im),__lr707.qs.add(im))}__lr707.q.length&&setTimeout(__lr707Pump,16)}
function __lr707Want(im){if(__lr707.qs.has(im)||__lr707.q.length>=400)return;__lr707.q.push(im);__lr707.qs.add(im);__lr707.q.length===1&&setTimeout(__lr707Pump,0)}
function __lr707Far(t){if(!__lr707.on||!t||t===N||t===j.tgt703)return!1;const dx=t.x-N.x,dy=t.y-N.y;return dx*dx+dy*dy>__lr707.near*__lr707.near}
function __lr707Wrap(){if(typeof R===`undefined`||!R||R.__lr707)return;const o=R.drawImage;R.__lr707=1;R.drawImage=function(im){if(__lr707.cur&&im){const h=__lr707H.get(im);if(h){const n=arguments.length;__lr707.swaps++;
  if(n>=9)return o.call(this,h,arguments[1]*h.__rx,arguments[2]*h.__ry,arguments[3]*h.__rx,arguments[4]*h.__ry,arguments[5],arguments[6],arguments[7],arguments[8]);
  const[w,hh]=__lr707Dim(im);if(n>=5)return o.call(this,h,arguments[1],arguments[2],arguments[3],arguments[4]);return o.call(this,h,arguments[1],arguments[2],w,hh)}
 else if(h===void 0)__lr707Want(im)}return o.apply(this,arguments)}}
setInterval(()=>{try{__lr707Wrap();if(!j.tk){__lr707.on=!1;return}const V=window.VLI_VIEWPORT_BUDGET;let c=0;for(const e of j.enemies||[])if(e&&!e.dead&&e.hp>0&&(!V||V.inCamera(e.x,e.y)))c++;__lr707.n=c;__lr707.on=c>(__lr707.crowd||25)}catch(e){}},250);
window.VLI_LOWRES707={crowd:n=>{__lr707.crowd=n},status:()=>({on:__lr707.on,onScreen:__lr707.n,made:__lr707.made,swaps:__lr707.swaps,queue:__lr707.q.length})};
/* v712: every banner (j.banner) shows for a fixed 3 s counted after the map loading screen (#load647) is gone: while the loading
   screen is up (or the tab is hidden) the banner waits at 3 s; a new banner always starts at 3 s. End-of-mode result banners (res710)
   are not replaced by the map-name banner of the returning map while they still show. (v710 tested the loading screen with
   offsetParent, which is always null for its position:fixed element, so its hold never ran.) */
let __res710=null,__ban712=null;function __load712(){const L=document.getElementById(`load647`);return!!(L&&L.isConnected&&L.style.display!==`none`)||document.hidden}
setInterval(()=>{try{let B=j.banner;if(B&&B.res710)__res710=B;else if(__res710&&__res710.t>0&&B!==__res710)j.banner=B=__res710;
 if(B&&B!==__ban712){__ban712=B;B.t=3}if(B&&__load712())B.t=3;__res710&&!(__res710.t>0)&&(__res710=null)}catch(e){}},50);
window.VLI_BANNER712={status:()=>({banner:j.banner&&j.banner.text||null,t:j.banner?+(+j.banner.t).toFixed(2):0,loading:__load712()})};
/* v713: the art of the player's skills stays ready. The main skill and every skill the player cast in the last 60 s are kept in the
   effect image pool (never trimmed) and load ahead of the 2-at-a-time queue, up to 80 MB (40 MB on devices with 4 GB or less; doubled in v714).
   Skills beyond the cap only load first (not kept). Nothing about the skills themselves changes. */
const __use713m=new Map;window.__use713=id=>{__use713m.set(+id,performance.now())};window.__pin713=new Set;window.__pri713=new Set;const __st713={pinnedMB:0,skills:[],extra:[]};
function __key713(f){return /^(graphics\/hq-v251\/|fx\/advanced-v310\/|fx\/htz-v313\/|fx\/contact-v426\/)/.test(f)?f:window.VLI_MONSTER_HQ.cacheKey(f)}
setInterval(()=>{try{const A=window.VLI_ADVANCED_SKILLS,H=window.VLI_MONSTER_HQ;if(!A||!A.skillFiles713||!H||typeof I===`undefined`||!I||!I.fac){window.__pin713.clear();window.__pri713.clear();return}
 const now=performance.now(),cap=(navigator.deviceMemory&&navigator.deviceMemory<=4?40:80)*1048576/* v714: cap doubled */;for(const [id,t] of __use713m)now-t>6e4&&__use713m.delete(id);
 const ids=[];I.main&&ids.push(+I.main);for(const [id] of [...__use713m].sort((a,b)=>b[1]-a[1]))ids.includes(id)||ids.push(id);
 const pin=new Set,pri=new Set,list=[];let used=0;const keep=[],extra=[];
 for(const id of ids){const L=A.skillFiles713(id);if(!L.length)continue;let b=0;for(const [,w,h] of L)b+=w*h*4;const fit=used+b<=cap;fit?(used+=b,keep.push(id)):extra.push(id);for(const [f,w,h] of L){const k=__key713(f);(fit?pin:pri).add(k);list.push([f,w,h,fit])}}
 for(const [id,t] of __aiNeed720){if(now-t>4e3){__aiNeed720.delete(id);continue}for(const [f,w,h] of A.skillFiles713(id)){const k=__key713(f);pin.has(k)||(pri.add(k),list.push([f,w,h,!0]))}}/* v720: art an AI is waiting for loads first */window.__pin713=pin;window.__pri713=pri;__st713.pinnedMB=+(used/1048576).toFixed(1);__st713.skills=keep;__st713.extra=extra;
 for(const [f,w,h,fit] of list){const im=H.residentImage(f,w,h,0,0,!0);!fit&&im&&pri.delete(__key713(f))}}catch(e){}},1000);
window.VLI_SKILLART713={status:()=>({..._st713(),pinned:window.__pin713.size,priority:window.__pri713.size})};function _st713(){return{pinnedMB:__st713.pinnedMB,skills:__st713.skills,extra:__st713.extra}}
/* v716: item status-time lines. Reduce lines (Thời gian choáng / làm chậm / trúng độc / thiêu đốt / thọ thương) only shorten the status the
   wearer receives (half the value, at most 50%); increase lines (Tạo thành thời gian …) lengthen the status the wearer inflicts by the value,
   like a faction curse. Hoàng Kim / Bạch Kim weapons carry the pair of their required faction's series (else their own): Kim = thọ thương, Mộc = trúng độc, Thủy = làm chậm,
   Hỏa = thiêu đốt, Thổ = choáng; lines of another series are turned into it, and weapons with a faction requirement get the missing pair. */
var __atk716=null,ST716a=null;
(()=>{try{if(typeof i===`undefined`||!i||!i.attr||!i.ge||!i.sets)return;const A=i.attr,DS=i.attrDesc||(i.attrDesc={}),id=k=>{let x=A.indexOf(k);return x<0&&(x=A.length,A.push(k)),x};
 const RED=[`hurttimereduce_p`,`poisontimereduce_p`,`freezetimereduce_p`,`burntimereduce_p`,`stuntimereduce_p`],INC=[`anti_hurttimereduce_p`,`anti_poisontimereduce_p`,`anti_freezetimereduce_p`,`anti_burntimereduce_p`,`anti_stuntimereduce_p`],NM=[`thọ thương`,`trúng độc`,`làm chậm`,`thiêu đốt`,`choáng`];
 RED.forEach((k,s)=>{id(k);DS[k]=`Thời gian ${NM[s]}: #d1~%`});INC.forEach((k,s)=>{id(k);DS[k]=`Tạo thành thời gian ${NM[s]}: #d1+%`});
 const RI=RED.map(id),II=INC.map(id),ALL716=new Set([...RED,...INC].map(id));ST716a=a=>ALL716.has(+a);const wpn=e=>e&&(e.d===0||e.d===1)&&e.s>=0&&e.s<=4,fac=e=>{const r=(e&&e.req||[]).find(r=>r[0]===39);return r&&r[1]>=0&&r[1]<=9?r[1]:-1};const FE=[0,0,1,1,2,2,3,3,4,4],ser=e=>{const f=fac(e);return f>=0?FE[f]:e.s}/* the series of the required faction (Nga My / Thúy Yên = Thủy …), else the weapon's own */;
 let nk=Math.max(0,...Object.keys(i.ge).map(Number).filter(Number.isFinite))+1;const cl={},S={conv:0,addR:0,addI:0},defs={};
 const conv=(x,want)=>{const g=i.ge[x],ck=x+`:`+want;if(cl[ck]==null){cl[ck]=nk++;i.ge[cl[ck]]={...g,a:want,p:(g.p||[]).map(v=>Array.isArray(v)?v.slice():v)}}return cl[ck]};
 /* reduce value of an added line: the original range at the weapon's required level (middle one when several), else the nearest lower level */
 const LV=it=>((it&&it.req||[]).find(r=>r[0]===36)||[0,0])[1],byLv={};for(const kind of [`gold`,`platina`])for(const it of i.sets[kind]||[])if(wpn(it))for(const x of [...(it.mag||[]),...(it.ext||[])]){const g=i.ge[x];if(g&&RI.includes(g.a)&&Array.isArray(g.p&&g.p[0])){const m=byLv[kind]||(byLv[kind]={}),l=LV(it);(m[l]||(m[l]=new Map)).set(JSON.stringify(g.p[0]),g.p[0])}}
 const pick=(kind,l)=>{for(const k of [kind,kind===`gold`?`platina`:`gold`]){const m=byLv[k]||{},ls=Object.keys(m).map(Number).sort((a,b)=>a-b);const at=ls.filter(x=>x<=l).pop()??ls[0];if(at!=null){const v=[...m[at].values()].sort((a,b)=>a[0]+a[1]-b[0]-b[1]);return v[Math.floor((v.length-1)/2)]}}return[30,50]};defs.pick=pick;defs.LV=LV;
 const iKs={};const run716=()=>{for(const kind of [`gold`,`platina`]){const L=i.sets[kind]||[];const defI=kind===`gold`?[5,15]:[6,17];defs[kind]={i:defI};
  for(const it of L){if(!wpn(it))continue;const wr=RI[ser(it)],wi=II[ser(it)];let hasR=0,hasI=0;
   for(const fld of [`mag`,`ext`])if(Array.isArray(it[fld]))it[fld]=it[fld].map(x=>{const g=i.ge[x];if(!g)return x;if(RI.includes(g.a)){hasR=1;if(g.a!==wr){S.conv++;return conv(x,wr)}}else if(II.includes(g.a)){hasI=1;if(g.a!==wi){S.conv++;return conv(x,wi)}}return x});
   if(fac(it)>=0){it.mag=Array.isArray(it.mag)?it.mag:[];const key=(a,r)=>{const k=kind+`:`+a+`:`+r.join(`-`);return iKs[k]!=null?iKs[k]:(iKs[k]=nk++,i.ge[iKs[k]]={a,p:[r.slice(),[-1,-1],[0,0]]},iKs[k])};
    if(!hasR){it.mag.push(key(wr,pick(kind,LV(it))));S.addR++}if(!hasI){it.mag.push(key(wi,defI));S.addI++}}}
  }};run716();
 /* item overrides can replace set rows later: run again after them (idempotent) */
 {const ap=window.applyVIItemOverrides;typeof ap===`function`&&(window.applyVIItemOverrides=function(){const r=ap.apply(this,arguments);try{run716()}catch(x){}return r});for(const t of [300,1500,5000,12000])setTimeout(()=>{try{run716()}catch(x){}},t)}
 window.__ST716m=e=>{try{if(!e||!e.set||!wpn(e)||!Array.isArray(e.mag))return;const wr=RI[ser(e)],wi=II[ser(e)];let hasR=0,hasI=0;for(const m of e.mag){if(!m)continue;if(RI.includes(m.a)){hasR=1;m.a=wr}else if(II.includes(m.a)){hasI=1;m.a=wi}}
  if(fac(e)<0)return;const def=(i.sets[e.set.kind]||[]).find(x=>x.grp===e.set.grp&&x.d===e.d&&x.sid===e.set.sid),rng=(a,dv)=>{const g=def&&(def.mag||[]).map(x=>i.ge[x]).find(g=>g&&g.a===a);return g&&Array.isArray(g.p[0])?g.p[0]:dv},D0=defs[e.set.kind]||defs.gold;
  if(!hasR){const r=rng(wr,pick(e.set.kind,LV(e)));e.mag.push({a:wr,p:[Math.round((r[0]+r[1])/2),-1,0],pre:1})}if(!hasI){const r=rng(wi,D0.i);e.mag.push({a:wi,p:[Math.round((r[0]+r[1])/2),-1,0],pre:1})}}catch(x){}};
 window.VLI_ST716={...S,defaults:defs};
 // attacker context for the increase lines
 if(typeof Tc===`function`){const T0=Tc;Tc=function(e,t,n){const o=__atk716;__atk716=n===void 0?(j.P||null):n;try{return T0.apply(this,arguments)}finally{__atk716=o}}}
 if(typeof Ec===`function`){const E0=Ec;Ec=function(e){const o=__atk716;__atk716=e&&(e.tvP||e.P)||null;try{return E0.apply(this,arguments)}finally{__atk716=o}}}
}catch(e){window.VLI_ST716={error:String(e)}}})();
/* v717: mounted AI animation. Strip priority by distance (C): AI within 550 px of the player load and keep their strips first (2),
   farther AI load after them and never push them out (1). Preload (A): the loading screen of Tống Kim / Đua Thuyền / Tỷ Võ builds the
   standing, running and attacking strips of every mounted AI in all 8 facings. */
function __rp717(a){return a&&Number.isFinite(a.x)&&(a.x-N.x)**2+(a.y-N.y)**2<302500?2:1}
function __rideJx717(t){if(!t||!t.tvRide||!t.tvAvatar)return null;if(t.tvJx)return t.tvJx;if(t.tvJxTry>3||!window.__prepareAIVisual321)return null;t.tvJxTry=(t.tvJxTry||0)+1;t.tvJx=window.__prepareAIVisual321({mounted:!0,avatar:t.tvAvatar,jx:null})||null;if(!t.tvJx||!t.tvJx.ride||!/骑马/.test(t.tvJx.asc&&t.tvJx.asc.st||``)){t.tvJx=null;t.tvRide=!1;return null}return t.tvJx}
function __rideWarm717(push,seen){window.__rideAI727=!0;try{return __rideWarm717b(push,seen)}finally{window.__rideAI727=!1}}function __rideWarm717b(push,seen){const R=window.__jxRiding33;if(!R||typeof nm!==`object`||!nm||!(j.tk||j.tyvo))return;for(const pass of [0,1])/* v718: standing and running of every AI first, then attacking */for(const t of j.enemies||[]){if(!t||t.dead||!t.tvRide)continue;const e=__rideJx717(t);if(!e)continue;const g=nm.tabs[e.sx]||{};for(const act of new Set((pass?[e.asc.at,e.asc.mg]:[e.asc.st,e.asc.run,`骑马死亡`/* v791: deaths on horseback in all 8 facings too */]).filter(Boolean)))for(const n in am){const r=e.rows[sm[n]];if(r==null||r<0)continue;const i=((g[n]||{})[r]||{})[act];if(!i)continue;const k=cm(e.sx,i),meta=nm.sheets[k];if(!meta||!R.has(k))continue;for(let d=0;d<8;d++){const dir=Math.floor(d*meta[5]/8),id=`r`+k+`:`+dir;if(seen.has(id))continue;seen.add(id);push(()=>{const o=window.__rideAI727;window.__rideAI727=!0;try{return R.complete(k,dir,1)||!!(R.full718&&R.full718())}finally{window.__rideAI727=o}})/* v791: the check runs later (loading screen), so it marks itself as AI - before, these strips were built at the player's full size under the player's key and the AI never used them *//* v718: stop waiting once the preload room is used up */}}}}
/* v718: more mounted atlas pages load in parallel while the loading screen is up */
setInterval(()=>{try{const L=document.getElementById(`load647`);window.__ridePar718=L&&L.isConnected&&L.style.display!==`none`?4:2}catch(e){}},200);
/* v720: AI skills show or fall back. An AI casts its skill only once the skill's art is ready (flight, contact and ending files decoded);
   until then it fights with its basic hit at basic range and the art is put first in the effect loading queue. After 8 s without the art
   the skill is cast anyway (damage never depended on the art). Tống Kim / Đua Thuyền hits (fixed damage) only request the art. */
const __aiNeed720=new Map,__aiMiss720=new Map;
function __aiArt720(a,sk){if(!sk)return!0;const A=window.VLI_ADVANCED_SKILLS;if(!A||!A.skillFiles713||!A.readySprite)return!0;const id=+sk.id,now=performance.now(),c=a&&a.__art720;if(c&&c.id===id&&now-c.t<400)return c.ok;
 let L=[];try{L=A.skillFiles713(id)||[]}catch(e){}let ok=!0;for(const [f] of L)A.readySprite({f})||(ok=!1);
 if(ok)__aiMiss720.delete(id);else{__aiNeed720.set(id,now);const m=__aiMiss720.get(id)||(__aiMiss720.set(id,now),now);now-m>8e3&&(ok=!0)}
 a&&(a.__art720={id,t:now,ok});return ok}
window.VLI_AIART720={status:()=>({waiting:[...__aiNeed720.keys()],missing:[...__aiMiss720].map(([id,t])=>[id,Math.round(performance.now()-t)])})};
/* v720: mounted death without the wait. The death strips (骑马死亡, rider and horse) of the facing in use are loaded ahead: always for the
   mounted player, and for mounted Tống Kim / Đua Thuyền / Tỷ Võ AI under 60% life (6 nearest within 900 px). Before, only standing,
   running and attacking were preloaded, so a mounted death stood still until its strips arrived. */
function __rideDie720(cfg,dir,pr){const R=window.__jxRiding33;if(!R||!cfg||typeof nm!==`object`||!nm)return;const g=nm.tabs[cfg.sx]||{};for(const n in am){const r=cfg.rows&&cfg.rows[sm[n]];if(r==null||r<0)continue;const i=((g[n]||{})[r]||{})[`骑马死亡`];if(!i)continue;const k=cm(cfg.sx,i),m=nm.sheets[k];if(!m||!R.has(k))continue;const d=(((dir|0)%8)+8)%8;R.complete(k,m[5]>=8?d:Math.floor(d*m[5]/8),pr)}}
/* v777: mounted art loads by priority.
   Player: death on horseback (骑马死亡) in the facing in use and the 4 main facings (up / down / left / right) at priority 2, standing and running in those 4 facings at 1.
   Mounted AI (Tống Kim / Đua Thuyền / Tỷ Võ and the field): the 6 nearest (3 on phones) under 70% life load their death in the facing in use at 1.5 (pages 250 ms apart,
   still below the player's art), the 2 nearest also in the 4 main facings. riding-v276 draws the nearest facing already loaded while the exact one is still coming,
   so a mounted death no longer stands still. Measured in Tống Kim: warming every AI's death and standing / running in 4 facings overflowed the 128 MB riding cache
   (pages evicted and reloaded, 46 -> 16 fps), so AI warming stays on the deaths about to happen. (v727 had stopped preloading AI deaths.) */
function __rideReq777(cfg,acts,dirs,pr){const R=window.__jxRiding33;if(!R||!cfg||typeof nm!==`object`||!nm)return!0;const g=nm.tabs[cfg.sx]||{};let done=!0;for(const n in am){const r=cfg.rows&&cfg.rows[sm[n]];if(r==null||r<0)continue;for(const a of acts){const i=a&&((g[n]||{})[r]||{})[a];if(!i)continue;const k=cm(cfg.sx,i),m=nm.sheets[k];if(!m||!R.has(k))continue;for(const d of dirs){const dd=(((d|0)%8)+8)%8;R.complete(k,Math.floor(dd*m[5]/8),pr)||(done=!1)}}}return done}
setInterval(()=>{try{if(!window.__jxRiding33||document.hidden)return;const D4=[0,2,4,6];
 if(j.jx&&j.jx.ride){const A=j.jx.asc||{},cur=(((N.dir|0)%8)+8)%8;__rideReq777(j.jx,[`骑马死亡`],[cur,...D4],2)&&__rideReq777(j.jx,[A.st,A.run],D4,1)}
 const mob=typeof __nav278Mobile===`function`&&__nav278Mobile(),L=[];
 for(const t of j.enemies||[])t&&!t.dead&&t.tvRide&&t.hp>0&&t.hp<t.max*.7&&L.push([(t.x-N.x)**2+(t.y-N.y)**2,t,null]);
 for(const a of j.aiPlayers||[])a&&!a.dead&&a.mounted&&a.jx&&a.hp>0&&a.hp<a.max*.7&&L.push([(a.x-N.x)**2+(a.y-N.y)**2,a,a.jx]);
 L.sort((x,y)=>x[0]-y[0]);const prev=window.__rideAI727;window.__rideAI727=!0;try{let n=0;for(const [d,t,cf] of L){if(n>=(mob?3:6)||d>1e6)break;const c=cf||__rideJx717(t);if(!c)continue;__rideReq777(c,[`骑马死亡`],n<2?[t.dir,...D4]:[t.dir],1.5);n++}}finally{window.__rideAI727=prev}}catch(e){}},300);
/* v721: the fallback while the skill art loads follows the skill: a ranged skill -> ranged basic hit (series missile, range up to 200),
   a melee skill -> melee basic hit at melee range. */
function __aiRanged720(e){const sk=e&&e.tvFighter&&e.tvSkills&&e.tvSkills[0];if(!sk)return!1;const s=w[sk.id];return s?!s.melee:(+sk.rad||0)>150}
function __aiFb720(e){if(!(j.tyvo||j.tk)||!e||!e.tvFighter||!e.tvSkills||!e.tvSkills[0])return 0;return __aiRanged720(e)?Math.max(e.r+24,Math.min(200,+e.tvSkills[0].rad||200)):e.r+24}
function __aiFbR720(e){return!!(e&&e.tvFighter&&(j.tyvo||j.tk)&&e.__art720&&!e.__art720.ok&&__aiRanged720(e))}
function __uf720(e,g){if(j.quiet||j.fx.length>cf||!g)return;const m=B.m[lf[e.series]],f=m&&m.fly;if(!f)return;const x1=e.x,y1=e.y-20,x2=g.x,y2=g.y-14,dx=x2-x1,dy=y2-y1;j.fx.push({k:`mis`,s:f,hit:m.hit,x1,y1,x2,y2,t:0,life:u(Math.hypot(dx,dy)/(m.spd||360),.08,.6),dir:ff(dx,dy),scale:u(66/f.w,.38,1.05)})}
/* v725: laptop / phone performance.
   1) Dynamic render resolution: every 2 s the frame rate is compared with the game's own target (Xk(): 60 PC, 30 phone, 30/15 saver,
      120 super frames). Below 80% of it the canvas resolution steps down 15% (floor: 1 canvas px per screen px on PC, 0.85 on phones since v728);
      after 3 windows at 95% or better it steps back up. A step down that does not raise the frame rate by 8% (the frame is CPU-bound) is undone and
      no step down happens for 60 s, so the picture is not blurred for nothing. Not while loading or in a hidden tab. Off with localStorage drs725=off.
   2) Text that is set to what it already shows is left alone (the HUD rewrote ~12 labels 8x/s and the quest bar each frame; every
      rewrite meant a layout).
   3) The faction avatars of the character-creation window stop redrawing (10 per 100 ms) while that window is hidden. */
const __drs725={s:1,base:0,kd:0,n:0,t0:0,good:0,cool:0,fps:0,target:0,changes:0,chk:null,hold:0};
function __drsOff725(){try{return localStorage.getItem(`drs725`)===`off`}catch(e){return!1}}
function __drsKd725(k){__drs725.base=k;if(__drsOff725())return __drs725.kd=k;const mob=document.body.classList.contains(`mob`),fl=Math.min(k,.75)/* v813 (owner): 75% of a screen pixel when frames are slow, phones and PC */;/* v728: floor 1 canvas px per screen px on PC, 0.85 on phones (was 0.85 / 0.7: too soft) */return __drs725.kd=Math.max(fl,k*__drs725.s)}
/* v789: a resolution step no longer flashes black or jerks the camera. Setting the canvas size clears it; this tick runs in its own animation frame,
   often after the game has drawn, so the cleared canvas was shown (a black frame). kf() also snapped the camera onto the hero - riding, the smooth
   camera trails further behind, so the snap was a visible jerk. Now the camera stays where it was (a resolution step does not change the view) and the
   frame is drawn again at once. Other kf() callers (rotation, zoom, window size) are unchanged. */
function __drsApply789(){const vx=V.x,vy=V.y;try{kf()}catch(e){}V.x=vx;V.y=vy;try{Kk(0,0)}catch(e){}}
function __drsTick725(t){requestAnimationFrame(__drsTick725);__mtWrap726();const D=__drs725;if(!D.t0){D.t0=t;D.n=0;return}D.n++;const el=t-D.t0;if(el<2000)return;const fps=D.n*1000/el;D.t0=t;D.n=0;D.fps=Math.round(fps);
 const L=document.getElementById(`load647`);if(document.hidden||L&&L.style.display===`flex`||__drsOff725()||typeof kf!==`function`){D.good=0;return}if(D.cool>0){D.cool--;return}
 let tg=60;try{tg=Xk()}catch(e){}D.target=tg;const mob=document.body.classList.contains(`mob`),fl=.75/* v813 */,minS=D.base>0?Math.min(1,fl/D.base):.6;
 if(D.chk){const c=D.chk;D.chk=null;if(fps<c.fps*1.08&&fps<tg*.8){D.s=c.s;D.hold=performance.now()+6e4;D.changes++;__drsApply789();return}}/* a step that did not help (CPU-bound frame) is undone and no step down for 60 s */
 if(fps<tg*.8&&D.s>minS+.001&&!(D.hold>performance.now())){D.chk={fps,s:D.s};D.s=Math.max(minS,D.s*.85);D.good=0;D.changes++;__drsApply789()}
 else if(fps>=tg*.95){if(++D.good>=3&&D.s<1){D.s=Math.min(1,D.s/.88);D.good=0;D.cool=1;D.changes++;__drsApply789()}}else D.good=0}
/* v726: the map picture is drawn from 512 px tiles. The whole 3584 px map is a 49 MB texture; drawing it every frame kept half of
   Chrome's canvas texture budget busy, and once the frame's images went past that budget the map was uploaded to the GPU again and again
   (130-180 ms frames with an idle main thread, measured on a GTX 1650 laptop in Tống Kim). Tiles are cut once per map with
   createImageBitmap (off the main thread) and only the ones on screen are drawn, each with a 2 px overlap so no seams show.
   Hooked on the main canvas context's drawImage, so the map draw code itself (Pf) is unchanged. */
const __mt726={img:null,T:512,P:2,cols:0,rows:0,tiles:null,ready:!1,busy:!1,fail:!1,iw:0,ih:0};
function __mapTiles726(img){const M=__mt726;if(typeof createImageBitmap!=='function')return null;const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;if(!iw||!ih)return null;
 if(M.img!==img||M.iw!==iw){if(M.tiles)for(const t of M.tiles)try{t&&t.b&&t.b.close&&t.b.close()}catch(e){}M.img=img;M.iw=iw;M.ih=ih;M.tiles=null;M.ready=!1;M.busy=!1;M.fail=!1}
 if(M.ready)return M;if(M.busy||M.fail||iw*ih<4e6)return null;M.busy=!0;const T=M.T,P=M.P,cols=Math.ceil(iw/T),rows=Math.ceil(ih/T),jobs=[];
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const sx=Math.max(0,x*T-P),sy=Math.max(0,y*T-P),ex=Math.min(iw,(x+1)*T+P),ey=Math.min(ih,(y+1)*T+P);jobs.push(createImageBitmap(img,sx,sy,ex-sx,ey-sy).then(b=>({b,sx,sy,sw:ex-sx,sh:ey-sy})))}
 Promise.all(jobs).then(L=>{if(M.img!==img){for(const t of L)try{t.b.close()}catch(e){}return}M.tiles=L;M.cols=cols;M.rows=rows;M.ready=!0;M.busy=!1}).catch(()=>{M.busy=!1;M.fail=!0});return null}
window.VLI_MAPTILES726={status:()=>({ready:__mt726.ready,busy:__mt726.busy,fail:__mt726.fail,tiles:__mt726.tiles?__mt726.tiles.length:0,size:__mt726.iw+'x'+__mt726.ih})};
/* v742: moving onto a new part of the map stalled for a frame while the newly visible 512 px tiles went to the GPU at once (2-4 tiles,
   ~1 MB each, on their first draw). One tile of the ring around the screen (2 tiles deep, nearest first) is sent ahead per frame by
   drawing it into a 1x1 px spot that the visible tiles then cover, so tiles are already on the GPU when the camera reaches them. */
function __mtWarm742(ctx,o,mt,a0,a1,b0,b1,dx,dy){let best=null,bd=1/0;const cx=(a0+a1)/2,cy=(b0+b1)/2;for(let ty=Math.max(0,b0-2);ty<=Math.min(mt.rows-1,b1+2);ty++)for(let tx=Math.max(0,a0-2);tx<=Math.min(mt.cols-1,a1+2);tx++){const q=mt.tiles[ty*mt.cols+tx];if(!q||q.w742)continue;const d=(tx-cx)**2+(ty-cy)**2;d<bd&&(bd=d,best=q)}if(best){best.w742=1;try{o.call(ctx,best.b,0,0,best.sw,best.sh,dx,dy,1,1)}catch(e){}}}
function __mtWrap726(){if(typeof R===`undefined`||!R||R.__mt726)return;const o=R.drawImage;R.__mt726=1;R.drawImage=function(im,sx,sy,sw,sh,dx,dy,dw,dh){if(arguments.length===9&&im instanceof HTMLImageElement&&/\/img\/z\//.test(im.src||``)&&sw>0&&sh>0&&dw>0&&dh>0){const mt=__mapTiles726(im);if(mt){const T=mt.T,kx=sw/dw,ky=sh/dh,a0=Math.max(0,Math.floor(sx/T)),a1=Math.min(mt.cols-1,Math.floor((sx+sw-1)/T)),b0=Math.max(0,Math.floor(sy/T)),b1=Math.min(mt.rows-1,Math.floor((sy+sh-1)/T));__mtWarm742(this,o,mt,a0,a1,b0,b1,dx,dy);for(let ty=b0;ty<=b1;ty++)for(let tx=a0;tx<=a1;tx++){const q=mt.tiles[ty*mt.cols+tx];q&&(q.w742=1,o.call(this,q.b,0,0,q.sw,q.sh,dx+(q.sx-sx)/kx,dy+(q.sy-sy)/ky,q.sw/kx,q.sh/ky))}return}}return o.apply(this,arguments)}}
requestAnimationFrame(__drsTick725);
window.VLI_DRS725={status:()=>({scale:+__drs725.s.toFixed(3),kd:+(+__drs725.kd).toFixed(3),base:+(+__drs725.base).toFixed(3),fps:__drs725.fps,target:__drs725.target,changes:__drs725.changes,canvas:(()=>{const c=document.getElementById(`arena`);return c?c.width+`x`+c.height:``})()})};
try{const d=Object.getOwnPropertyDescriptor(Node.prototype,`textContent`);if(d&&d.set&&!Node.prototype.__tc725){Object.defineProperty(Node.prototype,`textContent`,{configurable:!0,enumerable:d.enumerable,get:d.get,set(v){const f=this.firstChild;if(f&&f===this.lastChild&&f.nodeType===3&&this.nodeType===1&&f.data===String(v??``))return;d.set.call(this,v)}});Node.prototype.__tc725=!0}}catch(e){}
function __vis725(e){return!!(e&&e.isConnected&&e.getClientRects().length)}
/* v727: Tống Kim / Đua Thuyền / Tỷ Võ riding strips. Measured on a GTX 1650 laptop in Tống Kim: the riding cache sat at its 128 MB cap with
   ~2100 strip canvases and kept loading 2048 px pages (17-26 every 10 s, each a 16 MB decode and GPU upload), which gave 140-200 ms frames
   while the game code ran 5-8 ms. Only the nearest mounted AI (10 on PC, 5 on phones, within camera + 150 px, refreshed every 0.4 s) may
   build new strips; the others draw with the strips they already have (nearest facing / last pose) or fall back to their on-foot look. */
let __ra727s=new Set,__ra727t=0;
function __rideAllow727(t){const now=performance.now();if(now-__ra727t>400){__ra727t=now;const mob=document.body.classList.contains(`mob`),K=mob?5:10,L=[],x0=V.x-150,x1=V.x+M.w+150,y0=V.y-150,y1=V.y+M.h+150;for(const e of j.enemies||[])if(e&&!e.dead&&e.tvRide&&e.x>=x0&&e.x<=x1&&e.y>=y0&&e.y<=y1)L.push([(e.x-N.x)**2+(e.y-N.y)**2,e]);L.sort((a,b)=>a[0]-b[0]);__ra727s=new Set(L.slice(0,K).map(x=>x[1]))}return __ra727s.has(t)}
window.VLI_RIDE727={allowed:()=>__ra727s.size};
/* v731: skills that cannot be used on horseback (HorseLimit = 1 in the original settings/skills.txt served by play.htz.vn; 2 = only on
   horseback is used by no faction skill). As in play.htz.vn: a manual cast while mounted is refused with a message, auto play gets off the
   horse first; AI ride only when their main skill can be used on horseback. */
window.__HL730=new Set([10,11,29,30,31,35,41,47,50,54,68,71,82,85,88,91,102,105,108,111,113,122,125,128,138,145,148,155,158,164,165,172,176,179,182,249,267,271,303,318,319,323,324,325,328,336,337,339,341,342,343,345,347,349,351,353,357,359,362,365,368,372,375,380,385,713,1055,1056,1059,1060,1061,1062,1063,1065,1066,1069,1071,1073,1074,1076,1078,1079,1080,1081]);
function __hl730(id){return window.__HL730.has(+id)}
/* v732: getting off the horse for a skill and back on is silent; after 1 s of moving without casting, a character that got off for a
   HorseLimit skill rides again (manual running, auto search for monsters / boss, quest auto-walk). A rider who got off with the button stays
   on foot. */
function __ride731(on){if(!I||!I.fac)return!1;const h=I.eq&&I.eq.horse;if(!h||typeof ei==`function`&&!ei(h))return!1;if(!!I.ride===!!on)return!1;I.ride=!!on;j.dirty=!0;F();L();const b=document.querySelector(`#bRide`),t=on?`Xuống ngựa`:`Lên ngựa`;b&&(b.title=t,b.setAttribute(`aria-label`,t),b.classList.toggle(`on`,!!on));return!0}
let __rm732={off:!1,cast:0,serial:-1,x:0,y:0,moved:0};
setInterval(()=>{try{const S=__rm732;if(!S.off||!I||!I.fac)return;if(I.ride){S.off=!1;return}const now=performance.now();if(j.castSerial322!==S.serial){S.serial=j.castSerial322;S.cast=now;S.moved=0}if(N.act===`at`){S.cast=now;S.moved=0}const d=Math.hypot(N.x-S.x,N.y-S.y);S.x=N.x;S.y=N.y;if(d>2||N.act===`run`)S.moved+=.2;else S.moved=0;if(now-S.cast>=1e3&&S.moved>=.4&&!(j.life<=0)&&!(j.deadT>0)){__ride731(!0)&&(S.off=!1)}}catch(e){}},200);
/* v733: the ride button always shows the current state (the icon switches between horse and walker) */
setInterval(()=>{try{const b=document.getElementById(`bRide`);if(!b||!I)return;const on=!!I.ride,gold=on||!!(__rm732&&__rm732.off);b.classList.contains(`on`)!==on&&(b.classList.toggle(`on`,on),b.title=b.ariaLabel=on?`Xuống ngựa`:`Lên ngựa`);b.classList.contains(`ride-gold`)!==gold&&b.classList.toggle(`ride-gold`,gold)/* v734: gold frame = riding or off only to cast */}catch(e){}},300);
/* v733: auto roams when no monster is around. Monsters only live around the camera (v706), so with nothing in sight auto used to stand
   still until new ones appeared. With auto attack and auto search on, in a field map, the character now walks to a reachable point
   600-900 px away (same walkable area), a new one every 7 s or once reached; any monster seen takes over at once. */
let __rm733=null;
function __roam733(){try{if(T_()||I.autoAtk===!1||I.autoFind===!1||!j.field||j.town||j.tower||j.tk||j.tyvo||j.dg||j.deadT>0)return __rm733=null;
 const now=performance.now(),R=__rm733;if(R&&R.map===Ht.key&&now<R.until&&Math.hypot(R.x-N.x,R.y-N.y)>(R.stop||0)+40)return R;
 const g=Ht.g;for(let k=0;k<16;k++){const a=Math.random()*Math.PI*2,d=600+Math.random()*300;let x=N.x+Math.cos(a)*d,y=N.y+Math.sin(a)*d;if(typeof D===`object`&&D.w){x=Math.max(120,Math.min(D.w-120,x));y=Math.max(120,Math.min(D.h-120,y))}if(Math.hypot(x-N.x,y-N.y)<450)continue;
  if(g){if(typeof Jt===`function`&&!Jt(x,y))continue;if(g.native&&g.components&&typeof Gt===`function`){const [sx,sy]=Gt(N.x,N.y),[tx,ty]=Gt(x,y);if(g.components[sy*g.gw+sx]!==g.components[ty*g.gw+tx])continue}}
  const t={x,y,hp:1,max:1,r:10,id:`roam733`,roam733:1,map:Ht.key,until:now+7e3};t.stop=j.P&&j.P.main?__auto432Stop(j.P.main,t):0;return __rm733=t}
 return __rm733=null}catch(e){return __rm733=null}}
/* v734: attack poses follow CharAnimId of the original settings/skills.txt (play.htz.vn): 9 = attack, 10 = attack1 (the weapon's second
   strike), 11 = magic (cast pose, also used for 0). Our phys flag is about damage, not pose (Đường Môn darts, Côn Lôn charms … are
   physical damage but cast with the magic pose), so the pose no longer comes from it. */
const ANIM734={"10":9,"14":11,"15":11,"20":11,"11":10,"19":11,"271":10,"318":10,"319":9,"321":11,"1055":10,"1056":9,"1057":11,"29":9,"30":9,"34":9,"31":9,"35":10,"37":9,"40":9,"32":9,"41":9,"324":9,"322":9,"323":9,"325":9,"1058":9,"1059":9,"1060":9,"45":11,"347":11,"303":11,"47":11,"50":11,"54":11,"343":11,"345":11,"349":11,"58":11,"249":11,"341":11,"302":11,"339":11,"342":11,"351":11,"1069":11,"1070":11,"1071":11,"63":11,"65":11,"67":0,"70":11,"64":11,"68":11,"384":11,"73":11,"356":11,"72":11,"71":11,"74":11,"353":11,"355":11,"390":11,"1066":11,"1067":11,"80":11,"85":11,"93":11,"82":11,"385":10,"88":10,"91":11,"328":10,"380":11,"1061":10,"1062":11,"1114":11,"99":11,"102":11,"269":11,"105":11,"113":11,"108":11,"111":11,"336":10,"337":11,"1063":11,"1065":11,"119":11,"122":11,"277":11,"125":11,"128":11,"357":11,"359":11,"1073":11,"1074":11,"135":11,"136":11,"145":11,"137":11,"138":11,"140":11,"141":11,"364":11,"143":11,"142":9,"148":11,"361":10,"362":11,"391":11,"1075":10,"1076":11,"153":11,"155":11,"158":11,"164":11,"165":11,"267":10,"365":11,"368":10,"1078":11,"1079":9,"169":11,"171":11,"179":11,"392":11,"174":11,"172":11,"173":11,"393":11,"175":11,"181":11,"90":11,"176":11,"182":11,"372":11,"375":11,"394":11,"1080":11,"1081":11};
function __anim734(s){if(!s||!s.id)return 9;/* v736: ngoại công (phys) always the weapon attack pose (Attack2 when the original CharAnimId is 10), nội công always the cast pose — owner rule over the original table (it gave 11 to ngoại công such as Ngạo Tuyết Tiêu Phong) */let p=s.phys!=null?s.phys:s.useAR;if(p==null)try{p=(w[s.id]||{}).phys}catch(e){}return TM736.has(+s.id)?12:p?ANIM734[s.id]===10?10:9:11}
/* v736: Đường Môn on foot throws (DartThrow) with every attack skill except the traps (uO); mounted it casts (12 counts as the cast pose on horseback) */const TM736=new Set([45,47,50,54,58,249,341,302,339,342,351,1069,1070,1071]);
const A2T734=(()=>{const m={},g={MeleeWCut:`1,2,3,20`,MeleeWPuncture:`4,5,6,21,22,23,32,33,34,35,36,37,52,53,54,55,56,57,58,59,86,89,90,92,95,102,103,104,105,106,107,108,109,112,115,116,118,121,128,129,130,131,132,133,134`,RangeWCut:`7,8,9,24,25,38,39,85,88,100,101,111,114,126,127`,RangeWPuncture:`10,11,12,26,27,40,41,50,51`,DoubleWPound:`13,14,15,28,29,42,60`,DoubleWPull:`16,17,18,30,31,43,61,87,93,113,119`};for(const k in g)for(const i of g[k].split(`,`))m[i]=k;return m})();
/* v737: AI Tống Kim / Đua Thuyền are Tỷ Võ AI: the player's damage on them takes the Tỷ Võ cap (TC568: 15% of max life per hit,
   30% per 3 s). TC568 itself acts only while j.tyvo is set, so the AI's life setter is wrapped once more for Tống Kim; unit-vs-unit hits
   (__tk643Hit, AI reflect on units) set __unit736 and keep their fixed % of max life. */
function __tc737(a){if(!a||a.__tc737)return a;a.__tc737=1;const d=Object.getOwnPropertyDescriptor(a,`hp`);let get,set;if(d&&d.get){get=d.get;set=d.set}else{let v=+a.hp||0;get=()=>v;set=x=>{v=+x}}const w={t:-9,spent:0};
 Object.defineProperty(a,`hp`,{configurable:!0,enumerable:!0,get,set(x){x=+x;const v=get();if(!(x<v)||!(v>0)||!j.tk||j.tyvo||a.__unit736||a.__tvKill568){set.call(a,x);return}const now=RT563(),mx=Math.max(1,+a.max||1);now-w.t>=3&&(w.t=now,w.spent=0);const al=Math.max(0,Math.min(v-x,mx*.15,mx*.3-w.spent));w.spent+=al;set.call(a,v-al)}});return a}
/* v739 (owner): trùm cam (stage boss, cls boss without goldBoss) loses at most 10% of its max life per cast / hit, Trùm Hoàng Kim at most
   2.5% (was 25% / 10%, only above 1,000,000 damage and only for bosses at >= 90% of the player's level). The cast budget (CP533) shares the cap
   across the hits of one cast. World boss, Tống Kim / Đua Thuyền bosses keep their own caps. Cap505 is rebound here so the patched v505 text stays. */
const Cap505o739=Cap505;Cap505=function(t,c){if(t&&!t.isPlayer&&!t.avatar&&!t.wb&&!t.tk&&!(j.dg&&j.dg.kind===`wb`&&j.dg.boss===t)&&(t.goldBoss||t.cls===`boss`)){const p=t.goldBoss?.025:.1;return Math.min(c,p*(t.max||t.hp||0))}return Cap505o739(t,c)};window.VLI_CAP505&&(window.VLI_CAP505.cap=Cap505);
/* v745: "+" on the Tống Kim / Đua Thuyền bar also shows the top 10 characters (the player and the AI, no monsters) by points. AI points
   live on their profile (__tkProf.__pts, kept through respawns), so AI waiting to respawn are listed too. */
function __tkTop745(tk){const seen=new Set,L=[{n:`Bạn`,f:C[I.fac]&&C[I.fac].name||``,s:tk.side,p:tk.mine|0,me:1}];const add=(pr,s)=>{if(!pr||seen.has(pr))return;seen.add(pr);L.push({n:pr.personName||pr.name||`AI`,f:pr.factionName||``,s,p:pr.__pts|0})};
 for(const u of j.enemies)u.tkKind===`ai`&&add(u.__tkProf,u.tkSide);for(const r of tk.respawn||[])r.kind===`ai`&&add(r.prof,r.side);for(const u of tk.pend||[])add(u.__tkProf,u.tkSide);
 L.sort((a,b)=>b.p-a.p||(b.me|0)-(a.me|0));const top=L.slice(0,10),c=s=>s===tk.side?`#7dff8a`:`#ff7a6a`;
 return`<div style="margin-top:4px;border-top:1px solid #6b5a3a;padding-top:3px;text-align:left;display:grid;grid-template-columns:auto 1fr auto;gap:1px 8px;max-width:340px;margin-left:auto;margin-right:auto"><b style="grid-column:1/-1;color:#ffd98a;text-align:center">Top 10 điểm</b>`+top.map((e,k)=>`<span style="color:#a89878">${k+1}.</span><span style="color:${e.me?`#ffd98a`:c(e.s)};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${y(e.n)}${e.f?` <small style="color:#a89878">${y(e.f)}</small>`:``} <small style="color:${c(e.s)}">${y(TK643.name[e.s]||``)}</small></span><b style="text-align:right">${e.p}</b>`).join(``)+`</div>`}
/* v745: a jump of the character across the map (respawn after death, Thổ Địa Phù, teleports) no longer pans the camera from the old spot
   to the new one — the pan made the map, monsters and riding art of every place in between load at once and stalled the game. The screen
   goes black for a moment, the camera is put straight on the character (jf) and the scene fades back in, like a map change. */
const __tp745={x:null,y:null,map:null,el:null,t:0,at:0};
/* v789: the jump test allows the distance the character can really cover in the time since the last check (450 px + 1200 px/s): a frame stall
   while riding (loading art in Tống Kim) let the horse run past 450 px between two frames, which was taken for a teleport - a black flash and a camera jerk */
function __tp745Tick(){try{if(typeof N!==`undefined`&&N&&typeof j!==`undefined`&&j){const S=__tp745,mk=String(Ht&&Ht.key),now=performance.now(),dts=S.at?Math.min(5,(now-S.at)/1e3):0;S.at=now;if(S.x!=null&&S.map===mk&&Math.hypot(N.x-S.x,N.y-S.y)>450+1200*dts){try{jf()}catch(e){}let el=S.el;if(!el){el=S.el=document.createElement(`div`);el.id=`tp745`;el.style.cssText=`position:fixed;inset:0;background:#000;z-index:8990;pointer-events:none;opacity:0;transition:opacity .28s ease-out`;document.body.appendChild(el)}el.style.transition=`none`;el.style.opacity=`1`;clearTimeout(S.t);S.t=setTimeout(()=>{el.style.transition=`opacity .28s ease-out`;el.style.opacity=`0`},180)}S.x=N.x;S.y=N.y;S.map=mk}}catch(e){}requestAnimationFrame(__tp745Tick)}
requestAnimationFrame(__tp745Tick);
/* v748: a player with a mount equipped is on the horse whenever a map or a game mode is entered (field map, town, Tống Kim, Đua Thuyền,
   Tỷ Võ, tower, dungeon…), whatever the riding state was before. Checked every 0.3 s against the map key + mode; mounts stay out of
   the balance (STANDARD v555). */
let __mnt748=null;
setInterval(()=>{try{if(!I||!I.fac||typeof Ht===`undefined`)return;const k=String(Ht.key)+`|${j.town?`t`:``}|${j.tk?1:0}|${j.dg?j.dg.kind:``}|${j.tyvo?1:0}|${j.tower?1:0}`;if(k===__mnt748)return;__mnt748=k;const h=I.eq&&I.eq.horse;if(!h||typeof ei===`function`&&!ei(h))return;typeof __rm732!==`undefined`&&(__rm732.off=!1);I.ride||__ride731(!0)}catch(e){}},300);
/* v749: zoom (owner). The view shows Z times the usual area (Z = I.zoom749 / 100, steps of 10%, 60-160%); the canvas keeps its pixel
   size, so only the world scale changes (kf: M.w / M.h × Z, Kd ÷ Z; pointer mapping ÷ Z). Default: phones 120% (20% farther), PC 100%.
   Setting in Khác → Cài đặt → Hiển thị. */
function __zoom749(){const v=+(I&&I.zoom749);if(v>=60&&v<=160)return v/100;try{return document.body.classList.contains(`mob`)||typeof Ef===`function`&&Ef()?1.2:1}catch(e){return 1}}
function __zoomSet749(d){if(!I)return;const cur=Math.round(__zoom749()*100);I.zoom749=Math.max(60,Math.min(160,Math.round((cur+d)/10)*10));j.dirty=!0;try{kf()}catch(e){}const l=document.getElementById(`zoom749v`);l&&(l.textContent=I.zoom749+`%`)}
document.addEventListener(`click`,e=>{const b=e.target&&e.target.closest&&e.target.closest(`[data-zoom749]`);if(!b)return;e.preventDefault();const d=b.dataset.zoom749;d===`0`?(I&&(delete I.zoom749,j.dirty=!0),(()=>{try{kf()}catch(x){}})(),(()=>{const l=document.getElementById(`zoom749v`);l&&(l.textContent=Math.round(__zoom749()*100)+`%`)})()):__zoomSet749(+d)});
/* v750: some armours and hats have no art of their own in the riding sheets (body rows 42, 43, 45: the red court robes; 68: the red
   Hoàng Kim armour; hat 42). For them the mounted look fell back to the item's base picture row, so a red armour on foot became an orange
   cà sa on the horse. They now use the riding row whose colours are closest to the on-foot art (colour histograms of the standing frame). */
const RIDEMAP750={m:{armor:{42:61,43:61,45:48,68:52},helm:{42:13}},f:{armor:{42:61,43:52,45:61,68:61},helm:{42:8}}};
function __rideRow750(e,row){if(row==null)return row;const M=RIDEMAP750[I&&I.sex?`f`:`m`],t=M&&M[e];return t&&t[row]!=null?t[row]:row}
/* v759: after Tống Kim / Đua Thuyền the field map was entered with the battlefield's coordinates (snapped to the nearest cell), which
   could be inside rocks or a small walled-off pocket: auto found no route to any monster and stood still. The character is now put in
   the map's main walkable area: its own cell if that area holds at least 30% of the walkable cells, else the nearest such cell to the
   map centre; then the usual clearance search (__spawn379). Auto orders and route blacklists from the battlefield are cleared. */
function __safe759(){try{const g=Ht&&Ht.g;if(!g||!g.ok)return;const W=g.gw,H=g.gh,ok=g.ok,free=g.free||ok.reduce((a,b)=>a+(b?1:0),0),need=free*.3;
 const comp=s=>{if(!ok[s])return 0;const seen=new Uint8Array(W*H),q=new Int32Array(W*H);let h=0,t=0;q[t++]=s;seen[s]=1;while(h<t){const k=q[h++],kx=k%W,ky=k/W|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=kx+dx,ny=ky+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const f=ny*W+nx;if(seen[f]||!ok[f])continue;seen[f]=1;q[t++]=f;if(t>=need)return t}}return t};
 const cell=(x,y)=>Math.max(0,Math.min(H-1,Math.floor(y/g.ch)))*W+Math.max(0,Math.min(W-1,Math.floor(x/g.cw)));let s=cell(N.x,N.y);
 if(comp(s)<need){const c=cell(D.w/2,D.h/2),seen=new Uint8Array(W*H),q=new Int32Array(W*H);let h=0,t=0,found=-1;q[t++]=c;seen[c]=1;const tried=new Set;
  while(h<t){const k=q[h++];if(ok[k]&&!tried.has(k)){tried.add(k);if(tried.size<400&&comp(k)>=need){found=k;break}}const kx=k%W,ky=k/W|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=kx+dx,ny=ky+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const f=ny*W+nx;if(seen[f])continue;seen[f]=1;q[t++]=f}}
  if(found>=0){N.x=(found%W+.5)*g.cw;N.y=((found/W|0)+.5)*g.ch}}
 [N.x,N.y]=__spawn379(N.x,N.y);j.moveTo=null;j.pickTarget=null;j.autoApproach296=null;j.autoPathBlocks&&j.autoPathBlocks.clear();try{X.target=null}catch(e){}try{jf()}catch(e){}}catch(e){}}
/* v773: Tống Kim / Đua Thuyền có 3 chế độ. Người chơi và mọi AI trong trận chỉ dùng chiêu tấn công có cấp yêu cầu dưới mức khóa của chế độ:
 * Sơ cấp: dưới cấp 80 (khóa chiêu 80 / 120 / 150), phí 50%; Trung cấp: dưới cấp 120 (khóa 120 / 150), phí 80%; Cao cấp: mọi chiêu, phí 100%.
 * Cấp vào chơi, số quái / AI và luật khác không đổi. Lựa chọn được nhớ trong I.tier773. */
const TIER773=[{n:`Sơ cấp`,cap:80,fee:.5,rule:`Chiêu dưới cấp 80`},{n:`Trung cấp`,cap:120,fee:.8,rule:`Chiêu dưới cấp 120`},{n:`Cao cấp`,cap:1/0,fee:1,rule:`Dùng mọi chiêu`}];
function __tier773(){const t=I&&I.tier773;return t===0||t===1||t===2?t:2}
function __fee773(t=__tier773()){return Math.round(__fee647()*TIER773[t].fee)}
function __cap773(){return typeof j!==`undefined`&&j&&j.tk&&j.tk.cap773||1/0}
function __tier773Set(tk){const t=__tier773();tk.tier773=t;tk.cap773=TIER773[t].cap;try{F()}catch(e){}}
function __tier773Name(tk=j.tk){return tk&&tk.tier773!=null?TIER773[tk.tier773].n:``}
function __tier773Html(){if(j.tk)return``;const c=__tier773();return`<div class="tier773" role="radiogroup" aria-label="Chế độ">${TIER773.map((t,k)=>`<button type="button" class="tier773-b${k===c?` on`:``}" data-tier773="${k}" role="radio" aria-checked="${k===c}"><b>${t.n}</b><small>${t.rule}</small><span>${d(__fee773(k))} lượng</span></button>`).join(``)}</div>`}
function __tier773Btn(){const f=__fee773();document.querySelectorAll(`.fee773`).forEach(x=>x.textContent=d(f));const tg=document.querySelector(`#tkGo`);if(tg){const ok=I.gold>=f;tg.disabled=!ok;tg.innerHTML=ok?`Vào chiến trường · ${__tier773Name({tier773:__tier773()})} · <span class="fee773">${d(f)}</span> lượng`:`Cần <span class="fee773">${d(f)}</span> lượng`}const bg=document.querySelector(`#boatGo`);if(bg){const lv=gw(),ok=lv&&I.gold>=f&&!PC();bg.disabled=!ok;bg.innerHTML=`${lv?I.gold>=f?`Lên thuyền · ${__tier773Name({tier773:__tier773()})}`:`Thiếu ngân lượng`:`Cần cấp ${dw}`}<span aria-hidden="true"> →</span>`}}
document.addEventListener(`click`,ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest(`[data-tier773]`);if(!b||j.tk)return;I.tier773=+b.dataset.tier773;j.dirty=!0;try{L()}catch(e){}const g=b.closest(`.tier773`);g&&g.querySelectorAll(`[data-tier773]`).forEach(x=>{const on=x===b;x.classList.toggle(`on`,on);x.setAttribute(`aria-checked`,on)});__tier773Btn()});
/* v773: AI Tống Kim / Đua Thuyền pick their skill only among the tier's allowed ones (highest allowed tier, like PK605 does for 8x / 150) */
const PK605o773=PK605;PK605=function(e,t){const cap=__cap773();if(!(cap<1/0)||!e||e.tvPick605!==void 0)return PK605o773(e,t);e.tvPick605=0;const L=Math.max(1,Math.floor(+t)||1),f=C[e.factionKey],all=(f?.skills||[]).map(x=>w[x]).filter(x=>x&&x.req<=L&&x.req<cap&&Qe(x)&&!jr(x)),top=all.reduce((m,x)=>Math.max(m,x.req),0),pool=all.filter(x=>x.req>=Math.min(80,top));if(!pool.length)return;const s=pool[Math.floor(Math.random()*pool.length)],q=Number(s.eqt);e.tvPick605=s.id;if((Jn.has(s.id)||Yn.has(s.id))&&q>=0&&q<=5){e.weaponCode=q;e.weaponName=qn[q]||e.weaponName}};
/* v788: status tints (slow / frozen: blue, burn: red, poison: green) are made once per sprite frame and shared. Before, every tinted draw went through
   ctx.filter (sepia / saturate / hue-rotate) - measured ~18-28 ms per draw on the test machine against ~0.03 ms for a plain draw. Now the frame is tinted
   once into a small canvas (kept by picture + source rectangle + tint, least recently used out past 48 MB / 800 frames) and every later draw - and every
   monster of the same kind with the same status - reuses it. Same look; draws that are not a plain 8-argument copy keep the filter. */
const __tc788=new Map;let __tcB788=0,__tid788=0;
function __tint788(im,sx,sy,sw,sh,f){const k=f+`|`+(im.__id788||(im.__id788=++__tid788))+`|`+sx+`|`+sy+`|`+sw+`|`+sh;let c=__tc788.get(k);if(c){__tc788.delete(k);__tc788.set(k,c);return c}
 c=document.createElement(`canvas`);c.width=Math.max(1,Math.ceil(sw));c.height=Math.max(1,Math.ceil(sh));const g=c.getContext(`2d`);g.filter=f;g.drawImage(im,sx,sy,sw,sh,0,0,sw,sh);__tc788.set(k,c);__tcB788+=c.width*c.height*4;
 while((__tcB788>48e6||__tc788.size>800)&&__tc788.size>1){const [k0,c0]=__tc788.entries().next().value;__tc788.delete(k0);__tcB788-=c0.width*c0.height*4}return c}
function __kfDraw788(ctx,f,n){const L=[ctx];typeof R!==`undefined`&&R&&R!==ctx&&L.push(R);const own=L.map(c=>Object.prototype.hasOwnProperty.call(c,`drawImage`)?c.drawImage:null),od=L.map(c=>c.drawImage);
 L.forEach((c,i)=>{const o=od[i];c.drawImage=function(im,...a){if(a.length===8&&im&&(im.naturalWidth||im.width)&&a[2]>0&&a[3]>0){const [sx,sy,sw,sh,dx,dy,dw,dh]=a;return o.call(this,__tint788(im,sx,sy,sw,sh,f),0,0,sw,sh,dx,dy,dw,dh)}const s=this.filter;this.filter=f;try{return o.call(this,im,...a)}finally{this.filter=s}}});
 try{return n()}finally{L.forEach((c,i)=>{own[i]?c.drawImage=own[i]:delete c.drawImage})}}
/* v791 (owner): skill pictures of AI and monsters outside the standard circle around the player (250 px on phones, 500 px on PC) are drawn lighter:
   (B) the animation shows every other frame of the sheet (same timing, half the different atlas frames / pages touched), and (C) a flight's back layer
   (meta.flyb, drawn behind the main one) is left out and the picture is scaled with the cheaper smoothing. The main picture of every skill is still drawn;
   the player's own effects and everything inside the circle are unchanged. Decided per effect with a small margin (in past 110%, back within 100%) so nothing flickers on the edge. */
function __R791(){return window.__lite813||typeof __nav278Mobile===`function`&&__nav278Mobile()?250:500}/* v813: light mode as on phones */
function __fxl791(e){if(!e||e.__me703||typeof N===`undefined`||!N)return!1;const x=e.x??e.x2??e.x1,y=e.y??e.y2??e.y1;if(!Number.isFinite(x)||!Number.isFinite(y))return!1;const r=__R791(),d=(x-N.x)**2+(y-N.y)**2;return e.__l791=e.__l791?d>r*r:d>r*r*1.21}
window.__fxl791=__fxl791;
/* v791 (B, C): how such a picture is drawn lighter, without touching the renderer: its clock is read at 15 steps a second for the frame (the frame
   changes at most 15 times a second; positions come from the update, not from here), a flight's back layer is left out while it has a main one,
   and the context's scaling quality is 'low' instead of 'high' for that draw. Everything is put back right after the draw. */
const __sq791=typeof CanvasRenderingContext2D!==`undefined`&&Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,`imageSmoothingQuality`);
function __fxLite791(e,f,th,args){const ctx=typeof R!==`undefined`&&R;
 if(ctx&&__sq791&&__sq791.set&&!ctx.__q791){ctx.__q791=1;Object.defineProperty(ctx,`imageSmoothingQuality`,{configurable:!0,get(){return __sq791.get.call(this)},set(v){__sq791.set.call(this,globalThis.__fxL791?`low`:v)}})}
 const t=e.t,m=e.meta,bk=m&&m.fly&&m.flyb?m.flyb:null;globalThis.__fxL791=!0;if(Number.isFinite(t)&&t>0)e.t=Math.floor(t*15)/15;if(bk)m.flyb=null;
 try{return f.apply(th,args)}finally{e.t=t;if(bk)m.flyb=bk;globalThis.__fxL791=!1}}
window.__fxLite791=__fxLite791;
/* v794 (owner): an AI player that cannot reach its monster (an obstacle in the way - melee skills above all - or a path that does not get closer)
   drops it: 3 s locked on the same monster without dealing it a hit and without getting 30 px closer -> that monster is left alone for 8 s and
   another is chosen. Cheaper than searching a way round: one clock per AI, no extra path search. Hits are read where damage is dealt (Tc,
   the caster of field AI casts) and from the Tống Kim unit hit (__tkHitAt). */
function __stk794(u,tg,hitAt){const now=performance.now();if(!tg||tg===N){u.__tg794=null;return!1}const d=Math.hypot(tg.x-u.x,tg.y-u.y);
 if(u.__tg794!==tg){u.__tg794=tg;u.__t794=now;u.__d794=d;return!1}if(d<u.__d794-30){u.__d794=d;u.__t794=now}if((hitAt||0)>u.__t794)u.__t794=hitAt;
 if(now-u.__t794<3e3)return!1;(u.__ban794||(u.__ban794=new Map)).set(tg,now+8e3);u.__tg794=null;return!0}
function __ban794(u,tg){const m=u.__ban794;if(!m||!m.size)return!1;const t=m.get(tg);if(t===void 0)return!1;if(t>performance.now())return!0;m.delete(tg);return!1}
if(typeof Tc===`function`&&!Tc.__w794){const T0=Tc;Tc=function(e,t,n,c){try{const cs=c||n&&n.caster||j.aiCastSource;cs&&cs!==N&&t&&(cs.__hit794=performance.now())}catch(x){}return T0.apply(this,arguments)};Tc.__w794=1}
/* v794 (owner): mounts. Lam Lân Thần Lộc has 4 lines like the other top Thần Mã (kháng tất cả 8%, sinh lực tối đa 12%, tốc độ đánh nội công 10%,
   hút sinh lực nội công 5%; the nội lực tối đa line is gone) - owned ones are rebuilt. "Chí tôn" mounts from Rương Ngựa (outside the Thần Mã book;
   they had no lines) get 4 random lines once, with top-Thần-Mã values (CT794). Mounts stay out of the balance (STANDARD v555). */
const CT794=[[`allres_p`,8,12],[`lifemax_p`,6,12],[`attackspeed_v`,8,10],[`castspeed_v`,8,10],[`steallifeenhance_p`,4,5],[`steallife_m542`,4,5],[`deadlystrikeenhance_p`,6,8],[`five_elements_enhance_v`,15,20],[`meleedamagereturn_p`,10,12]];
function __ve794(k){let x=Ve[k];if(x===void 0){x=i.attr.indexOf(k);x>=0&&(Ve[k]=x)}return x>=0?x:void 0}
function __ct794(h){if(!h||h.d!==10||h.thanma||h.hbt!==6||h.ct794||I&&I.chal===`white`)return!1;const P=CT794.filter(([k])=>__ve794(k)!==void 0),mag=[];for(let n=0;n<4&&P.length;n++){const[k,a,b]=P.splice(Math.random()*P.length|0,1)[0];mag.push({a:__ve794(k),p:[a+Math.floor(Math.random()*(b-a+1)),0,0],n:``,pre:1})}h.mag=mag;h.r=4;h.ct794=1;return!0}
function __lltl794(h){if(!h||h.thanma!==`lltl`)return!1;const t=fn(`lltl`);if(!t)return!1;const want=t[6].map(([k])=>k).join(),src=h._bopyHorseOriginal&&Array.isArray(h._bopyHorseOriginal.mag)?h._bopyHorseOriginal.mag:h.mag||[];if(src.map(m=>i.attr[m.a]).join()===want)return!1;
 h.mag=t[6].filter(([k])=>__ve794(k)!==void 0).map(([k,v])=>({a:__ve794(k),p:[v,0,0],n:``,pre:1}));h.r=4;delete h._bopyHorseOriginal;pn(h);return!0}
function __mnt794(){try{if(!I||!I.fac)return;__ve794(`steallife_m542`);__ve794(`castspeed_v`);let ch=!1;for(const h of I.inv||[])h&&h.d===10&&(__ct794(h)|__lltl794(h))&&(ch=!0);for(const h of Object.values(I.eq||{}))h&&h.d===10&&(__ct794(h)|__lltl794(h))&&(ch=!0);if(ch){j.dirty=!0;try{F()}catch(e){}try{L()}catch(e){}}}catch(e){}}
setInterval(__mnt794,2e3);
/* v795 (owner): a passive "+% damage for skill X" whose X is a sub-layer this game does not play (a 90 / 150 skill's second layer, follow-up
   blast or extra hit - listed as "chưa khả dụng") now supports that skill's main attack instead. Sub-layers that are played (Nr) and supports
   of available skills are unchanged. Every converted line adds up on the main skill, on top of a direct line (v796: several sub-layers of one main skill add up too; v795 took the largest).
   Found from the skill data: child, start / fly / collide / vanished events and the fx event chain (e.g. 1091 <- 1089 <- 1061). */
const SUB795={317:318,272:271,1083:1055,408:325,407:324,1087:1059,327:323,225:41,1088:1060,326:322,220:32,1086:1058,1084:1058,1099:1071,1100:1071,1097:1069,1094:1066,1096:1066,1095:1067,1091:1061,1064:1063,1093:1065,1101:1073,1107:1079,1109:1081,1108:1080};
function __sub795(e,n){const cv=new Map;for(const[t,p]of n){const m=SUB795[t];if(m===void 0||!w[m])continue;n.delete(t);cv.set(m,(cv.get(m)||0)+p)}for(const[m,p]of cv)n.set(m,(n.get(m)||0)+p);return n}
/* v798 (owner): a player of level 20 or lower takes half damage (every hit, poison, return damage - all go through window.__ln657);
   from level 21 damage is as before. */
function __lo798(){const o=window.__ln657;if(typeof o!==`function`||o.__w798)return;const f=function(d,dot){if(d>0&&I&&(I.lvl||1)<=20)d*=.5;return o.call(this,d,dot)};f.__w798=1;window.__ln657=f}
setInterval(__lo798,1e3);setTimeout(__lo798,0);
/* v800 (owner): a player who has reached the top level of the current map (its last ải's level) goes straight to that map's last ải, last wave (v801), in
   Vượt Ải mode, without playing the earlier ải; beating it opens the next map as before. Checked on level-up and once after loading, not every
   frame, so a death at the last ải (which steps back one ải) does not throw the player back in at once. Not during a quest that holds the map. */
function __ls800(){if(!j.__ls800)return;if(j.free459||!I||!I.fac||j.town||j.tower||j.tk||j.tyvo||j.dg||j.deadT>0||$.on)return;j.__ls800=!1;
 if(!I.push||I.stage>ct||oc(I.stage)>=ot&&I.wave>=st)return;const m=ic(I.stage);if(!m||I.lvl<m.hi)return;if(__bossLeft818(rc(I.stage)*ot+ot)>0)return/* v818: boss on cooldown */;if(window.VLI627&&VLI627.hold())return;
 const s=rc(I.stage)*ot+ot,push=I.push;I.maxStage=Math.max(I.maxStage,s);I.stage=s;I.wave=st;I.push=push;if(j.field){const f=j.field,sl=l(f.slots),t=ic(I.stage);let b=j.enemies.find(e=>!e.dead&&e.hp>0&&e.cls===`boss`&&!e.goldBoss);if(!b){b=xc(t.boss,Math.min(Ee,sc(I.stage)+1),`boss`,sl.x,sl.y);b.homeX=sl.x;b.homeY=sl.y;b.aggro=!1;j.enemies.push(b)}f.quest={kills:0,target:3,boss:b};G(`<b class="boss">${y(b.n)}</b> xuất hiện trên bản đồ!`)}j.dirty=!0;/* v801: the last wave (the boss) of the last ải; v806 (owner): within the same map nothing is reset - the monsters stay, only the boss comes out */
 G(`Đã đạt cấp tối đa của <b>${y(m.n)}</b> - vào thẳng đợt cuối ải cuối.`)}
setTimeout(()=>{try{j.__ls800=!0}catch(e){}},4e3);
/* v809: the hero's long trips on big native maps (a stage boss beyond the walls of Ba Lăng huyện: one connected area, but the way round
   is longer than the 24000-cell A* budget, so auto marked the boss unreachable and stood still). When A* finds nothing for the hero, a breadth-first
   distance field from the goal (whole map, once; kept while the goal stays within 3 cells) gives the way. Only for the hero (N), only after A* failed. */
const __bf809={map:null,goal:-1,dist:null,q:null};
function __bfs809(a,o,s,c,l,d){const gw=a.gw,gh=a.gh,cw=a.cw,ch=a.ch,n=gw*gh,B=__bf809,goal=d*gw+l;
 const near=B.map===a&&B.dist&&B.dist.length===n&&Math.abs(B.goal%gw-l)<=3&&Math.abs((B.goal/gw|0)-d)<=3;
 if(!near){const dist=B.dist&&B.dist.length===n?B.dist:new Int32Array(n),q=B.q&&B.q.length===n?B.q:new Int32Array(n);dist.fill(-1);let h=0,t=0;dist[goal]=0;q[t++]=goal;
  while(h<t){const k=q[h++],x=k%gw,y=k/gw|0,dk=dist[k]+1;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy,nk=ny*gw+nx;if(nx<0||ny<0||nx>=gw||ny>=gh||dist[nk]>=0||!o(nx,ny))continue;if(dx&&dy&&(!o(x+dx,y)||!o(x,y+dy)))continue;dist[nk]=dk;q[t++]=nk}}
  B.map=a;B.goal=goal;B.dist=dist;B.q=q}
 const dist=B.dist;let k=c*gw+s;if(dist[k]<0)return null;const path=[];let guard=n;
 while(dist[k]>0&&guard-->0){const x=k%gw,y=k/gw|0;let best=k,bd=dist[k];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=gw||ny>=gh)continue;const nk=ny*gw+nx,v=dist[nk];if(v>=0&&v<bd&&!(dx&&dy&&(!o(x+dx,y)||!o(x,y+dy)))){bd=v;best=nk}}if(best===k)break;k=best;path.push({x:(k%gw+.5)*cw,y:((k/gw|0)+.5)*ch})}
 return path.length?path:null}
/* v818 (owner): a map's stage boss (trùm ải) comes out the first time; once beaten it comes back only after 30 minutes. Before, the last
   ải repeated its 4 waves with the boss every time when the player waited for the level of the next map (or farmed / went back to an old map):
   a boss every 15-30 s, 2-4 drops each, ~78% Hoàng Kim or better. Without the boss the last wave is an ordinary wave. Gold bosses are unchanged. */
const BB818=30*60e3;
function __bossLeft818(st){try{const m=rc(st);if(!(I.bb798&&I.bb798[m]))return 0;const t=I.bbT818&&I.bbT818[m]||0;return Math.max(0,t+BB818-Date.now())}catch(e){return 0}}
/* v834 (owner): Công Thành Chiến — the Tống Kim engine (same 50 mobs per side, 20 / 19 AI, 20 minutes, Nguyên Soái from
   minute 10) on the Công thành maps only (Kiếm Môn Quan, Thành Đô, Cổ thành). A Long Trụ stands in the widest open space in the
   middle of the map (pictures of the original game: enemy192 broken = nobody's, enemy190 gold = Tống, enemy191 jade = Kim);
   its life is 10× a Nguyên Soái. Breaking it captures it for the side that dealt the last blow (it stands again, full life,
   in that side's colour); the side holding it gains 100 points every 10 s. Nguyên Soái comes back like an ordinary monster
   and is worth 200 points. Higher score at the end wins. */
const CT834={tick:10,pts:500/* v839 (owner): was 100 */,marshal:1000/* v840 (owner): same as Tống Kim, was 200 */,hpX:5/* v836 (owner): 5× Nguyên Soái */,img:{none:[`img/longtru-v834/vo.webp`,[245,446,85,399]],song:[`img/longtru-v834/song.webp`,[245,446,83,383]],kim:[`img/longtru-v834/kim.webp`,[245,446,85,392]]},tid:90834,sc:.64,cap:.01/* v836 (owner): at most 1% per hit */,cost:300,last:200,share:30,near:450,mobs:25/* v839 (owner): mobs per side */,clear:1000/* v839: no mob camp this close to the Long Trụ */};
/* v835 (owner): Công Thành Lệnh buys pieces of the gold (Hoàng Kim) sets of the player's own school, set by set */
function __ctSets835(){const fac=C[I.fac]?C[I.fac].id:-1,cap=I.lvl+15,q=(e,t)=>(e.req.find(r=>r[0]===t)||[0,-1])[1],out=new Map;
 for(const e of i.sets.gold){if(!Ra(e)||q(e,39)!==fac||q(e,36)>cap||/[\u3400-\u9fff]/.test(e.n))continue;let s=out.get(e.grp);s||out.set(e.grp,s=[]);s.push(e)}
 return[...out.entries()].map(([grp,list])=>{list.sort((a,b)=>a.d-b.d);const w=list.map(e=>e.n.split(` `));let k=0;for(;k<w[0].length&&w.every(x=>x[k]===w[0][k]);k++);return{grp,name:w[0].slice(0,Math.max(1,k)).join(` `),req:Math.max(...list.map(e=>q(e,36))),list}}).sort((a,b)=>a.req-b.req)}
function __ctShop836(){const S=__ctSets835();if(window.__ctAll836||S.length<=4)return[S,0];let near=S.filter(s=>s.req>=I.lvl-20);near.length||(near=S.slice(-3));return[near,S.length-near.length]}
function __ctBuy835(grp,n){const z=Z(),s=__ctSets835().find(x=>String(x.grp)===String(grp)),e=s&&s.list[n];if(!e)return;if((z.ctTok||0)<CT834.cost){K(`Cần ${CT834.cost} Công Thành Lệnh`);return}
 const it=eo(`gold`,e,5);if(!it)return;z.ctTok-=CT834.cost;vh(it,!0,!0,!0);G(`🏯 Đổi ${CT834.cost} Công Thành Lệnh lấy <b style="color:${gt[it.r]}">${y(it.n)}</b>.`);L();Y()}
/* v836: Công Thành keeps its own daily count / best score / wins (were added to Tống Kim's) */
function __ctTx835(){const z=Z();return(!z.ct835||z.ct835.day!==Av())&&(z.ct835={day:Av(),used:0,best:0}),z.ct835}
/* v836: the Long Trụ blocks the way (walk cells under its base), given back when the battle ends */
function __ct836Block(o){const g=Ht.g;if(!g||!g.ok)return;const cells=[],rx=44,ry=24;for(let y=o.y-ry;y<=o.y+ry;y+=g.ch/2)for(let x=o.x-rx;x<=o.x+rx;x+=g.cw/2){if(((x-o.x)/rx)**2+((y-o.y)/ry)**2>1)continue;const cx=Math.floor(x/g.cw),cy=Math.floor(y/g.ch);if(cx<0||cy<0||cx>=g.gw||cy>=g.gh)continue;const k=cy*g.gw+cx;g.ok[k]===1&&(g.ok[k]=0,cells.push(k))}j.tk.block836={g,cells}}
function __ct836Unblock(tk){const b=tk&&tk.block836;if(!b)return;for(const k of b.cells)b.g.ok[k]=1;tk.block836=null}
function __ct834Go(){if(j.tk)return;window.__ct834Want=1;try{Dx()}finally{window.__ct834Want=0}}
function __ct834Spot(){const g=Ht.g,tk=j.tk,W=g.gw,H=g.gh,all=tk.Z.all,inA=new Uint8Array(W*H);for(const k of all)inA[k]=1;
 /* clearance: steps (8-neighbour) to the nearest cell outside the main walkable area */
 const D=new Int32Array(W*H).fill(-1),q=new Int32Array(W*H);let h=0,t=0;for(let k=0;k<W*H;k++)if(!inA[k]){D[k]=0;q[t++]=k}
 while(h<t){const c=q[h++],cx=c%W,cy=c/W|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const f=ny*W+nx;if(D[f]<0){D[f]=D[c]+1;q[t++]=f}}}
 const A=tk.zone.song.base,B=tk.zone.kim.base,X=k=>(k%W+.5)*g.cw,Y=k=>((k/W|0)+.5)*g.ch;let best=all[0],bs=-1/0;
 for(const k of all){const da=Math.hypot(X(k)-A.x,Y(k)-A.y),db=Math.hypot(X(k)-B.x,Y(k)-B.y),mid=Math.abs(da-db)/Math.max(1,da+db);if(mid>.18)continue;const s=D[k]-mid*40;s>bs&&(bs=s,best=k)}
 return[X(best),Y(best)]}
function __ct834Look(o){const k=o.tkSide==='song'||o.tkSide==='kim'?o.tkSide:'none',s=CT834.img[k];o.img=z(s[0]);o.sz=s[1];o.n=k==='none'?`Long Trụ (chưa chiếm)`:`${TK643.name[k]} Long Trụ`/* v836 (owner): named after the side holding it */}
function __ct834Pillar(){const tk=j.tk,[x,y]=tk.ctSpot||__ct834Spot(),L=Math.max(10,I.lvl)+5,o=xc(tk.map.boss!=null?tk.map.boss:l(tk.map.m),L,`boss`,x,y);
 o.hp=o.max*=480*CT834.hpX;T[CT834.tid]||(T[CT834.tid]=Object.assign({},T[o.tid],{n:`Long Trụ`,anim:void 0,img:void 0,height:0}),rp.add(CT834.tid));o.dmg=0;o.tk=!0;o.tkSide=`none`;o.tkAlly=!1;o.tkKind=`pillar`;{let v=o.hp;Object.defineProperty(o,`hp`,{configurable:!0,enumerable:!0,get(){return v},set(x){x=+x;if(x<v&&v>0&&!o.__free834)x=Math.max(x,v-o.max*CT834.cap);v=x}})}/* v835 (owner): any single hit (AI, monster or player) takes at most 0.5% of its life */for(const k in CT834.img)z(CT834.img[k][0]);o.tid=CT834.tid;o.r=34;o.__px=x;o.__py=y;o.aggro=!1;o.ranged=!1;__ct834Look(o);tk.pillar=o;__ct836Block(o);return o}
function __ct834Cap(e){const tk=j.tk;if(!tk||!tk.ct)return!0;const ks=e.__tkKiller&&e.__tkKiller!==`none`?e.__tkKiller:tk.side;
 const byMe836=!(e.__tkKiller&&e.__tkKiller!==`none`);byMe836&&(tk.mine+=CT834.last,G(`Bạn đánh đòn cuối phá Long Trụ: <b>+${CT834.last} điểm cá nhân</b>.`));e.tkSide=ks;e.tkAlly=ks===tk.side;e.hp=e.max;e.__hp834=e.max;e.__tkKiller=null;e.dead=!1;e.poison=e.poisonT=e.burnT=e.coldT=0;__ct834Look(e);tk.ctT=0;
 for(const u of j.enemies)u.__tkTarget===e&&(u.__tkTarget=null,u.__tkT=0);X.target===e&&(X.target=null);j.pickTarget===e&&(j.pickTarget=null);
 const mine=ks===tk.side;G(`<b style="color:#ffd24a">Long Trụ</b> bị phá · phe <b>${TK643.name[ks]}</b> chiếm Long Trụ (+${CT834.pts} điểm mỗi ${CT834.tick} giây).`);j.banner={t:2.4,text:`Phe ${TK643.name[ks]} chiếm Long Trụ`,sub:mine?`Giữ Long Trụ: +${CT834.pts} điểm mỗi ${CT834.tick} giây`:`Phá Long Trụ để giành lại`};return!0}
function __ct834Tick(e){const tk=j.tk,p=tk.pillar;if(!p)return;p.x=p.__px;p.y=p.__py;p.hurt529=0;p.hvx529=p.hvy529=0;p.stun=0;p.moving=!1;p.__hp834!=null&&p.hp>p.__hp834&&(p.__free834=1,p.hp=p.__hp834,p.__free834=0);p.__hp834=p.hp;/* no healing: only breaking it counts */
 if(p.tkSide===`song`||p.tkSide===`kim`){tk.ctT=(tk.ctT||0)+e;for(;tk.ctT>=CT834.tick;)tk.ctT-=CT834.tick,tk.score[p.tkSide]+=CT834.pts,p.tkSide===tk.side&&j.life>0&&Math.hypot(N.x-p.x,N.y-p.y)<CT834.near&&(tk.mine+=CT834.share)/* v836: the player guarding it shares the points */}}
function __skLock773(id){const s=w[id];if(!s||!Qe(s)||(s.req||0)<__cap773())return!1;K(`${s.n} bị khóa ở chế độ ${__tier773Name()} (chỉ dùng chiêu dưới cấp ${j.tk.cap773})`);return!0}
function RR675(u){if(!u||!u.tvFighter)return 0;if(u.__rr675!=null)return u.__rr675;const fx=u.tvFxState||null,sk=fx&&fx.sk673;let v=0;if(sk&&fx.fac===`kunlun`&&+sk[630]>0&&w[630]){const x=Xe(w[630],`returnres_p`,+sk[630]);v=x?Math.max(0,+x[0]||0):0}return u.__rr675=v}
