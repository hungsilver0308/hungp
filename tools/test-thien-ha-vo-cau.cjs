const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const bundle=fs.readFileSync(path.join(root,html.match(/src="\.\/(assets\/game\.hungp-[^"?]+)/)[1]),'utf8');
const target={x:300,y:100,hp:10000},runtime={fx:[],enemies:[target],hitClock:0,hitSeq:[],quiet:false};let delegatedFx=0,delegatedStrikes=0;
const ctx={window:{},console,Math,j:runtime,N:{x:20,y:100},Tc:(attack,target)=>target.hp-=attack.parts.phys};
function fn(name,next){const i=bundle.indexOf('function '+name+'(');return bundle.slice(i,bundle.indexOf('function '+next+'(',i))}
vm.createContext(ctx);for(const[a,b]of [['Jc','Yc'],['Yc','Xc'],['Xc','Zc'],['Cf','wf']])vm.runInContext(fn(a,b),ctx);
ctx.vf=()=>{delegatedFx++;if(!runtime.quiet){runtime.fx.push({k:'ring'});for(let i=0;i<8;i++)runtime.fx.push({k:'mis',old:true});}};ctx.Zc=()=>++delegatedStrikes;ctx.xf=s=>s.n*s.ms/1000;
for(const[key,symbol]of Object.entries({skillFx:'vf',stepFx:'Cf',strikeTargets:'Zc'}))Object.defineProperty(ctx.window,key,{get:()=>ctx[symbol],set:v=>ctx[symbol]=v});
const fly={f:'staff.webp',n:4,ms:56},hit={f:'hit.webp',n:6,ms:111};Object.assign(ctx.window,{R:runtime,H:ctx.N,JFX:{f:{359:{c:168}},s:{359:168},m:{168:{fly,hit,spd:432}}},queueSkillHit:ctx.Yc,snapshotCombatAttack:s=>({...s,parts:{...s.parts}}),snapshotCombatOffense:()=>({source:'caster'}),setInterval(){throw Error('Failed installation')}});
vm.runInContext(fs.readFileSync(path.join(root,'js/thien-ha-vo-cau-return.js'),'utf8'),ctx);const api=ctx.window.VLI_THIEN_HA_VO_CAU;assert.ok(api.status().installed);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
for(let dir=0;dir<16;dir++)for(const distance of [0,20,300]){
 const to={x:ctx.N.x+Math.cos(dir*Math.PI/8)*distance,y:ctx.N.y-6+Math.sin(dir*Math.PI/8)*distance};const routes=api.plan(ctx.N,to);assert.equal(routes.length,3);
 for(let i=0;i<2;i++)for(const point of ['start','hit','exit'])near(Math.hypot(routes[i+1][point].x-routes[i][point].x,routes[i+1][point].y-routes[i][point].y),30);
 const vectors=routes.map(r=>({x:r.hit.x-r.start.x,y:r.hit.y-r.start.y}));for(const v of vectors){near(v.x,vectors[0].x);near(v.y,vectors[0].y)}
 for(const r of routes){near(Math.hypot(r.exit.x-r.hit.x,r.exit.y-r.hit.y),96);assert.ok(Number.isFinite(r.finalHit));assert.ok(r.finalHit>r.incoming);}
}
const skill={id:359,L:1,nMis:1,strikes:4,parts:{phys:300}};ctx.Zc(skill,[target],target);assert.equal(runtime.hitSeq.length,6);assert.equal(runtime.fx.filter(e=>e.k==='mis').length,3);assert.equal(runtime.fx.filter(e=>e.k==='ring').length,1);assert.ok(!runtime.fx.some(e=>e.old));assert.equal(skill.parts.phys,300);
const route=api.plan(ctx.N,target)[0],staffs=runtime.fx.filter(e=>e.k==='mis');
for(const staff of staffs){assert.ok(ctx.Cf(staff,route.incoming+.001));near(staff.x1,api.plan(ctx.N,target)[staffs.indexOf(staff)].hit.x);assert.equal(staff.__thienHaLegs.length,1);assert.ok(ctx.Cf(staff,route.outgoing));assert.equal(staff.__thienHaLegs.length,0);assert.ok(staff.hit);assert.ok(ctx.Cf(staff,route.outgoing));assert.equal(staff.k,'boom');}
ctx.Xc(route.incoming-.001);assert.equal(target.hp,10000);ctx.Xc(.002);near(target.hp,9700);ctx.Xc(route.finalHit-runtime.hitClock+.001);near(target.hp,9400);assert.equal(runtime.hitSeq.length,0);
for(const state of ['dead','removed','quiet']){target.hp=10000;target.dead=false;runtime.enemies=[target];runtime.fx=[];runtime.hitClock=0;runtime.quiet=state==='quiet';ctx.Zc(skill,[target],target);if(state==='dead')target.dead=true;if(state==='removed')runtime.enemies=[];if(state==='quiet'){runtime.quiet=true;runtime.fx=[];ctx.vf(ctx.N,target,skill);assert.equal(runtime.fx.length,0)}ctx.Xc(10);near(target.hp,state==='quiet'?9400:10000);runtime.quiet=false;}
target.dead=false;runtime.enemies=[target];runtime.fx=Array.from({length:3000},()=>({k:'old'}));ctx.vf(ctx.N,target,{...skill,nMis:20});assert.equal(runtime.fx.filter(e=>e.k==='old').length,3000);const staff=runtime.fx.find(e=>e.__thienHaReturn);assert.ok(ctx.Cf(staff,10));assert.equal(staff.k,'boom');assert.equal(runtime.fx.filter(e=>e.k==='mis').length,2);
const prev=delegatedStrikes;ctx.Zc({id:357},[target],target);assert.equal(delegatedStrikes,prev+1);const count=delegatedFx;ctx.vf(ctx.N,target,{id:128});assert.equal(delegatedFx,count+1);
console.log('PASS: three parallel staffs at 30px across 16 directions and near/zero range; 96px overshoot; continuous three-leg flight; first/return damage timing, immutable attack stats, dead/removed targets, quiet FX, large dt and other-skill delegation.');
