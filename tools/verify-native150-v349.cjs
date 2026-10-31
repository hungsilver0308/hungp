// v349: tier-150 skills of six factions follow the original client's geometry and timing (play.htz.vn data).
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const bundle=fs.readFileSync('assets/game.hungp-v294.js','utf8'),source=fs.readFileSync('js/advanced-renderer-v330.extension.js','utf8').replace(/\r\n/g,'\n');
const data=JSON.parse(bundle.slice(bundle.indexOf('const ADV310=')+13,bundle.indexOf(',ADV_ASSETS310='))),native=JSON.parse(fs.readFileSync('tools/skills-v349/native150.json','utf8'));
assert(bundle.includes(source.trimEnd()));assert(source.includes('n150Emit(')&&source.includes('event.n150End(point,target,event)'));
assert.deepEqual(native.roots.sort((a,b)=>a-b),[1055,1056,1057,1058,1059,1060,1061,1062,1063,1065,1066,1067,1075,1076,1114]);
const wave=data.fx.m['htz-320'].fly;assert.equal(wave.n,1);assert.equal(wave.d,16);assert.equal(wave.rects.length,96);
assert(data.fx.m['htz-352']?.van&&fs.existsSync(data.fx.m['htz-352'].van.f));
const start=source.indexOf(' const balanceSkills='),end=source.indexOf(' Cf=function(event)',start),isolated=source.slice(0,start)+' const balanceTarget=1,balanceAudit=[];\n'+source.slice(end);
function fixture(level){let clock=1;const hits=[];const c={ADV310:data,ADV_ASSETS310:{},Math,Number,WeakMap,Map,Set,B:{c:{}},C:{},document:{hidden:false},performance:{now:()=>clock*1000},N:{x:200,y:300},V:{x:-2000,y:-2000},M:{w:5000,h:5000},j:{fx:[],enemies:[],P:null},I:{sk:new Proxy({},{get:()=>level})},Ht:{key:1},Kc:a=>({...a,parts:{...a.parts}}),qc:()=>({tag:1}),Jc(hit){return c.Yc(hit)},Yc(hit){hits.push(hit)},z:()=>({complete:true,naturalWidth:1}),nf:()=>true,sf:1.4,cf:900,w:data.skills,advancedSkill310:id=>data.skills[id],vf(){},Zc(){hits.push({native:true})},Cf(){},wf(){},tc(){},Wr:()=>({dps:10,targets:1}),xi:()=>1,ff:(x,y)=>(Math.round(Math.atan2(-x,y)/(Math.PI/8))%16+16)%16};
 c.window={JFX:{f:{},m:{}},VLI_SKILL_TIMING:{status:()=>({simulationTime:clock})},VLI_RUNTIME_PERF:{afterTick(){},compact(arr,keep){let n=0;for(let i=0;i<arr.length;i++)if(keep(arr[i]))arr[n++]=arr[i];arr.length=n;return arr}}};vm.createContext(c);vm.runInContext(isolated,c);
 return{c,hits,api:c.window.VLI_ADVANCED_SKILLS,tick(dt){clock+=dt;c.window.VLI_RUNTIME_PERF.afterTick()}};}
const angle=e=>Math.atan2(e.y2-e.y1,e.x2-e.x1)*180/Math.PI;
function cast(id,level,enemies=[]){const f=fixture(level),target={x:520,y:314,r:18,hp:1e9};f.c.j.enemies=[target,...enemies];f.c.vf({x:200,y:300},target,{id,rad:384,rangeScale296:1});return f}
function run(f,seconds,each){for(let t=0;t<seconds;t+=1/60){each?.(f.c.j.fx);f.tick(1/60)}}
const report={};
// Hào Hùng Trảm: one wave in its own heading; at level 20 a hit opens three blades 6/64 turn apart.
{const f=cast(1058,20),waves=f.c.j.fx.filter(e=>e.id===1084);assert.equal(waves.length,1);assert(Math.abs(angle(waves[0]))<6,"wave heading "+angle(waves[0]));
 const blades=new Set;run(f,2,fx=>{for(const e of fx)if(e.id===1086)blades.add(e)});assert.equal(blades.size,3,'blades when the wave meets the target');
 const miss=fixture(20);miss.c.j.enemies=[];miss.c.vf({x:200,y:300},{x:520,y:314},{id:1058,rad:384,rangeScale296:1});let none=0;run(miss,2,fx=>{none+=fx.filter(e=>e.id===1086).length});assert.equal(none,0,'no blades without a hit');
 const g=fixture(20),near={x:330,y:314,r:18,hp:1e9};g.c.j.enemies=[near];g.c.Zc({id:1058,rad:384,rangeScale296:1,parts:{}},[near],near);const seen=new Set;run(g,2,fx=>{for(const e of fx)if(e.id===1086&&e.k==='adv310-flight')seen.add(e)});
 const a=[...seen].map(angle).sort((x,y)=>x-y);assert.equal(a.length,3);assert(Math.abs(a[1])<12&&Math.abs(a[2]-a[1]-33.75)<1&&Math.abs(a[1]-a[0]-33.75)<1,'blade fan '+a);
 const firstCollide=native.nodes[1084].lv.findIndex(l=>l.ev.collide)+1;assert(firstCollide>1);const low=fixture(firstCollide-1),lowHit={x:330,y:314,r:18,hp:1e9};low.c.j.enemies=[lowHit];low.c.Zc({id:1058,rad:384,rangeScale296:1,parts:{}},[lowHit],lowHit);let lowBlades=0;run(low,2,fx=>{lowBlades+=fx.filter(e=>e.id===1086).length});assert.equal(lowBlades,0,'no collide event below level '+firstCollide);report[1058]={fan:a.map(Math.round),collideFromLevel:firstCollide}}
