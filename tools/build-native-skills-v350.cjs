// v350: every attack skill (levels 10-150, all factions) uses the original client's geometry, timing, events and
// SPR art (see docs/native-skills-v350.md). Inputs: tools/skills-v350/native.json, tools/skills-v350/assets.json,
// js/native-skills-v350.fragment.js. Re-runnable on a renderer that already carries the v349 fragment.
const fs=require('fs');
const file='assets/game.hungp-v294.js',rendererFile='js/advanced-renderer-v330.extension.js',FROM=/2026(1028|1029|1030)-v(3(49|5[0-9]|6[0-9]|7[0-9]|8[0-9]|9[0-9])|4(0[0-9]|1[0-3]))/g,TO='20261030-v414';
const data=JSON.parse(fs.readFileSync('tools/skills-v350/native.json','utf8'));
// v352 (on request): these skills are drawn as in v349 again (dedicated handlers / earlier renderer):
// Bổng Huýnh Lược Địa, Phi Long Tại Thiên, Thiên Hạ Vô Cẩu, Bổng Đả Ác Cẩu and every Đường Môn skill.
// Thiên Nhẫn too, except Liệt Hỏa Tình Thiên (141) and Giang Hải Nộ Lan (1075); Tật Hỏa Liệu Nguyên (1076) already
// followed the original graph in v349 and stays on it.
// v353: Thiết Liên Tứ Sát (1070) and Bổng Đả Ác Cẩu (125) are back on the v350 graph.
// v354: Bạo Vũ Lê Hoa (302) and Thiên La Địa Võng (58) are drawn as in v349 again; Cửu Cung Phi Tinh (342) is back to
// v351 (handler damage, original graph drawn, handler impacts hidden).
const REVERT352=new Set([1074,357,359,43,45,347,303,47,50,54,343,345,349,48,249,341,339,351,302,58,710,1069,1071,
 135,136,145,137,140,364,143,142,148,361,362,391, // v365: Thôi Sơn Điền Hải (138) back on the original graph as in v351
 // Côn Lôn except Thiên Tế Tấn Lôi (172) and Cửu Thiên Cương Phong (1080); Võ Đang: Tạo Hóa Thái Thanh, Kiếm Thùy Tinh Hà, Thiên Địa Vô Cực.
 169,179,392,174,393,175,181,90,176,182,372,375,394,1081,1078,1079,365,
 40]); // v389: Đoạn Hồn Thích as in v348 (earlier renderer, its old sound)
