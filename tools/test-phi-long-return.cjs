const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),bundle=fs.readFileSync(path.join(root,fs.readFileSync(path.join(root,'index.html'),'utf8').match(/src="\.\/(assets\/game\.hungp-[^"?]+)/)[1]),'utf8');
function fn(name,next){const start=bundle.indexOf(`function ${name}(`);return bundle.slice(start,bundle.indexOf(`function ${next}(`,start));}
const skill={id:357,nMis:4,form:0,L:20,parts:{fire:400},strikes:1};
const target={x:340,y:200,hp:100000},H={x:100,y:200};
const runtime={fx:[],quiet:false,hitSeq:[],hitClock:0,enemies:[target]};
const warmed=[],nativeImage={complete:false,naturalWidth:0,naturalHeight:0};
const ctx={console,window:{},j:runtime,N:H,u:(v,a,b)=>Math.max(a,Math.min(b,v)),cf:90,Qs:{},
 mf(){},w:{357:{}},Or:()=>0,Dr:()=>4,Xe:()=>[32],ff:()=>0,
 B:{f:{357:{c:166}},s:{357:166},m:{166:{spd:432,fly:{f:'dragon.webp',n:8,ms:60},hit:{f:'hit.webp',n:8,ms:60}}}},
 xf:s=>Math.min(3.2,s.n*s.ms/1000),Zs:new Set(),tc:()=>.6,
 qc:()=>({}),Kc:s=>({...s,parts:{...s.parts}}),Tc:(atk,t)=>{t.hp-=atk.parts.fire;},Ec(){}};
vm.createContext(ctx);
for(const [a,b] of [['ec','tc'],['vf','yf'],['Cf','wf'],['Jc','Yc'],['Yc','Xc'],['Xc','Zc'],['Zc','Qc']]) vm.runInContext(fn(a,b),ctx);
for(const [name,symbol]of Object.entries({skillFx:'vf',stepFx:'Cf',strikeTargets:'Zc',skillMissileTravel:'ec'}))Object.defineProperty(ctx.window,name,{get:()=>ctx[symbol],set:v=>ctx[symbol]=v});
Object.assign(ctx.window,{R:runtime,H,JFX:ctx.B,queueSkillHit:ctx.Yc,snapshotCombatAttack:ctx.Kc,snapshotCombatOffense:ctx.qc,
 img(src){warmed.push(src);return src.includes('A31B9F04')?nativeImage:{complete:true,naturalWidth:100};},
 setInterval(){throw Error('not installed');}});