// Tung Hoành Bát Hoang: five rays 7/64 turn apart; Bá Vương Tạm Kim: five rapid triple thrusts.
{const f=cast(1059,20),rays=f.c.j.fx.filter(e=>e.id===1087).map(angle).sort((x,y)=>x-y);assert.equal(rays.length,5);for(let i=1;i<5;i++)assert(Math.abs(rays[i]-rays[i-1]-39.375)<1,'1059 spread');report[1059]={rays:rays.map(Math.round)}}
{const f=cast(1060,20),rays=f.c.j.fx.filter(e=>e.id===1088);assert.equal(rays.length,15);const starts=[...new Set(rays.map(e=>Math.round(-e.t*18)))].sort((a,b)=>a-b);assert(starts.length>=4&&starts.at(-1)>=10,'1060 timing '+starts);report[1060]={rays:15,startFrames:starts}}
// Vi Đà Hiến Xử adds Vi Đà Hộ Pháp 5 frames later; Tam Giới Quy Thiền's second volley starts at 14 frames from level 15.
{const f=cast(1056,20),p=f.c.j.fx.filter(e=>e.id===1201);assert.equal(p.length,1);assert(Math.abs(-p[0].t-5/18)<1e-9);report[1056]={guard:'5f'}}
{const first=native.nodes[1057].lv.findIndex(l=>l.ev.start)+1;assert(first>1);const lo=cast(1057,first-1),hi=cast(1057,first);assert.equal(lo.c.j.fx.filter(e=>e.id===1085).length,0);const v=hi.c.j.fx.filter(e=>e.id===1085);assert.equal(v.length,3);for(const e of v)assert(Math.abs(-e.t-14/18)<1e-9);report[1057]={second:'14f',fromLevel:first}}
// Hình Tiêu Cốt Lập strikes three times (0, 13, 26 frames); U Hồn Phệ Ảnh fires its two missiles 6 frames apart.
{const f=cast(1066,20),times=f.c.j.fx.filter(e=>[1066,1094,1096].includes(e.id)).map(e=>Math.round(-e.t*18)).sort((a,b)=>a-b);assert.deepEqual(times,[0,13,26]);report[1066]={beats:times}}
{const f=cast(1067,20),m=f.c.j.fx.filter(e=>e.id===1067).map(e=>Math.round(-e.t*18)).sort((a,b)=>a-b);assert.deepEqual(m,[0,6]);report[1067]={volley:m}}
// Băng Vũ Lạc Tinh gains Tử Vi Băng Hoa (3 homing orbs at level 20, 1 at level 10).
{const count=l=>cast(1062,l).c.j.fx.filter(e=>e.k==='adv310-static'&&e.sprites.includes(data.fx.m['htz-352'].van)).length,expect=l=>native.nodes[1062].lv[l-1].ev.start?native.nodes[1090].lv[l-1].num:0,orbs={};for(const l of [1,10,15,16,20,25]){assert.equal(count(l),expect(l),'orbs at '+l);orbs[l]=expect(l)}assert.equal(orbs[20],3);report[1062]={orbs}}
// Every root finishes and stays within the effect budget.
for(const id of native.roots){const f=cast(id,20,[{x:360,y:300,r:18,hp:1e9}]);let peak=0;run(f,8,fx=>{for(const e of fx){assert(Number.isFinite(e.life)&&e.life>0);assert(Number.isFinite(e.t))}peak=Math.max(peak,f.api.status().active)});assert(peak<=240);assert.equal(f.c.j.fx.length,0,'Graph did not finish '+id);assert.equal(f.api.status().active,0)}
console.log(JSON.stringify({version:349,roots:native.roots.length,report}));
