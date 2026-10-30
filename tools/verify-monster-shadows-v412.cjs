const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const data=require('./monster-shadow-v412/profiles.json'),catalogue=require('./monster-shadow-v412/catalogue.json');
const raw=fs.readFileSync('js/monster-shadows-v412.extension.js','utf8'),script=raw.replace('__MONSTER_SHADOW_PROFILES_412__',JSON.stringify(data));
const models=Object.fromEntries(catalogue.map(x=>[x.id,{anim:x.anim,height:x.height}])),ctx={window:{},T:models,Yd:{},nf:im=>!!im};
vm.runInNewContext(script,ctx);const api=ctx.window.VLI_MONSTER_SHADOW,near=(a,b,m)=>assert(Math.abs(a-b)<.00001,m);
let checked=0;
for(const model of catalogue){const p=data[model.anim];for(const hq of [false,true])for(const [act,s]of Object.entries(p.states)){
 ctx.Yd['img/monsters-hq-v250/'+s.f]=hq?{}:null;
 for(let dir=0;dir<8;dir++)for(let frame=0;frame<s.n;frame++)for(const scale of [.5,1,2]){
  const e={tid:model.id,x:200,y:300,act,dir,actT:(frame+.1)*s.ms/1000},g=api.geometry(e,scale),m=(hq?s.frames:s.low)[dir*s.n+frame];if(!m){assert.equal(g,null);continue;}
  assert(g.rx>0&&g.ry>0);near(g.x,200,'fixed shadow stays centred on actor');
  const standing=api.geometry({...e,act:'st',actT:0,dir:0},scale);for(const key of ['x','y','rx','ry'])near(g[key],standing[key],'fixed footprint does not change with pose or direction');
  if(p.kind==='quadruped'){const feet=Math.max(...p.ground.map(v=>v[0]));assert(g.y>300-(model.height||0)+feet*scale,'quadruped shadow centre is below standing feet');}
  const moved=api.geometry({...e,x:217,y:311},scale);near(moved.x-g.x,17,'x movement');near(moved.y-g.y,11,'y movement');
  const pet=api.geometry({...e,tid:undefined},scale,model.id);near(pet.x,g.x,'pet x');near(pet.y,g.y,'pet ground');near(pet.rx,g.rx,'pet width');near(pet.ry,g.ry,'pet height');
  if(p.kind==='flying'&&['st','run'].includes(act)){const bottom=300-(model.height||0)+(m[2]-s.ay)*scale;assert(g.y-g.ry-bottom>=Math.max(8,p.lift*.6)*scale-.001,'flying shadow stays below every wing pose');}
  checked++;
 }
 }}
assert.equal(api.geometry({tid:-1,x:0,y:0},1),null);
const code=fs.readFileSync('assets/game.hungp-v294.js','utf8').replace(/\r\n/g,'\n');assert(code.includes(script.trimEnd()));
const advance='sp(n,e,n.moving?`run`:`st`);',start=code.indexOf('if(!i&&!rp.has(n.tid)&&!__shadow412');
assert(start>0&&code.lastIndexOf(advance,start)>code.lastIndexOf('let r=!!n.tvFighter',start),'pose advances before its shadow is drawn');
assert(code.includes('if(!__shadow412(e,r,i,n.tid))'),'companion shares the same shadow renderer');
assert(code.includes('__shadow412(t,n,r*qd);let i=$f(n)'),'survival uses the same renderer');
const baseline=require('./monster-shadow-v412/size-baseline.json');assert(code.includes(baseline.scaleSource),'existing monster size rules preserved');for(const e of baseline.classExpressions)assert(code.includes(e),'existing class multiplier '+e);
const calls=[],timers=[],paint={save(){calls.push('save')},restore(){calls.push('restore')},beginPath(){},rect(){calls.push('rect')},clip(rule){calls.push(rule)}};
let ready=false;const clip={window:{VLI_MONSTER_HQ:{status:()=>({installed:ready})}},T:models,Yd:{'img/monsters-hq-v250/ani058_st.webp':{}},nf:im=>!!im,R:paint,Xf(...args){calls.push(args);return 123},setInterval:fn=>{timers.push(fn);return 1},clearInterval(){}};
vm.runInNewContext(script,clip);assert(!clip.window.VLI_MONSTER_SHADOW.status().installed);ready=true;timers[0]();assert(clip.window.VLI_MONSTER_SHADOW.status().installed);
assert.equal(clip.Xf('ani058','st',6,0,200,300,1,1),123);assert(calls.includes('evenodd'),'embedded shadow pixels are clipped');assert.deepEqual(calls.find(Array.isArray),['ani058','st',6,0,200,300,1,1],'sprite position and scale preserved');
calls.length=0;clip.Xf('ani001','st',6,0,200,300,1,1);assert(!calls.includes('evenodd'),'unaffected artwork is not masked');
console.log(`PASS v413: ${Object.keys(data).length} animal models, ${catalogue.length} templates, ${checked} frame/quality/scale checks; fixed footprints, flying clearance, companion equality and preserved artwork.`);
