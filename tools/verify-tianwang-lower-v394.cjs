const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8').replace(/\r\n/g,'\n'),bundle=read('assets/game.hungp-v294.js');
const near=(a,b,label)=>assert(Math.abs(a-b)<1e-8,`${label}: ${a} != ${b}`);
// Reuse the native graph fixture, exercising the shipped renderer rather than a timing reimplementation.
const previous=read('tools/verify-tianwang-sync-v393.cjs');
let factory=previous.slice(previous.indexOf('const data=JSON.parse'),previous.indexOf('for(const id of [1058'));
factory=factory.replace('function cast(id,delay,fallback=false)','function cast(id,delay,fallback=false,rate=1,level=20)')
 .replace('I:{sk:{[id]:20}}','I:{sk:{[id]:level}}')
 .replace('VLI_SKILL_TIMING:{status:','VLI_SKILL_TIMING:{attackRate:()=>rate,status:')
 .replace('x:400,y:314','x:240,y:314')
 .replace('c.Zc({id,L:20,rad:384,parts:{}}','c.Zc({id,L:level,rate,rad:384,parts:{}}')
 .replace('return c.j.fx.map(e=>({id:e.id,t:e.t,k:e.k}));','return {events:c.j.fx,travel:c.tc(c.N,target,{id,L:level,rate})};');
const cast=new Function('bundle','read','vm','assert',factory+';return cast;')(bundle,read,vm,assert);
const ids=[29,30,34,31,35,37,32,41,322,323],counts={30:2,35:3,41:4,323:5};
let cases=0;
for(const id of ids)for(const level of [1,10,20])for(const rate of [1,5,13]){
 const {events,travel}=cast(id,.2,false,rate,level),visible=events.filter(e=>e.__tianwangContact394===id);
 assert(visible.length>0,`missing visible impact ${id}`);near(Math.min(...visible.map(e=>-e.t)),.2,`first impact ${id}`);
 near(travel,0,`invisible travel removed from damage ${id}`);
 for(const e of visible){assert(e.t<=-.2+1e-8);near(e.rate,rate,`impact playback ${id}`);}
 if(level===20&&counts[id]){
  const times=[...new Set(visible.map(e=>Number((-e.t).toFixed(8))))].sort((a,b)=>a-b),step=Math.min(.12,.75/(Math.max(.5,rate)*counts[id]));
  assert.equal(times.length,counts[id],`one visible beat per strike ${id}`);
  for(let k=0;k<times.length;k++)near(times[k],.2+k*step,`strike ${k} of ${id}`);
 }
 cases++;
}
// Real projectiles retain their flight and contact time, and another faction keeps its native wait.
for(const id of [324,325]){const {events,travel}=cast(id,.2,false,5);assert(events.some(e=>e.k==='adv310-flight'));assert(events.every(e=>!e.__tianwangContact394));assert(travel>0);}
assert(cast(10,0).events.every(e=>!e.__tianwangContact394));
// Inspected weapon poses: foot hammer contacts on 4/6; mounted contacts on 8/12.
const old=read('tools/verify-tianwang-sync-v393.cjs'),sa=old.indexOf('const releaseStart='),sb=old.indexOf('// Real native graph',sa);
const profile=new Function('bundle','vm','near','assert',old.slice(sa,sb)+';return r;')(bundle,vm,near,assert);
profile.j.aiCastSource=null;profile.j.jx=null;profile.I.eq={weapon:{k:4}};profile.vd=()=>({n:6});
near(profile.window.VLI_ATTACK_RELEASE.releaseDelay({id:29,rate:1}),4/6,'foot hammer contacts at frame 4');
profile.I.eq.weapon.k=3;near(profile.window.VLI_ATTACK_RELEASE.releaseDelay({id:30,rate:1}),3/6,'foot spear contact');
profile.j.jx={ride:true,sx:'m',asc:{at:'at'},rows:{armor:0}};profile.nm.sheets.body[4]=12;
near(profile.window.VLI_ATTACK_RELEASE.releaseDelay({id:30,rate:1,useAR:true}),8/12*.8,'mounted contact frame 8');
// The actual release wrapper must not add a stationary wind-up on top of a rush's arrival.
const a=bundle.indexOf('// Release projectiles and their contact damage'),b=bundle.indexOf('\n})();',a)+7;
const c={window:{VLI_SKILL_TIMING:{status:()=>({installed:true,simulationTime:0})}},j:{fx:[],hitSeq:[]},N:{animKey:'hero'},I:{fac:'tianwang'},a:{anim:{hero:{at:{n:10}}}},Yf:()=>1,sd:()=>false,Jc(){},Yc(){},Zc(){c.j.fx.push({k:'boom',t:-.3,__dash40Contact394:.3});c.j.hitSeq.push({at:.3});},Qc(){c.j.fx.push({k:'boom',t:0})}};
vm.runInNewContext(bundle.slice(a,b),c);c.Zc({id:40,rate:1},[]);
near(c.j.fx[0].t,-.3,'rush impact at arrival');near(c.j.hitSeq[0].at,.3,'rush damage at arrival');
c.Qc({id:40,rate:1});near(c.j.fx[1].t,0,'rush secondary stage has no extra wind-up');
console.log(`PASS v394: ${cases} native melee configurations; first visible contact has no residual wait, repeated FX follow damage beats, playback follows attack speed, real flights/other faction preserved, rush uses arrival once.`);
