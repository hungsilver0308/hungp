const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'));const root=path.resolve(__dirname,'..'),extension=fs.readFileSync(path.join(root,'js/visual-collision-combat.extension.js'),'utf8');
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true});try{const p=await b.newPage();const result=await p.evaluate(extension=>{
 function make(){
  let time=0,legacy=0,logs=[];const image=document.createElement('canvas');image.width=32;image.height=16;const paint=image.getContext('2d');paint.fillStyle='red';paint.fillRect(0,0,32,16);
  const sprite={f:'test',n:1,d:1,w:16,h:16,ax:0,ay:0,ms:100};const declarations=`
   const C=Object.fromEntries(Array.from({length:10},(_,i)=>['fac'+i,{skills:[i+1]}]));
   const w=Object.fromEntries(Array.from({length:10},(_,i)=>[i+1,{id:i+1,style:0}]));
   const Qe=s=>s?.style===0,Kc=a=>({...a,parts:{...a.parts}}),qc=()=>({...j.P});
   const j={fx:[],enemies:[],P:{power:1},quiet:false},N={x:0,y:0},B={c:{1:sprite},f:Object.fromEntries(Array.from({length:10},(_,i)=>[i+1,{pre:1,c:1}])),s:{},m:{1:{fly:sprite}}};
   let R=document.createElement('canvas').getContext('2d');const xf=s=>s.n*s.ms/1000;
   let mf=function(a,from){j.fx.push({k:'boom',s:B.c[1],x:from.x,y:from.y,t:0,life:.3})};
   let vf=function(from,target,a){mf(a,from);for(const e of a.effects||[])j.fx.push({...e})};
   let bf=function(target,a){for(const e of a.effects||[])j.fx.push({...e})};
   let Jc=function(h){if(j.enemies.includes(h.target)&&!h.target.dead&&h.target.hp>0){h.target.hp-=Object.values(h.attack.parts||{}).reduce((a,b)=>a+b,0)*(h.P.power||1);log(h)}};
   let Yc=function(h,d){legacyHit();Jc(h)};
   let Zc=function(a,targets,primary=targets[0]){for(const target of targets)Yc({attack:Kc(a),P:qc(),target},0);vf(N,primary,a)};
   let Qc=function(a,target){Yc({attack:Kc(a),P:qc(),target},.1);bf(target,a)};
   let Cf=function(e,dt){e.t+=dt;if(e.t<0)return true;if(e.k==='mis'&&e.t>=e.life&&e.hit){e.k='boom';e.s=e.hit;e.t=0;e.life=xf(e.s);e.x=e.x2;e.y=e.y2;return true}return e.t<e.life};
   let wf=function(e){if(e.t<0||!e.s||e.s.missing)return false;let x=e.x,y=e.y;if(e.k==='mis'){const f=Math.min(1,e.t/e.life);x=e.x1+(e.x2-e.x1)*f;y=e.y1+(e.y2-e.y1)*f}R.save();if(e.rotation){R.translate(x,y);R.rotate(e.rotation);x=y=0}const frame=Math.min(e.s.n-1,Math.floor(e.t*1000/e.s.ms));R.drawImage(image,frame*e.s.w,0,e.s.w,e.s.h,x-e.s.ax,y-e.s.ay,e.s.w*(e.scale||1),e.s.h*(e.scale||1));R.restore();return true};
  `;
  const win={VLI_SKILL_TIMING:{status:()=>({simulationTime:time})}};for(const k of ['VLI_PHI_LONG_RETURN','VLI_KHANG_LONG_PIERCE','VLI_THIEN_HA_VO_CAU','VLI_LONG_CHIEN_FX'])win[k]={status:()=>({installed:true})};
  const api=new Function('window','document','image','sprite','log','legacyHit',declarations+extension+`;return {j,cast:(a,t)=>Zc(a,t),stage:(a,t)=>Qc(a,t),legacy:h=>Jc(h),draw:(e,dt)=>Cf(e,dt),engine:window.VLI_VISUAL_COMBAT};`)(win,document,image,sprite,h=>logs.push({at:time,target:h.target,attack:h.attack,offense:h.P}),()=>legacy++);
  return {...api,sprite,image,logs,advance(dt){time+=dt;api.engine.step(dt)},legacyCount:()=>legacy};
 }
 const ensure=(ok,msg)=>{if(!ok)throw Error(msg)};
 let fpsResults=[];
 for(const fps of [15,30,60,120]){const h=make(),enemy={x:8,y:22,r:1,hp:1000};h.j.enemies=[enemy];h.cast({id:1,parts:{phys:10},effects:[{k:'boom',s:h.sprite,x:0,y:0,t:0,life:1}]},[enemy]);ensure(enemy.hp===1000,'Legacy hit fired before contact');h.advance(0);ensure(enemy.hp===990,'First collision missing');let accumulator=0;for(let frame=0;frame<fps;frame++){accumulator+=1/fps;while(accumulator>=1/120-1e-9){h.advance(1/120);accumulator-=1/120}for(const e of h.j.fx)h.draw(e,1/fps)}ensure(h.logs.length===4,'FPS-dependent pulse count '+fps+': '+h.logs.length);ensure(h.legacyCount()===0,'Legacy scheduled damage retained');fpsResults.push({fps,hits:h.logs.length});}
 {const h=make(),near={x:8,y:22,r:1,hp:1000},late={x:100,y:22,r:1,hp:1000},far={x:500,y:500,r:1,hp:1000};h.j.enemies=[near,late,far];h.cast({id:2,parts:{phys:10},effects:[{k:'boom',s:h.sprite,x:0,y:0,t:0,life:1}]},[near]);h.advance(0);late.x=8;h.advance(.1);ensure(late.hp===990,'Late entrant was not hit');ensure(far.hp===1000,'Remote target received scheduled damage');h.j.enemies=h.j.enemies.filter(e=>e!==near);const hp=near.hp;h.advance(.3);ensure(near.hp===hp,'Removed target damaged');}
 {const h=make(),enemy={x:4,y:18,r:.5,hp:1000};h.j.enemies=[enemy];const cx=h.image.getContext('2d');cx.clearRect(0,0,32,16);cx.fillStyle='red';cx.fillRect(0,0,8,16);enemy.x=12;h.cast({id:3,parts:{phys:10},effects:[{k:'boom',s:h.sprite,x:0,y:0,t:0,life:1}]},[enemy]);h.advance(0);ensure(enemy.hp===1000,'Transparent part of image caused damage');enemy.x=4;h.advance(.01);ensure(enemy.hp===990,'Opaque part failed to collide');}
 {const h=make(),enemy={x:51.5,y:16,r:1,hp:1000};h.j.enemies=[enemy];const s={...h.sprite,w:4,h:4};h.cast({id:4,parts:{phys:10},effects:[{k:'mis',s,x1:0,y1:0,x2:100,y2:0,t:0,life:.1}]},[enemy]);h.advance(.1);ensure(enemy.hp===990,'Swept collision missed fast projectile');}
 {const h=make(),enemy={x:8,y:22,r:1,hp:1000};h.j.enemies=[enemy];h.cast({id:5,parts:{phys:10},effects:[{k:'boom',s:h.sprite,x:0,y:0,t:-.5,life:1}]},[enemy]);h.advance(.49);ensure(enemy.hp===1000,'Delayed FX dealt damage early');h.advance(.02);ensure(enemy.hp===990,'Delayed FX did not activate');h.j.fx=[];h.advance(1);ensure(enemy.hp===990,'Expired FX kept damaging');}
 {const h=make(),enemy={x:8,y:22,r:1,hp:1000};h.j.enemies=[enemy];h.j.P.power=2;h.cast({id:6,parts:{phys:10},effects:[{k:'boom',s:h.sprite,x:0,y:0,t:0,life:1}]},[enemy]);h.j.P.power=100;h.advance(0);ensure(enemy.hp===980,'Caster offense was not snapshotted');ensure(h.logs[0].attack.__visualCollision,'Poison/direct-hit marker absent');}
 {const h=make(),enemy={x:8,y:22,r:1,hp:1000};h.j.enemies=[enemy];h.cast({id:7,parts:{phys:10},effects:[]},[enemy]);h.advance(.5);ensure(enemy.hp===1000,'Casting decoration damaged monster');h.legacy({attack:{id:7,parts:{phys:10}},target:enemy,P:{power:1}});ensure(enemy.hp===1000,'Old queued hit caused duplicate damage');}
 {const h=make(),enemy={x:-8,y:22,r:1,hp:1000};h.j.enemies=[enemy];h.cast({id:8,parts:{phys:10},effects:[{k:'boom',s:h.sprite,x:0,y:0,t:0,life:1,rotation:Math.PI/2}]},[enemy]);h.advance(0);ensure(enemy.hp===990,'Rotated FX collision failed');}
 {const h=make(),enemy={x:8,y:14,r:1,hp:1000};h.j.enemies=[enemy];h.cast({id:9,parts:{phys:10},effects:[{k:'line',x1:0,y1:0,x2:16,y2:0,life:.18,max:.18}]},[enemy]);h.advance(0);ensure(enemy.hp===990,'Procedural line FX failed');}
 {const h=make(),enemy={x:8,y:22,r:1,hp:1000};h.j.enemies=[enemy];h.cast({id:10,parts:{phys:10},effects:[{k:'boom',s:{...h.sprite,missing:true},x:0,y:0,t:0,life:1}]},[enemy]);h.advance(0);ensure(enemy.hp===1000,'Non-rendered FX damaged monster');}
 return {fpsResults,lateEntrants:true,alphaMasks:true,sweptCollisions:true,scheduledHitsSuppressed:true,decorativeCastSafe:true,offenseSnapshot:true,rotations:true,proceduralLines:true,missingImagesSafe:true};
 },extension);console.log(JSON.stringify(result));}finally{await b.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
