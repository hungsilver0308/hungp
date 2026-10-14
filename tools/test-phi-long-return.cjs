const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),bundle=fs.readFileSync(path.join(root,'assets/game.hungp-v167.js'),'utf8');
function fn(name,next){const start=bundle.indexOf(`function ${name}(`);return bundle.slice(start,bundle.indexOf(`function ${next}(`,start));}
const skill={id:357,nMis:4,form:0,L:20,parts:{fire:400},strikes:1};
const target={x:340,y:200,hp:100000},H={x:100,y:200};
const runtime={fx:[],quiet:false,hitSeq:[],hitClock:0,enemies:[target]};
const ctx={console,window:{},j:runtime,N:H,u:(v,a,b)=>Math.max(a,Math.min(b,v)),cf:90,Qs:{},
 mf(){},w:{357:{}},Or:()=>0,Dr:()=>4,Xe:()=>[32],ff:()=>0,
 B:{f:{357:{c:166}},s:{357:166},m:{166:{spd:432,fly:{f:'dragon.webp',n:8,ms:60},hit:{f:'hit.webp',n:8,ms:60}}}},
 xf:s=>Math.min(3.2,s.n*s.ms/1000),Zs:new Set(),tc:()=>.6,
 qc:()=>({}),Kc:s=>({...s,parts:{...s.parts}}),Tc:(atk,t)=>{t.hp-=atk.parts.fire;},Ec(){}};
vm.createContext(ctx);
for(const [a,b] of [['ec','tc'],['vf','yf'],['Cf','wf'],['Jc','Yc'],['Yc','Xc'],['Xc','Zc'],['Zc','Qc']]){
 let text=fn(a,b); vm.runInContext(text,ctx);
}
for(const [name,symbol]of Object.entries({skillFx:'vf',strikeTargets:'Zc',skillMissileTravel:'ec'}))Object.defineProperty(ctx.window,name,{get:()=>ctx[symbol],set:v=>ctx[symbol]=v});
Object.assign(ctx.window,{R:runtime,H,JFX:ctx.B,queueSkillHit:ctx.Yc,snapshotCombatAttack:ctx.Kc,snapshotCombatOffense:ctx.qc,setInterval(){throw Error('not installed');}});
vm.runInContext(fs.readFileSync(path.join(root,'js/phi-long-return.js'),'utf8'),ctx);
assert.equal(ctx.window.VLI_PHI_LONG_RETURN.status().installed,true);
ctx.Zc(skill,[target],target);
assert.equal(runtime.hitSeq.length,8);assert.equal(runtime.fx.filter(f=>f.k==='mis').length,12);
const routes=ctx.window.VLI_PHI_LONG_RETURN.plan(H,target,skill);
const missiles=runtime.fx.filter(f=>f.k==='mis');
for(let i=0;i<4;i++){
 const legs=missiles.slice(i*3,i*3+3),r=routes[i];
 assert.equal(legs[0].hit,undefined);assert.equal(legs[1].hit,undefined);assert.ok(legs[2].hit);
 assert.equal(legs[0].x2,legs[1].x1);assert.equal(legs[1].x2,legs[2].x1);
 assert.ok(r.incoming>.6);assert.ok(r.exit.x>target.x+90);
 const last=legs[2];ctx.Cf(last,r.finalHit-0.001);assert.equal(last.k,'mis');ctx.Cf(last,.002);assert.equal(last.k,'boom');
}
const firstTimes=routes.map(r=>r.incoming),lastTimes=routes.map(r=>r.finalHit);
ctx.Xc(Math.min(...firstTimes)-.001);assert.equal(target.hp,100000);
ctx.Xc(Math.max(...firstTimes)-runtime.hitClock+.001);assert.equal(target.hp,99600);
ctx.Xc(Math.max(...lastTimes)-runtime.hitClock+.001);assert.equal(target.hp,99200);assert.equal(runtime.hitSeq.length,0);
// The normal resolver ignores removed and dead targets on delayed impacts.
runtime.hitClock=0;runtime.fx=[];target.hp=100000;ctx.Zc(skill,[target],target);target.dead=true;ctx.Xc(10);assert.equal(target.hp,100000);
target.dead=false;runtime.quiet=true;runtime.hitClock=0;runtime.fx=[];ctx.Zc(skill,[target],target);assert.equal(runtime.fx.length,0);ctx.Xc(10);assert.equal(target.hp,99200);
assert.equal(skill.parts.fire,400);
// Other skills retain native travel and strike handling.
assert.equal(ctx.ec(1,500,0,432),.6);
for(let angle=0;angle<16;angle++){const to={x:H.x+Math.cos(angle*Math.PI/8)*250,y:H.y+Math.sin(angle*Math.PI/8)*250};for(const r of ctx.window.VLI_PHI_LONG_RETURN.plan(H,to,skill)){assert.ok(Number.isFinite(r.finalHit));assert.ok(r.finalHit>r.incoming);}}
console.log('PASS: real native FX and combat queue; four slower dragons, continuous three legs, eight timed damage impacts, dead-target and quiet-mode guards, 16 directions.');