assert.ok(bundle.includes('sf=1.4,cf=Infinity,'));
assert.equal(/j\.fx\.length(?:<=|>=|<|>)\d+/.test(bundle),false,'No fixed effect-count budgets remain');
// Reproduce v170: native renderer suppresses missiles once the FX budget is full.
runtime.fx=Array.from({length:91},()=>({k:'ring',life:1}));ctx.vf(H,target,skill);
assert.equal(runtime.fx.filter(f=>f.k==='mis').length,0);
runtime.fx=[];ctx.cf=Infinity;
vm.runInContext(fs.readFileSync(path.join(root,'js/phi-long-return.js'),'utf8'),ctx);
assert.equal(ctx.window.VLI_PHI_LONG_RETURN.status().installed,true);
assert.ok(warmed.includes('dragon.webp'));assert.ok(warmed.includes('hit.webp'));
ctx.Zc(skill,[target],target);
assert.equal(runtime.hitSeq.length,8);assert.equal(runtime.fx.filter(f=>f.k==='mis').length,4);
assert.equal(runtime.fx.length,8,'Four dragons plus four first-impact sprites; no pending missile clones');
assert.equal(runtime.fx[0].s.f,'dragon.webp','Original sprite stays available while PC image loads');
const routes=ctx.window.VLI_PHI_LONG_RETURN.plan(H,target,skill);
const missiles=runtime.fx.filter(f=>f.k==='mis');
for(let i=0;i<4;i++){
 const dragon=missiles[i],r=routes[i];
 assert.equal(dragon.hit,undefined);assert.equal(dragon.__phiLongLegs.length,2);
 assert.ok(Math.abs(r.incoming-Math.max(.08,Math.hypot(r.hit.x-r.start.x,r.hit.y-r.start.y)/(432*.65)))<1e-8);assert.ok(Math.abs(((r.start.x-H.x)*(target.x-H.x)+(r.start.y-(H.y-20))*(target.y-14-(H.y-20)))/Math.hypot(target.x-H.x,target.y-14-(H.y-20))-50)<1e-7);assert.ok(r.exit.x>target.x+90);
 assert.ok(ctx.Cf(dragon,r.incoming+.001));assert.equal(dragon.x1,r.hit.x);assert.equal(dragon.x2,r.exit.x);assert.equal(dragon.k,'mis');
 assert.ok(ctx.Cf(dragon,r.outgoing));assert.equal(dragon.x1,r.exit.x);assert.equal(dragon.x2,r.hit.x);assert.ok(dragon.hit);assert.equal(dragon.k,'mis');
 assert.ok(ctx.Cf(dragon,r.outgoing));assert.equal(dragon.k,'boom');
}
const firstTimes=routes.map(r=>r.incoming),lastTimes=routes.map(r=>r.finalHit);
ctx.Xc(Math.min(...firstTimes)-.001);assert.equal(target.hp,100000);
ctx.Xc(Math.max(...firstTimes)-runtime.hitClock+.001);assert.equal(target.hp,99600);
ctx.Xc(Math.max(...lastTimes)-runtime.hitClock+.001);assert.equal(target.hp,99200);assert.equal(runtime.hitSeq.length,0);
// The normal resolver ignores removed and dead targets on delayed impacts.
runtime.hitClock=0;runtime.fx=[];target.hp=100000;ctx.Zc(skill,[target],target);target.dead=true;ctx.Xc(10);assert.equal(target.hp,100000);
target.dead=false;runtime.quiet=true;runtime.hitClock=0;runtime.fx=[];ctx.Zc(skill,[target],target);assert.equal(runtime.fx.length,0);ctx.Xc(10);assert.equal(target.hp,99200);
assert.equal(skill.parts.fire,400);runtime.quiet=false;
// Essential dragons must survive the native budget cap and image-loading fallback.
for(const count of [90,91,150,300,3000]){
 runtime.fx=Array.from({length:count},()=>({k:'ring',life:1}));ctx.vf(H,target,skill);
 assert.equal(runtime.fx.filter(f=>f.k==='mis').length,4,`FX load ${count}`);
 const dragon=runtime.fx.find(f=>f.k==='mis');assert.ok(ctx.Cf(dragon,routes[0].finalHit+.01));assert.equal(dragon.k,'boom','Large dt must complete every leg');
}
assert.equal(ctx.window.VLI_PHI_LONG_RETURN.status().capRecoveries,0);
Object.assign(nativeImage,{complete:true,naturalWidth:1485,naturalHeight:2624});
runtime.fx=[];ctx.vf(H,target,skill);
assert.equal(runtime.fx[0].s.f,'fx/phi-long/A31B9F04_native.webp');
assert.equal(runtime.fx[0].s.w,297);assert.equal(runtime.fx[0].s.h,164);
assert.equal(runtime.fx[0].s.renderScale,187/297);
assert.equal(ctx.B.m[166].fly.f,'dragon.webp','Other skills using missile 166 are unchanged');
assert.equal(ctx.ec(1,500,0,432),.6);
const normal={k:'boom',t:0,life:.5};assert.equal(ctx.Cf(normal,.6),false);
for(let angle=0;angle<16;angle++){const to={x:H.x+Math.cos(angle*Math.PI/8)*250,y:H.y+Math.sin(angle*Math.PI/8)*250};for(const r of ctx.window.VLI_PHI_LONG_RETURN.plan(H,to,skill)){assert.ok(Number.isFinite(r.finalHit));assert.ok(r.finalHit>r.incoming);}}
console.log('PASS: reproduced native FX cap; four dragons survive 90/91/150/300/3000 events without a global effect cap, single-object flight across three legs, eight timed hits, preload fallback/native atlas, dead-target/quiet guards, 16 directions.');