for(const k of ['roots','legacy','custom'])data[k]=data[k].filter(id=>!REVERT352.has(Number(id)));
data.soundOnly=[...REVERT352].filter(id=>data.nodes[id]&&id!==40); // their v351 sounds stay (not Đoạn Hồn Thích: v348)
const assets=JSON.parse(fs.readFileSync('tools/skills-v350/assets.json','utf8'));
const fragment=fs.readFileSync('js/native-skills-v350.fragment.js','utf8').replace(/\r\n/g,'\n').replace('NATIVE351_SOUND',fs.readFileSync('tools/skills-v350/sound.json','utf8').trim()).replace('NATIVE150_DATA',JSON.stringify({roots:data.roots,legacy:data.legacy,custom:data.custom,soundOnly:data.soundOnly,nodes:data.nodes,missiles:data.missiles,pre:data.pre}));
let renderer=fs.readFileSync(rendererFile,'utf8').replace(/\r\n/g,'\n');
const anchor=' function emitNode(id,from,to,delay=0,depth=0,target=null,scale=sf,rate=1,pierce=null,flightScale=1){\n';
const a=renderer.indexOf(' // v349'),b=renderer.indexOf(anchor);if(a<0||b<a)throw Error('v349 fragment not found');
renderer=renderer.slice(0,a)+fragment.trimEnd()+'\n'+renderer.slice(b);
const hook='vf=function(from,target,skill){if(advancedSkill310(skill?.id)?.tier!==150)return oldEmit.apply(this,arguments);';
const routed='vf=function(from,target,skill){if(advancedSkill310(skill?.id)?.tier!==150){if(N150legacy.has(Number(skill?.id))&&!skill.radial&&target){if(j.quiet)return;stats.legacyNative350=(stats.legacyNative350||0)+1;const start394=j.fx.length;n150Pre(Number(skill.id),from,sf,1);n150Emit(skill.id,{x:from.x,y:from.y-20},{x:target.x,y:target.y-14},target,sf,1,skill.rangeScale296||1,skill.L||0);tianwangMelee394(skill,j.fx.slice(start394));return}return oldEmit.apply(this,arguments)}';
if(!renderer.includes(routed)){if(renderer.split(hook).length!==2)throw Error('vf hook');renderer=renderer.replace(hook,routed)}
// v352: monsters crossed by a piercing ray show the original collide event of the skill (Thời Thặng: Ngự Diệu Càn
// Khôn; Vô Ảnh Xuyên, drawn as in v349: Truy Tâm Đoạt Mệnh and its Ngân Đao explosion).
const hit0="let hasEnding=false;for(const ending of group.endings.values()){const meta=ending.meta,rule=ending.spec;if(meta.hit||meta.hitb||meta.van||meta.vanb||rule.ec||rule.ev){",hit1="let hasEnding=n352Collide(group.id,enemy,ray.dir);if(!hasEnding)for(const ending of group.endings.values()){const meta=ending.meta,rule=ending.spec;if(meta.hit||meta.hitb||meta.van||meta.vanb||rule.ec||rule.ev||ending.n150End){",hitV1="if(meta.hit||meta.hitb||meta.van||meta.vanb||rule.ec||rule.ev||ending.n150End){hasEnding=true;finishFlight343({...ending,dir:ray.dir},enemy,group.id);}}if(!hasEnding&&n352Collide(group.id,enemy,ray.dir))hasEnding=true;";
if(renderer.includes(hitV1))renderer=renderer.replace(hitV1,"if(meta.hit||meta.hitb||meta.van||meta.vanb||rule.ec||rule.ev){hasEnding=true;finishFlight343({...ending,dir:ray.dir},enemy,group.id);}}");
if(!renderer.includes(hit1)){if(renderer.split(hit0).length!==2)throw Error('pierce hit anchor');renderer=renderer.replace(hit0,hit1)}
// v352: the collide event of a piercing ray (n150End) is attached to the monster like the other impacts.
const end0="event.flightScale||1);}finally{terminalTarget343=oldTarget;terminalSkill343=oldSkill;terminalEnd345=oldEnd;}\n  if(event.n150End&&target)event.n150End(point,target,event);",end1="event.flightScale||1);if(event.n150End&&target)event.n150End(point,target,event);}finally{terminalTarget343=oldTarget;terminalSkill343=oldSkill;terminalEnd345=oldEnd;}";
if(!renderer.includes(end1)){if(renderer.split(end0).length!==2)throw Error('n150End anchor');renderer=renderer.replace(end0,end1)}
// v352: impacts attached to a monster use its feet as the anchor, as the original client does (npcPaintPos).
for(const [a,b] of [["const point=target?{x:target.x,y:target.y-14}:event","const point=target?{x:target.x,y:target.y}:event"],["try{const event=burst([hit],enemy.x,enemy.y-14,0,sf,ray.dir)","try{const event=burst([hit],enemy.x,enemy.y,0,sf,ray.dir)"]])if(!renderer.includes(b)){if(renderer.split(a).length!==2)throw Error('feet anchor '+a);renderer=renderer.replace(a,b)}
const files0='visit(id);const list=[...files];packs.set(id,list);return list;',files1='visit(id);if(N150legacy.has(Number(id))||N150roots.has(Number(id)))for(const f of n150Files(Number(id)))files.add(f);const list=[...files];packs.set(id,list);return list;';
const files2=files1.replace('N150legacy.has(Number(id))||','N150legacy.has(Number(id))||N150custom.has(Number(id))||');
if(!renderer.includes(files2)){if(renderer.includes(files1))renderer=renderer.replace(files1,files2);else{if(renderer.split(files0).length!==2)throw Error('filesFor');renderer=renderer.replace(files0,files2)}}
const prep0='if(advancedSkill310(attack?.id)?.tier!==150)return true;',prep1='if(advancedSkill310(attack?.id)?.tier!==150&&!N150legacy.has(Number(attack?.id)))return true;';
const prep2=prep1.replace('&&!N150legacy.has(Number(attack?.id))','&&!N150legacy.has(Number(attack?.id))&&!N150custom.has(Number(attack?.id))');
if(!renderer.includes(prep2)){if(renderer.includes(prep1))renderer=renderer.replace(prep1,prep2);else{if(renderer.split(prep0).length!==2)throw Error('prepare');renderer=renderer.replace(prep0,prep2)}}
const beats0=" function thunderBeats344(){const root=family(1081),child=family(1109),rate=2,rootLife=Math.max(root.life||.6,duration(root.fly),duration(root.flyb));return [{node:1081,frame:1,at:(root.fly||root.flyb).ms/1000/rate},{node:1109,frame:16,at:(rootLife+16*(child.fly||child.flyb).ms/1000)/rate},{node:1109,frame:46,at:(rootLife+46*(child.fly||child.flyb).ms/1000)/rate}];}";
const beats1=" // v351: damage beats follow the original timing (WaitTime, missile lifetime, vanish event) of Thiên Lôi Chấn Nhạc.\n function thunderBeats344(){const rate=2,level=Math.max(1,Math.min(25,(typeof I!=='undefined'&&I?.sk?.[1081])||20)),root=n150Node(1081,level),child=n150Node(1109,level),rootMis=N150.missiles[root.child],childMis=N150.missiles[child.child],rootMeta=n150Meta(root.child),childMeta=n150Meta(child.child),rootMs=(rootMeta.fly||rootMeta.flyb).ms/1000,childMs=(childMeta.fly||childMeta.flyb).ms/1000,rootStart=n150Gen(root,0,true)/N150F/rate,childStart=rootStart+(root.life??rootMis.life)/N150F/rate+n150Gen(child,0,true)/N150F/rate,last=Math.max(2,Math.round((child.life??childMis.life)*1000/N150F/(childMs*1000))-1),third=Math.min(46,last);return [{node:1081,frame:1,at:rootStart+rootMs/rate},{node:1109,frame:16,at:childStart+16*childMs/rate},{node:1109,frame:third,at:childStart+third*childMs/rate}];}";
// Thiên Lôi Chấn Nhạc is drawn as in v349 again (v352), so its damage beats return to the v344 timing.
renderer=renderer.replace(/ \/\/ v351: damage beats[^\n]*\n function thunderBeats344\(\)\{[^\n]*\n/,beats0+'\n');if(renderer.split(beats0).length!==2)throw Error('beats anchor');
fs.writeFileSync(rendererFile,renderer);
let code=fs.readFileSync(file,'utf8');
const s=code.indexOf('/* Advanced tier renderer v310 */'),e=code.indexOf('\n})();',s)+6;if(s<0||e<s)throw Error('Renderer missing');
code=code.slice(0,s)+renderer.trimEnd()+code.slice(e);
// Image residency sizes for the new atlases.
const marker='ADV_ASSETS310={',m=code.indexOf(marker);if(m<0)throw Error('assets marker');
const add=Object.entries(assets).filter(([f])=>!code.includes('"'+f+'":[')).map(([f,[w,h]])=>JSON.stringify(f)+':['+w+','+h+']').join(',');
if(add)code=code.slice(0,m+marker.length)+add+','+code.slice(m+marker.length);
const hide0='return n&&!t.__aiCastOverlay&&wf(t),n',hide1='return n&&!t.__aiCastOverlay&&!t.__native351Hidden&&wf(t),n';
// Impacts the custom handlers add at hit time (Kháng Long, fan pierce) are drawn by the original graph too.
const hide2='return n&&!t.__aiCastOverlay&&!t.__native351Hidden&&!t.__khangLongImpactFx&&!t.__fanImpact&&wf(t),n',hide3='return n&&!t.__aiCastOverlay&&!t.__native351Hidden&&!t.__khangLongImpactFx&&!(t.__fanImpact&&(t.__fanSkill===336||t.__fanSkill===165))&&wf(t),n',hide4='return n&&!t.__aiCastOverlay&&!t.__native351Hidden&&!t.__khangLongImpactFx&&!(t.__fanImpact&&t.__fanSkill===336)&&wf(t),n',hide5='return n&&!t.__aiCastOverlay&&!t.__native351Hidden&&!t.__khangLongImpactFx&&!(t.__fanImpact&&(t.__fanSkill===336||t.__fanSkill===342))&&wf(t),n',hide6='return n&&!t.__aiCastOverlay&&!t.__native351Hidden&&!(t.__fanImpact&&t.__fanSkill===336)&&wf(t),n';
// v352: Vô Ngã Vô Kiếm shows the fan-pierce hit effect on every monster its swords cross (the original has none).
// v354: Kháng Long's and Cửu Cung Phi Tinh's flights pass through monsters, so the handlers' hit effects are shown on
// every monster they damage (the original missiles have no collision art).
if(!code.includes(hide6)){for(const h of [hide5,hide4,hide3,hide2,hide1])if(code.includes(h))code=code.replace(h,hide6);if(!code.includes(hide6)){if(code.split(hide0).length!==2)throw Error('draw hide anchor');code=code.replace(hide0,hide6)}}
if(!code.includes(hide6)&&!code.includes(hide5)&&!code.includes(hide4)){for(const h of [hide2,hide1])if(code.includes(h))code=code.replace(h,hide3);if(!code.includes(hide3)){if(code.split(hide0).length!==2)throw Error('draw hide anchor');code=code.replace(hide0,hide3)}}
// v354: Bổng Đả Ác Cẩu's damage context reaches the original graph (its staffs deal the damage).
{const z0='volley.attack.strikes=1;\n  try{return vf(N,primary,skill)}finally{volley=previous}',z1='volley.attack.strikes=1;window.__bongDaDamage354=volley;\n  try{return vf(N,primary,skill)}finally{volley=previous;window.__bongDaDamage354=null}';
 if(!code.includes(z1)){if(code.split(z0).length!==2)throw Error('bong da anchor');code=code.replace(z0,z1)}}
// v356: Cửu Cung Phi Tinh's damage moves to the original knives (fan handler context exposed, its sweep skipped).
for(const [z0,z1] of [['const record=event.__fanPierce,cast=record.cast;if(!cast.attack||after<0)return;','const record=event.__fanPierce,cast=record.cast;if(!cast.attack||after<0||cast.native356)return;'],
 ['   try{stats.casts++;return vf(N,primary,skill)}finally{context=previous}','   window.__fanContext356=context;\n   try{stats.casts++;return vf(N,primary,skill)}finally{context=previous;window.__fanContext356=previous}']])
 if(!code.includes(z1)){if(code.split(z0).length!==2)throw Error('fan anchor '+z0.slice(0,30));code=code.replace(z0,z1)}
// v353: the white blast of Lôi Động Cửu Thiên stays where it struck (it does not follow the monster).
{const blast0="if(t.id===375&&v){j.fx.push({k:`boom`,s:v,x:e.x,y:e.y-14,t:-.12,life:xf(v),dir:0,scale:.98}",blast1=blast0.slice(0,-1)+',__noFollow352:!0}';
 if(!code.includes(blast1)){if(code.split(blast0).length!==2)throw Error('375 blast anchor');code=code.replace(blast0,blast1)}}
// v375: no see-through fade on the open cliff paths of a map (occlusion json "clear": [x,y,w,h] rects where actors stand in front).
{const c0="S.scene={bins};",c1="S.scene={bins,clear:data.clear||null};";
 if(!code.includes(c1)){if(code.split(c0).length!==2)throw Error('occ scene anchor');code=code.replace(c0,c1)}
 const d0="const S=__occ278;if(!S.scene)return false;\n const x0=actor.x-half",d1="const S=__occ278;if(!S.scene)return false;\n if(S.scene.clear&&S.scene.clear.some(r=>actor.x>=r[0]&&actor.y>=r[1]&&actor.x<r[0]+r[2]&&actor.y<r[1]+r[3]))return false;\n const x0=actor.x-half";
 if(!code.includes(d1)){if(code.split(d0).length!==2)throw Error('occ behind anchor');code=code.replace(d0,d1)}}
// v379: on entering a map the player stands in the middle of the walkable ground, away from edges and obstacles.
{const f0="window.VLI_NAV={version:'20261025-v278'",fn="function __spawn379(x,y){";
 const f1=`function __clear379(g){if(g.clear379)return g.clear379;const W=g.gw,H=g.gh,d=new Float32Array(W*H),INF=1e9,S=1.4142;
 for(let k=0;k<W*H;k++)d[k]=g.ok[k]?INF:0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=y*W+x;if(!d[k])continue;let v=Math.min(d[k],x&&y?d[k-W-1]+S:1,y?d[k-W]+1:1,x<W-1&&y?d[k-W+1]+S:1,x?d[k-1]+1:1);if(!x||!y||x===W-1)v=Math.min(v,1);d[k]=v}
 for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){const k=y*W+x;if(!d[k])continue;let v=Math.min(d[k],x<W-1&&y<H-1?d[k+W+1]+S:1,y<H-1?d[k+W]+1:1,x&&y<H-1?d[k+W-1]+S:1,x<W-1?d[k+1]+1:1);d[k]=v}
 return g.clear379=d}
function __spawn379(x,y){const p=kt(x,y),g=Ht!==void 0&&Ht.g;if(!g||!g.ok)return p;try{const W=g.gw,H=g.gh,d=__clear379(g);
 let s=Math.floor(p[1]/g.ch)*W+Math.floor(p[0]/g.cw);if(!(s>=0&&s<W*H&&g.ok[s]))return p;
 const want=(window.__spawnClear379||100)/g.cw,seen=new Uint8Array(W*H),q=new Int32Array(Math.min(W*H,60000));let h=0,t=0,best=s;q[t++]=s;seen[s]=1;
 while(h<t){const k=q[h++];if(d[k]>=want){best=k;break}if(d[k]>d[best])best=k;const kx=k%W,ky=k/W|0;
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=kx+dx,ny=ky+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const f=ny*W+nx;if(seen[f]||!g.ok[f])continue;seen[f]=1;if(t<q.length)q[t++]=f}}
 return [(best%W+.5)*g.cw,((best/W|0)+.5)*g.ch]}catch(e){return p}}
`;
 if(!code.includes(fn)){if(code.split(f0).length!==2)throw Error('nav anchor');code=code.replace(f0,f1+f0)}
 const reps=[
  ["Ht.key!==e.id&&Wt(e.id),[N.x,N.y]=kt(N.x,N.y),Ks()","Ht.key!==e.id?(Wt(e.id),[N.x,N.y]=__spawn379(N.x,N.y)):([N.x,N.y]=kt(N.x,N.y)),Ks()"],
  ["Wt(`town`),[N.x,N.y]=kt(D.w/2,D.h/2)","Wt(`town`),[N.x,N.y]=__spawn379(D.w/2,D.h/2)"],
  ["Wt(e.id),[N.x,N.y]=kt(N.x,N.y),jf()}j.tpCd","Wt(e.id),[N.x,N.y]=__spawn379(N.x,N.y),jf()}j.tpCd"],
  ["Wt(t),[N.x,N.y]=kt(D.w/2,D.h/2),j.bgImg","Wt(t),[N.x,N.y]=__spawn379(D.w/2,D.h/2),j.bgImg"],
  ["Wt(n.id),[N.x,N.y]=kt(e?.x??D.w/2,e?.y??D.h/2)","Wt(n.id),[N.x,N.y]=__spawn379(e?.x??D.w/2,e?.y??D.h/2)"],
  ["Ht.g?[N.x,N.y]=kt(D.w/2,D.h/2):(N.x=0,N.y=0)","Ht.g?[N.x,N.y]=__spawn379(D.w/2,D.h/2):(N.x=0,N.y=0)"],
  ["Wt(e.id)}[N.x,N.y]=kt($.keep?$.keep.x:D.w/2,$.keep?$.keep.y:D.h/2)","Wt(e.id)}[N.x,N.y]=__spawn379($.keep?$.keep.x:D.w/2,$.keep?$.keep.y:D.h/2)"],
  ["function Ik(e){P(),Wt(e.id),[N.x,N.y]=kt(N.x,N.y);","function Ik(e){let mc379=Ht.key!==e.id||!Ht.g;P(),Wt(e.id),[N.x,N.y]=mc379?__spawn379(N.x,N.y):kt(N.x,N.y);"],
  ["kf(),[N.x,N.y]=kt(D.w/2,D.h/2),jf(),Pa()","kf(),[N.x,N.y]=__spawn379(D.w/2,D.h/2),jf(),Pa()"],
  ["Wt(e),[N.x,N.y]=e===mw.map?kt(2150,1130):kt(D.w/2,D.h/2)","Wt(e),[N.x,N.y]=e===mw.map?__spawn379(2150,1130):__spawn379(D.w/2,D.h/2)"]];
 for(const [a,b] of reps)if(!code.includes(b)){if(code.split(a).length!==2)throw Error('spawn anchor '+a);code=code.replace(a,b)}}
// v379/v380: a map also opens by level (I.lvOpen380, kept apart from the boss progress I.maxStage). The player travels
// there by hand; the automatic move to the next map still needs the stage cleared (xl / __canAdvanceTraining323).
{for(const k of ['function __lvOpen380(','function hg(){__lvOpen380(!1);','i=Math.max(I.maxStage,I.lvOpen380||1)>=r;','if(e=u(e,1,__lvOpen380(!1)),','Rk(),__lvOpen380(!0)}'])if(!code.includes(k))throw Error('v380 level-open patch missing: '+k)}
// v382: new characters (and saves without a difficulty) start on "Dễ".
for(const [a,b] of [["hpPotionAt:50,autoMpPotion:!0,mpPotionAt:30,autoTownHp:!1,townHpAt:20,diff:1,","hpPotionAt:50,autoMpPotion:!0,mpPotionAt:30,autoTownHp:!1,townHpAt:20,diff:0,"],["t.diff=[0,1,2].includes(+e.diff)?+e.diff:1,","t.diff=[0,1,2].includes(+e.diff)?+e.diff:0,"],["pc=()=>fc[I&&I.chal===`hard`?2:I&&[0,1,2].includes(I.diff)?I.diff:1]","pc=()=>fc[I&&I.chal===`hard`?2:I&&[0,1,2].includes(I.diff)?I.diff:0]"]])
 if(!code.includes(b)){if(code.split(a).length!==2)throw Error('difficulty anchor '+a);code=code.replace(a,b)}
// v383: Auto starts with skill rotation off for new characters. Thiên Tế Tấn Lôi (172, drawn by the native engine: missile 15
// released after 5 frames, 540 px/s, collides at monster radius + 12) deals its damage when the ball reaches the monster.
for(const [a,b] of [["autoSkillSlots:[!0,!0,!0,!0],rot:!0,","autoSkillSlots:[!0,!0,!0,!0],rot:!1,"],
 ["if(n.melee||n.around||n.id&&jr(w[n.id]))return 0;let r=t.x-e.x,i=t.y-e.y+6;","if(n.melee||n.around||n.id&&jr(w[n.id]))return 0;let r=t.x-e.x,i=t.y-e.y+6;if(n.id===172)return 5/18+Math.min(384,Math.max(0,Math.hypot(r,i)-((Number(t.r)||18)+12)))/540;"]])
 if(!code.includes(b)){if(code.split(a).length!==2)throw Error('v383 anchor '+a.slice(0,60));code=code.replace(a,b)}
// v384/v385: the message log of the Giang hồ tab lives only in the chat's "Nhật ký" tab (window.syncWorldChatSystem);
// Thiên Vương's attack speed follows the attack speed attribute again (v384's fixed speed was dropped on request).
for(const [a,b] of [["\n    <div class=\"log\" id=\"logBox\">${j.logs.map(e=>`<div>${e}</div>`).join(``)}</div>\n    <h3>Bản đồ luyện công</h3><div class=\"zlist\">${n}</div>`","\n    <h3>Bản đồ luyện công</h3><div class=\"zlist\">${n}</div>`"]])
 if(!code.includes(b)){if(code.split(a).length!==2)throw Error('v385 anchor '+a.slice(0,50));code=code.replace(a,b)}
if(code.includes('I.fac===`tianwang`?1+te:'))throw Error('v385: Thiên Vương fixed speed must stay removed');
// v386: damage of skills drawn by the earlier renderer lands with their animation: Côn Lôn's falling bolts (179 after
// 5 + 4 frames, 182 after 4) and Thiên Địa Vô Cực (365, 5 frames); Đường Môn's thrown sub-missiles (released 0.18 s
// after the cast, flying at their own speed).
{const a="if(n.id===172)return 5/18+Math.min(384,Math.max(0,Math.hypot(r,i)-((Number(t.r)||18)+12)))/540;",b=a+"if(n.id===179)return 9/18;if(n.id===182)return 4/18;if(n.id===365)return 5/18;";
 if(!code.includes(b)){if(code.split(a).length!==2)throw Error('v386 tc anchor');code=code.replace(a,b)}}
// v387: Đường Môn traps are as in v385 again; their bursts (pf: sub-missiles and their explosions) stay where they explode
// instead of following the monster.
for(const [a,b] of [["j.fx.push({k:`mis`,s:r.fly,hit:r.hit,x1:e,y1:t,x2:n,y2:i,t:-a,life:Math.min(.55,Math.hypot(n-e,i-t)/(r.spd||360)),dir:ff(n-e,i-t)}):j.fx.push({k:`boom`,s:c,x:n,y:i,t:-a,life:xf(c),dir:0})","j.fx.push({k:`mis`,s:r.fly,hit:r.hit,x1:e,y1:t,x2:n,y2:i,t:-a,life:Math.min(.55,Math.hypot(n-e,i-t)/(r.spd||360)),dir:ff(n-e,i-t),__noFollow352:!0}):j.fx.push({k:`boom`,s:c,x:n,y:i,t:-a,life:xf(c),dir:0,__noFollow352:!0})"],
 ["j.fx.push({k:`boom`,s:c,x:a+s(-40,40),y:o+s(-26,26),t:-(l+e*.08),life:xf(c),dir:0})}","j.fx.push({k:`boom`,s:c,x:a+s(-40,40),y:o+s(-26,26),t:-(l+e*.08),life:xf(c),dir:0,__noFollow352:!0})}"]])
 if(!code.includes(b)){if(code.split(a).length!==2)throw Error('v387 pf anchor '+a.slice(0,40));code=code.replace(a,b)}
// v388: a new character really starts with skill rotation off: the new-character state (lu) carries rot:false (v383 only
// changed the "Mặc định" button). Loaded characters that never set it keep rotation on, as before.
for(const [a,b] of [["autoSkillSlots:[!0,!0,!0,!0],autoBuff:!0,autoCurse:!0,autoHpPotion:!0,hpPotionAt:50,autoMpPotion:!0,mpPotionAt:30,autoTownHp:!1,townHpAt:20,diff:0,","autoSkillSlots:[!0,!0,!0,!0],rot:!1,autoBuff:!0,autoCurse:!0,autoHpPotion:!0,hpPotionAt:50,autoMpPotion:!0,mpPotionAt:30,autoTownHp:!1,townHpAt:20,diff:0,"],
 ["function Eu(e){let t=Object.assign(lu(),fu(e));","function Eu(e){let t=Object.assign(lu(),fu(e));e&&e.fac&&typeof e.rot!=`boolean`&&delete t.rot;"]])
 if(!code.includes(b)){if(code.split(a).length!==2)throw Error('v388 anchor '+a.slice(0,40));code=code.replace(a,b)}
// v390/v391: Đoạn Hồn Thích (40, form 11 RunAttack in the original) makes the caster, hero or AI player, rush to the
// monster (900 px/s, stopping at its edge, never through blocked cells); the strike lands on arrival. Along the rush the
// caster leaves fading after-images and the skill's cast effect, a band from the start to the end point.
{const D40="var __dash40=[],__dash40Cur=null;function __dash40Start(e,n){__dash40Cur=null;if(!e||Number(e.id)!==40||!n||n.dead||j.quiet||!I||!I.fac)return!1;const who=j.aiCastSource||N;if(!who||!Number.isFinite(who.x))return!1;const x0=N.x,y0=N.y,dx=n.x-x0,dy=n.y-y0,dist=Math.hypot(dx,dy),stop=(Number(n.r)||18)+14;if(dist<=stop+6)return!1;let tx=n.x-dx/dist*stop,ty=n.y-dy/dist*stop;const g=Ht&&Ht.g;if(g&&!Zt(g,x0,y0,tx,ty)){let lo=0,hi=1;for(let k=0;k<8;k++){const m=(lo+hi)/2;Zt(g,x0,y0,x0+(tx-x0)*m,y0+(ty-y0)*m)?lo=m:hi=m}if(lo<.05)return!1;tx=x0+(tx-x0)*lo;ty=y0+(ty-y0)*lo}const len=Math.hypot(tx-x0,ty-y0),pre=B.f&&B.f[40]&&B.f[40].pre,cast=pre&&B.c&&B.c[pre],d={who,ai:who!==N,x0,y0,x1:tx,y1:ty,t0:performance.now(),dur:Math.max(.08,len/900),pending:!0,lastG:-1,lastC:-1,fac:who===N?I.fac:who.fac,dir:who===N?N.dir:who.dir,cast};__dash40=__dash40.filter(o=>o.who!==who);__dash40.push(d);__dash40Cur=d;who===N?(j.moveTo=null):(who.moveTo=null);return!0}function __dash40Delay(m){const d=__dash40Cur;__dash40Cur=null;if(!d)return;d.pending=!1;for(let k=m;k<j.fx.length;k++)typeof j.fx[k].t==`number`&&((j.fx[k].t-=d.dur,j.fx[k].__dash40Contact394=d.dur))}function __dash40Step(){if(!__dash40.length)return;const now=performance.now();__dash40=__dash40.filter(d=>{if(d.pending)return!0;const el=(now-d.t0)/1e3,r=Math.min(1,el/d.dur),x=d.x0+(d.x1-d.x0)*r,y=d.y0+(d.y1-d.y0)*r;d.who.x=x;d.who.y=y;if(!j.quiet){const clock=j.clock||0;if(el-d.lastG>=.03){d.lastG=el;hf.push({at:clock,life:.38,x,y,act:`at`,actT:Math.min(.3,el),dir:d.who.dir??d.dir,face:1,alpha:.5,skillId:40,fac:d.fac})}if(d.cast&&el-d.lastC>=.06&&j.fx.length<=cf){d.lastC=el;j.fx.push({k:`boom`,s:d.cast,x,y:y-6,t:0,life:xf(d.cast),dir:0,__noFollow352:!0})}hf.length>48&&hf.splice(0,hf.length-48)}return r<1})}(function h(){const a=window.VLI_RUNTIME_PERF&&window.VLI_RUNTIME_PERF.afterTick;if(!a){setTimeout(h,200);return}window.VLI_RUNTIME_PERF.afterTick=function(){const r=a.apply(this,arguments);try{__dash40Step()}catch(e){}return r};window.VLI_DASH40={version:'391',active:()=>__dash40.length}})();";
 for(const [a,b] of [["function Zc(e,t,n=t[0]){let r=Math.max(1,e.strikes||1)",D40+"function Zc(e,t,n=t[0]){const d40=__dash40Start(e,n),m40=j.fx.length;let r=Math.max(1,e.strikes||1)"],
  ["s&&vf(N,n,e)}function Qc(","s&&vf(N,n,e);d40&&__dash40Delay(m40)}function Qc("],
  ["function tc(e,t,n){if(n.melee","function tc(e,t,n){if(n.id===40&&__dash40Cur&&__dash40Cur.pending)return __dash40Cur.dur;if(n.melee"]])
  if(!code.includes(b)){if(code.split(a).length!==2)throw Error('v391 anchor '+a.slice(0,40));code=code.replace(a,b)}}
// v400: monster draw scale back to v396 (normal x0.8, elite x0.95, boss x1.15; Luyện Công x0.72 / x0.9 / x1.1); v397-v399 undone.
// v401: every map draws its monsters at x1.25 like Dương Trung động: the per-map table (ip) keeps its own entries
// (x1.2 / x1.375 / x1.4 / x1.5 ...), any monster not listed there now uses x1.25 instead of x1, in every mode.
{const a="ap=e=>(ep[e.tid]||1)*(ip[e.zoneId]?.[e.tid]||1);",b="ap=e=>(ep[e.tid]||1)*(ip[e.zoneId]?.[e.tid]||1.25);";
 if(!code.includes(b)&&!code.includes("(ip[e.zoneId]?.[e.tid]||1.25)+(e.tid===149?.1:0)")&&!code.includes("ap=e=>__af406Of(e);")){if(code.split(a).length!==2)throw Error('v401 ap anchor');code=code.replace(a,b)}}
// v402: the companion (đồng hành) is drawn like a normal monster of its kind: x0.8 class factor x its type factor (ep)
// x the map factor x1.25 (was a flat x0.75).
{const a="e.fill();let i=.75*qd,a=r.y-(T[n.tid].height||0)",b="e.fill();let i=.8*(ep[n.tid]||1)*1.25*qd,a=r.y-(T[n.tid].height||0)";
 if(!code.includes(b)&&!code.includes("let i=.82*(ep[n.tid]||1)*1.25*qd,")&&!code.includes("let i=.82*__af406Of(n)*qd,")){if(code.split(a).length!==2)throw Error('v402 pet anchor');code=code.replace(a,b)}}
// v403: monster draw scale by class in every mode (fields, dungeons, tower, Tống Kim, Luyện Công) and for the
// see-through check: normal x0.82, elite x0.92, boss x1.12 (golden bosses are bosses); the companion follows the normal factor.
for(const v of ['t','n','actor'])for(const old of ['?1.15:'+v+'.cls===`elite`?.95:.8)','?1.1:'+v+'.cls===`elite`?.9:.72)'])code=code.split('('+v+'.cls===`boss`'+old).join('('+v+'.cls===`boss`?1.12:'+v+'.cls===`elite`?.92:.82)');
if(code.split('cls===`boss`?1.12:').length!==6)throw Error('v403: monster scale sites');
{const a="let i=.8*(ep[n.tid]||1)*1.25*qd,",b="let i=.82*(ep[n.tid]||1)*1.25*qd,";if(!code.includes(b)&&!code.includes("let i=.82*__af406Of(n)*qd,")){if(code.split(a).length!==2)throw Error('v403 pet');code=code.replace(a,b)}}
// v404: sơn tặc 07 (169) in Dương Trung động (205) is drawn 0.1 smaller: map factor x1.15 instead of x1.25.
{const a="205:{149:1.25,159:1.25,169:1.25}",b="205:{149:1.25,159:1.25,169:1.15}";if(!code.includes(b)){if(code.split(a).length!==2)throw Error('v404 ip anchor');code=code.replace(a,b)}}
// v405: Trường Thương (149) is drawn 0.1 larger in every map: its map factor +0.1 (x1.25 -> x1.35, Băng Hà động x1.2 -> x1.3).
{const a="ap=e=>(ep[e.tid]||1)*(ip[e.zoneId]?.[e.tid]||1.25);",b="ap=e=>(ep[e.tid]||1)*((ip[e.zoneId]?.[e.tid]||1.25)+(e.tid===149?.1:0));";
 if(!code.includes(b)&&!code.includes("ap=e=>__af406Of(e);")){if(code.split(a).length!==2)throw Error('v405 ap anchor');code=code.replace(a,b)}}
// v406: one size per monster image, in every map and mode. The size factor is kept per animation (T[tid].anim), not per
// map: default x1.25; Trường Thương (enemy130) x1.3, sơn tặc 07 (enemy150) x1.15; images that the old per-map table or the
// per-type table gave another size keep it (e.g. Thanh Mi x1.5, Sa Đạo x1.375, Liệt Không x1.5625, Đại Tượng / Voi x0.975),
// except images that had two sizes: Lãnh Cung / Thần Tý (enemy028) and Sương Đao / Kinh Phong (enemy024) both x1.25.
// The class factors (normal x0.82, elite x0.92, boss x1.12) are unchanged; the companion uses the same image factor.
{const a="ap=e=>(ep[e.tid]||1)*((ip[e.zoneId]?.[e.tid]||1.25)+(e.tid===149?.1:0));function op(",b="ap=e=>__af406Of(e);function __af406Of(e){const t=e&&T[e.tid],k=t&&t.anim;if(!__af406){const f={};for(const z in ip)for(const id in ip[z]){const kk=T[id]&&T[id].anim;if(kk)f[kk]=ip[z][id]}for(const id in ep){const kk=T[id]&&T[id].anim;if(kk)f[kk]=(f[kk]??1.25)*ep[id]}Object.assign(f,{enemy130:1.3,enemy150:1.15,enemy028:1.25,enemy024:1.25});__af406=f}return k&&__af406[k]!=null?__af406[k]:1.25}var __af406=null;function op(";
 if(!code.includes("ap=e=>__af406Of(e);")){if(code.split(a).length!==2)throw Error('v406 ap anchor');code=code.replace(a,b)}
 const c="let i=.82*(ep[n.tid]||1)*1.25*qd,",d="let i=.82*__af406Of(n)*qd,";if(!code.includes(d)){if(code.split(c).length!==2)throw Error('v406 pet anchor');code=code.replace(c,d)}}
// v407: smaller images: Đoạt Mệnh Liêm (enemy127), Đao khách (enemy128), Báo đốm (enemy129) x1.2; Liệt Không Mạc Bắc Thảo
// Nguyên (enemy147) x1.4125; Phá Lang Kim sơn đảo (enemy048) x1.2. Monsters drawn with the same images follow them.
{const a="Object.assign(f,{enemy130:1.3,enemy150:1.15,enemy028:1.25,enemy024:1.25})",b="Object.assign(f,{enemy130:1.3,enemy150:1.15,enemy028:1.25,enemy024:1.25,enemy127:1.2,enemy128:1.2,enemy129:1.2,enemy147:1.4125,enemy048:1.2})";
 if(!code.includes(b)&&!code.includes("enemy205:1.15,enemy140:1.25});__af406=f}")&&!code.includes("enemy205:1.1,enemy140:1.25});__af406=f}")){if(code.split(a).length!==2)throw Error('v407 anchor');code=code.replace(a,b)}}
// v408: every image at x1.25 is now x1.2 (default and table entries alike) except Dương Trung động's (Hoa Bắc sơn tặc 1
// x1.25, Trường Thương x1.3, sơn tặc 07 x1.15); Đại Tượng / Voi keep x0.975; Liệt Không x1.3;
// Báo đốm, Đao khách, Đoạt Mệnh Liêm, Phá Lang and Phục Ba Kim sơn đảo x1.15 (images shared by other monsters follow).
for(const [a,b] of [["Object.assign(f,{enemy130:1.3,enemy150:1.15,enemy028:1.25,enemy024:1.25,enemy127:1.2,enemy128:1.2,enemy129:1.2,enemy147:1.4125,enemy048:1.2});__af406=f}return k&&__af406[k]!=null?__af406[k]:1.25}","for(const kk in f)f[kk]===1.25&&(f[kk]=1.2);Object.assign(f,{enemy130:1.3,enemy150:1.15,enemy028:1.2,enemy024:1.2,enemy127:1.15,enemy128:1.15,enemy129:1.15,enemy147:1.3,enemy048:1.15,enemy205:1.15,enemy140:1.25});__af406=f}return k&&__af406[k]!=null?__af406[k]:1.2}"]])
 if(!code.includes(b)&&!code.includes("enemy024:1.1,enemy127:1.15")&&!code.includes("enemy024:1.15,enemy127:1.15")){if(code.split(a).length!==2)throw Error('v408 anchor '+a.slice(0,30));code=code.replace(a,b)}
// v409: Liệt Không Mạc Bắc Thảo Nguyên (enemy147) x1.2; Kinh Phong Mạc Bắc Thảo Nguyên (enemy024, shared with Sương Đao) x1.1.
{const a="enemy024:1.2,enemy127:1.15,enemy128:1.15,enemy129:1.15,enemy147:1.3,",b="enemy024:1.1,enemy127:1.15,enemy128:1.15,enemy129:1.15,enemy147:1.2,";
 if(!code.includes(b)&&!code.includes("enemy024:1.15,enemy127:1.15,enemy128:1.15,enemy129:1.15,enemy147:1.2,")){if(code.split(a).length!==2)throw Error('v409 anchor');code=code.replace(a,b)}}
// v410: Phục Ba Kim sơn đảo (enemy205, shared with Thủy Tặc) x1.1.
{const a="enemy048:1.15,enemy205:1.15,enemy140:1.25}",b="enemy048:1.15,enemy205:1.1,enemy140:1.25}";
 if(!code.includes(b)){if(code.split(a).length!==2)throw Error('v410 anchor');code=code.replace(a,b)}}
// v411: Kinh Phong Mạc Bắc Thảo Nguyên (enemy024, shared with Sương Đao) x1.15. Ground shadows sit under the feet that are
// drawn: the lowest opaque row of the sheet's direction row is measured once per sheet and direction (the anchors of many
// four-legged animals lie below their feet, so their shadows sank as the monsters grew); the companion's shadow uses the
// same rule and the same ellipse as a normal monster.
{const a="enemy024:1.1,enemy127:1.15",b="enemy024:1.15,enemy127:1.15";if(!code.includes(b)){if(code.split(a).length!==2)throw Error('v411 size anchor');code=code.replace(a,b)}
 const F="var __sh411=new Map;function __sh411Feet(key,act,dir,y,s){const l=a.anim&&a.anim[key],u=l&&(l[act]||l.st);if(!u)return null;const d=z(`img/a/`+u.f);if(!nf(d))return null;const q=Number.isFinite(u.s)&&u.s>0?u.s:1,h=Math.max(1,Math.round(u.h*q));let ay=u.ay*q;ay=ay<0||ay>h*1.5?h-3:ay;const m=u.d>=8?dir:Math.floor(dir*u.d/8),k=u.f+`|`+m;let b=__sh411.get(k);if(b===void 0){b=null;try{const top=Math.min(m*h,Math.max(0,d.naturalHeight-h)),W=d.naturalWidth,c=document.createElement(`canvas`);c.width=W;c.height=h;const g=c.getContext(`2d`,{willReadFrequently:!0});g.drawImage(d,0,top,W,h,0,0,W,h);const px=g.getImageData(0,0,W,h).data;for(let yy=h-1;yy>=0&&b===null;yy--)for(let xx=0;xx<W;xx++)if(px[(yy*W+xx)*4+3]>40){b=yy;break}c.width=c.height=0}catch(e){b=null}__sh411.set(k,b)}if(b===null)return null;const gap=ay-b;return gap>0?y-gap*s:y}function __sh411Y(n,s){const t=T[n.tid],y=$f(n),f=t&&t.anim?__sh411Feet(t.anim,n.act||`st`,n.dir||0,y,s):null;return (f===null?y+(tp[n.tid]||0):f)-(/^ani/.test(t&&t.anim||``)?n.r*.38*(np[n.tid]||1)*1.2*.45:0)}";
 const c0="let e=(r?n.y:JX_groundShadowY(n,o*qd))+(tp[n.tid]||0),",c1="let e=r?n.y:__sh411Y(n,o*qd),";
 if(!code.includes(c1)){if(code.split(c0).length!==2)throw Error('v411 shadow anchor');code=code.replace(c0,c1)}
 const f0="function JX_groundShadowY(e){return $f(e)}";if(!code.includes(F)&&!code.includes('const fixed=window.VLI_MONSTER_SHADOW?.humanoidFeet?.[key]')){if(code.split(f0).length!==2)throw Error('v411 fn anchor');code=code.replace(f0,F+f0)}
 const p0="r.animKey=T[n.tid].anim,e.fillStyle=`#0007`,e.beginPath(),e.ellipse(r.x,r.y,10,4,0,0,7),e.fill();let i=.82*__af406Of(n)*qd,a=r.y-(T[n.tid].height||0)",
  p1="r.animKey=T[n.tid].anim;let i=.82*__af406Of(n)*qd,a=r.y-(T[n.tid].height||0);{const f=__sh411Feet(r.animKey,r.act||`st`,r.dir||0,a,i),R0=dc.normal.r;e.fillStyle=`#0007`,e.beginPath(),e.ellipse(r.x,(f===null?a+(tp[n.tid]||0):f)-(/^ani/.test(r.animKey||``)?R0*.38*(np[n.tid]||1)*1.2*.45:0),R0*1.2,R0*.38*(np[n.tid]||1)*1.2,0,0,7),e.fill()}let __p411=0";
 if(!code.includes(p1)&&!code.includes('__shadow412')){if(code.split(p0).length!==2)throw Error('v411 pet anchor');code=code.replace(p0,p1)}}
fs.writeFileSync(file,code);
fs.writeFileSync('index.html',fs.readFileSync('index.html','utf8').replace(FROM,TO));
fs.writeFileSync('version.json',JSON.stringify({version:TO,message:'Sửa bóng quái bốn chân và quái bay; bóng rộng theo thân, đồng hành dùng cùng cách tính.'},null,2)+'\n');
require('child_process').execFileSync(process.execPath,['--input-type=module','--check'],{input:code});
console.log('native skills v350 built',{nodes:Object.keys(data.nodes).length,missiles:Object.keys(data.missiles).length,legacy:data.legacy.length,roots:data.roots.length,assets:Object.keys(assets).length});
