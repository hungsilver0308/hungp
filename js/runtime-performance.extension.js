/* Preserve native graphics and combat; remove repeated work from busy frames. */
(()=>{
 'use strict';
 const managed=new WeakMap(),active=new Set(),cells=new Map(),buckets=[],seen=new WeakMap(),candidates=[];
 const order=[],hero={hero:true,y:0},actors=[],visibleAI=[],widths=new Map();
 const renderTimes=new Float64Array(240),tickTimes=new Float64Array(240);
 let installed=false,rendering=false,gridReady=false,viewReady=false,left=0,top=0,right=0,bottom=0,bucketCount=0,query=0,epoch=0,renderCount=0,tickCount=0,stepNative;
 const stats={gridBuilds:0,candidateChecks:0,fullScanChecks:0,culledFX:0,culledAI:0,textHits:0,textMisses:0,physicsSteps:0};
 function compact(array,keep){
  const length=array.length;let write=0;
  for(let i=0;i<length;i++){const item=array[i];if(keep(item,i,array))array[write++]=item}
  // Preserve events appended by a hit callback while the old list is traversed.
  for(let i=length;i<array.length;i++)array[write++]=array[i];
  array.length=write;return array;
 }
 function key(x,y){return (x+32768)*65536+y+32768}
 function buildGrid(){
  const previousBuckets=bucketCount;cells.clear();bucketCount=0;
  for(const enemy of j.enemies||[]){
   if(!enemy||enemy.dead||!(enemy.hp>0)||enemy.isPlayer)continue;
   const radius=(enemy.r||16)+12,x=enemy.x,y=enemy.y-14;
   if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(radius))continue;
   for(let xx=Math.floor((x-radius)/128);xx<=Math.floor((x+radius)/128);xx++)for(let yy=Math.floor((y-radius)/128);yy<=Math.floor((y+radius)/128);yy++){
    const id=key(xx,yy);let bucket=cells.get(id);
    if(!bucket){bucket=buckets[bucketCount]||(buckets[bucketCount]=[]);bucketCount++;bucket.length=0;cells.set(id,bucket)}
    bucket.push(enemy);
   }
  }
  for(let i=bucketCount;i<previousBuckets;i++)buckets[i].length=0;
  stats.gridBuilds++;
 }
 function collisionCandidates(x1,y1,x2,y2){
  if(!gridReady)return null;
  if(!Number.isFinite(x1)||!Number.isFinite(y1)||!Number.isFinite(x2)||!Number.isFinite(y2))return null;
  candidates.length=0;query++;stats.fullScanChecks+=(j.enemies||[]).length;
  for(let xx=Math.floor(Math.min(x1,x2)/128);xx<=Math.floor(Math.max(x1,x2)/128);xx++)for(let yy=Math.floor(Math.min(y1,y2)/128);yy<=Math.floor(Math.max(y1,y2)/128);yy++){
   const bucket=cells.get(key(xx,yy));if(!bucket)continue;
   for(const enemy of bucket)if(seen.get(enemy)!==query){seen.set(enemy,query);candidates.push(enemy)}
  }
  stats.candidateChecks+=candidates.length;return candidates;
 }
 function stepBong(){
  if(!installed)return;
  epoch++;
  for(const event of j.fx||[]){if(!event.__bongDaVolley)continue;let record=managed.get(event);if(!record){record={event,alive:true};managed.set(event,record);active.add(record)}record.epoch=epoch}
  if(!active.size){if(cells.size){cells.clear();for(const bucket of buckets)bucket.length=0}return}
  let needsGrid=false;
  for(const record of active)if(record.epoch===epoch&&record.event.k==='mis'){needsGrid=true;break}
  if(needsGrid){for(let i=0;i<j.enemies.length;i++)j.enemies[i].__vliGridOrder=i;buildGrid()}
  gridReady=needsGrid;
  const now=window.VLI_SKILL_TIMING.status().simulationTime;
  try{for(const record of active){
   if(record.epoch!==epoch){record.alive=false;active.delete(record);continue}
   const event=record.event;
   if(event.k==='boom'&&event.__bongDaImpact&&record.last!=null&&!event.next){event.t+=Math.max(0,now-record.last);record.alive=event.t<event.life}
   else record.alive=stepNative(event,0);
   record.last=now;stats.physicsSteps++;
   if(!record.alive)active.delete(record);
  }}finally{gridReady=false}
 }
 function viewport(){if(!viewReady){left=Math.round(V.x);top=Math.round(V.y);right=left+M.w;bottom=top+M.h;viewReady=true}}
 function outside(x,y,rx,ry=rx){viewport();return x+rx<left||x-rx>right||y+ry<top||y-ry>bottom}
 function hiddenFX(event){
  if(!rendering)return false;
  if(window.VLI_VIEWPORT_BUDGET)return window.VLI_VIEWPORT_BUDGET.hideFX(event);
  if(!event.s||event.__longChienFx||event.__longChienBackground)return false;
  const sprite=event.s,scale=event.scale??sf;
  let x=event.x,y=event.y;
  if(event.k==='mis'){const t=u(event.t/event.life,0,1);x=event.x1+(event.x2-event.x1)*t;y=event.y1+(event.y2-event.y1)*t}
  else if(event.k==='drop'){const t=Math.floor(event.t*18);y-=Math.max(0,event.z0+(event.vz0||0)*t-(event.za??2)*t*(t-1)/2)*.5}
  else if(event.k!=='boom'&&event.k!=='orbit')return false;
  viewport();if(x>=left&&x<=right&&y>=top&&y<=bottom)return false;
  // An enclosing radius remains safe for rotation, mirroring, trails and anchors.
  const sx=Math.abs(scale*(event.scaleX||1)*(sprite.renderScale||1)),sy=Math.abs(scale*(event.scaleY||1)*(sprite.renderScale||1));
  const radius=Math.hypot((Math.abs(sprite.ax||0)+sprite.w)*sx,(Math.abs(sprite.ay||0)+sprite.h)*sy)+72;
  return Number.isFinite(x)&&Number.isFinite(y)&&Number.isFinite(radius)&&outside(x,y,radius);
 }
 function renderOrder(dt){
  order.length=0;
  for(const enemy of j.enemies){if(enemy.dead)continue;if(window.VLI_VIEWPORT_BUDGET?window.VLI_VIEWPORT_BUDGET.inCamera(enemy.x,enemy.y):Uf(enemy.x,enemy.y))order.push(enemy);else enemy.hitT=Math.max(0,(enemy.hitT||0)-dt)}
  for(const ai of j.aiPlayers||[]){if(ai.dead)continue;if(window.VLI_VIEWPORT_BUDGET?window.VLI_VIEWPORT_BUDGET.inCamera(ai.x,ai.y):Uf(ai.x,ai.y))order.push({ai,y:ai.y})}
  hero.y=N.y;order.push(hero);order.sort((a,b)=>a.y-b.y);return order;
 }
 function actorList(){
  actors.length=0;actors.push(N);if(j.petPos)actors.push(j.petPos);
  for(const entity of ($.on?$.en:j.enemies))if(entity)actors.push(entity);
  for(const entity of j.aiPlayers||[])if(entity)actors.push(entity);
  return actors;
 }
 function textWidth(ctx,text){
  // Nameplates use the game's fixed Canvas text settings; only font/text vary.
  const id=ctx.font+'\0'+text;
  if(widths.has(id)){stats.textHits++;return widths.get(id)}
  const value=ctx.measureText(text).width;if(widths.size>=2048)widths.delete(widths.keys().next().value);widths.set(id,value);stats.textMisses++;return value;
 }
 function samples(values,count){const size=Math.min(count,values.length);if(!size)return {count:0,meanMs:0,p95Ms:0};const sorted=Array.from(values.slice(0,size)).sort((a,b)=>a-b);return {count:size,meanMs:sorted.reduce((a,b)=>a+b,0)/size,p95Ms:sorted[Math.min(size-1,Math.floor(size*.95))]}}
 function install(){
  if(installed)return true;
  if(!window.VLI_SKILL_TIMING?.status().installed||['VLI_PHI_LONG_RETURN','VLI_KHANG_LONG_PIERCE','VLI_THIEN_HA_VO_CAU','VLI_LONG_CHIEN_FX'].some(k=>!window[k]?.status?.().installed))return false;
  stepNative=Cf;const oldDraw=vp,oldFx=wf,oldAI=window.__drawAIPlayers,oldEmit=vf;
  vf=function(){const start=j.fx.length,result=oldEmit.apply(this,arguments);for(let i=start;i<j.fx.length;i++){const event=j.fx[i];if(event.__bongDaVolley&&!managed.has(event)){const record={event,alive:true};managed.set(event,record);active.add(record)}}return result};
  Cf=function(event,dt){const record=managed.get(event);return record?record.alive:stepNative.apply(this,arguments)};
  wf=function(event){if(hiddenFX(event)){stats.culledFX++;return true}return oldFx.apply(this,arguments)};
  vp=function(dt){const start=performance.now(),previous=rendering;rendering=true;viewReady=false;try{return oldDraw.apply(this,arguments)}finally{rendering=previous;renderTimes[renderCount++%240]=performance.now()-start}};
  if(oldAI)window.__drawAIPlayers=function(ctx,deadOnly=false){
   const original=j.aiPlayers;if(arguments[2]||!rendering||!original?.length)return oldAI.apply(this,arguments);
   visibleAI.length=0;for(const ai of original){if(window.VLI_VIEWPORT_BUDGET?!window.VLI_VIEWPORT_BUDGET.inCamera(ai.x,ai.y):outside(ai.x,ai.y,512)){stats.culledAI++;continue}visibleAI.push(ai)}
   j.aiPlayers=visibleAI;try{return oldAI.apply(this,arguments)}finally{j.aiPlayers=original}
  };
  Uk=actorList;installed=true;return true;
 }
 window.VLI_RUNTIME_PERF={version:'227',compact,renderOrder,textWidth,collisionCandidates,
  afterTick(){const start=performance.now();try{stepBong()}finally{tickTimes[tickCount++%240]=performance.now()-start}},
  status:()=>({version:'227',installed,...stats,activeProjectiles:active.size,textCache:widths.size,render:samples(renderTimes,renderCount),projectileSimulation:samples(tickTimes,tickCount)})};
 document.fonts?.addEventListener('loadingdone',()=>widths.clear());
 if(!install()){const timer=setInterval(()=>{if(install())clearInterval(timer)},50)}
})();
