/* Preserve native fan angles; collide along extended piercing projectile paths. */
(()=>{
 const IDS=new Set([341,342,336,165]),HALF_WIDTH=28,MAX_RANGE=650,CELL=128;
 let installed=false,context=null,gridTime=NaN,gridEnemies=null,gridSize=-1,query=0;
 const cells=new Map(),buckets=[],visited=new WeakMap(),nearby=[],contacts=[],active=new Set();
 let epoch=0;
 let bucketCount=0;
 const stats={casts:0,rays:0,hits:0,impacts:0,gridBuilds:0,candidateChecks:0};
 function resetGrid(){gridTime=NaN;gridEnemies=null}
 function grid(){
  const time=window.VLI_SKILL_TIMING.status().simulationTime;
  if(time===gridTime&&gridEnemies===j.enemies&&gridSize===j.enemies.length)return;
  gridTime=time;gridEnemies=j.enemies;gridSize=j.enemies.length;cells.clear();bucketCount=0;
  for(const enemy of j.enemies){
   if(!enemy||enemy.dead||!(enemy.hp>0)||enemy.isPlayer)continue;
   const x=enemy.x,y=enemy.y-14,r=(enemy.r||16)+HALF_WIDTH;
   if(!Number.isFinite(x)||!Number.isFinite(y))continue;
   for(let a=Math.floor((x-r)/CELL);a<=Math.floor((x+r)/CELL);a++)for(let b=Math.floor((y-r)/CELL);b<=Math.floor((y+r)/CELL);b++){
    const key=(a+32768)*65536+b+32768;let bucket=cells.get(key);
    if(!bucket){bucket=buckets[bucketCount]||(buckets[bucketCount]=[]);bucketCount++;bucket.length=0;cells.set(key,bucket)}bucket.push(enemy);
   }
  }
  for(let i=bucketCount;i<buckets.length;i++)buckets[i].length=0;
  stats.gridBuilds++;
 }
 function candidates(x1,y1,x2,y2){
  grid();nearby.length=0;query++;
  for(let a=Math.floor(Math.min(x1,x2)/CELL);a<=Math.floor(Math.max(x1,x2)/CELL);a++)for(let b=Math.floor(Math.min(y1,y2)/CELL);b<=Math.floor(Math.max(y1,y2)/CELL);b++){
   const bucket=cells.get((a+32768)*65536+b+32768);if(!bucket)continue;
   for(const enemy of bucket)if(visited.get(enemy)!==query){visited.set(enemy,query);nearby.push(enemy)}
  }
  stats.candidateChecks+=nearby.length;return nearby;
 }
 function enter(x1,y1,x2,y2,enemy){
  const dx=x2-x1,dy=y2-y1,ox=x1-enemy.x,oy=y1-(enemy.y-14),r=(enemy.r||16)+HALF_WIDTH,c=ox*ox+oy*oy-r*r;
  if(c<=0)return 0;const a=dx*dx+dy*dy;if(a<1e-12)return null;
  const b=2*(ox*dx+oy*dy),d=b*b-4*a*c;if(d<0)return null;
  const t=(-b-Math.sqrt(d))/(2*a);return t>=0&&t<=1?t:null;
 }
 function impact(event,enemy){
  const cast=event.__fanPierce.cast,sprite=event.__fanPierce.impact;
  if(!sprite||cast.quiet||j.quiet||event.__fanQuiet)return;
  if(window.VLI_VIEWPORT_BUDGET&&!window.VLI_VIEWPORT_BUDGET.inCamera(enemy.x,enemy.y))return;
  j.fx.push({k:'boom',s:sprite,x:enemy.x,y:enemy.y-14,t:0,life:xf(sprite),dir:0,__fanImpact:true,__fanSkill:cast.id});stats.impacts++;
 }
 function sweep(event,before,after,segment){
  const record=event.__fanPierce,cast=record.cast;if(!cast.attack||after<0||cast.native356)return; // v356: the original knives deal Cửu Cung Phi Tinh's damage
  const point=time=>{const t=Math.max(0,Math.min(1,time/event.life));return [event.x1+(event.x2-event.x1)*t,event.y1+(event.y2-event.y1)*t]},a=segment?segment[0]:point(before),b=segment?segment[1]:point(after),returning=record.phase==='return',seen=returning?cast.returnSeen:cast.seen;
  contacts.length=0;
  for(const enemy of candidates(a[0],a[1],b[0],b[1])){
   if(enemy.dead||!(enemy.hp>0)||enemy.isPlayer||seen.has(enemy))continue;
   if(!returning&&((enemy.x-event.x1)*(event.x2-event.x1)+(enemy.y-14-event.y1)*(event.y2-event.y1)<0))continue;
   const t=enter(a[0],a[1],b[0],b[1],enemy);if(t!=null)contacts.push({enemy,t});
  }
  contacts.sort((x,y)=>x.t-y.t);
  for(const {enemy}of contacts){
   if(enemy.dead||!(enemy.hp>0)||seen.has(enemy))continue;
   seen.add(enemy);
   for(let hit=0;hit<(returning?1:cast.strikes)&&enemy.hp>0&&!enemy.dead;hit++){Jc({attack:cast.attack,target:enemy,P:cast.offense,source:cast.source});stats.hits++}
   impact(event,enemy);
  }
 }
 function install(){
  if(installed)return true;
  if(!window.VLI_TEN_FACTIONS_NATIVE?.status().installed||!window.VLI_RUNTIME_PERF?.status().installed)return false;
  const emit=vf,strike=Zc,step=Cf,draw=wf;
  const wudangImpact={...B.m[24].hit,f:'fx/pc-hq-v194/361B4525_m24_hit.webp',w:160,h:154,ax:76,ay:122,cols:8,renderScale:.5};
  z(wudangImpact.f);
  vf=function(from,target,skill){
   if(!IDS.has(Number(skill?.id))||target?.isPlayer)return emit.apply(this,arguments);
   const saved=j.fx,quiet=j.quiet,hidden=quiet||saved.length>cf;let added,result;
   // Isolated generation prevents a visual FX budget from deleting gameplay rays.
   j.fx=[];j.quiet=false;
   try{result=emit.apply(this,arguments);added=j.fx.slice()}finally{j.fx=saved;j.quiet=quiet}
   // Insert one ray between each adjacent native ray; keep both fan edges exact.
   if(Number(skill.id)===342){
    const rays=added.filter(event=>event.k==='mis');
    const center=Math.atan2(target.y-14-(from.y-20),target.x-from.x);
    const angle=event=>Math.atan2(Math.sin(Math.atan2(event.y2-event.y1,event.x2-event.x1)-center),Math.cos(Math.atan2(event.y2-event.y1,event.x2-event.x1)-center));
    rays.sort((a,b)=>angle(a)-angle(b));
    if(rays.length===5)for(let i=0;i<4;i++){
     const a=rays[i],b=rays[i+1],heading=center+(angle(a)+angle(b))/2;
     const length=(Math.hypot(a.x2-a.x1,a.y2-a.y1)+Math.hypot(b.x2-b.x1,b.y2-b.y1))/2;
     const event={...a,x1:(a.x1+b.x1)/2,y1:(a.y1+b.y1)/2,t:(a.t+b.t)/2,life:(a.life+b.life)/2,__fanAdded:true};
     event.x2=event.x1+Math.cos(heading)*length;event.y2=event.y1+Math.sin(heading)*length;event.dir=ff(Math.cos(heading),Math.sin(heading));
     if(Number.isFinite(event.rotation))event.rotation+=heading-Math.atan2(a.y2-a.y1,a.x2-a.x1);
     added.push(event);
    }
   }
   const cast=context?.id===Number(skill.id)?context:{id:Number(skill.id),attack:null,quiet,seen:new WeakSet(),returnSeen:new WeakSet()};
   const meta=B.m[B.f[skill.id]?.c||B.s[skill.id]],hit=meta?.hit||(Number(skill.id)===165?wudangImpact:null);
   const targetDistance=Math.hypot(target.x-from.x,target.y-14-(from.y-20));
   for(const event of added){
    if(event.k!=='mis'){if(!hidden)j.fx.push(event);continue}
    const dx=event.x2-event.x1,dy=event.y2-event.y1,length=Math.hypot(dx,dy);if(!(length>0)||!(event.life>0)){if(!quiet)j.fx.push(event);continue}
    const range=Math.max(length,Math.min(MAX_RANGE,Math.max(220,Number(skill.rad)||448,targetDistance+160))),ratio=range/length;
    event.x2=event.x1+dx*ratio;event.y2=event.y1+dy*ratio;event.life*=ratio;
    event.hit=undefined;event.__fanPierce={cast,impact:hit,last:event.t,caster:cast.source||from,speed:range/event.life,heading:Math.atan2(dy,dx),born:window.VLI_SKILL_TIMING.status().simulationTime};event.__fanQuiet=hidden;active.add(event);j.fx.push(event);stats.rays++;
   }
   return result;
  };
  Zc=function(skill,targets,primary=targets?.[0]){
   if(!IDS.has(Number(skill?.id))||!primary||primary.isPlayer)return strike.apply(this,arguments);
   const previous=context;context={id:Number(skill.id),attack:Kc(skill),strikes:Math.max(1,Number(skill.strikes)||1),offense:qc(),source:j.aiCastSource,quiet:j.quiet,seen:new WeakSet(),returnSeen:new WeakSet()};context.attack.strikes=1;
   window.__fanContext356=context;
   try{stats.casts++;return vf(N,primary,skill)}finally{context=previous;window.__fanContext356=previous}
  };
  Cf=function(event,dt){
   const record=event.__fanPierce;if(!record||event.k!=='mis')return step.apply(this,arguments);
   const clock=window.VLI_SKILL_TIMING.status().simulationTime;
   if(record.clock===clock&&record.last===event.t)return record.alive;
   let alive;
   if(record.phase==='return'){
    const elapsed=Math.max(0,clock-record.returnClock);record.returnClock=clock;
    const caster=record.caster,dx=caster.x-record.x,dy=caster.y-20-record.y,distance=Math.hypot(dx,dy);
    const a=[record.x,record.y],travel=Math.min(distance,record.speed*elapsed);
    if(distance>0){record.x+=dx/distance*travel;record.y+=dy/distance*travel;event.dir=ff(dx,dy);const heading=Math.atan2(dy,dx);if(Number.isFinite(event.rotation))event.rotation+=heading-record.heading;record.heading=heading}
    event.t+=elapsed;record.age+=elapsed;
    sweep(event,0,0,[a,[record.x,record.y]]);
    alive=Number.isFinite(distance)&&distance>travel+.01&&record.age<5;
   }else{
    const before=record.last;alive=event.__fanAdded?step.call(this,event,Math.max(0,clock-(record.clock??record.born))):step.apply(this,arguments);sweep(event,before,event.t);
    if(!alive&&[341,342].includes(record.cast.id)){
     record.phase='return';record.x=event.x2;record.y=event.y2;record.returnClock=clock;record.age=0;alive=true;
    }
   }
   record.last=event.t;record.clock=clock;record.alive=alive;
   if(!alive)active.delete(event);return alive;
  };
  wf=function(event){
   if(event.__fanQuiet)return true;
   const record=event.__fanPierce;
   if(record?.phase==='return'){
    const proxy=record.drawEvent||(record.drawEvent={...event});
    proxy.x1=proxy.x2=record.x;proxy.y1=proxy.y2=record.y;
    proxy.t=event.t;proxy.life=event.t+1;proxy.dir=event.dir;
    return draw.call(this,proxy);
   }
   return draw.apply(this,arguments)
  };
  const afterTick=window.VLI_RUNTIME_PERF.afterTick;
  window.VLI_RUNTIME_PERF.afterTick=function(){
   const result=afterTick.apply(this,arguments);if(!active.size)return result;
   epoch++;for(const event of j.fx)if(event.__fanPierce)event.__fanPierce.epoch=epoch;
   for(const event of active)if(event.__fanPierce.epoch!==epoch)active.delete(event);
   if(active.size)j.fx=window.VLI_RUNTIME_PERF.compact(j.fx,event=>event.__fanPierce?Cf(event,0):true);
   return result;
  };
  installed=true;return true;
 }
 window.VLI_FAN_PIERCE={version:'253',skills:[...IDS],resetGrid,status:()=>({installed,skills:[...IDS],halfWidth:HALF_WIDTH,maxRange:MAX_RANGE,perEnemy:'once-per-cast',returnSkills:[341,342],returnPerEnemy:'once-per-return',...stats})};
 if(!install()){const timer=setInterval(()=>{if(install())clearInterval(timer)},50)}
})();
