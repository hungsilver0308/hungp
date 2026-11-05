const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const data=require('./monster-shadow-v412/profiles.json'),catalogue=require('./monster-shadow-v412/catalogue.json');
const raw=fs.readFileSync('js/monster-shadows-v412.extension.js','utf8'),script=raw.replace('__MONSTER_SHADOW_PROFILES_412__',JSON.stringify(data)).replace('__HUMANOID_SHADOW_FEET_414__',fs.readFileSync('tools/monster-shadow-v414/humanoid-feet.json','utf8').trim()).replace('__NATIVE_MONSTER_SHADOWS_414__',fs.readFileSync('tools/monster-shadow-v414/native.json','utf8').trim()).replace('__MONKEY_SHADOW_ATLAS_417__',fs.readFileSync('tools/monkey-shadow-v417/atlas.json','utf8').trim()).replace('__MONKEY_SHADOW_PROFILES_417__',fs.readFileSync('tools/monkey-shadow-v417/profiles.json','utf8').trim());
const models=Object.fromEntries(catalogue.map(x=>[x.id,{anim:x.anim,height:x.height}])),ctx={window:{},T:models,Yd:{},nf:im=>!!im};
vm.runInNewContext(script,ctx);const api=ctx.window.VLI_MONSTER_SHADOW,near=(a,b,m)=>assert(Math.abs(a-b)<.00001,m);
let checked=0;
for(const model of catalogue){const p=data[model.anim];for(const hq of [false,true])for(const [act,s]of Object.entries(p.states)){
 ctx.Yd['img/monsters-hq-v250/'+s.f]=hq?{}:null;
 for(let dir=0;dir<8;dir++)for(let frame=0;frame<s.n;frame++)for(const scale of [.5,1,2]){
  const e={tid:model.id,x:200,y:300,act,dir,actT:(frame+.1)*s.ms/1000},g=api.geometry(e,scale),m=(hq?s.frames:s.low)[dir*s.n+frame];if(!m){assert.equal(g,null);continue;}
  if(g.kind==='native'){assert.equal(g.rx,0);assert.equal(g.ry,0);const paint={beginPath(){throw Error('native shadow must not draw ellipse')}};assert(api.draw(paint,e,scale));checked++;continue;}assert(g.rx>0&&g.ry>0);near(g.x,200,'fixed shadow stays centred on actor');
  const standing=api.geometry({...e,act:'st',actT:0,dir:0},scale);for(const key of ['x','y','rx','ry'])near(g[key],standing[key],'fixed footprint does not change with pose or direction');
  if(p.kind==='quadruped'){const feet=p.ground.map(v=>v[0]).sort((a,b)=>a-b);near(g.y,300-(model.height||0)+(feet[3]+feet[4])/2*scale,'quadruped shadow contacts standing ground');const s=p.states.st;let width=0;for(let d=0;d<s.d;d++){const widths=s.frames.slice(d*s.n,(d+1)*s.n).filter(Boolean).map(m=>m[1]).sort((a,b)=>a-b);width=Math.max(width,widths[Math.floor(widths.length/2)]);}near(g.rx,Math.max(4,width*.5)*scale,'shadow matches resting torso width');}
  const moved=api.geometry({...e,x:217,y:311},scale);near(moved.x-g.x,17,'x movement');near(moved.y-g.y,11,'y movement');
  const pet=api.geometry({...e,tid:undefined},scale,model.id);near(pet.x,g.x,'pet x');near(pet.y,g.y,'pet ground');near(pet.rx,g.rx,'pet width');near(pet.ry,g.ry,'pet height');
  if(p.kind==='flying'&&['st','run'].includes(act)){const bottom=300-(model.height||0)+(m[2]-s.ay)*scale;assert(g.y-g.ry-bottom>=Math.max(8,p.lift*.6)*scale-.001,'flying shadow stays below every wing pose');}
  checked++;
 }
 }}
assert.equal(api.geometry({tid:-1,x:0,y:0},1),null);
const code=fs.readFileSync('assets/game.hungp-v294.js','utf8').replace(/\r\n/g,'\n');assert(code.includes(script.trimEnd()));
const advance='sp(n,e,n.moving?`run`:`st`);',start=code.indexOf('if(!i&&(r||!rp.has(n.tid))&&(r||!__shadow412');
assert(start>0&&code.lastIndexOf(advance,start)>code.lastIndexOf('let r=!!n.tvFighter',start),'pose advances before its shadow is drawn');
assert(code.includes('if(!__shadow412(e,r,i,n.tid))'),'companion shares the same shadow renderer');
assert(code.includes('__shadow412(t,n,r*qd);let i=$f(n)'),'survival uses the same renderer');
const baseline=require('./monster-shadow-v412/size-baseline.json');assert(code.includes(baseline.scaleSource),'existing monster size rules preserved');for(const e of baseline.classExpressions)assert(code.includes(e),'existing class multiplier '+e);
const nativeRenderer=()=>123,unmasked={window:{},T:models,Xf:nativeRenderer};vm.runInNewContext(script,unmasked);assert.equal(unmasked.Xf,nativeRenderer,'original sprite drawing is not wrapped or clipped');
console.log(`PASS v415: ${Object.keys(data).length} animal models, ${catalogue.length} templates, ${checked} frame/quality/scale checks; fixed footprints, native shadows, companion equality and preserved size rules.`);